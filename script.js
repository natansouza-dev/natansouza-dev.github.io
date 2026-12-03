// Natan Souza portfolio: clocks, sticky live phone (desktop), tap-to-try previews (mobile).
(() => {
  "use strict";

  const MY_TZ = "America/Cuiaba";
  const desktop = window.matchMedia("(min-width: 1000px)");

  /* ---------- Clocks ---------- */
  const fmt = (tz) =>
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz });

  // Minutes east of UTC for a time zone, at the current moment.
  const offsetMinutes = (tz) => {
    const now = new Date();
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone: tz, hourCycle: "h23",
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit",
      }).formatToParts(now).map((p) => [p.type, p.value])
    );
    const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    return Math.round((asUtc - now.getTime()) / 60000);
  };

  const youTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const city = youTz.split("/").pop().replace(/_/g, " ");
  const meEl = document.getElementById("clock-me");
  const youEl = document.getElementById("clock-you");
  const youLabel = document.getElementById("clock-you-label");
  const diffEl = document.getElementById("clock-diff");

  if (youLabel && youTz !== MY_TZ) youLabel.textContent = `You · ${city}`;

  const tick = () => {
    const now = new Date();
    if (meEl) meEl.textContent = fmt(MY_TZ).format(now);
    if (youEl) youEl.textContent = fmt(youTz).format(now);
    if (diffEl) {
      const diff = (offsetMinutes(youTz) - offsetMinutes(MY_TZ)) / 60;
      if (diff === 0) diffEl.textContent = "Same time";
      else {
        const h = Math.abs(diff);
        const label = Number.isInteger(h) ? h : h.toFixed(1);
        diffEl.textContent = `${label}h ${diff > 0 ? "ahead" : "behind"}`;
      }
    }
  };
  tick();
  setInterval(tick, 20000);

  /* ---------- Shared data ---------- */
  const items = [...document.querySelectorAll(".item[data-key]")];
  const nameOf = (item) => item.querySelector("h3")?.textContent.trim() || "";

  const makeFrame = (item, height) => {
    const f = document.createElement("iframe");
    f.src = item.dataset.src;
    f.title = `${nameOf(item)}, live website`;
    f.loading = "lazy";
    f.width = 390;
    f.height = height;
    f.dataset.for = item.dataset.key;
    return f;
  };

  /* ---------- Desktop: one sticky phone that follows the scroll ---------- */
  const phone = document.getElementById("phone");
  const screen = document.getElementById("phone-screen");
  const caption = document.getElementById("phone-name");
  let active = null;

  const fitPhone = () => {
    if (!phone) return;
    const col = phone.parentElement.clientWidth;
    const byHeight = (window.innerHeight - 64 - 80) / 868;
    const byWidth = (col - 24) / 390;
    const s = Math.max(0.5, Math.min(0.9, byHeight, byWidth));
    phone.style.setProperty("--s", s.toFixed(3));
  };

  const screenFor = (item) => {
    let el = screen.querySelector(`[data-for="${item.dataset.key}"]`);
    if (!el && item.dataset.src) {
      el = makeFrame(item, 844);
      el.loading = "eager";
      screen.appendChild(el);
    }
    return el;
  };

  const activate = (item) => {
    if (!item || item === active) return;
    active = item;
    items.forEach((i) => i.classList.toggle("is-active", i === item));
    const el = screenFor(item);
    screen.querySelectorAll(".is-on").forEach((n) => n.classList.remove("is-on"));
    el?.classList.add("is-on");
    if (caption) caption.textContent = nameOf(item);
    // Warm up the next site so the switch feels instant.
    const next = items[items.indexOf(item) + 1];
    if (next) (window.requestIdleCallback || ((cb) => setTimeout(cb, 600)))(() => screenFor(next));
  };

  let observer = null;
  const startDesktop = () => {
    fitPhone();
    activate(items[0]);
    observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && activate(e.target)),
      { rootMargin: "-45% 0px -45% 0px" }
    );
    items.forEach((i) => observer.observe(i));
  };
  const stopDesktop = () => {
    observer?.disconnect();
    observer = null;
  };

  /* ---------- Mobile: poster, then "Try it live" ---------- */
  const closeLive = (box) => {
    box.querySelector("iframe")?.remove();
    box.querySelector(".close-live")?.remove();
    box.querySelector("img")?.removeAttribute("hidden");
    const btn = box.querySelector(".try");
    if (btn) { btn.hidden = false; btn.focus(); }
  };

  const openLive = (box, item) => {
    document.querySelectorAll(".item-phone iframe").forEach((f) => closeLive(f.parentElement));
    const scale = box.clientWidth / 390;
    const frame = makeFrame(item, Math.round(box.clientHeight / scale));
    frame.loading = "eager";
    frame.style.transform = `scale(${scale})`;
    box.querySelector("img")?.setAttribute("hidden", "");
    box.querySelector(".try").hidden = true;
    const close = document.createElement("button");
    close.type = "button";
    close.className = "close-live";
    close.textContent = "Close";
    close.setAttribute("aria-label", `Close: ${nameOf(item)} preview`);
    close.addEventListener("click", () => closeLive(box));
    box.append(frame, close);
  };

  document.querySelectorAll(".item-phone").forEach((box) => {
    const item = box.closest(".item");
    const key = box.dataset.poster;
    if (key === "cooperam") {
      const priv = document.querySelector(".phone-private").cloneNode(true);
      box.appendChild(priv);
      return;
    }
    const img = new Image(585, 1266);
    img.src = `img/work/${key}.jpg`;
    img.alt = `${nameOf(item)} website on a phone`;
    img.loading = "lazy";
    img.decoding = "async";
    box.appendChild(img);
    if (item.dataset.src) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "try";
      btn.textContent = "Try it live";
      btn.setAttribute("aria-label", `Try it live: ${nameOf(item)}`);
      btn.addEventListener("click", () => openLive(box, item));
      box.appendChild(btn);
    }
  });

  /* ---------- Mode switching ---------- */
  const onMode = () => (desktop.matches ? startDesktop() : stopDesktop());
  desktop.addEventListener("change", onMode);
  window.addEventListener("resize", () => desktop.matches && fitPhone(), { passive: true });
  onMode();

  /* ---------- Copy email ---------- */
  const copyBtn = document.getElementById("copy-email");
  const status = document.getElementById("copy-status");
  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copyBtn.dataset.email);
      status.textContent = "Email copied.";
    } catch {
      status.textContent = copyBtn.dataset.email;
    }
  });
})();

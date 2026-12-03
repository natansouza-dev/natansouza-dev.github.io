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

  if (youLabel && youTz !== MY_TZ) youLabel.textContent = `Your time · ${city}`;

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

  /* ---------- Hero: the word "voice." in each project's own typeface ---------- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const VOICES = [
    { f: '"Archivo", sans-serif', c: "#f2c230", s: "normal", w: 850, x: "118%" },
    { f: '"Libre Caslon Display", Georgia, serif', c: "#fff3e3", s: "normal", w: 400, x: "100%" },
    { f: '"Fraunces", Georgia, serif', c: "#f2c7d3", s: "italic", w: 400, x: "100%" },
    { f: '"Cormorant Garamond", Georgia, serif', c: "#c9a961", s: "italic", w: 500, x: "100%" },
    { f: '"Marcellus", Georgia, serif', c: "#d6b3f2", s: "normal", w: 400, x: "100%" },
    { f: '"Bricolage Grotesque", sans-serif', c: "#ffc93c", s: "normal", w: 800, x: "100%" },
    { f: '"Fraunces", Georgia, serif', c: "#f08a4b", s: "normal", w: 600, x: "100%" },
    { f: '"Plus Jakarta Sans", sans-serif', c: "#7dd3b0", s: "normal", w: 800, x: "100%" },
  ];
  const voice = document.getElementById("voice");
  if (voice && !reduce) {
    let v = 0;
    const apply = (o) => {
      Object.assign(voice.style, { fontFamily: o.f, color: o.c, fontStyle: o.s, fontWeight: o.w, fontStretch: o.x });
    };
    setInterval(() => {
      if (document.hidden) return;
      voice.classList.add("is-out");
      setTimeout(() => {
        v = (v + 1) % VOICES.length;
        apply(VOICES[v]);
        voice.classList.remove("is-out");
      }, 280);
    }, 1700);
  }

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

  /* ---------- The page takes the theme of whatever is in the middle of the screen ---------- */
  const themed = [document.querySelector(".hero"), ...items, document.getElementById("process"), document.getElementById("contact")];
  const setTheme = (el) => {
    const t = el.dataset.theme || "intro";
    if (document.body.dataset.theme !== t) document.body.dataset.theme = t;
  };
  const themeObserver = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && setTheme(e.target)),
    { rootMargin: "-50% 0px -50% 0px" }
  );
  themed.forEach((el) => el && themeObserver.observe(el));

  /* ---------- Desktop: one sticky phone that follows the scroll ---------- */
  const phone = document.getElementById("phone");
  const screen = document.getElementById("phone-screen");
  const caption = document.getElementById("phone-name");
  let active = null;

  const fitPhone = () => {
    if (!phone) return;
    const col = phone.parentElement.clientWidth;
    const byHeight = (window.innerHeight - 64 - 90) / 868;
    const byWidth = (col - 48) / 414;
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
    const el = screenFor(item);
    screen.querySelectorAll(".is-on").forEach((n) => n.classList.remove("is-on"));
    el?.classList.add("is-on");
    if (caption) caption.textContent = nameOf(item);
    if (!reduce) {
      phone.classList.add("is-switching");
      setTimeout(() => phone.classList.remove("is-switching"), 350);
    }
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
    box.classList.remove("is-live");
    box.querySelector("img")?.removeAttribute("hidden");
    const btn = box.querySelector(".try");
    if (btn) { btn.hidden = false; btn.focus(); }
  };

  const openLive = (box, item) => {
    document.querySelectorAll(".item-phone.is-live").forEach(closeLive);
    box.classList.add("is-live");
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
      box.appendChild(document.querySelector(".phone-private").cloneNode(true));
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

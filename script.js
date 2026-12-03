// Natan Souza portfolio v3: the wheel, the live view, the clocks.
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);

  /* ================= Data from the project list ================= */
  const list = [...document.querySelectorAll("#projects > li")];
  const projects = list.map((li) => ({
    li,
    key: li.dataset.key,
    theme: li.dataset.theme,
    poster: li.dataset.poster,
    src: li.dataset.src || null,
    site: li.dataset.site || li.dataset.src,
    isPrivate: li.hasAttribute("data-private"),
    scores: li.dataset.scores ? li.dataset.scores.split(",").map(Number) : null,
    name: li.querySelector(".p-name").textContent.trim(),
  }));
  const N = projects.length;
  const STEP = 360 / N;

  /* ================= Build the ring ================= */
  const ring = $("ring");
  const scene = $("scene");
  ring.style.setProperty("--step", `${STEP}deg`);
  const cards = projects.map((p, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "card";
    b.style.setProperty("--i", i);
    b.setAttribute("aria-label", `${String(i + 1).padStart(2, "0")} ${p.name}`);
    b.innerHTML = `<span class="card-frame"><img src="${p.poster}" alt="" width="464" height="1004" ${i === 0 ? 'fetchpriority="high"' : ""} decoding="async"></span><span class="card-label" aria-hidden="true">${String(i + 1).padStart(2, "0")} ${p.name}</span>`;
    b.addEventListener("click", () => {
      if (moved) return;
      if (i === current) openLive(p);
      else goTo(nearest(i));
    });
    ring.appendChild(b);
    return b;
  });

  /* ================= State ================= */
  let pos = 0;            // unbounded position so the ring always takes the short way round
  let current = 0;        // 0..N-1
  const mod = (n) => ((n % N) + N) % N;
  const nearest = (i) => {
    // the unbounded position for index i closest to the current one
    const d = mod(i - current);
    return pos + (d > N / 2 ? d - N : d);
  };

  const info = $("info");
  const count = $("count");
  const marquee = $("marquee");

  const renderInfo = (p) => {
    const li = p.li;
    const scores = p.scores
      ? `<p class="p-scores" aria-label="Google Lighthouse mobile scores">${["Speed", "Accessibility", "Best practices"]
          .map((l, k) => `<span><b style="--v:${p.scores[k]}">${p.scores[k]}</b>${l}</span>`).join("")}</p>`
      : "";
    info.innerHTML =
      li.querySelector(".p-meta").outerHTML +
      `<h2 class="p-name">${p.name}</h2>` +
      li.querySelector(".p-text").outerHTML +
      scores +
      `<p class="p-links">${p.src ? `<button type="button" class="try">Try it live</button>` : ""}${li.querySelector(".p-links").innerHTML}</p>`;
    info.querySelector(".try")?.addEventListener("click", () => openLive(p));
  };

  const renderMarquee = (p) => {
    const one = `<span>${p.name}</span>`;
    const apply = () => { marquee.innerHTML = one.repeat(8); marquee.classList.remove("is-swapping"); };
    if (reduce || !marquee.innerHTML) return apply();
    marquee.classList.add("is-swapping");
    setTimeout(apply, 300);
  };

  const goTo = (newPos, { silent } = {}) => {
    pos = newPos;
    current = mod(pos);
    ring.style.setProperty("--rot", `${-pos * STEP}deg`);
    cards.forEach((c, i) => {
      c.classList.toggle("is-front", i === current);
      c.tabIndex = i === current ? 0 : -1;
    });
    const p = projects[current];
    document.body.dataset.theme = p.theme;
    count.textContent = `${String(current + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
    renderInfo(p);
    renderMarquee(p);
    if (!silent) stopAuto();
  };

  $("prev").addEventListener("click", () => goTo(pos - 1));
  $("next").addEventListener("click", () => goTo(pos + 1));
  scene.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(pos + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(pos - 1); }
    if (e.key === "Enter" && e.target === scene) openLive(projects[current]);
  });

  /* ================= Drag / swipe ================= */
  let startX = null, startPos = 0, moved = false;
  const pxPerStep = () => Math.max(150, scene.clientWidth / 3);
  scene.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    startX = e.clientX; startPos = pos; moved = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) < 8) return;
    if (!moved) { moved = true; ring.classList.add("is-dragging"); stopAuto(); }
    ring.style.setProperty("--rot", `${-(startPos - dx / pxPerStep()) * STEP}deg`);
  });
  const endDrag = (e) => {
    if (startX === null) return;
    const dx = (e.clientX ?? startX) - startX;
    startX = null;
    ring.classList.remove("is-dragging");
    if (moved) {
      // a short flick always turns one step; a long drag can turn several
      const steps = dx / pxPerStep();
      const turn = Math.abs(steps) < 1 ? Math.sign(steps) : Math.round(steps);
      goTo(startPos - turn);
    }
    setTimeout(() => (moved = false), 0);
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  /* ================= Auto-turn until the visitor takes over ================= */
  let auto = null;
  const startAuto = () => {
    if (reduce) return;
    auto = setInterval(() => {
      if (document.hidden || !$("live").hidden) return;
      const r = scene.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      goTo(pos + 1, { silent: true });
    }, 4200);
  };
  const stopAuto = () => { clearInterval(auto); auto = null; };
  ["pointerenter", "focusin"].forEach((ev) => $("work").addEventListener(ev, stopAuto, { once: true }));

  /* ================= Intro: the ring spins into place ================= */
  goTo(0, { silent: true });
  if (!reduce) {
    ring.classList.add("is-intro");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      ring.style.transition = "transform 1.8s cubic-bezier(.16,.84,.2,1)";
      ring.classList.remove("is-intro");
      setTimeout(() => (ring.style.transition = ""), 1900);
    }));
  }
  startAuto();

  /* ================= Live view ================= */
  const live = $("live");
  const liveDevice = $("live-device");
  const liveScreen = $("live-screen");
  let lastFocus = null;

  const fitLive = () => {
    const desk = innerWidth >= 1000;
    const h = innerHeight - (desk ? 64 : 150);
    const w = desk ? innerWidth * 0.45 : innerWidth - 32;
    const s = Math.min(1, h / 864, w / 410);
    liveDevice.style.setProperty("--s", s.toFixed(3));
  };

  const openLive = (p) => {
    if (!p.src) { window.open(p.site, "_blank", "noopener"); return; }
    stopAuto();
    lastFocus = document.activeElement;
    liveScreen.innerHTML = "";
    const f = document.createElement("iframe");
    f.src = p.src;
    f.title = `${p.name}, live website`;
    liveScreen.appendChild(f);
    $("live-name").textContent = p.name;
    $("live-open").href = p.src;
    $("live-open-m").href = p.src;
    fitLive();
    live.hidden = false;
    document.body.style.overflow = "hidden";
    $("live-x").focus();
  };
  const closeLive = () => {
    live.hidden = true;
    liveScreen.innerHTML = "";
    document.body.style.overflow = "";
    lastFocus?.focus?.();
  };
  $("live-x").addEventListener("click", closeLive);
  $("live-close").addEventListener("click", closeLive);
  live.addEventListener("click", (e) => { if (e.target === live) closeLive(); });
  document.addEventListener("keydown", (e) => {
    if (live.hidden) return;
    if (e.key === "Escape") closeLive();
    if (e.key === "Tab") {
      // keep focus inside the dialog
      const f = [...live.querySelectorAll("a[href], button, iframe")].filter((el) => el.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener("resize", () => !live.hidden && fitLive(), { passive: true });

  /* ================= Header turns solid after the wheel ================= */
  const top = document.querySelector(".top");
  new IntersectionObserver(([e]) => top.classList.toggle("is-solid", !e.isIntersecting), { rootMargin: "-60px 0px 0px 0px" })
    .observe($("work"));

  /* ================= "voice." in each project's typeface ================= */
  const VOICES = [
    ['"Archivo", sans-serif', "#f2c230", "normal", 850, "118%"],
    ['"Libre Caslon Display", Georgia, serif', "#fff3e3", "normal", 400, "100%"],
    ['"Fraunces", Georgia, serif', "#f2c7d3", "italic", 400, "100%"],
    ['"Cormorant Garamond", Georgia, serif', "#c9a961", "italic", 500, "100%"],
    ['"Marcellus", Georgia, serif', "#d6b3f2", "normal", 400, "100%"],
    ['"Bricolage Grotesque", sans-serif', "#ffc93c", "normal", 800, "100%"],
    ['"Fraunces", Georgia, serif', "#f08a4b", "normal", 600, "100%"],
    ['"Montserrat", sans-serif', "#ffd84d", "normal", 800, "100%"],
  ];
  const voice = $("voice");
  if (voice && !reduce) {
    let v = 0;
    setInterval(() => {
      if (document.hidden) return;
      voice.classList.add("is-out");
      setTimeout(() => {
        v = (v + 1) % VOICES.length;
        const [f, c, s, w, x] = VOICES[v];
        Object.assign(voice.style, { fontFamily: f, color: c, fontStyle: s, fontWeight: w, fontStretch: x });
        voice.classList.remove("is-out");
      }, 250);
    }, 1600);
  }

  /* ================= Clocks ================= */
  const MY_TZ = "America/Cuiaba";
  const youTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const fmt = (tz) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz });
  const offset = (tz) => {
    const now = new Date();
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(now).map((x) => [x.type, x.value]));
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - now.getTime()) / 60000);
  };
  if (youTz !== MY_TZ) $("clock-you-label").textContent = `Your time · ${youTz.split("/").pop().replace(/_/g, " ")}`;
  const tick = () => {
    const now = new Date();
    $("clock-me").textContent = fmt(MY_TZ).format(now);
    $("clock-you").textContent = fmt(youTz).format(now);
    const d = (offset(youTz) - offset(MY_TZ)) / 60;
    $("clock-diff").textContent = d === 0 ? "Same time" : `${Math.abs(d)}h ${d > 0 ? "ahead" : "behind"}`;
  };
  tick();
  setInterval(tick, 20000);
})();

// Natan Souza portfolio v3: the wheel, the live view, the clocks.
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  // Translated pages set window.I18N (see tools/i18n/build.py); English is the default.
  const T = window.I18N || { scores: ["Speed", "Accessi\u00adbility", "Best practices"], scoresLabel: "Google Lighthouse mobile scores", try: "Try it live", live: "live website", locale: "en-GB" };

  /* ================= Night mode ================= */
  // The first paint already has the mode (inline script in <head>); this only handles the switch.
  const modeBtn = $("mode-btn");
  const root = document.documentElement;
  const savedMode = () => { try { return localStorage.getItem("mode"); } catch (e) { return null; } };
  const syncMode = () => {
    const dark = root.dataset.mode === "dark";
    modeBtn?.setAttribute("aria-pressed", String(dark));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0b0b0d" : "#08154c");
  };
  modeBtn?.addEventListener("click", () => {
    root.dataset.mode = root.dataset.mode === "dark" ? "light" : "dark";
    try { localStorage.setItem("mode", root.dataset.mode); } catch (e) {}
    syncMode();
  });
  // follow the system setting until the visitor picks a mode
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", (e) => {
    if (savedMode()) return;
    root.dataset.mode = e.matches ? "dark" : "light";
    syncMode();
  });
  syncMode();

  /* ================= Data from the project list ================= */
  const list = [...document.querySelectorAll("#projects > li")];
  // The list stays for screen readers, but its links are hidden on screen, so Tab skips them:
  // keyboard users get the same links in the info card. The skip link goes to the wheel.
  list.forEach((li) => li.querySelectorAll("a, button").forEach((el) => { el.tabIndex = -1; }));
  document.querySelector('.skip[href="#projects"]')?.setAttribute("href", "#scene");
  const projects = list.map((li) => ({
    li,
    key: li.dataset.key,
    theme: li.dataset.theme,
    poster: li.dataset.poster,
    desk: li.dataset.desk || null,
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
  // keep the same gap between phones whatever the number of projects
  scene.style.setProperty("--r", `calc(var(--pw) * ${(0.528 / Math.sin(Math.PI / N)).toFixed(3)})`);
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

  /* ================= Desktop view: a laptop running the real site ================= */
  // The switch above the wheel swaps the phones for a laptop. The site inside is live and can be used;
  // each time the project changes, the laptop turns on itself and comes back with the next site.
  let desktop = false;
  let macToken = 0;
  const stage = $("stage");
  const desk = $("desk");
  const mac = $("mac");
  const macScreen = $("mac-screen");
  const macPage = $("mac-page");
  const macUrl = $("mac-url");
  const sameOrigin = (src) => new URL(src, location.href).origin === location.origin;
  const fitMac = () => macScreen.style.setProperty("--ds", (macScreen.clientWidth / 1440).toFixed(4));
  new ResizeObserver(fitMac).observe(macScreen);

  // Phones and tablets: the wheel stacks title, phones, arrows and info card, so "half the section" lands on the
  // arrows. Centre the name behind the phones instead (in desktop view it is hidden there, see styles.css).
  const placeMarquee = () => {
    const wheel = $("work");
    if (innerWidth >= 1000) return wheel.style.removeProperty("--mq-top");
    const w = wheel.getBoundingClientRect(), sc = scene.getBoundingClientRect();
    if (sc.height) wheel.style.setProperty("--mq-top", `${Math.round(sc.top - w.top + sc.height / 2)}px`);
  };
  new ResizeObserver(placeMarquee).observe(scene);
  addEventListener("resize", placeMarquee, { passive: true });

  // Show a same-origin site as soon as its HTML is parsed (translated first on translated pages),
  // instead of waiting for every image to load.
  const revealWhenReady = (f, key) => {
    f.style.opacity = "0";
    let done = false;
    const show = async () => {
      if (done) return;
      done = true;
      clearInterval(timer);
      try { if (window.translateLive) await window.translateLive(f, key); } finally { f.style.opacity = ""; }
    };
    const timer = setInterval(() => {
      try {
        const d = f.contentDocument;
        if (d && d.URL !== "about:blank" && d.readyState !== "loading" && d.body) show();
      } catch { show(); }
    }, 40);
    f.addEventListener("load", show);
    setTimeout(show, 4000); // never leave a blank screen
  };

  const buildFrame = (p, title) => {
    const f = document.createElement("iframe");
    f.src = p.src;
    f.title = `${p.name}, ${title}`;
    if (sameOrigin(p.src)) revealWhenReady(f, p.key);
    return f;
  };

  // Warm the cache with the neighbours, so the next turn has its page ready
  const prefetched = new Set();
  const prefetchAround = () => {
    [1, -1].forEach((d) => {
      const src = projects[mod(current + d)].src;
      if (!src || prefetched.has(src)) return;
      prefetched.add(src);
      const l = document.createElement("link");
      l.rel = "prefetch"; l.href = src;
      document.head.appendChild(l);
    });
  };

  // Builds the next screen; it starts loading at once, while the laptop is still turning
  const buildMac = (p) => {
    const el = document.createElement("div");
    el.className = "mac-layer";
    if (p.src) el.appendChild(buildFrame(p, T.live));
    else el.innerHTML = p.desk
      // private systems: a desktop screenshot when there is one, otherwise the phone screen centred on the laptop
      ? `<img class="mac-shot" src="${p.desk}" alt="" width="1440" height="856" decoding="async">`
      : `<div class="mac-private"><img src="${p.poster}" alt="" width="464" height="1004"></div>`;
    const url = p.src ? new URL(p.src, location.href) : null;
    return { el, url: url ? url.host + url.pathname : p.site ? new URL(p.site).host : p.name };
  };
  const swapMac = ({ el, url }) => {
    [...macPage.children].forEach((c) => c !== el && c.remove());
    el.classList.remove("is-next");
    macUrl.textContent = url;
  };
  const fillMac = (p) => { const next = buildMac(p); macPage.appendChild(next.el); swapMac(next); prefetchAround(); };

  const spin = (el, from, to, ms, easing) => el.animate(
    [{ transform: `rotateY(${from}deg)` }, { transform: `rotateY(${to}deg)` }],
    { duration: ms, easing, fill: "forwards" }).finished.catch(() => {});

  // Turn the laptop edge-on, swap the site, and turn it back, always in the direction the wheel went
  let macDir = 1;
  const showOnMac = async (p) => {
    const token = ++macToken;
    if (reduce) { fillMac(p); return; }
    const next = buildMac(p);
    next.el.classList.add("is-next");
    macPage.appendChild(next.el);
    await spin(mac, 0, 90 * macDir, 180, "cubic-bezier(.5,0,.9,.4)");
    if (token !== macToken) { next.el.remove(); return; }
    swapMac(next);
    prefetchAround();
    await spin(mac, -90 * macDir, 0, 420, "cubic-bezier(.15,.75,.25,1)");
  };

  const setView = async (toDesktop) => {
    if (toDesktop === desktop) return;
    desktop = toDesktop;
    document.documentElement.dataset.view = toDesktop ? "desktop" : "mobile";
    document.querySelectorAll("#view-switch button").forEach((b) =>
      b.setAttribute("aria-pressed", String((b.dataset.view === "desktop") === toDesktop)));
    stopAuto();
    const token = ++macToken;
    if (toDesktop) {
      if (!reduce) await spin(scene, 0, 90, 220, "cubic-bezier(.5,0,.9,.4)");
      if (token !== macToken) return;
      stage.classList.add("is-desk");
      desk.hidden = false;
      fitMac();
      fillMac(projects[current]);
      if (!reduce) await spin(mac, -120, 0, 650, "cubic-bezier(.15,.75,.25,1)");
    } else {
      if (!reduce) await spin(mac, 0, 120, 260, "cubic-bezier(.5,0,.9,.4)");
      if (token !== macToken) return;
      desk.hidden = true;
      stage.classList.remove("is-desk");
      macPage.innerHTML = "";
      scene.getAnimations().forEach((a) => a.cancel());
      if (!reduce) {
        // the phones spin back into place
        ring.classList.add("is-intro");
        requestAnimationFrame(() => requestAnimationFrame(() => {
          ring.style.transition = "transform 1.4s cubic-bezier(.16,.84,.2,1)";
          ring.classList.remove("is-intro");
          setTimeout(() => (ring.style.transition = ""), 1500);
        }));
      }
    }
  };
  document.querySelectorAll("#view-switch button").forEach((b) =>
    b.addEventListener("click", async () => {
      await setView(b.dataset.view === "desktop");
      if (!busy()) { restartMarquee(); startAuto(); }
    }));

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
  const dots = projects.map((p, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.setAttribute("aria-label", p.name);
    d.addEventListener("click", () => goTo(nearest(i)));
    $("dots").appendChild(d);
    return d;
  });
  const count = $("count");
  const marquee = $("marquee");

  const renderInfo = (p) => {
    const li = p.li;
    const labels = T.scores;
    const scores = p.scores
      ? `<dl class="i-scores" aria-label="${T.scoresLabel}">${labels
          .map((l, k) => `<div style="--v:${p.scores[k]}"><dt>${l}</dt><dd>${p.scores[k]}</dd></div>`).join("")}</dl>`
      : "";
    info.innerHTML =
      `<span class="i-no" aria-hidden="true">${String(current + 1).padStart(2, "0")}</span>` +
      `<div class="i-top">${li.querySelector(".p-meta").outerHTML}</div>` +
      `<h2 class="p-name">${p.name}</h2>` +
      li.querySelector(".p-text").outerHTML +
      scores +
      `<p class="p-links">${p.src ? `<button type="button" class="try">${T.try}</button>` : ""}${li.querySelector(".p-links").innerHTML}</p>`;
    info.querySelector(".try")?.addEventListener("click", () => openLive(p));
  };

  // restart the scroll so the desktop auto-turn lines up with "one name has passed"
  const restartMarquee = () => {
    marquee.style.animation = "none";
    void marquee.offsetWidth;
    marquee.style.animation = "";
  };
  const MARQUEE_SPLIT = { paladsys: ["palad", "sys"], lila: ["Lila ", "Thai"], lumen: ["Lumen ", "Dental"] };
  const renderMarquee = (p) => {
    // the name behind the phones, filled with the brand's own colours (two-colour logos keep both)
    const split = MARQUEE_SPLIT[p.key];
    const one = split ? `<span>${split[0]}<b>${split[1]}</b></span>` : `<span>${p.name}</span>`;
    const apply = () => {
      marquee.innerHTML = one.repeat(4);
      marquee.classList.remove("is-swapping");
      restartMarquee();
    };
    if (reduce || !marquee.innerHTML) return apply();
    marquee.classList.add("is-swapping");
    setTimeout(apply, 300);
  };

  const goTo = (newPos, { silent, duration } = {}) => {
    ring.style.transitionDuration = duration ? `${duration}s` : "";
    if (duration) ring.style.transitionTimingFunction = "cubic-bezier(.12,.78,.16,1)";
    else ring.style.transitionTimingFunction = "";
    if (newPos !== pos) macDir = newPos > pos ? 1 : -1;
    pos = newPos;
    current = mod(pos);
    ring.style.setProperty("--rot", `${-pos * STEP}deg`);
    cards.forEach((c, i) => {
      c.classList.toggle("is-front", i === current);
      c.tabIndex = i === current ? 0 : -1;
    });
    dots.forEach((d, i) => d.setAttribute("aria-current", String(i === current)));
    const p = projects[current];
    document.body.dataset.theme = p.theme;
    count.textContent = `${String(current + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
    renderInfo(p);
    renderMarquee(p);
    if (desktop) showOnMac(p);
    if (!silent) stopAuto();
  };

  $("prev").addEventListener("click", () => goTo(pos - 1));
  $("next").addEventListener("click", () => goTo(pos + 1));
  scene.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(pos + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(pos - 1); }
    if (e.key === "Enter" && e.target === scene) openLive(projects[current]);
  });

  /* ================= Drag / swipe with momentum ================= */
  // The ring follows the finger. On release, the speed of the flick decides how far it keeps spinning:
  // a gentle drag moves one phone, a strong flick can pass several, like a real carousel.
  let startX = null, startPos = 0, moved = false, samples = [], dragDeg = 0, dragRaf = 0;
  const pxPerStep = () => Math.max(140, Math.min(260, scene.clientWidth / 3.2));
  scene.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    startX = e.clientX; startPos = pos; moved = false;
    samples = [{ x: e.clientX, t: performance.now() }];
  });
  window.addEventListener("pointermove", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) < 8) return;
    if (!moved) { moved = true; ring.classList.add("is-dragging"); stopAuto(); }
    const now = performance.now();
    samples.push({ x: e.clientX, t: now });
    while (samples.length > 2 && now - samples[0].t > 120) samples.shift();
    // write the transform directly (once per frame) so only the ring is touched, not every card's style
    dragDeg = -(startPos - dx / pxPerStep()) * STEP;
    if (!dragRaf) dragRaf = requestAnimationFrame(() => {
      dragRaf = 0;
      if (startX !== null) ring.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${dragDeg}deg)`;
    });
  });
  const endDrag = (e) => {
    if (startX === null) return;
    const x = e.clientX ?? samples[samples.length - 1].x;
    const dx = x - startX;
    startX = null;
    ring.style.transform = "";
    ring.classList.remove("is-dragging");
    if (moved) {
      const first = samples[0], last = samples[samples.length - 1];
      const dt = Math.max(16, last.t - first.t);
      const v = (last.x - first.x) / dt;                 // px per ms
      const fling = (v * 190) / pxPerStep();             // extra phones carried by momentum
      let steps = dx / pxPerStep() + fling;
      if (Math.abs(steps) < 1) steps = Math.sign(dx || v); // any real swipe moves at least one
      const turn = Math.max(1 - N, Math.min(N - 1, Math.round(steps)));
      goTo(startPos - turn, { duration: Math.min(2.2, 0.7 + Math.abs(turn) * 0.18) });
    }
    setTimeout(() => (moved = false), 0);
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  // Trackpads and mouse wheels: a horizontal swipe turns the ring too
  let wheelLock = 0;
  const onWheel = (e) => {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
    e.preventDefault();
    const now = performance.now();
    if (now < wheelLock) return;
    wheelLock = now + 450;
    goTo(pos + (e.deltaX > 0 ? 1 : -1));
  };
  scene.addEventListener("wheel", onWheel, { passive: false });
  // In desktop view the same swipe works around the Mac (inside a live site, the site keeps its own scrolling)
  desk.addEventListener("wheel", onWheel, { passive: false });
  let deskX = null;
  desk.addEventListener("pointerdown", (e) => { if (e.button === 0) deskX = e.clientX; });
  desk.addEventListener("pointerup", (e) => {
    if (deskX === null) return;
    const dx = e.clientX - deskX;
    deskX = null;
    if (Math.abs(dx) > 50) goTo(pos + (dx < 0 ? 1 : -1));
  });
  desk.addEventListener("pointercancel", () => (deskX = null));

  /* ================= Auto-turn until the visitor takes over ================= */
  let auto = null;
  // Phones turn every 4.2s; on the Mac, the next project comes once its name has scrolled past.
  // The track holds 4 copies and moves half its width per cycle, so one name = half the cycle.
  const nameTime = () => (parseFloat(getComputedStyle(marquee).animationDuration) || 38) * 1000 / 2;
  const startAuto = () => {
    if (reduce || auto) return;
    const tick = () => {
      auto = setTimeout(() => {
        const r = scene.getBoundingClientRect();
        const visible = !document.hidden && $("live").hidden && r.bottom >= 0 && r.top <= innerHeight;
        if (visible) goTo(pos + 1, { silent: true });
        tick();
      }, desktop ? nameTime() : 4200);
    };
    tick();
  };
  const stopAuto = () => { clearTimeout(auto); auto = null; };
  // Pause while the visitor is on the wheel (on the Mac screen in desktop view);
  // carry on a few seconds after they leave it
  let resume = null;
  const busy = () => {
    const a = document.activeElement;
    const focused = $("work").contains(a) && !$("view-switch").contains(a);
    return focused || (desktop ? $("mac-screen") : $("work")).matches(":hover");
  };
  const pauseAuto = () => { clearTimeout(resume); stopAuto(); };
  const resumeAuto = () => {
    clearTimeout(resume);
    resume = setTimeout(() => { if (!busy()) startAuto(); }, 3000);
  };
  $("work").addEventListener("pointerenter", () => { if (!desktop) pauseAuto(); });
  $("work").addEventListener("pointerleave", () => { if (!desktop) resumeAuto(); });
  $("mac-screen").addEventListener("pointerenter", pauseAuto);
  $("mac-screen").addEventListener("pointerleave", resumeAuto);
  $("work").addEventListener("focusin", (e) => { if (!$("view-switch").contains(e.target)) pauseAuto(); });
  $("work").addEventListener("focusout", (e) => { if (!$("work").contains(e.relatedTarget)) resumeAuto(); });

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
    if (!p.src) { if (p.site) window.open(p.site, "_blank", "noopener"); return; }
    stopAuto();
    lastFocus = document.activeElement;
    liveScreen.innerHTML = "";
    const f = buildFrame(p, T.live);
    // Escape pressed inside the site in the phone also closes the live view
    f.addEventListener("load", () => {
      try { f.contentDocument.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLive(); }); } catch { /* other origin */ }
    });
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
  // The header hides while the page scrolls down and comes back as soon as it scrolls up.
  // It stays put near the top, while the language list is open, or while it has keyboard focus.
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle("is-scrolled", y > 8);
    const busy = top.contains(document.activeElement) || document.getElementById("lang-btn")?.getAttribute("aria-expanded") === "true";
    if (y < 10 || busy) top.classList.remove("is-away");
    else if (y !== lastY) top.classList.toggle("is-away", y > lastY);
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  top.addEventListener("focusin", () => top.classList.remove("is-away"));
  onScroll();

  /* ================= "voice." in each project's typeface ================= */
  // font, colour on paper, style, weight, stretch, colour at night
  const VOICES = [
    ['"Archivo", sans-serif', "#7a5a00", "normal", 850, "118%", "#f2c230"],
    ['"Libre Caslon Display", Georgia, serif', "#092a65", "normal", 400, "100%", "#f6dcb8"],
    ['"Fraunces", Georgia, serif', "#a5405f", "italic", 400, "100%", "#e07a9a"],
    ['"Cormorant Garamond", Georgia, serif', "#1c283a", "italic", 500, "100%", "#c9a961"],
    ['"Marcellus", Georgia, serif', "#173a2f", "normal", 400, "100%", "#d6b3f2"],
    ['"Bricolage Grotesque", sans-serif', "#a62c50", "normal", 800, "100%", "#ffb37a"],
    ['"Fraunces", Georgia, serif', "#a8461a", "normal", 600, "100%", "#f08a4b"],
    ['"Montserrat", sans-serif', "#08154c", "normal", 800, "100%", "#ffd84d"],
    ['"Montserrat", sans-serif', "#0b6f7d", "normal", 400, "100%", "#1fb8cc"],
    ['"Plus Jakarta Sans", sans-serif', "#1e7a3e", "normal", 800, "100%", "#4fd17c"],
  ];
  const voice = $("voice");
  if (voice && !reduce) {
    let v = 0;
    setInterval(() => {
      if (document.hidden) return;
      voice.classList.add("is-out");
      setTimeout(() => {
        v = (v + 1) % VOICES.length;
        const [f, c, s, w, x, n] = VOICES[v];
        Object.assign(voice.style, { fontFamily: f, fontStyle: s, fontWeight: w, fontStretch: x });
        voice.style.setProperty("--v-day", c);
        voice.style.setProperty("--v-night", n);
        voice.classList.remove("is-out");
      }, 250);
    }, 1600);
  }


  /* ================= Developer: skills orbit the avatar in 3D ================= */
  const sats = [...document.querySelectorAll(".sat")];
  const orbit = $("orbit");
  const avatar = $("avatar");
  if (orbit && sats.length) {
    let angle = 0, running = false, last = 0;
    // Each chip floats like a balloon on a soft string. Drag or throw it anywhere inside the outer blue ring.
    // A tap sends it to the middle, where the chips pile up and stick together; when the last one arrives,
    // the pile holds for a moment and then slowly comes apart, the chips pushing each other away.
    const body = sats.map(() => ({ ox: 0, oy: 0, vx: 0, vy: 0, px: 0, py: 0, drag: null, phase: Math.random() * 6.28, gathered: false, slot: 0 }));
    const base = [];
    let gatheredCount = 0, releaseAt = 0, holdTimer = 0;
    const slotPos = (k, size) => {                         // a loose, organic pile around the centre
      if (!k) return [0, 0];
      const r = size * 0.085 * Math.sqrt(k), a = k * 2.39996;
      return [Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.75];
    };
    const release = () => {
      releaseAt = performance.now();
      body.forEach((b, i) => {
        const dirx = b.px || (Math.random() - 0.5), diry = b.py || (Math.random() - 0.5), d = Math.hypot(dirx, diry) || 1;
        b.gathered = false;
        b.ox = b.px - base[i][0]; b.oy = b.py - base[i][1];
        const sp = 40 + Math.random() * 40;               // slow drift apart
        b.vx = (dirx / d) * sp; b.vy = (diry / d) * sp;
      });
      gatheredCount = 0;
      sats.forEach((s) => s.classList.remove("is-hot"));
    };
    const place = (dt = 0) => {
      const size = orbit.clientWidth;
      const R = size * 0.78;
      const LIMIT = size * 0.86;                             // the outer blue ring
      const now = performance.now();
      const since = (now - releaseAt) / 1000;
      const springK = releaseAt && since < 6 ? 2.2 * Math.max(0.02, (since - 1.5) / 4.5) : 2.2; // a slow return after the pile breaks
      const repel = releaseAt && since < 6 ? (1 - since / 6) : 0;
      // current absolute positions, for the push between chips
      const pos = sats.map((s, i) => {
        const a = angle + (i / sats.length) * Math.PI * 2;
        const tilt = i % 2 ? 0.34 : -0.22;
        base[i] = [Math.cos(a) * R, Math.sin(a) * R * tilt, Math.sin(a)];
        const b = body[i];
        return b.gathered ? [b.px, b.py] : [base[i][0] + b.ox, base[i][1] + b.oy];
      });
      sats.forEach((s, i) => {
        const [bx, by, z] = base[i];
        const b = body[i];
        let x, y;
        if (b.gathered) {
          // pulled firmly into its place in the pile
          const [tx, ty] = slotPos(b.slot, size);
          if (dt && !b.drag) {
            b.vx += (14 * (tx - b.px) - 5.5 * b.vx) * dt;
            b.vy += (14 * (ty - b.py) - 5.5 * b.vy) * dt;
            b.px += b.vx * dt; b.py += b.vy * dt;
          }
          x = b.px; y = b.py;
        } else {
          if (!b.drag && dt) {
            const loose = Math.min(1, Math.hypot(b.ox, b.oy) / 40);
            b.phase += dt * 2.2;
            let fx = -springK * b.ox - 1.15 * b.vx + Math.sin(b.phase) * 30 * loose;
            let fy = -springK * b.oy - 1.15 * b.vy + Math.cos(b.phase * 0.8) * 22 * loose;
            if (repel) {
              pos.forEach(([qx, qy], j) => {
                if (j === i) return;
                const dx = pos[i][0] - qx, dy = pos[i][1] - qy, d = Math.hypot(dx, dy) || 1;
                if (d < 140) { const f = 260 * repel * (1 - d / 140); fx += (dx / d) * f; fy += (dy / d) * f; }
              });
            }
            b.vx += fx * dt; b.vy += fy * dt;
            b.ox += b.vx * dt; b.oy += b.vy * dt;
          }
          x = bx + b.ox; y = by + b.oy;
        }
        // keep it inside the outer ring, bouncing softly off the edge
        const hw = s.offsetWidth / 2, d = Math.hypot(x, y), max = LIMIT - hw;
        if (d > max) {
          const nx = x / d, ny = y / d;
          x = nx * max; y = ny * max;
          if (!b.gathered) { b.ox = x - bx; b.oy = y - by; }
          const vn = b.vx * nx + b.vy * ny;
          if (vn > 0) { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; }
        }
        // on narrow phones the ring is wider than the screen: keep chips on screen too
        const halfW = innerWidth / 2 - 6 - hw;
        if (!b.gathered && b.ox && Math.abs(x) > halfW && Math.abs(bx) <= halfW) {
          x = Math.sign(x) * halfW; b.ox = x - bx; if (Math.sign(b.vx) === Math.sign(x)) b.vx *= -0.6;
        }
        const lift = b.gathered ? 1 : Math.min(1, Math.hypot(b.ox, b.oy) / 60);
        const scale = (0.78 + (z + 1) * 0.16) * (1 - lift) + 1.08 * lift;
        const tiltDeg = Math.max(-25, Math.min(25, b.vx * 0.05));
        s.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tiltDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        s.style.opacity = Math.max(0.35 + (z + 1) * 0.33, lift).toFixed(2);
        s.style.zIndex = b.gathered ? 7 + b.slot : lift > 0.2 || b.drag ? 6 : z > 0 ? 3 : 0;
      });
    };
    let speed = 1;                                         // slows down while a chip is under the pointer
    sats.forEach((s, i) => {
      const b = body[i];
      s.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") speed = 0.15; });
      s.addEventListener("pointerleave", () => { speed = 1; });
      s.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        s.setPointerCapture?.(e.pointerId);
        b.drag = { x: e.clientX, y: e.clientY, ox: b.ox, oy: b.oy, moved: false, samples: [] };
        if (!b.gathered) { b.vx = b.vy = 0; }
        s.classList.add("is-hot");
      });
      s.addEventListener("pointermove", (e) => {
        if (!b.drag || b.gathered) return;
        const dx = e.clientX - b.drag.x, dy = e.clientY - b.drag.y;
        if (Math.hypot(dx, dy) > 4) b.drag.moved = true;
        b.ox = b.drag.ox + dx; b.oy = b.drag.oy + dy;
        const now = performance.now();
        b.drag.samples.push([e.clientX, e.clientY, now]);
        while (b.drag.samples.length > 2 && now - b.drag.samples[0][2] > 100) b.drag.samples.shift();
        if (!running) place();
      });
      const letGo = () => {
        if (!b.drag) return;
        const sm = b.drag.samples, moved = b.drag.moved;
        b.drag = null;
        if (b.gathered) return;
        if (moved && sm.length > 1) {
          // a throw: it keeps the speed it was thrown with
          const [x0, y0, t0] = sm[0], [x1, y1, t1] = sm[sm.length - 1], dt = Math.max(16, t1 - t0) / 1000;
          b.vx = (x1 - x0) / dt; b.vy = (y1 - y0) / dt;
          clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove("is-hot"), 2200);
          return;
        }
        // a tap: off to the pile in the middle
        clearTimeout(s._t);
        b.px = base[i][0] + b.ox; b.py = base[i][1] + b.oy;
        b.gathered = true; b.slot = gatheredCount++;
        if (gatheredCount === sats.length) {
          clearTimeout(holdTimer);
          holdTimer = setTimeout(release, 1600);         // all stuck together for a moment, then they let go
        }
      };
      s.addEventListener("pointerup", letGo);
      s.addEventListener("pointercancel", letGo);
    });
    const loop = (t) => {
      if (!running) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      if (last) angle += (t - last) * 0.00028 * speed;
      last = t;
      place(dt);
      requestAnimationFrame(loop);
    };
    place();
    if (!reduce) {
      new IntersectionObserver(([e]) => {
        running = e.isIntersecting;
        last = 0;
        if (running) requestAnimationFrame(loop);
      }).observe(orbit);
    }
    // the portrait leans toward the pointer
    const dev = document.querySelector(".dev");
    dev.addEventListener("pointermove", (e) => {
      if (reduce || e.pointerType !== "mouse") return;
      const r = avatar.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      const ny = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      avatar.style.setProperty("--ty", `${(nx * 22).toFixed(2)}deg`);
      avatar.style.setProperty("--tx", `${(-ny * 22).toFixed(2)}deg`);
    });
    dev.addEventListener("pointerleave", () => { avatar.style.setProperty("--tx", "0deg"); avatar.style.setProperty("--ty", "0deg"); });
  }

  /* ================= Services jump to an example on the wheel ================= */
  document.querySelectorAll("[data-goto]").forEach((b) => {
    b.addEventListener("click", () => {
      const i = projects.findIndex((p) => p.key === b.dataset.goto);
      $("work").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      setTimeout(() => goTo(nearest(i), { duration: 1.4 }), reduce ? 0 : 500);
    });
  });

  /* ================= Numbers count up when they appear ================= */
  const counters = [...document.querySelectorAll("[data-count]")];
  if (!reduce && counters.length) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || "";
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 1200);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suf;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: 0.6 });
    counters.forEach((c) => io.observe(c));
  }

  /* ================= Process: the giant numbers fill up one by one ================= */
  const prRow = $("pr-row");
  if (prRow) {
    const steps = [...prRow.querySelectorAll(".pr-step")];
    const setOn = (k) => steps.forEach((s, i) => s.classList.toggle("is-on", i === k));
    const wide = matchMedia("(min-width: 1000px)");
    let cur = 0, timer = null, visible = false, paused = false;
    const cycle = () => {
      clearInterval(timer);
      if (!wide.matches || !visible || reduce) return;
      timer = setInterval(() => { if (!paused && !document.hidden) setOn(cur = (cur + 1) % steps.length); }, 2600);
    };
    // Desktop: all four columns are on screen, so they take turns; hover picks one.
    steps.forEach((s, i) => {
      s.addEventListener("mouseenter", () => { if (wide.matches) { paused = true; setOn(cur = i); } });
      s.addEventListener("mouseleave", () => { paused = false; });
    });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; cycle(); }, { threshold: 0.3 }).observe(prRow);
    // Phones and tablets: the number in the middle of the screen fills as you scroll.
    const mid = new IntersectionObserver((entries) => {
      if (wide.matches) return;
      entries.forEach((e) => { if (e.isIntersecting) setOn(cur = steps.indexOf(e.target)); });
    }, { rootMargin: "-40% 0px -40% 0px" });
    steps.forEach((s) => mid.observe(s));
    wide.addEventListener("change", cycle);
  }

  /* ================= Paint-chip fan: swipe to send the front colour to the back, tap to bring one forward ================= */
  const fan = $("fan");
  if (fan) {
    const chips = [...fan.querySelectorAll(".chip")];
    let order = chips.map((_, i) => i);          // order[k] = chip at place k (last = front)
    const goName = $("fan-go-name");
    const render = () => {
      order.forEach((c, k) => chips[c].style.setProperty("--p", k));
      const front = chips[order[order.length - 1]];
      goName.textContent = front.querySelector(".c-name").textContent;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === front)));
    };
    const fly = (chip) => { fan.classList.add("is-ready"); chip.classList.remove("is-flying"); void chip.offsetWidth; chip.classList.add("is-flying"); };
    const next = (dir) => {
      if (dir > 0) { const f = order.pop(); order.unshift(f); fly(chips[f]); }   // front goes to the back
      else { const b = order.shift(); order.push(b); fly(chips[b]); }          // back comes to the front
      render();
    };
    // a swipe anywhere on the fan flips one colour; a tap brings that colour to the front
    let sx = null, sy = 0, swiped = false;
    const wrap = fan.parentElement;
    wrap.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; swiped = false; });
    wrap.addEventListener("pointermove", (e) => {
      if (sx === null || swiped) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(e.clientY - sy)) { swiped = true; next(dx < 0 ? 1 : -1); }
    });
    addEventListener("pointerup", () => { sx = null; });
    addEventListener("pointercancel", () => { sx = null; });
    chips.forEach((chip, i) => chip.addEventListener("click", () => {
      if (swiped) return;
      const k = order.indexOf(i);
      if (k === order.length - 1) return;
      order.splice(k, 1); order.push(i); fly(chip); render();
    }));
    fan.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); next(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); next(-1); }
    });
    $("fan-go").addEventListener("click", () => {
      const key = chips[order[order.length - 1]].dataset.key;
      const i = projects.findIndex((p) => p.key === key);
      $("work").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      setTimeout(() => goTo(nearest(i), { duration: 1.4 }), reduce ? 0 : 500);
    });
    render();
  }

  /* ================= Manifesto + contact: animate in once ================= */
  document.querySelectorAll(".manifesto, .contact").forEach((sec) => {
    if (reduce) { sec.classList.add("is-in"); return; }
    new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) { sec.classList.add("is-in"); o.disconnect(); }
    }, { threshold: 0.2 }).observe(sec);
  });

  /* ================= Postmark carries today's date ================= */
  const pm = $("pm-date");
  if (pm) {
    const d = new Date();
    pm.innerHTML = `${String(d.getDate()).padStart(2, "0")} ${d.toLocaleString(T.locale, { month: "short" }).replace(".", "").toUpperCase()}<br>${d.getFullYear()}`;
  }
})();

// Language picker: a plain list. With a keyboard, a letter jumps to the next language
// whose name (its own, in English or in the page's language) starts with it.
(() => {
  "use strict";
  const btn = document.getElementById("lang-btn");
  const pop = document.getElementById("lang-pop");
  if (!btn || !pop) return;
  const links = [...pop.querySelectorAll(".lang-list a")];
  const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const names = links.map((a) => a.dataset.names.split("|").map(fold));
  const isLetter = (e) => e.key.length === 1 && /\p{L}/u.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey;

  const jump = (key) => {
    const k = fold(key);
    const from = links.indexOf(document.activeElement);
    for (let step = 1; step <= links.length; step++) {
      const i = (from + step + links.length) % links.length;
      if (names[i].some((n) => n.startsWith(k))) { links[i].focus(); return; }
    }
  };
  const open = (key) => {
    pop.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    if (key) jump(key);
    else (pop.querySelector('[aria-current="page"]') || links[0]).focus({ preventScroll: true });
  };
  const close = (focusBtn = true) => {
    if (pop.hidden) return;
    pop.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    if (focusBtn) btn.focus();
  };

  btn.addEventListener("click", () => (pop.hidden ? open() : close()));
  btn.addEventListener("keydown", (e) => {
    if (isLetter(e)) { e.preventDefault(); open(e.key); }
    else if (e.key === "ArrowDown") { e.preventDefault(); open(); }
  });
  pop.addEventListener("keydown", (e) => {
    const at = links.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); links[Math.min(at + 1, links.length - 1)].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); at <= 0 ? close() : links[at - 1].focus(); }
    else if (isLetter(e)) { e.preventDefault(); jump(e.key); }
  });
  document.addEventListener("pointerdown", (e) => { if (!pop.hidden && !e.target.closest("#lang")) close(false); });
  document.addEventListener("focusin", (e) => { if (!pop.hidden && !e.target.closest("#lang")) close(false); });
})();

// Keep punctuation that follows the struck-out word on the same line ("templates." never breaks before the dot)
(() => {
  const strike = document.querySelector(".mf-title .strike");
  const next = strike?.nextSibling;
  if (!next || next.nodeType !== 3 || !/^[.,;:!?]/.test(next.data)) return;
  const keep = document.createElement("span");
  keep.style.whiteSpace = "nowrap";
  strike.before(keep);
  keep.append(strike, next.data[0]);
  next.data = next.data.slice(1);
})();

// Hall of fame: localised dates, and each frame opens its certificate full size
(() => {
  const view = document.getElementById("fame-view");
  if (!view) return;
  const locale = (window.I18N && window.I18N.locale) || "en-GB";
  const fmt = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  document.querySelectorAll(".fame-plaque time").forEach((t) => { t.textContent = fmt.format(new Date(t.dateTime)); });
  const img = document.getElementById("fame-img");
  const cap = document.getElementById("fame-view-name");
  document.querySelectorAll(".fame-frame").forEach((b) => b.addEventListener("click", () => {
    const item = b.closest(".fame-item");
    const name = item.querySelector("h3").textContent;
    img.src = b.dataset.full;
    img.alt = b.getAttribute("aria-label");
    cap.textContent = `${name} · ${item.querySelector("p").textContent} · ${item.querySelector("time").textContent}`;
    view.showModal();
  }));
  document.getElementById("fame-x").addEventListener("click", () => view.close());
  view.addEventListener("click", (e) => { if (e.target === view) view.close(); });
})();

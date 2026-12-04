// Natan Souza portfolio v3: the wheel, the live view, the clocks.
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const PT = document.documentElement.lang.startsWith("pt");
  const T = PT
    ? { scores: ["Velocidade", "Acessibi\u00adlidade", "Boas práticas"], scoresLabel: "Notas do Google Lighthouse no celular", try: "Ver ao vivo", live: "site ao vivo", locale: "pt-BR" }
    : { scores: ["Speed", "Accessi\u00adbility", "Best practices"], scoresLabel: "Google Lighthouse mobile scores", try: "Try it live", live: "live website", locale: "en-GB" };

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

  const renderMarquee = (p) => {
    const one = `<span>${p.name}</span>`;
    const apply = () => { marquee.innerHTML = one.repeat(4); marquee.classList.remove("is-swapping"); };
    if (reduce || !marquee.innerHTML) return apply();
    marquee.classList.add("is-swapping");
    setTimeout(apply, 300);
  };

  const goTo = (newPos, { silent, duration } = {}) => {
    ring.style.transitionDuration = duration ? `${duration}s` : "";
    if (duration) ring.style.transitionTimingFunction = "cubic-bezier(.12,.78,.16,1)";
    else ring.style.transitionTimingFunction = "";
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
  scene.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
    e.preventDefault();
    const now = performance.now();
    if (now < wheelLock) return;
    wheelLock = now + 450;
    goTo(pos + (e.deltaX > 0 ? 1 : -1));
  }, { passive: false });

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
    if (!p.src) { if (p.site) window.open(p.site, "_blank", "noopener"); return; }
    stopAuto();
    lastFocus = document.activeElement;
    liveScreen.innerHTML = "";
    const f = document.createElement("iframe");
    f.src = p.src;
    f.title = `${p.name}, ${T.live}`;
    if (PT && window.translateLive) {
      // Portuguese page: show the project translated inside the phone (it stays English in its own tab)
      f.style.opacity = "0";
      f.addEventListener("load", async () => {
        try { await window.translateLive(f, p.key); } finally { f.style.opacity = ""; }
      });
    }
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
    ['"Archivo", sans-serif', "#7a5a00", "normal", 850, "118%"],
    ['"Libre Caslon Display", Georgia, serif', "#092a65", "normal", 400, "100%"],
    ['"Fraunces", Georgia, serif', "#a5405f", "italic", 400, "100%"],
    ['"Cormorant Garamond", Georgia, serif', "#1c283a", "italic", 500, "100%"],
    ['"Marcellus", Georgia, serif', "#173a2f", "normal", 400, "100%"],
    ['"Bricolage Grotesque", sans-serif', "#a62c50", "normal", 800, "100%"],
    ['"Fraunces", Georgia, serif', "#a8461a", "normal", 600, "100%"],
    ['"Montserrat", sans-serif', "#08154c", "normal", 800, "100%"],
    ['"Montserrat", sans-serif', "#0b6f7d", "normal", 400, "100%"],
    ['"Plus Jakarta Sans", sans-serif', "#1e7a3e", "normal", 800, "100%"],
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


  /* ================= Developer: skills orbit the avatar in 3D ================= */
  const sats = [...document.querySelectorAll(".sat")];
  const orbit = $("orbit");
  const avatar = $("avatar");
  if (orbit && sats.length) {
    let angle = 0, running = false, last = 0;
    const place = () => {
      const R = orbit.clientWidth * 0.78;
      sats.forEach((s, i) => {
        const a = angle + (i / sats.length) * Math.PI * 2;
        const tilt = i % 2 ? 0.34 : -0.22;                 // two tilted orbits
        const x = Math.cos(a) * R;
        const z = Math.sin(a);
        const y = Math.sin(a) * R * tilt;
        const scale = 0.78 + (z + 1) * 0.16;
        s.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(3)})`;
        s.style.opacity = (0.35 + (z + 1) * 0.33).toFixed(2);
        s.style.zIndex = z > 0 ? 3 : 0;
      });
    };
    let speed = 1;                                         // slows down while a chip is under the pointer
    sats.forEach((s) => {
      s.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") speed = 0.15; });
      s.addEventListener("pointerleave", () => { speed = 1; });
      s.addEventListener("click", () => {
        s.classList.remove("is-sway"); void s.offsetWidth; s.classList.add("is-sway", "is-hot");
        clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove("is-hot"), 1800);
      });
      s.addEventListener("animationend", () => s.classList.remove("is-sway"));
    });
    const loop = (t) => {
      if (!running) return;
      if (last) angle += (t - last) * 0.00028 * speed;
      last = t;
      place();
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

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
    const labels = ["Speed", "Accessi\u00adbility", "Best practices"];
    const scores = p.scores
      ? `<dl class="i-scores" aria-label="Google Lighthouse mobile scores">${labels
          .map((l, k) => `<div style="--v:${p.scores[k]}"><dt>${l}</dt><dd>${p.scores[k]}</dd></div>`).join("")}</dl>`
      : "";
    info.innerHTML =
      `<span class="i-no" aria-hidden="true">${String(current + 1).padStart(2, "0")}</span>` +
      `<div class="i-top">${li.querySelector(".p-meta").outerHTML}</div>` +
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
  let startX = null, startPos = 0, moved = false, samples = [];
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
    ring.style.setProperty("--rot", `${-(startPos - dx / pxPerStep()) * STEP}deg`);
  });
  const endDrag = (e) => {
    if (startX === null) return;
    const x = e.clientX ?? samples[samples.length - 1].x;
    const dx = x - startX;
    startX = null;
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
    const loop = (t) => {
      if (!running) return;
      if (last) angle += (t - last) * 0.00028;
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

  /* ================= Process: the browser builds the site as you scroll ================= */
  const track = $("pr-track");
  if (track) {
    const stepsLi = [...document.querySelectorAll("#pr-steps li")];
    const screens = [...document.querySelectorAll(".scr")];
    const urls = ["notes.txt", "brand-identity.png", "index.html", "yourbusiness.com"];
    const fill = $("pr-fill");
    let shown = -1;
    const onScroll = () => {
      const r = track.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      fill.parentElement.style.setProperty("--p", p.toFixed(3));
      const s = Math.min(3, Math.floor(p * 4 * 0.999));
      if (s === shown) return;
      shown = s;
      stepsLi.forEach((li, i) => li.classList.toggle("is-on", i === s));
      screens.forEach((sc, i) => sc.classList.toggle("is-on", i === s));
      $("br-url").textContent = urls[s];
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    onScroll();
  }

  /* ================= Manifesto: templates flip into real identities ================= */
  const mf = document.querySelector(".manifesto");
  if (mf) {
    const flips = [...mf.querySelectorAll(".flip")];
    flips.forEach((f, i) => {
      f.style.setProperty("--i", i);
      f.addEventListener("click", () => f.classList.toggle("is-tpl"));
      f.addEventListener("mouseenter", (e) => e.pointerType !== "touch" && f.classList.add("is-tpl"));
      f.addEventListener("mouseleave", () => f.classList.remove("is-tpl"));
    });
    if (reduce) mf.classList.add("is-in");
    else new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) { mf.classList.add("is-in"); o.disconnect(); }
    }, { threshold: 0.25 }).observe(mf);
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
  const youCity = youTz.split("/").pop().replace(/_/g, " ");
  const CODES = { London: "LON", "New York": "NYC", "Los Angeles": "LAX", Chicago: "CHI", Toronto: "YTO", Vancouver: "YVR", Sydney: "SYD", Melbourne: "MEL", Lisbon: "LIS", Paris: "PAR", Berlin: "BER", Dublin: "DUB", Madrid: "MAD", Amsterdam: "AMS", "Sao Paulo": "SAO", Cuiaba: "CGB", Denver: "DEN", Phoenix: "PHX", Auckland: "AKL", Zurich: "ZRH", Rome: "ROM" };
  if (youTz !== MY_TZ && $("tk-code")) {
    $("tk-code").textContent = CODES[youCity] || youCity.slice(0, 3).toUpperCase();
    $("clock-you-label").textContent = youCity;
  } else if ($("tk-code")) {
    $("clock-you-label").textContent = "Your city";
  }
  const hands = (face, tz) => {
    if (!face) return;
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(new Date()).map((x) => [x.type, +x.value]));
    face.querySelector(".h").style.setProperty("--a", `${(p.hour % 12) * 30 + p.minute * 0.5}deg`);
    face.querySelector(".m").style.setProperty("--a", `${p.minute * 6 + p.second * 0.1}deg`);
    face.querySelector(".s").style.setProperty("--a", `${p.second * 6}deg`);
  };
  const tick = () => {
    const now = new Date();
    $("clock-me").textContent = fmt(MY_TZ).format(now);
    $("clock-you").textContent = fmt(youTz).format(now);
    const d = (offset(youTz) - offset(MY_TZ)) / 60;
    $("clock-diff").textContent = d === 0 ? "Same time zone" : `You're ${Math.abs(d)}h ${d > 0 ? "ahead" : "behind"}`;
    hands($("face-me"), MY_TZ);
    hands($("face-you"), youTz);
  };
  tick();
  setInterval(tick, 1000);
})();

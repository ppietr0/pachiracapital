/* ============================================================
   PACHIRA CAPITAL — interactions
   ============================================================ */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  /* ---------- hero load reveal (double-rAF + fonts settle to avoid stuck state) ---------- */
  const hero = document.querySelector(".hero");
  function revealHero() {
    if (!hero) return;
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add("loaded")));
  }
  if (document.readyState === "complete") revealHero();
  else window.addEventListener("load", revealHero);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(revealHero);
  setTimeout(revealHero, 1200);

  /* ---------- nav scroll state ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav?.classList.toggle("scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- custom cursor ---------- */
  if (fine) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my;
    window.addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });
    const tick = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      if (dot) { dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`; }
      if (ring) { ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`; }
      requestAnimationFrame(tick);
    };
    tick();

    const hoverables = "a, button, .princ, .act-card, .big-cta, [data-magnetic]";
    document.querySelectorAll(hoverables).forEach((el) => {
      el.addEventListener("mouseenter", () => { ring?.classList.add("hover"); dot?.classList.add("hover"); });
      el.addEventListener("mouseleave", () => { ring?.classList.remove("hover"); dot?.classList.remove("hover"); });
    });
    window.addEventListener("mousedown", () => ring?.classList.add("down"));
    window.addEventListener("mouseup", () => ring?.classList.remove("down"));
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      const strength = parseFloat(el.dataset.magnetic) || 0.3;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = "translate(0,0)"; });
    });
  }

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

  /* ---------- hero parallax (light + emblem) ---------- */
  if (fine && !reduce) {
    const light = document.querySelector(".hero-light");
    const emb = document.querySelector(".hero-bg-emblem");
    hero?.addEventListener("mousemove", (e) => {
      const cx = e.clientX / innerWidth - 0.5;
      const cy = e.clientY / innerHeight - 0.5;
      if (light) light.style.transform = `translate(${e.clientX - light.offsetWidth / 2}px, ${e.clientY - light.offsetHeight / 2}px)`;
      if (emb) emb.style.transform = `translateY(-50%) translate(${cx * -36}px, ${cy * -24}px) rotate(${cx * 6}deg)`;
    });
  }

  /* ---------- scroll parallax for emblem rotation ---------- */
  if (!reduce) {
    const spin = document.querySelectorAll("[data-spin]");
    let ticking = false;
    const applySpin = () => {
      const vh = window.innerHeight;
      spin.forEach((el) => {
        const sp = parseFloat(el.dataset.spin) || 0.02;
        const r = el.getBoundingClientRect();
        const center = r.top + r.height / 2;
        // progress: 0 when the element is centered in the viewport (upright),
        // -1..1 as it travels across — so it stands straight, then rotates as it passes.
        let progress = (center - vh / 2) / vh;
        progress = Math.max(-1, Math.min(1, progress));
        const deg = progress * sp * 1000;
        el.style.transform = (el.dataset.base || "") + ` rotate(${deg}deg)`;
      });
    };
    applySpin();
    window.addEventListener("scroll", () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => { applySpin(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", applySpin, { passive: true });
  }

  /* ---------- marquee (seamless) ---------- */
  if (!reduce) {
    document.querySelectorAll(".marquee-track").forEach((track) => {
      const dir = track.dataset.dir === "rev" ? 1 : -1;
      const speed = parseFloat(track.dataset.speed) || 0.04;
      // duplicate content for seamless loop
      track.innerHTML += track.innerHTML;
      const half = () => track.scrollWidth / 2;
      let pos = dir === 1 ? -half() : 0;
      const run = () => {
        pos += dir * speed * 16;
        const h = half();
        if (dir === -1 && pos <= -h) pos += h;
        if (dir === 1 && pos >= 0) pos -= h;
        track.style.transform = `translateX(${pos}px)`;
        requestAnimationFrame(run);
      };
      run();
    });
  }

  /* ---------- subtle counter for figures ---------- */
  const animNum = (el) => {
    const target = el.dataset.count;
    if (!target) return;
    const num = parseFloat(target.replace(/[^\d.]/g, ""));
    if (isNaN(num)) return;
    const suffix = target.replace(/[\d.,\s]/g, "");
    const prefix = (target.match(/^[^\d]*/) || [""])[0].replace(suffix, "");
    let start = null; const dur = 1400;
    const tick = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(num * eased);
      el.textContent = prefix + val + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const numIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { animNum(en.target); numIO.unobserve(en.target); } });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach((el) => numIO.observe(el));

})();

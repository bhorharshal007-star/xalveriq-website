// UR-Notes page effects: floating letters, word reveal, particle helix background, menu
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- announcement + nav ----------
  $("#announce-x").addEventListener("click", () => { $("#announce").hidden = true; });
  const nav = $("#nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 8), { passive: true });

  const menu = $("#menu"), menuBtn = $("#menu-btn");
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.querySelector("span").textContent = open ? "close" : "menu";
    document.body.style.overflow = open ? "hidden" : "";
  }
  menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });

  // ---------- split text into letters that float in ----------
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    let i = 0;
    el.innerHTML = text.split(" ").map((word) =>
      `<span class="wd" aria-hidden="true">${[...word].map((ch) => `<span class="ch" style="--i:${i++}">${ch}</span>`).join("")}</span>`
    ).join(" ");
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("lit"); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  document.querySelectorAll("[data-split]").forEach((el) => {
    if (el.closest(".hero")) requestAnimationFrame(() => el.classList.add("lit"));
    else io.observe(el);
  });

  // hero letters lift away from the cursor, like they have no gravity
  const heroLetters = [...document.querySelectorAll(".float-head .ch")];
  const hero = $(".hero");
  let mx = -9999, my = -9999, raf = 0;
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(lift); });
    hero.addEventListener("pointerleave", () => { mx = my = -9999; if (!raf) raf = requestAnimationFrame(lift); });
  }
  function lift() {
    raf = 0;
    heroLetters.forEach((c) => {
      const r = c.getBoundingClientRect();
      const dx = r.left + r.width / 2 - mx, dy = r.top + r.height / 2 - my;
      const d = Math.hypot(dx, dy), k = Math.max(0, 1 - d / 160);
      c.style.setProperty("--lx", `${(dx / (d || 1)) * k * 14}px`);
      c.style.setProperty("--ly", `${(dy / (d || 1)) * k * 14 - k * 10}px`);
      c.style.setProperty("--lr", `${(dx > 0 ? 1 : -1) * k * 10}deg`);
    });
  }

  // ---------- statement: words light up while scrolling ----------
  const st = $("#statement");
  st.innerHTML = st.textContent.trim().split(/\s+/).map((w, k) => `<span class="w" style="--k:${k}">${w}</span>`).join(" ");
  const words = [...st.querySelectorAll(".w")];
  function paintWords() {
    const r = st.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.9 - r.top) / (r.height + innerHeight * 0.3)));
    const n = Math.round(p * words.length);
    words.forEach((w, k) => w.classList.toggle("on", k < n));
  }
  addEventListener("scroll", paintWords, { passive: true });
  paintWords();

  // ---------- typed rotating subjects ----------
  const roles = ["Cell Biology", "Genetics", "Microbiology", "Enzymology", "Immunology", "Bioinformatics", "Drug Design"];
  const roleEl = $("#typed-role");
  if (roleEl) {
    let r = 0, c = 0, del = false;
    (function roleLoop() {
      const word = roles[r];
      roleEl.textContent = word.slice(0, c);
      let wait = del ? 35 : 70;
      if (!del && c === word.length) { del = true; wait = 1600; }
      else if (del && c === 0) { del = false; r = (r + 1) % roles.length; wait = 300; }
      c += del ? -1 : 1;
      setTimeout(roleLoop, reduce ? 2000 : wait);
    })();
  }

  // ---------- particle DNA helix + dotted wave field (hero background) ----------
  const cv = $("#helix"), ctx = cv.getContext("2d");
  let W = 0, H = 0, t = 0, running = !reduce;
  const stops = [[59, 130, 246], [139, 92, 246], [236, 72, 153], [245, 158, 11]];
  function colorAt(u) {
    u = Math.min(1, Math.max(0, u));
    const p = u * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(p)), f = p - i;
    const a = stops[i], b = stops[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    const narrow = W < 700;

    // dotted wave field along the bottom
    const cols = narrow ? 34 : 70, rows = narrow ? 9 : 12;
    const top = H * (narrow ? 0.72 : 0.66);
    for (let j = 0; j < rows; j++) {
      const depth = j / (rows - 1);
      for (let i = 0; i <= cols; i++) {
        const u = i / cols;
        const x = u * W;
        const y = top + depth * (H - top) * 0.92 + Math.sin(u * 9 + t * 1.6 + j * 0.55) * (6 + depth * 10);
        const [R, G, B] = colorAt(u);
        ctx.fillStyle = `rgba(${R | 0},${G | 0},${B | 0},${0.12 + depth * 0.4})`;
        ctx.beginPath(); ctx.arc(x, y, 0.8 + depth * 1.6, 0, 6.283); ctx.fill();
      }
    }

    // double helix drifting backwards behind the headline
    const cy = H * (narrow ? 0.62 : 0.58), len = W * 1.15, amp = Math.min(H * 0.13, 95);
    const N = narrow ? 90 : 150, turns = narrow ? 2.2 : 3.2;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, x = W / 2 - len / 2 + u * len, ph = u * turns * 6.283 + t;
      for (let s = 0; s < 2; s++) {
        const a = ph + s * Math.PI;
        pts.push({ x, y: cy + Math.sin(a) * amp, z: Math.cos(a), u });
      }
      if (i % 5 === 0) {
        const y1 = cy + Math.sin(ph) * amp, y2 = cy + Math.sin(ph + Math.PI) * amp;
        for (let k = 1; k < 7; k++) {
          const f = k / 7;
          pts.push({ x, y: y1 + (y2 - y1) * f, z: Math.cos(ph) * (1 - f) + Math.cos(ph + Math.PI) * f - 0.4, u, rung: true });
        }
      }
    }
    pts.sort((a, b) => a.z - b.z);
    for (const p of pts) {
      const [R, G, B] = colorAt(p.u);
      const depth = (p.z + 1) / 2;
      const rad = p.rung ? 0.9 + depth * 0.8 : 1.3 + depth * 2.2;
      const alpha = (p.rung ? 0.18 + depth * 0.3 : 0.25 + depth * 0.55);
      ctx.fillStyle = `rgba(${R | 0},${G | 0},${B | 0},${alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 6.283); ctx.fill();
    }
    if (running) t -= 0.011; // plays "backwards"
    requestAnimationFrame(frame);
  }
  size(); addEventListener("resize", size);
  requestAnimationFrame(frame);
  const toggle = $("#helix-toggle");
  function paintToggle() {
    toggle.querySelector("span").textContent = running ? "pause" : "play_arrow";
    toggle.setAttribute("aria-label", running ? "Pause animation" : "Play animation");
  }
  toggle.addEventListener("click", () => { running = !running; paintToggle(); });
  paintToggle();
})();

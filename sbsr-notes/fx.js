// UR-Notes page effects: typing, word reveal, particle helix, menu, carousel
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

  // ---------- typed hero headline ----------
  const head = $(".type-head");
  const full = head.dataset.type;
  const typed = head.querySelector(".typed");
  head.setAttribute("aria-label", full);
  if (reduce) typed.textContent = full;
  else {
    let i = 0;
    (function step() {
      typed.textContent = full.slice(0, ++i);
      if (i < full.length) setTimeout(step, full[i - 1] === " " ? 70 : 38 + Math.random() * 40);
    })();
  }

  // ---------- typed rotating roles ----------
  const roles = ["Cell Biology", "Genetics", "Microbiology", "Enzymology", "Immunology", "Bioinformatics", "Drug Design"];
  const roleEl = $("#typed-role");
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

  // ---------- statement: words light up while scrolling ----------
  const st = $("#statement");
  st.innerHTML = st.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
  const words = [...st.querySelectorAll(".w")];
  function paintWords() {
    const r = st.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const n = Math.round(p * words.length);
    words.forEach((w, k) => w.classList.toggle("on", k < n));
  }
  addEventListener("scroll", paintWords, { passive: true });
  paintWords();

  // ---------- buttons that open a year ----------
  document.querySelectorAll("[data-open]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const card = document.querySelector(`.year-card[data-year="${a.dataset.open}"]`);
      if (card) card.click();
    }));

  // ---------- carousel arrows ----------
  const row = $("#lab-row");
  const by = () => row.querySelector(".lab-card").offsetWidth + 20;
  $("#lab-prev").addEventListener("click", () => row.scrollBy({ left: -by(), behavior: "smooth" }));
  $("#lab-next").addEventListener("click", () => row.scrollBy({ left: by(), behavior: "smooth" }));

  // ---------- particle DNA helix ----------
  const cv = $("#helix"), ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, t = 0, running = !reduce;
  const stars = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), a: Math.random() * .5 + .1, s: Math.random() * 1.2 + .3 }));
  const stops = [[59, 130, 246], [139, 92, 246], [236, 72, 153], [245, 158, 11]];
  function colorAt(u) {
    const p = u * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(p)), f = p - i;
    const a = stops[i], b = stops[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      ctx.fillStyle = `rgba(255,255,255,${s.a * (0.6 + 0.4 * Math.sin(t * 2 + s.x * 20))})`;
      ctx.fillRect(s.x * W, s.y * H, s.s, s.s);
    }
    const narrow = W < 640, cx = W / 2, cy = H * (narrow ? 0.36 : 0.46), len = W * 0.78, amp = Math.min(H * (narrow ? 0.18 : 0.24), 140);
    const N = 150, turns = 2.6;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, x = cx - len / 2 + u * len, ph = u * turns * Math.PI * 2 + t;
      for (let s = 0; s < 2; s++) {
        const a = ph + s * Math.PI, y = cy + Math.sin(a) * amp, z = Math.cos(a);
        pts.push({ x, y, z, u });
      }
      if (i % 5 === 0) {
        const y1 = cy + Math.sin(ph) * amp, y2 = cy + Math.sin(ph + Math.PI) * amp;
        for (let k = 1; k < 8; k++) {
          const f = k / 8;
          pts.push({ x, y: y1 + (y2 - y1) * f, z: Math.cos(ph) * (1 - f) + Math.cos(ph + Math.PI) * f - .4, u, rung: true });
        }
      }
    }
    pts.sort((a, b) => a.z - b.z);
    for (const p of pts) {
      const [R, G, B] = colorAt(p.u);
      const depth = (p.z + 1) / 2;
      const rad = p.rung ? 1.1 + depth * 0.9 : 1.6 + depth * 2.6;
      const alpha = p.rung ? 0.25 + depth * 0.45 : 0.35 + depth * 0.65;
      ctx.fillStyle = `rgba(${R | 0},${G | 0},${B | 0},${alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
    }
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, len * 0.6);
    g.addColorStop(0, "rgba(139,92,246,0.10)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (running) t += 0.012;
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

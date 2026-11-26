(function () {
  "use strict";

  const data = window.SBSR;
  const S = 'fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';

  // Small white line icons for the subject chips
  const ICONS = {
    atom:     `<ellipse cx="16" cy="16" rx="12" ry="5" ${S}/><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(60 16 16)" ${S}/><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(-60 16 16)" ${S}/><circle cx="16" cy="16" r="2.2" fill="#fff"/>`,
    gear:     `<circle cx="16" cy="16" r="4.5" ${S}/><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8" ${S}/>`,
    flask:    `<path d="M12 4h8M13 4v9L6 25a2.5 2.5 0 0 0 2.2 3.8h15.6A2.5 2.5 0 0 0 26 25l-7-12V4" ${S}/><path d="M9.5 20h13" ${S}/>`,
    chart:    `<path d="M5 27h22M8 27V17M14 27V9M20 27v-7M26 27V13" ${S}/>`,
    microbe:  `<ellipse cx="16" cy="16" rx="11" ry="7" transform="rotate(-25 16 16)" ${S}/><circle cx="13" cy="15" r="1.8" fill="#fff"/><circle cx="19" cy="18" r="1.4" fill="#fff"/><path d="M5 22 2 25M27 10l3-3M9 7 7 4M24 25l2 3" ${S}/>`,
    bolt:     `<path d="M18 3 7 18h8l-2 11 12-16h-8Z" ${S}/>`,
    code:     `<path d="m11 9-7 7 7 7M21 9l7 7-7 7M18 6l-4 20" ${S}/>`,
    dna:      `<path d="M9 3c0 9 14 9 14 18v8M23 3c0 9-14 9-14 18v8" ${S}/><path d="M11 9h10M11 23h10M12.5 16h7" ${S}/>`,
    cell:     `<path d="M16 4c7 0 12 5 12 12s-5 12-12 12S4 22 4 15 9 4 16 4Z" ${S}/><circle cx="17" cy="16" r="4.5" ${S}/><circle cx="9" cy="11" r="1.3" fill="#fff"/><circle cx="10" cy="22" r="1.3" fill="#fff"/>`,
    molecule: `<circle cx="8" cy="9" r="3.5" ${S}/><circle cx="24" cy="9" r="3.5" ${S}/><circle cx="16" cy="23" r="4" ${S}/><path d="M11 11l3 9M21 11l-3 9M11.5 9h9" ${S}/>`,
    chat:     `<path d="M5 7h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 5v-5H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" ${S}/><path d="M9 13h10M9 17h6" ${S}/>`,
    sigma:    `<path d="M24 6H8l9 10-9 10h16" ${S}/>`,
    heart:    `<path d="M16 27S4 20 4 12a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 15-12 15Z" ${S}/><path d="M7 16h5l2-4 3 7 2-3h5" ${S}/>`,
    scissors: `<circle cx="8" cy="9" r="4" ${S}/><circle cx="8" cy="23" r="4" ${S}/><path d="M11 11l17 13M11 21 28 8" ${S}/>`,
    database: `<ellipse cx="16" cy="7" rx="10" ry="3.5" ${S}/><path d="M6 7v18c0 2 4.5 3.5 10 3.5s10-1.5 10-3.5V7M6 13c0 2 4.5 3.5 10 3.5S26 15 26 13M6 19c0 2 4.5 3.5 10 3.5S26 21 26 19" ${S}/>`,
    shield:   `<path d="M16 3 5 7v8c0 7 5 12 11 14 6-2 11-7 11-14V7Z" ${S}/><path d="m11 16 4 4 7-8" ${S}/>`,
    pill:     `<rect x="3" y="11" width="26" height="10" rx="5" transform="rotate(-35 16 16)" ${S}/><path d="m13 10 6 12" ${S}/>`,
    coin:     `<circle cx="16" cy="16" r="12" ${S}/><path d="M11 10h10M11 15h10M11 10c6 0 6 5 0 5l8 8" ${S}/>`,
    leaf:     `<path d="M6 26C6 13 14 6 27 5c0 13-7 21-20 21Z" ${S}/><path d="M6 26 18 14" ${S}/>`
  };
  const COLORS = ["bg-coral", "bg-teal", "bg-violet", "bg-mustard", "bg-sky"];
  const DRIVE_LOGO = `<svg class="s-drive" viewBox="0 0 87.3 78" aria-hidden="true"><path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/><path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47"/><path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335"/><path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/><path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/><path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/></svg>`;

  const $ = (s) => document.querySelector(s);
  const panel = $("#subjects");
  const grid = $("#subject-grid");
  const tabs = $("#sem-tabs");
  let current = null;

  // ---------- WhatsApp links ----------
  $("#wa-fy").href = data.whatsapp.fy;
  $("#wa-sy").href = data.whatsapp.sy;

  // ---------- toast ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
  }

  // ---------- render subjects ----------
  function renderSemester(year, semIndex) {
    const sem = data.years[year].semesters[semIndex];
    tabs.querySelectorAll(".sem-tab").forEach((b, i) =>
      b.setAttribute("aria-selected", String(i === semIndex)));

    grid.innerHTML = "";
    sem.subjects.forEach((sub, i) => {
      const hasLink = Boolean(sub.drive && sub.drive.trim());
      const el = document.createElement(hasLink ? "a" : "button");
      el.className = "subject";
      el.style.setProperty("--n", i);
      if (hasLink) {
        el.href = sub.drive.trim();
        el.target = "_blank";
        el.rel = "noopener";
      } else {
        el.type = "button";
        el.addEventListener("click", () =>
          toast(`${sub.name}: Google Drive link coming soon. Ask in the WhatsApp group!`));
      }
      const color = COLORS[(i + semIndex * 2) % COLORS.length];
      const icon = ICONS[sub.icon] || ICONS.flask;
      const art = sub.ms
        ? `<span class="s-icon ${color}"><span class="material-symbols-outlined" aria-hidden="true">${sub.ms}</span></span>`
        : `<span class="s-icon ${color}"><svg viewBox="0 0 32 32" aria-hidden="true">${icon}</svg></span>`;
      el.innerHTML = `
        ${art}
        <span class="s-text">
          <span class="s-code"></span>
          <span class="s-name"></span>
          <span class="s-status ${hasLink ? "live" : "soon"}">${DRIVE_LOGO}${hasLink ? "Open in Google Drive" : "Drive link coming soon"}</span>
          <span class="s-topics"></span>
        </span>
        <span class="s-arrow" aria-hidden="true">${hasLink ? "↗" : "⋯"}</span>`;
      el.querySelector(".s-name").textContent = sub.name;
      const codeEl = el.querySelector(".s-code");
      if (sub.code) codeEl.textContent = sub.code; else codeEl.remove();
      const tWrap = el.querySelector(".s-topics");
      (sub.topics || []).forEach((t, k) => {
        const c = document.createElement("span");
        c.className = "s-topic";
        c.style.setProperty("--k", k);
        c.textContent = t;
        tWrap.appendChild(c);
      });
      if (!tWrap.children.length) tWrap.remove();
      grid.appendChild(el);
    });
  }

  function openYear(year) {
    const y = data.years[year];
    current = year;
    document.querySelectorAll(".year-card").forEach((c) =>
      c.classList.toggle("active", c.dataset.year === year));

    $("#subjects-tag").textContent = y.short;
    $("#subjects-title").textContent = `${y.title} subjects`;

    tabs.innerHTML = "";
    y.semesters.forEach((sem, i) => {
      const b = document.createElement("button");
      b.className = "sem-tab";
      b.type = "button";
      b.setAttribute("role", "tab");
      b.textContent = sem.name;
      b.addEventListener("click", () => renderSemester(year, i));
      tabs.appendChild(b);
    });
    renderSemester(year, 0);

    panel.hidden = false;
    panel.classList.remove("show");
    void panel.offsetWidth; // restart animation
    panel.classList.add("show");
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${year}`);
  }

  // ---------- TY modal ----------
  const modal = $("#ty-modal");
  function openModal() {
    modal.hidden = false;
    modal.querySelector(".modal-x").focus();
  }
  function closeModal() { modal.hidden = true; }
  modal.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  // ---------- year cards ----------
  document.querySelectorAll(".year-card").forEach((card) => {
    card.addEventListener("click", () => {
      const y = card.dataset.year;
      if (y === "ty") return openModal();
      openYear(y);
    });
  });

  // deep links: site.com/#fy or #sy opens that year
  const hash = location.hash.replace("#", "");
  if (data.years[hash]) openYear(hash);
  else if (hash === "ty") openModal();

  // ---------- scroll reveal ----------
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  // hero shows straight away; everything shows after 2.5s no matter what
  requestAnimationFrame(() =>
    document.querySelectorAll(".hero .reveal").forEach((el) => el.classList.add("in")));
  setTimeout(() =>
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in")), 2500);
})();

// ---------- doodle slideshow ----------
(function () {
  "use strict";
  const slider = document.getElementById("slider");
  if (!slider) return;
  const slides = [...slider.querySelectorAll(".slide")];
  const dots = document.getElementById("slide-dots");
  let i = 0, timer;

  slides.forEach((_, k) => {
    const d = document.createElement("button");
    d.type = "button";
    d.setAttribute("aria-label", `Slide ${k + 1}`);
    d.addEventListener("click", () => { go(k); restart(); });
    dots.appendChild(d);
  });

  function go(n) {
    const next = (n + slides.length) % slides.length;
    if (next === i && slides[i].classList.contains("is-on")) { paint(); return; }
    slides[i].classList.remove("is-on");
    slides[i].classList.add("is-off");
    const prev = slides[i];
    setTimeout(() => prev.classList.remove("is-off"), 500);
    i = next;
    slides[i].classList.add("is-on");
    paint();
  }
  function paint() {
    [...dots.children].forEach((d, k) => d.setAttribute("aria-current", String(k === i)));
  }
  function restart() { clearInterval(timer); timer = setInterval(() => go(i + 1), 4500); }

  document.getElementById("slide-prev").addEventListener("click", () => { go(i - 1); restart(); });
  document.getElementById("slide-next").addEventListener("click", () => { go(i + 1); restart(); });
  slider.addEventListener("mouseenter", () => clearInterval(timer));
  slider.addEventListener("mouseleave", restart);
  paint();
  restart();
})();

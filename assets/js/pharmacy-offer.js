(() => {
  const x = window.XQ, p = x.ph;
  const el = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  let state = x.stateFromLocation();
  const refresh = x.setupDraft(() => state, patch => {
    if (patch.type && patch.type !== state.type) {
      state.type = patch.type;
      if (state.plan !== 'enterprise') state.plan = patch.type === 'hospital' ? 'pro-plus' : 'basic';
      change(patch.type === 'hospital' ? 'Hospital website selected' : 'Medical store website selected');
    } else if (patch.plan && patch.plan !== state.plan) {
      state.plan = patch.plan;
      state.type = p.plans[patch.plan].type;
      change(p.plans[patch.plan].name);
    } else if (typeof patch.maintenance === 'boolean') {
      state.maintenance = patch.maintenance;
      change('Managed assistance ' + (state.maintenance ? 'added' : 'removed'));
    } else if (patch.toggleModule) {
      toggleModule(patch.toggleModule);
    }
  });
  const typeButtons = all('[data-choose-type]');
  const modules = all('[data-module]');
  const changes = all('[data-plan]');
  const selected = () => [...state.requests, ...state.addons];
  const oldAnchor = /^#(?:plan-)?(starter|standard|managed|dfy|hospital|professional)$/i;
  const fmt = (n, fromOnly) => (fromOnly ? 'From ' : '') + p.money(n);

  function draw(message = '') {
    const q = p.quote(state);
    const hasError = !q;
    for (const id of ['legacy', 'choose']) {
      const node = el(id);
      if (!node) continue;
      node.hidden = !hasError;
      node.setAttribute('aria-hidden', String(!hasError));
    }
    el('totals').hidden = hasError;
    el('totals').setAttribute('aria-hidden', String(hasError));
    if (el('edits')) el('edits').checked = state.maintenance;
    changes.forEach(button => {
      const id = button.dataset.plan;
      const active = !hasError && state.plan === id;
      const plan = p.plans[id];
      button.closest('article').classList.toggle('selected', active);
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? 'Selected · ' + plan.shortName + ' ↓' : plan.cta;
    });
    modules.forEach(button => {
      const id = button.dataset.module;
      const name = p.catalogue.find(m => m.id === id).name;
      const active = selected().includes(id);
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? '✓' : '+';
      button.setAttribute('aria-label', (active ? 'Remove ' : 'Add ') + name);
    });
    refresh();
    if (!q) {
      el('announce').textContent = message + ' Choose a current plan for a new estimate.';
      return;
    }
    const plan = p.plans[state.plan];
    const typeLabel = state.type === 'hospital' ? 'Hospital website' : 'Medical store website';
    el('selection').textContent = plan.name + ' · ' + typeLabel;
    el('estimate-heading').textContent = q.fromOnly ? 'Starting estimate' : 'Your estimate';
    el('first-label').textContent = q.fromOnly ? 'First year (from)' : 'First-year total';
    el('first-cost').textContent = fmt(q.firstYear, q.fromOnly);
    el('first-sub').textContent = fmt(q.setup, q.fromOnly) + ' setup + ' + fmt(q.annual, q.fromOnly) + '/yr';
    if (el('year2-cost')) el('year2-cost').textContent = fmt(q.year2, q.fromOnly) + '/yr';
    if (el('care-sub')) el('care-sub').textContent = state.maintenance ? '+ ₹1,000/mo optional edits' : 'Annual renewal';
    if (el('plan-note')) {
      const show = state.plan === 'basic' || q.fromOnly;
      el('plan-note').hidden = !show;
      el('plan-note').textContent = state.plan === 'basic'
        ? p.subdomainNote
        : q.fromOnly
          ? 'Final quote confirmed after scope review.'
          : '';
    }
    const rows = [
      ['One-time setup', fmt(q.setup, q.fromOnly)],
      ['Year 1 subscription', fmt(q.annual, q.fromOnly)],
      ['50% to start (after quote)', fmt(q.advance, q.fromOnly)],
      ['50% before launch', fmt(q.balance, q.fromOnly)],
      ['From year 2', fmt(q.year2, q.fromOnly) + '/year'],
      ...(state.maintenance ? [['Optional managed edits (separate)', p.money(p.maintenance) + '/month']] : [])
    ];
    el('line-items').replaceChildren(...rows.map(([label, val]) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = val;
      row.append(dt, dd);
      return row;
    }));
    el('pending').replaceChildren(...q.pending.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
    el('remove').replaceChildren(...selected().map(id => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = '× ' + p.catalogue.find(m => m.id === id).name;
      b.onclick = () => {
        toggleModule(id);
        (el('remove').firstElementChild || el('download')).focus();
      };
      return b;
    }));
    if (el('request')) el('request').href = '#contact';
    if (message) el('announce').textContent = message + '. ' + fmt(q.firstYear, q.fromOnly) + ' first year.';
  }

  function change(message) {
    const params = p.encode(state);
    state = p.parse(params);
    const hash = oldAnchor.test(location.hash) ? '#pricing' : location.hash;
    history.pushState(null, '', '?' + params + hash);
    draw(message);
  }

  function toggleModule(id) {
    const key = p.confirmed(id) ? 'addons' : 'requests';
    const active = state[key].includes(id);
    state[key] = active ? state[key].filter(v => v !== id) : [...state[key], id];
    change(p.catalogue.find(m => m.id === id).name + (active ? ' removed' : ' added'));
  }

  function goContact() {
    const target = el('contact');
    if (target) {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      setTimeout(() => document.querySelector('#ph-form input[name="business"]')?.focus({ preventScroll: true }), 450);
    }
  }

  typeButtons.forEach(btn => {
    btn.onclick = () => {
      state.type = btn.dataset.chooseType;
      if (btn.dataset.choosePlan) state.plan = btn.dataset.choosePlan;
      else if (state.type === 'hospital' && state.plan === 'basic') state.plan = 'pro-plus';
      change(state.type === 'hospital' ? 'Hospital website selected' : 'Medical store website selected');
      goContact();
    };
  });

  // Selecting any plan updates the estimate and smoothly jumps straight to the WhatsApp form
  changes.forEach(b => {
    b.onclick = () => {
      state.plan = b.dataset.plan;
      state.type = p.plans[state.plan].type;
      change(p.plans[state.plan].name);
      x.measure('pharmacy_plan_view', state.plan);
      goContact();
    };
  });

  if (el('edits')) {
    el('edits').onchange = event => {
      state.maintenance = event.target.checked;
      change('Managed edits ' + (state.maintenance ? 'added' : 'removed'));
    };
  }
  modules.forEach(b => { b.onclick = () => toggleModule(b.dataset.module); });

  el('download').onclick = () => x.download('Xalveriq-' + state.plan + '-estimate.html', x.estimate(state), 'text/html');
  el('print').onclick = () => {
    const frame = document.createElement('iframe');
    frame.title = 'Printable estimate';
    frame.style.cssText = 'position:fixed;width:1px;height:1px;bottom:0;border:0';
    frame.onload = () => {
      frame.contentWindow.onafterprint = () => setTimeout(() => frame.remove(), 500);
      frame.contentWindow.print();
    };
    frame.srcdoc = x.estimate(state);
    document.body.append(frame);
  };

  // Screenshot tour. Reduced motion uses manual steps only.
  const slider = el('hero-slider');
  if (slider) {
    const slides = all('.hs-slide');
    let idx=0;
    const go = n => {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => { s.classList.toggle('active', i === idx); s.setAttribute('aria-hidden',String(i !== idx)); });
    };
    go(0);
    slider.onclick=()=>go(idx+1);
    slider.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft','Enter',' '].includes(e.key))return;
      e.preventDefault();
      go(idx+(e.key==='ArrowLeft'?-1:1));
    };
  }

  function restore() {
    state = x.stateFromLocation();
    draw();
    if (oldAnchor.test(location.hash)) el('pricing').scrollIntoView();
    const alias = { '#why': '#templates', '#type': '#templates', '#hospital-templates': '#templates', '#demo': '#hero-slider', '#trust': '#faq', '#plans': '#pricing' };
    if (alias[location.hash]) document.querySelector(alias[location.hash])?.scrollIntoView();
    if (!state.plan && location.hash === '#contact') el('ph-summary').textContent = el('legacy').textContent;
  }
  addEventListener('popstate', restore);
  addEventListener('pageshow', restore);
  document.documentElement.classList.add('ph-ready');
  restore();
  el('yr').textContent = new Date().getFullYear();

  const reveals = all('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const revObs = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); }
      }
    }, { threshold: 0.06 });
    reveals.forEach(r => revObs.observe(r));
  } else {
    reveals.forEach(r => r.classList.add('in'));
  }
})();

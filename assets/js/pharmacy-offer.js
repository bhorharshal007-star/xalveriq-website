(() => {
  const x = window.XQ, p = x.ph;
  const el = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  let state = x.stateFromLocation();
  const refresh = x.setupDraft(() => state);
  const tabs = [el('retail'),el('hospital')];
  const modules = all('[data-module]');
  const changes = all('[data-plan]');
  const selected = () => [...state.requests,...state.addons];
  const oldAnchor = /^#(?:plan-)?(starter|standard|managed|dfy|hospital)$/i;
  function draw(message = '') {
    const q = p.quote(state);
    el('legacy').hidden = el('choose').hidden = !!q;
    el('totals').hidden = !q;
    tabs.forEach(tab => {
      const active = state.type === tab.id;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      el(tab.id+'-info').hidden = !active;
    });
    el('edits').checked = state.maintenance;
    el('disclosure').checked = state.disclosure;
    el('review').textContent = state.disclosure && state.plan !== 'enterprise'
      ? 'Review required. Only Enterprise includes PTR/PTC publication. Your price has not changed.' : '';
    changes.forEach(button => {
      const id = button.dataset.plan, active = state.plan === id;
      button.closest('article').classList.toggle('selected',active);
      button.setAttribute('aria-pressed',String(active));
      button.textContent = (active ? 'Selected · ' : 'Choose ') + p.plans[id].name;
    });
    modules.forEach(button => {
      const id = button.dataset.module;
      const name = p.catalogue.find(m => m.id === id).name;
      const active = selected().includes(id);
      button.setAttribute('aria-pressed',String(active));
      button.textContent = active ? 'Remove ' + (p.confirmed(id) ? 'add-on' : 'request') : button.dataset.original;
      button.setAttribute('aria-label',button.textContent + ' · ' + name);
    });
    refresh();
    if (!q) {
      el('announce').textContent = message + ' Choose a current plan for a new estimate.';
      return;
    }
    const type = state.type === 'hospital' ? 'Hospital' : 'Retail';
    el('selection').textContent = p.plans[state.plan].name + ' · ' + type + ' pharmacy';
    el('first-cost').textContent = p.money(q.initial);
    el('next-cost').textContent = p.money(q.monthly);
    el('care-note').textContent = state.maintenance ? 'With managed edits' : 'Self-service';
    const rows = [
      ['One-time setup',q.setup],['Plan per month',p.plans[state.plan].monthly],
      ...(state.maintenance ? [['Managed edits per month',p.maintenance]] : []),
      ...state.addons.map(id=>[p.catalogue.find(m=>m.id===id).name+' per month',p.fees[id].monthly]),
      ['12-month example including setup',q.twelve]
    ];
    el('line-items').replaceChildren(...rows.map(([label,n])=>{
      const row = document.createElement('div');
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = p.money(n);
      row.append(dt,dd);
      return row;
    }));
    el('pending').replaceChildren(...q.pending.map(text=>{
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
    el('remove').replaceChildren(...selected().map(id=>{
      const b = document.createElement('button');
      b.textContent = 'Remove · ' + p.catalogue.find(m=>m.id===id).name;
      b.onclick = () => {
        toggleModule(id);
        (el('remove').firstElementChild || el('download')).focus();
      };
      return b;
    }));
    for (const [id,need] of [['request','quote'],['meet','demo']]) {
      el(id).href = '/?industry=pharmacy&need=' + need + '&' + p.encode(state) + '#contact';
    }
    if (message) el('announce').textContent = message + '. ' + p.money(q.initial) + ' initially, ' + p.money(q.monthly) + ' monthly.';
  }
  function change(message) {
    const params = p.encode(state);
    state = p.parse(params);
    const hash = oldAnchor.test(location.hash) ? '#pricing' : location.hash;
    history.pushState(null,'','?' + params + hash);
    draw(message);
  }
  function toggleModule(id) {
    const key = p.confirmed(id) ? 'addons' : 'requests';
    const active = state[key].includes(id);
    state[key] = active ? state[key].filter(v => v !== id) : [...state[key],id];
    change(p.catalogue.find(m=>m.id===id).name + (active ? ' removed' : ' added for ' + (key === 'addons' ? 'estimate' : 'discussion')));
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => { if (tab.id !== state.type) { state.type = tab.id; change(tab.textContent); } };
    tab.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = tabs[event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1-i];
      next.focus();
      next.click();
    };
  });
  changes.forEach(b => {
    b.onclick = () => {
      state.plan = b.dataset.plan;
      change(p.plans[state.plan].name);
      x.measure('pharmacy_plan_view',state.plan);
    };
  });
  el('edits').onchange = event => {
    state.maintenance = event.target.checked;
    change('Managed edits ' + (state.maintenance ? 'added' : 'removed'));
  };
  el('disclosure').onchange = event => {
    state.disclosure = event.target.checked;
    change('Disclosure requirement updated');
  };
  modules.forEach(b => { b.dataset.original = b.textContent; b.onclick = () => toggleModule(b.dataset.module); });
  const groups = all('[data-group]');
  const filters = p.categories.map((label,i) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = () => {
      groups.forEach((g,j) => { g.hidden = i !== j; filters[j].setAttribute('aria-pressed',String(i===j)); });
    };
    document.querySelector('.filters').append(b);
    return b;
  });
  filters[0].click();
  el('download').onclick = () => x.download('Xalveriq-'+state.plan+'-estimate.html',x.estimate(state),'text/html');
  el('print').onclick = () => {
    const frame = document.createElement('iframe');
    frame.title = 'Printable estimate';
    frame.style.cssText = 'position:fixed;width:1px;height:1px;bottom:0;border:0';
    frame.onload = () => {
      frame.contentWindow.onafterprint = () => setTimeout(() => frame.remove(),500);
      frame.contentWindow.print();
    };
    frame.srcdoc = x.estimate(state);
    document.body.append(frame);
  };
  const gallery = all('.gallery a');
  const viewer = el('viewer');
  let current = 0;
  function view(i) {
    current = (i + gallery.length) % gallery.length;
    const link = gallery[current];
    el('large').src = link.href;
    el('large').alt = link.firstElementChild.alt;
    el('caption').textContent = link.nextElementSibling.textContent;
    if (!viewer.open) viewer.showModal();
  }
  gallery.forEach((link,i) => link.onclick = event => {
    if (typeof viewer.showModal !== 'function') return;
    event.preventDefault();
    view(i);
  });
  el('prev').onclick = () => view(current-1);
  el('next').onclick = () => view(current+1);
  el('close').onclick = () => viewer.close();
  viewer.onkeydown = e => {
    if (e.key === 'ArrowLeft') view(current-1);
    if (e.key === 'ArrowRight') view(current+1);
  };
  const menu = el('mmenu'), button = el('menubtn');
  function expand(open) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded',String(open));
    button.setAttribute('aria-label',open?'Close menu':'Open menu');
  }
  button.onclick = () => expand(menu.hidden);
  menu.onclick = () => expand(false);
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && !menu.hidden) { expand(false); button.focus(); }
  });
  addEventListener('scroll',()=>el('navwrap').classList.toggle('scrolled',scrollY>10),{passive:true});
  function restore() {
    state = x.stateFromLocation();
    draw();
    if (oldAnchor.test(location.hash)) el('pricing').scrollIntoView();
    const alias = {'#why':'#type','#trust':'#faq','#plans':'#pricing'};
    if (alias[location.hash]) document.querySelector(alias[location.hash]).scrollIntoView();
    if (!state.plan && location.hash === '#contact') el('ph-summary').textContent = el('legacy').textContent;
  }
  addEventListener('popstate',restore);
  addEventListener('pageshow',restore);
  document.documentElement.classList.add('ph-ready');
  restore();
  el('yr').textContent = new Date().getFullYear();
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      x.measure('pharmacy_plan_view',state.plan);
      observer.disconnect();
    }
  });
  observer.observe(document.querySelector('.tiers'));
})();

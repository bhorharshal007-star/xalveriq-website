(() => {
  const x = window.XQ;
  const byId = id => document.getElementById(id);
  const general = byId('form').elements.type;
  const other = byId('ph-industry');
  const pharmacy = byId('ph-form');
  const label = 'Pharmacy / medical store';
  other.innerHTML = general.innerHTML;
  document.documentElement.classList.add('ph-ready');
  // Store only public quote choices in the URL. Personal details stay in the form.
  const refresh = x.setupDraft(x.stateFromLocation, patch => {
    const state = x.stateFromLocation();
    if (patch.plan) {
      state.plan = patch.plan;
      state.type = x.ph.plans[patch.plan].type;
    }
    if (patch.type) {
      state.type = patch.type;
      if (state.plan !== 'enterprise') state.plan = patch.type === 'hospital' ? 'pro-plus' : 'basic';
    }
    if (typeof patch.maintenance === 'boolean') state.maintenance = patch.maintenance;
    if (patch.toggleModule) {
      const key = x.ph.confirmed(patch.toggleModule) ? 'addons' : 'requests';
      const ids = new Set(state[key]);
      if (ids.has(patch.toggleModule)) ids.delete(patch.toggleModule);
      else ids.add(patch.toggleModule);
      state[key] = [...ids];
    }
    const query = x.ph.encode(state);
    query.set('industry', 'pharmacy');
    query.set('need', pharmacy.elements.need.value);
    history.replaceState(null, '', '?' + query + '#contact');
    refresh();
  });
  function display(on) {
    byId('general-contact').hidden = on;
    byId('ph-home').hidden = !on;
    if (on) {
      general.value = other.value = label;
      pharmacy.elements.need.value = new URLSearchParams(location.search).get('need') === 'demo' ? 'demo' : 'quote';
    } else {
      pharmacy.reset();
      if (general.value === label) general.selectedIndex = 0;
    }
    for (const link of document.querySelectorAll('header a[href="#contact"]')) {
      link.textContent = on ? (pharmacy.elements.need.value === 'demo' ? 'Book a pharmacy demo' : 'Request a pharmacy quote') : 'Discuss a workflow';
    }
    refresh();
  }
  function route() {
    display(new URLSearchParams(location.search).get('industry') === 'pharmacy');
  }
  general.addEventListener('change', () => {
    if (general.value !== label) return;
    history.pushState(null,'','/india/?industry=pharmacy&need=quote#contact');
    display(true);
    other.focus();
  });
  other.addEventListener('change', () => {
    if (other.value === label) return;
    general.value = other.value;
    history.pushState(null,'','/india/#contact');
    display(false);
    byId('general-contact').classList.add('in');
    general.focus();
  });
  pharmacy.elements.need.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('need',pharmacy.elements.need.value);
    history.replaceState(null,'',url);
    display(true);
  });
  addEventListener('popstate',route);
  addEventListener('pageshow',route);
  route();
})();

// Shared public settings and a user-controlled enquiry draft. No form data in links.
(() => {
  const site = window.XQ_SITE;
  const ph = window.XQ_PHARMACY;
  const localPair = location.port === '5178' && ['127.0.0.1','localhost'].includes(location.hostname);
  if (localPair) document.addEventListener('DOMContentLoaded', () => {
    for (const ownerLink of document.querySelectorAll('[data-local-owner]')) {
      ownerLink.href = 'http://127.0.0.1:8787/login';
      ownerLink.hidden = false;
    }
    for (const a of document.querySelectorAll('a[href="https://xalveriq-pharmacy-demo.vercel.app/"]')) a.href = 'http://127.0.0.1:8789/';
  });
  const wa = text => 'https://wa.me/' + site.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');
  function download(filename, content, type) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([content], {type: type + ';charset=utf-8'}));
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  function stateFromLocation() {
    const params = new URLSearchParams(location.search);
    if (/^#(?:plan-)?(starter|standard|managed|dfy|hospital)$/i.test(location.hash)) params.set('oldPlan','1');
    return ph.parse(params);
  }
  function describe(s) {
    const q = ph.quote(s);
    const selected = s.plan ? ph.plans[s.plan].name : 'Old or invalid plan link. Please choose a current plan for a new quote. Existing signed quotes stay unchanged.';
    return [selected, s.type === 'hospital' ? 'Hospital' : 'Retail',
      s.maintenance ? 'Managed edits requested' : 'Self-service',
      s.disclosure ? 'PTR/PTC requested' : '',
      ...s.addons.map(id => ph.catalogue.find(m => m.id === id).name),
      ...(q ? [ph.money(q.initial) + ' first month including setup', ph.money(q.monthly) + '/month after that',
        'To be quoted / reviewed — ' + q.pending.join(' ')] : s.requests)].filter(Boolean).join(' · ');
  }
  function setupDraft(read) {
    const form = document.getElementById('ph-form');
    const fields = form.elements;
    const output = document.getElementById('draft-text');
    const result = document.getElementById('draft-result');
    const clear = () => { output.value = ''; result.hidden = true; document.getElementById('copy-status').textContent = ''; };
    const refresh = () => {
      clear();
      document.getElementById('ph-summary').textContent = describe(read());
      document.getElementById('ph-edit').href = '/industries/pharmacy/?' + ph.encode(read()) + '#pricing';
      document.getElementById('ph-heading').textContent = fields.need.value === 'demo' ? 'Book a pharmacy demo' : 'Request a pharmacy quote';
    };
    form.addEventListener('input', clear);
    fields.need.addEventListener('change', refresh);
    form.addEventListener('submit', event => {
      event.preventDefault();
      clear();
      const data = new FormData(form);
      const get = k => String(data.get(k) || '').trim();
      for (const key of ['business','city','person']) {
        const input = fields[key];
        input.setCustomValidity(get(key) ? '' : 'Please enter a value.');
        input.oninput = () => input.setCustomValidity('');
      }
      if (!form.reportValidity()) return;
      const s = read();
      output.value = [
        get('need') === 'demo' ? 'Please arrange a Google Meet pharmacy demo.' : 'Please send a written pharmacy quote.',
        get('business') + ', ' + get('city'), 'Contact person — ' + get('person'),
        'I agree to a reply about this enquiry by ' + get('method') + ' on my WhatsApp number.',
        describe(s), 'Plan ID — ' + (s.plan || 'undecided') + ' · ' + ph.version,
        'Add-on IDs — ' + (s.addons.join(', ') || 'none'),
        'Requests — ' + (s.requests.join(', ') || 'none'), get('notes')
      ].filter(Boolean).join('\n');
      result.hidden = false;
      output.focus();
      output.select();
    });
    document.getElementById('draft-save').onclick = () => download('pharmacy-enquiry.txt',output.value,'text/plain');
    document.getElementById('draft-copy').onclick = async () => {
      const status = document.getElementById('copy-status');
      try { await navigator.clipboard.writeText(output.value); status.textContent = 'Copied. Paste into WhatsApp and send when ready.'; }
      catch { output.select(); status.textContent = 'Text selected. Copy it manually to share.'; }
    };
    document.getElementById('draft-send').href = wa();
    refresh();
    return refresh;
  }
  function measure(event, plan) {
    // Only send a predefined event and a validated plan ID if the host has analytics.
    if (typeof window.gtag === 'function') window.gtag('event',event,ph.ids.includes(plan) ? {plan} : {});
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    if (link.hostname === 'xalveriq-pharmacy-demo.vercel.app' || (localPair && link.port === '8789')) measure('pharmacy_demo_open');
    if (link.pathname === '/industries/pharmacy/' && link.hash === '#pricing') measure('pharmacy_compare');
  });
  window.XQ = { site, ph, rs:ph.money, wa, download, setupDraft, stateFromLocation, describe, measure };
})();

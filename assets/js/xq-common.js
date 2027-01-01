// Shared public settings and a user-controlled WhatsApp enquiry draft. No form data in links.
(() => {
  const site = window.XQ_SITE;
  const ph = window.XQ_PHARMACY;
  const localPair = location.port === '5178' && ['127.0.0.1', 'localhost'].includes(location.hostname);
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
    link.href = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }));
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  function stateFromLocation() {
    const params = new URLSearchParams(location.search);
    if (/^#(?:plan-)?(starter|standard|managed|dfy|hospital|professional)$/i.test(location.hash)) params.set('oldPlan', '1');
    return ph.parse(params);
  }
  function describe(s) {
    const q = ph.quote(s);
    const plan = s.plan ? ph.plans[s.plan] : null;
    const prefix = plan && plan.fromOnly ? 'from ' : '';
    const selected = plan
      ? plan.name + (plan.comingSoon ? ' (templates coming soon)' : '')
      : 'Old or invalid plan link. Please choose a current plan for a new quote. Existing signed quotes stay unchanged.';
    const parts = [
      selected,
      s.type === 'hospital' ? 'Hospital website with pharmacy section' : 'Medical store website',
      s.maintenance ? 'Optional managed assistance requested (' + ph.money(ph.maintenance) + '/month, billed separately)' : 'Self-service stock updates',
      s.disclosure ? 'PTR/PTC fields requested' : '',
      ...s.addons.map(id => ph.catalogue.find(m => m.id === id).name)
    ];
    if (q) {
      parts.push(
        prefix + ph.money(q.firstYear) + ' first-year total (' + prefix + ph.money(q.setup) + ' one-time setup + ' + prefix + ph.money(q.annual) + '/year)',
        '50% booking advance: ' + prefix + ph.money(q.advance) + ' · Remaining before launch: ' + prefix + ph.money(q.balance),
        'From year 2: ' + prefix + ph.money(q.year2) + '/year'
      );
      if (q.monthly > 0) parts.push('Optional assistance: ' + ph.money(q.monthly) + '/month (separate from annual advance)');
      const reqNames = ph.catalogue.filter(m => s.requests.includes(m.id)).map(m => m.name);
      if (reqNames.length) parts.push('Add-ons to discuss (unpriced): ' + reqNames.join(', '));
      parts.push(ph.taxNote);
    } else if (s.requests.length) {
      parts.push('Add-ons to discuss: ' + s.requests.join(', '));
    }
    return parts.filter(Boolean).join(' · ');
  }
  function setupDraft(read, onSync) {
    const form = document.getElementById('ph-form');
    const fields = form.elements;
    const output = document.getElementById('draft-text');
    const result = document.getElementById('draft-result');
    const sendLink = document.getElementById('draft-send');
    const copyStatus = document.getElementById('copy-status');
    const clear = () => { output.value = ''; result.hidden = true; sendLink.href = wa(); copyStatus.textContent = ''; };
    const syncFields = () => {
      const s = read();
      if (fields.websiteType) fields.websiteType.value = s.type;
      if (fields.planChoice) fields.planChoice.value = s.plan || '';
      if (fields.maintenanceOpt) fields.maintenanceOpt.checked = !!s.maintenance;
      if (fields.requests) {
        for (const cb of form.querySelectorAll('input[name="reqMod"]')) {
          cb.checked = s.requests.includes(cb.value) || s.addons.includes(cb.value);
        }
      }
      for (const cb of form.querySelectorAll('input[name="reqMod"]')) {
        cb.checked = s.requests.includes(cb.value) || s.addons.includes(cb.value);
      }
    };
    const refresh = () => {
      clear();
      syncFields();
      const s = read();
      document.getElementById('ph-summary').textContent = describe(s);
      document.getElementById('ph-edit').href = '/industries/pharmacy/?' + ph.encode(s) + '#pricing';
      document.getElementById('ph-heading').textContent = fields.need.value === 'demo' ? 'Book a pharmacy demo' : 'Request a pharmacy quote';
    };
    if (typeof onSync === 'function') {
      if (fields.websiteType) fields.websiteType.addEventListener('change', () => onSync({ type: fields.websiteType.value }));
      if (fields.planChoice) fields.planChoice.addEventListener('change', () => {
        if (fields.planChoice.value) onSync({ plan: fields.planChoice.value });
      });
      if (fields.maintenanceOpt) fields.maintenanceOpt.addEventListener('change', () => onSync({ maintenance: fields.maintenanceOpt.checked }));
      for (const cb of form.querySelectorAll('input[name="reqMod"]')) {
        cb.addEventListener('change', () => onSync({ toggleModule: cb.value }));
      }
    }
    form.addEventListener('input', clear);
    fields.need.addEventListener('change', refresh);
    form.addEventListener('submit', event => {
      event.preventDefault();
      clear();
      const data = new FormData(form);
      const get = k => String(data.get(k) || '').trim();
      for (const key of ['business', 'city', 'person']) {
        const input = fields[key];
        input.setCustomValidity(get(key) ? '' : 'Please enter a value.');
        input.oninput = () => input.setCustomValidity('');
      }
      if (!form.reportValidity()) return;
      const base = read();
      const pickedPlan = fields.planChoice ? (fields.planChoice.value || base.plan) : base.plan;
      const pickedType = fields.websiteType ? fields.websiteType.value : base.type;
      const pickedMaint = fields.maintenanceOpt ? fields.maintenanceOpt.checked : base.maintenance;
      const pickedReqs = Array.from(form.querySelectorAll('input[name="reqMod"]:checked')).map(el => el.value);
      const s = ph.parse(ph.encode({
        ...base,
        plan: pickedPlan || null,
        type: pickedType === 'hospital' ? 'hospital' : 'retail',
        maintenance: !!pickedMaint,
        requests: pickedReqs.length || form.querySelector('input[name="reqMod"]') ? pickedReqs : base.requests
      }));
      const locality = get('locality');
      const locationLine = [locality, get('city'), 'Uttar Pradesh'].filter(Boolean).join(', ');
      const message = [
        get('need') === 'demo' ? 'Please arrange a Pharmacy Discovery demo.' : 'Please send a written pharmacy quote.',
        get('business') + ' — ' + locationLine,
        'Contact person — ' + get('person'),
        'Website type — ' + (s.type === 'hospital' ? 'Hospital website with pharmacy section' : 'Medical store website'),
        'I agree to a reply about this enquiry by ' + get('method') + ' on my WhatsApp number.',
        describe(s),
        'Plan ID — ' + (s.plan || 'undecided') + ' · ' + ph.version,
        'Add-on requests — ' + (s.requests.join(', ') || 'none'),
        get('notes') ? 'Notes — ' + get('notes') : ''
      ].filter(Boolean).join('\n');
      const encodedUrl = wa(message);
      output.value = message;
      sendLink.href = encodedUrl;
      result.hidden = false;
      const opened = window.open(encodedUrl, '_blank', 'noopener,noreferrer');
      copyStatus.textContent = opened
        ? 'WhatsApp opened with your draft. Review the message in WhatsApp and tap Send.'
        : 'If WhatsApp did not open, use Open WhatsApp or Copy message. Review your draft in WhatsApp before sending.';
      output.focus();
    });
    document.getElementById('draft-save').onclick = () => download('pharmacy-enquiry.txt', output.value, 'text/plain');
    document.getElementById('draft-copy').onclick = async () => {
      try { await navigator.clipboard.writeText(output.value); copyStatus.textContent = 'Copied. Review the message in WhatsApp and tap Send.'; }
      catch { output.select(); copyStatus.textContent = 'Text selected. Copy it manually, review the message in WhatsApp and tap Send.'; }
    };
    sendLink.href = wa();
    refresh();
    return refresh;
  }
  function measure(event, plan) {
    if (typeof window.gtag === 'function') window.gtag('event', event, ph.ids.includes(plan) ? { plan } : {});
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    if (link.hostname === 'xalveriq-pharmacy-demo.vercel.app' || (localPair && link.port === '8789')) measure('pharmacy_demo_open');
    if (link.pathname === '/industries/pharmacy/' && link.hash === '#pricing') measure('pharmacy_compare');
  });
  window.XQ = { site, ph, rs: ph.money, wa, download, setupDraft, stateFromLocation, describe, measure };
})();

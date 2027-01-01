// Central public pricing & scope catalogue for new Pharmacy Discovery enquiries only.
// Integer INR. Regenerate static HTML fragments with: node scripts/build.mjs
window.XQ_PHARMACY = (() => {
  const version = '2026-12-22.2';
  const plans = {
    basic: {
      name: 'Basic Medical Store',
      shortName: 'Basic',
      eyebrow: 'Medical Store',
      tagline: 'Everything an independent pharmacy needs online.',
      setup: 299,
      annual: 2999,
      wasAnnual: 3999,
      wasSetup: null,
      offerTag: 'Special offer',
      badge: 'Retail',
      type: 'retail',
      fromOnly: false,
      comingSoon: false,
      cta: 'Select Basic Plan',
      summary: 'Existing medical store template with self-service dashboard and basic Xalveriq subdomain hosting.',
      bullets: [
        ['store', 'Medical store website (Sharma-style template)'],
        ['cloud', 'Basic hosting on Xalveriq subdomain'],
        ['link', 'Custom domain quoted separately'],
        ['dashboard', 'Owner dashboard for self-service stock updates'],
        ['search', 'Searchable medicine & composition directory'],
        ['qr', 'Printable counter QR poster'],
        ['training', 'Initial onboarding & dashboard training'],
        ['spark', 'Custom logo design & integration included']
      ]
    },
    'pro-plus': {
      name: 'Pro Plus Hospital',
      shortName: 'Pro Plus',
      eyebrow: 'Hospital + Pharmacy',
      tagline: 'Complete hospital presence with pharmacy catalogue.',
      setup: 1499,
      annual: 9999,
      wasAnnual: null,
      wasSetup: 1999,
      offerTag: 'Offer setup fee',
      badge: 'Recommended',
      type: 'hospital',
      fromOnly: false,
      comingSoon: false,
      cta: 'Select Pro — Continue',
      summary: 'Hospital website with pharmacy section, Classic or Modern template choice.',
      bullets: [
        ['hospital', 'Hospital website with pharmacy section'],
        ['layout', 'Choice of Classic or Modern template'],
        ['doctor', 'Departments, doctor profiles & facilities'],
        ['search', 'Pharmacy catalogue & owner dashboard'],
        ['shield', 'Applicable PTR/PTC fields (configurable)'],
        ['qr', 'Printable counter QR poster'],
        ['cloud', 'Hosting & 1 standard .in domain included'],
        ['spark', 'Custom logo design & integration included']
      ]
    },
    enterprise: {
      name: 'Enterprise Custom',
      shortName: 'Enterprise',
      eyebrow: 'Custom Scale',
      tagline: 'Tailored design, workflows & multi-branch integrations.',
      setup: 4999,
      annual: 11999,
      wasAnnual: null,
      wasSetup: 5999,
      offerTag: 'Offer setup fee',
      badge: 'Custom',
      type: 'hospital',
      fromOnly: true,
      comingSoon: false,
      cta: 'Enquire for Enterprise',
      summary: 'Custom hospital or pharmacy design, workflows and integrations confirmed in a written quote.',
      bullets: [
        ['spark', 'Custom hospital or pharmacy website design'],
        ['gear', 'Customised workflows & integrations'],
        ['hospital', 'Pharmacy section where applicable'],
        ['cloud', 'Hosting & domain terms in written quote'],
        ['layers', 'Optional premium modules quoted separately'],
        ['shield', 'Logo design & integration included']
      ]
    }
  };
  const maintenance = 1000;
  const ids = Object.keys(plans);
  const templates = [
    {
      id: 'medical',
      kind: 'retail',
      name: 'Medical Store Template',
      badge: 'Live demo ready',
      demoUrl: 'https://xalveriq-pharmacy-demo.vercel.app/',
      image: '/assets/pharmacy-solutions/example-storefront.jpg?v=2',
      alt: 'Sharma Medical Store — Demo website screenshot',
      description: 'Searchable medicine list, composition, stock status, licence & QR poster.'
    },
    {
      id: 'classic',
      kind: 'hospital',
      name: 'Classic Hospital',
      badge: 'Hospital layout',
      demoUrl: null,
      image: null,
      alt: 'Classic Hospital website layout preview',
      description: 'Calm, structured multispeciality hospital layout with pharmacy section.'
    },
    {
      id: 'modern',
      kind: 'hospital',
      name: 'Modern Hospital',
      badge: 'Hospital layout',
      demoUrl: null,
      image: null,
      alt: 'Modern Hospital website layout preview',
      description: 'Contemporary hospital layout built to highlight specialities and facilities.'
    }
  ];
  const features = [
    ['Public website & owner dashboard', 'Included', 'Included', 'Custom scope'],
    ['Medicine & composition search', 'Included', 'Included', 'Custom scope'],
    ['Printable counter QR poster', 'Included', 'Included', 'Custom scope'],
    ['Licence & pharmacist details', 'Included', 'Included', 'Custom scope'],
    ['Onboarding & dashboard training', 'Included', 'Included', 'Custom scope'],
    ['Logo design and integration', 'Included', 'Included', 'Included'],
    ['Hosting', 'Xalveriq subdomain', 'Included (plan limits)', 'In written quote'],
    ['Custom domain', 'Quoted separately', '1 standard .in domain', 'In written quote'],
    ['Excel / CSV upload', 'Where supported', 'Included', 'Custom scope'],
    ['Hospital departments & doctor profiles', 'No', 'Included', 'Custom scope'],
    ['Applicable PTR/PTC fields', 'No', 'Subject to configuration', 'Custom scope'],
    ['Store languages (EN / Hindi)', 'Where implemented', 'Where implemented', 'Custom scope']
  ];
  const featureStatus = {
    'Public website & owner dashboard': 'Available now (retail)',
    'Medicine & composition search': 'Available now (retail)',
    'Printable counter QR poster': 'Available now (retail)',
    'Licence & pharmacist details': 'Available now (retail)',
    'Onboarding & dashboard training': 'Available now',
    'Logo design and integration': 'Included in setup',
    'Hosting': 'Within plan limits',
    'Custom domain': 'Quoted / plan limits',
    'Excel / CSV upload': 'Requires setup',
    'Hospital departments & doctor profiles': 'Hospital plan',
    'Applicable PTR/PTC fields': 'Requires configuration',
    'Store languages (EN / Hindi)': 'Available now (retail)'
  };
  const catalogue = [
    { id: 'whatsapp', name: 'WhatsApp automation', description: 'Custom quote · provider fees extra' },
    { id: 'billing', name: 'Billing integration', description: 'Separate quote' },
    { id: 'expiry', name: 'Expiry & returns', description: 'Planned' },
    { id: 'audit', name: 'Mobile stock audit', description: 'Planned' },
    { id: 'rack', name: 'Medicine rack locator', description: 'Planned' },
    { id: 'ward', name: 'Ward requests', description: 'Planned' },
    { id: 'sheets', name: 'Google Sheets sync', description: 'Custom setup' },
    { id: 'branch', name: 'Multi-branch stock', description: 'Planned' }
  ];
  const available = new Set();
  const fees = {};
  const confirmed = id => available.has(id) && Object.hasOwn(fees, id)
    && [fees[id].setup, fees[id].annual].every(n => Number.isSafeInteger(n) && n >= 0);
  const money = n => '₹' + n.toLocaleString('en-IN');
  const start = 'From ' + money(plans.basic.annual) + '/year + ' + money(plans.basic.setup) + ' one-time setup';
  const subdomainNote = 'Basic hosting on an Xalveriq subdomain is included within the agreed plan limits. A custom domain is quoted separately.';
  const taxNote = '';
  function parse(params) {
    const values = params.getAll('plan');
    const old = params.has('package') || params.has('tier') || params.has('oldPlan');
    const invalid = old || values.length > 1 || (values.length === 1 && !ids.includes(values[0]));
    const wanted = new Set(['addon', 'request', 'addons'].flatMap(key => params.getAll(key).flatMap(s => s.split(','))));
    const selected = catalogue.filter(m => wanted.has(m.id)).map(m => m.id);
    const planId = invalid ? null : values[0] || 'basic';
    const rawType = params.get('type');
    const type = rawType === 'hospital' || rawType === 'retail'
      ? rawType
      : (planId && plans[planId].type === 'hospital' ? 'hospital' : 'retail');
    return {
      plan: planId,
      type,
      maintenance: params.get('maintenance') === '1',
      disclosure: params.get('disclosure') === '1',
      addons: selected.filter(confirmed),
      requests: selected.filter(id => !confirmed(id))
    };
  }
  function encode(state) {
    const q = new URLSearchParams({ plan: state.plan || 'choose', type: state.type });
    if (state.maintenance) q.set('maintenance', '1');
    if (state.disclosure) q.set('disclosure', '1');
    for (const id of state.addons) q.append('addon', id);
    for (const id of state.requests) q.append('request', id);
    return q;
  }
  function quote(state) {
    const s = parse(encode(state));
    if (!s.plan) return null;
    const plan = plans[s.plan];
    const setup = s.addons.reduce((n, id) => n + fees[id].setup, plan.setup);
    const annual = s.addons.reduce((n, id) => n + fees[id].annual, plan.annual);
    const firstYear = setup + annual;
    const advance = Math.round(firstYear / 2);
    const balance = firstYear - advance;
    const monthly = s.maintenance ? maintenance : 0;
    const pending = [];
    if (s.plan === 'basic') pending.push('Custom domain is quoted separately. Basic hosting on an Xalveriq subdomain is included within the agreed plan limits.');
    if (s.plan === 'pro-plus') pending.push('Hospital template selection, PTR/PTC configuration and standard .in domain limits are confirmed in writing.');
    if (s.plan === 'enterprise') pending.push('Enterprise Custom uses "from" starting figures. Final scope, custom design, hosting/domain terms and booking advance depend on the approved written quote.');
    if (s.maintenance) pending.push('Optional managed assistance (' + money(maintenance) + '/month) is billed separately and is not multiplied into the 50% yearly booking advance.');
    const custom = catalogue.filter(m => s.requests.includes(m.id)).map(m => m.name);
    if (custom.length) pending.push('Requests for discussion (unpriced) · ' + custom.join(', '));
    pending.push('Third-party subscriptions, WhatsApp provider/message usage and any custom integrations are disclosed separately.');
    return {
      setup, annual, firstYear, advance, balance, year2: annual, monthly,
      fromOnly: !!plan.fromOnly, pending
    };
  }
  return {
    version, plans, ids, maintenance, hospitalTemplates: templates, templates, features, featureStatus,
    catalogue, fees, confirmed, money, start, subdomainNote, taxNote, parse, encode, quote
  };
})();

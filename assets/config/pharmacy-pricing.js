// Public catalogue for new enquiries only. Integer INR. Regenerate HTML with npm run build.
window.XQ_PHARMACY = (() => {
  const version = '2026-12-17.1';
  const plans = {
    basic: { name: 'Basic', setup: 1499, monthly: 1000 },
    professional: { name: 'Professional', setup: 2999, monthly: 2999 },
    enterprise: { name: 'Enterprise', setup: 7999, monthly: 9999 }
  };
  const maintenance = 1000;
  const ids = Object.keys(plans);
  const common = [
    'Website, owner portal and inventory', 'Medicine and composition search',
    'Counter QR poster', 'Licence, pharmacist details and map',
    'Mobile layout, onboarding and standard support'
  ];
  const features = [
    ...common.map(label => [label, 'Included', 'Included', 'Included']),
    ['Custom logo design and integration', 'Free', 'Free', 'Free'],
    ['Hosting', 'Extra', 'Included', 'Included'],
    ['One standard custom domain', 'Extra', 'Included', 'Included'],
    ['Excel file upload', 'Template', 'Advanced', 'Advanced'],
    ['WhatsApp owner reminders', 'No', 'Included', 'Included'],
    ['Store languages', 'English', 'Hindi & English', 'Hindi & English'],
    ['Owner analytics', 'None', 'Basic', 'Advanced'],
    ['PTR/PTC publication tools', 'No', 'No', 'Included'],
    ['Multiple branches', 'No', 'No', 'Included']
  ];
  const categories = ['Stock', 'Suppliers', 'Hospital', 'Integrations'];
  const catalogue = [
    ['expiry',0,'Expiry and supplier returns','Track batches nearing expiry and supplier credit notes.'],
    ['rack',0,'Medicine rack locator','Help staff find the right shelf.'],
    ['replenishment',0,'Replenishment','Draft purchase suggestions from verified sales.'],
    ['barcode',0,'Barcode stock count','Compare a physical count with recorded stock.'],
    ['supplier',1,'Supplier comparison','Compare private purchase costs and supplier schemes.'],
    ['slow',0,'Slow-moving stock','Find idle stock using sales history.'],
    ['safety',1,'Batch safety notices','Flag official notices for pharmacist review.'],
    ['invoice',1,'Invoice extraction','Review supplier invoice imports before applying them. Usage costs may apply.'],
    ['appointments',2,'Appointments','Manage doctor schedules and booking slots.'],
    ['queue',2,'Queue tokens','Display anonymous tokens at the counter.'],
    ['department',2,'Department inventory','Keep separate inventories for pharmacy stores.'],
    ['ward',2,'Ward requests','Record issues, returns and approvals.'],
    ['beds',2,'Bed status','Share hospital-approved bed updates.'],
    ['ambulance',2,'Ambulance requests','Route requests to a staffed dispatch desk only.'],
    ['hospital-system',3,'Hospital system connector','Review vendor access and security first.'],
    ['whatsapp',3,'WhatsApp workflows','Scope custom staff workflows, templates and integrations separately.'],
    ['sheets',3,'Sheets or Excel Online','Record callback enquiries with consent only.'],
    ['billing',3,'Billing software connector','Check vendor approval and compatibility for direct sync.'],
    ['delivery',3,'Delivery tools','Disabled pending operational and legal review.'],
    ['optimisation',0,'Branch stock optimisation','Suggest transfers beyond included branch management.']
  ].map(([id, category, name, description]) => ({ id, category, name, description }));
  // An entitlement does not establish operational readiness. Only independently
  // confirmed modules with validated fees may enter a subtotal.
  const available = new Set();
  const fees = {};
  const confirmed = id => available.has(id) && Object.hasOwn(fees, id)
    && [fees[id].setup, fees[id].monthly].every(n => Number.isSafeInteger(n) && n >= 0);
  const money = n => '₹' + n.toLocaleString('en-IN');
  const start = 'From ' + money(plans.basic.monthly) + '/month + ' + money(plans.basic.setup) + ' one-time setup';
  function parse(params) {
    const values = params.getAll('plan');
    const old = params.has('package') || params.has('tier') || params.has('oldPlan');
    const invalid = old || values.length > 1 || (values.length === 1 && !ids.includes(values[0]));
    const wanted = new Set(['addon','request','addons'].flatMap(key => params.getAll(key).flatMap(s => s.split(','))));
    const selected = catalogue.filter(m => wanted.has(m.id)).map(m => m.id);
    return {
      plan: invalid ? null : values[0] || 'basic',
      type: params.get('type') === 'hospital' ? 'hospital' : 'retail',
      maintenance: params.get('maintenance') === '1',
      disclosure: params.get('disclosure') === '1',
      addons: selected.filter(confirmed), requests: selected.filter(id => !confirmed(id))
    };
  }
  function encode(state) {
    const q = new URLSearchParams({plan:state.plan || 'choose',type:state.type});
    if (state.maintenance) q.set('maintenance','1');
    if (state.disclosure) q.set('disclosure','1');
    for (const id of state.addons) q.append('addon', id);
    for (const id of state.requests) q.append('request', id);
    return q;
  }
  function quote(state) {
    const s = parse(encode(state));
    if (!s.plan) return null;
    const plan = plans[s.plan];
    const setup = s.addons.reduce((n,id) => n + fees[id].setup, plan.setup);
    const monthly = s.addons.reduce((n,id) => n + fees[id].monthly, plan.monthly + (s.maintenance ? maintenance : 0));
    const pending = [];
    if (s.plan === 'basic') pending.push('Basic hosting and domain cost extra. We quote both before payment.');
    if (s.disclosure && s.plan !== 'enterprise') pending.push('Review required. PTR/PTC publication requires Enterprise. Your plan has not changed.');
    const custom = catalogue.filter(m => s.requests.includes(m.id)).map(m => m.name);
    if (custom.length) pending.push('Custom requests · ' + custom.join(', '));
    pending.push('Third-party usage, overages and any additional integration work, if required.');
    return { setup, monthly, initial:setup + monthly, twelve:setup + 12 * monthly, month13:monthly, pending };
  }
  return { version, plans, ids, maintenance, features, common, categories, catalogue, fees, confirmed, money, start, parse, encode, quote };
})();

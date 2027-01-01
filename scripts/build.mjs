// Regenerate marked static fragments in place from assets/config/pharmacy-pricing.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const settings = {};
for (const file of ['site', 'pharmacy-pricing']) {
  const filename = 'assets/config/' + file + '.js';
  runInNewContext(readFileSync(filename, 'utf8'), { window: settings, URLSearchParams }, { filename });
}
const p = settings.XQ_PHARMACY;
const { money, plans, ids } = p;
const read = path => readFileSync(path, 'utf8');
function update(path, value) {
  if (read(path) === value) return;
  if (process.argv.includes('--check')) throw Error('Run npm run build to refresh ' + path);
  writeFileSync(path, value);
}
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const each = fn => ids.map(id => fn(plans[id], id, p.quote(p.parse(new URLSearchParams({ plan: id }))))).join('\n');
const cells = values => values.map(v => '<td>' + esc(v) + '</td>').join('');
const fmtPlan = (n, fromOnly) => (fromOnly ? 'From ' : '') + money(n);

const featureIcons = {
  store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10l2-6h14l2 6M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9M9 20v-6h6v6"/></svg>',
  hospital: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 7v6M9 10h6M9 21v-4h6v4"/></svg>',
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M15 15h2v2h-2zm4 4h2v2h-2zm0-4h2m-4 6h2"/></svg>',
  training: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5-10-5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3z"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 8.7 3.8 3.8 0 0 0 7 18z"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  layout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/></svg>',
  doctor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3v5a4 4 0 0 0 8 0V3M10 12v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 3.5v6c0 5-3.4 8.7-8 10.5-4.6-1.8-8-5.5-8-10.5v-6L12 2z"/><path d="M9 12l2 2 4-4"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M4.9 4.9l2.1 2.1m10 10 2.1 2.1M2 12h3m14 0h3M4.9 19.1 7 17m10-10 2.1-2.1"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 4.5-9 4.5-9-4.5L12 3zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/></svg>'
};

const addonIcons = {
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#25D366" d="M12.04 2a9.9 9.9 0 0 0-8.46 15.04L2 22l5.12-1.52A9.9 9.9 0 1 0 12.04 2Z"/><path fill="#fff" d="M17.07 14.33c-.22-.11-1.3-.64-1.5-.71-.2-.07-.35-.11-.5.11-.14.22-.56.71-.69.85-.13.15-.25.17-.47.06-.22-.11-.92-.34-1.76-1.08-.65-.58-1.09-1.3-1.22-1.52-.13-.22-.01-.34.1-.45.1-.1.22-.25.33-.38.11-.13.15-.22.22-.36.07-.15.04-.27-.02-.38-.06-.11-.5-1.2-.68-1.64-.18-.43-.36-.37-.5-.38h-.42c-.15 0-.38.05-.58.27-.2.22-.76.74-.76 1.81 0 1.07.78 2.1.89 2.25.11.14 1.53 2.34 3.71 3.28.52.22.92.36 1.24.46.52.17.99.14 1.37.09.42-.06 1.3-.53 1.48-1.04.18-.51.18-.95.13-1.04-.06-.09-.2-.14-.42-.25Z"/></svg>',
  billing: '<svg viewBox="0 0 24 24" fill="none" stroke="#0e7c72" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h4M15 15h1"/></svg>',
  expiry: '<svg viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  audit: '<svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 12l2 2 4-4"/></svg>',
  rack: '<svg viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/></svg>',
  ward: '<svg viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/><rect x="3" y="3" width="18" height="18" rx="4"/></svg>',
  sheets: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#34A853" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"/><path fill="#fff" d="M8 12h8v2H8zm0 3h8v2H8zm0-6h3v2H8z"/></svg>',
  branch: '<svg viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M12 7.5v4.5m0 0-6 4.5m6-4.5 6 4.5"/></svg>'
};

const blocks = {
  start: p.start,
  subdomain: p.subdomainNote,
  maintenance: money(p.maintenance) + '/month',
  contact: read('scripts/pharmacy-form.html').trim()
    .replaceAll('CONTACT_NUMBER', settings.XQ_SITE.whatsapp)
    .replaceAll('CONTACT_TEL', settings.XQ_SITE.phone),
  terms: each((plan, id, q) => {
    const f = n => fmtPlan(n, plan.fromOnly);
    return `<tr><th scope="row">${esc(plan.name)}</th><td>${f(plan.annual)}/year + ${f(plan.setup)} one-time setup · First year: ${f(q.firstYear)}</td></tr>`;
  }),
  cards: each((plan, id) => {
    const f = n => fmtPlan(n, plan.fromOnly);
    const isRec = id === 'pro-plus';
    const badgeCls = isRec ? 'recommend rec-pop' : id === 'basic' ? 'recommend' : 'recommend custom';
    const headerIcon = id === 'basic' ? featureIcons.store : id === 'pro-plus' ? featureIcons.hospital : featureIcons.spark;
    const annualOffer = plan.wasAnnual
      ? `<span class="was-price">${money(plan.wasAnnual)}</span>`
      : '';
    const setupOffer = plan.wasSetup
      ? `<span class="was-price">${money(plan.wasSetup)}</span> <strong>${f(plan.setup)}</strong> setup <b class="offer-chip">Offer</b>`
      : `<strong>+ ${f(plan.setup)}</strong> one-time setup`;
    return `<article class="tier gpt-tier ${id}${isRec ? ' featured' : ''}" data-tier="${id}">
  <div class="tier-head">
    <span class="tier-cat">${headerIcon}<span>${esc(plan.eyebrow)}</span></span>
    <b class="${badgeCls}">${esc(plan.badge)}</b>
  </div>
  <h3>${esc(plan.name)}</h3>
  <p class="tier-tag">${esc(plan.tagline)}</p>
  <p class="cost">${plan.fromOnly ? '<span class="from-lbl">From</span> ' : ''}${annualOffer}${money(plan.annual)}<small>/year</small>${plan.wasAnnual ? ' <b class="offer-chip">Offer</b>' : ''}</p>
  <p class="setup-line">${setupOffer}</p>
  <button type="button" class="btn gpt-cta js-only${isRec ? ' btn-featured' : ''}" aria-pressed="false" data-plan="${id}">${esc(plan.cta)}</button>
  <ul class="ico-list">${plan.bullets.map(([ic, txt]) => `<li><span class="li-ico">${featureIcons[ic] || ''}</span><span>${esc(txt)}</span></li>`).join('')}</ul>
</article>`;
  }),
  templates: p.templates.map(t => `<article class="tpl-card tpl-${t.id}">
  ${t.image
    ? `<div class="tpl-shot"><img src="${esc(t.image)}" width="1600" height="1000" loading="lazy" decoding="async" alt="${esc(t.alt)}"></div>`
    : `<div class="tpl-preview" aria-hidden="true">
    <div class="tpl-bar"><i></i><i></i><i></i><span>${t.id}-hospital</span></div>
    <div class="tpl-wire">
      <div class="tpl-hero-blk"></div>
      <div class="tpl-cols"><span></span><span></span><span></span></div>
      <div class="tpl-strip"></div>
    </div>
  </div>`}
  <div class="tpl-body">
    <div class="tpl-title-row">
      <span class="tpl-ico">${t.kind === 'retail' ? featureIcons.store : featureIcons.hospital}</span>
      <span class="${t.demoUrl ? 'status-pill live' : 'status-pill'}">${esc(t.badge)}</span>
    </div>
    <h3>${esc(t.name)}</h3>
    <p>${esc(t.description)}</p>
    ${t.demoUrl
      ? `<a class="btn btn-ink btn-sm" href="${esc(t.demoUrl)}" target="_blank" rel="noopener noreferrer">View Medical Store Demo ↗</a>`
      : `<button type="button" class="btn btn-sm js-only" data-choose-type="hospital" data-choose-plan="pro-plus">Choose ${esc(t.name)}</button>`}
  </div>
</article>`).join('\n'),
  comparison: '<thead><tr><th scope="col">Features</th>' + each(plan => '<th scope="col">' + esc(plan.shortName) + '</th>') + '</tr></thead><tbody>' +
    p.features.map(([label, ...values]) => {
      const status = p.featureStatus?.[label] ? ' <small class="feature-tag">' + esc(p.featureStatus[label]) + '</small>' : '';
      return '<tr><th scope="row">' + esc(label) + status + '</th>' + cells(values) + '</tr>';
    }).join('\n') + '</tbody>',
  catalogue: '<div class="addon-grid">' + p.catalogue.map(m => `<article class="addon-tile">
    <span class="addon-ico">${addonIcons[m.id] || ''}</span>
    <div class="addon-meta"><h4>${esc(m.name)}</h4><small>${esc(m.description)}</small></div>
    <button class="js-only addon-btn" type="button" data-module="${m.id}" aria-pressed="false" aria-label="Discuss requirements for ${esc(m.name)}">+</button>
  </article>`).join('\n') + '</div>',
  metadata: `<meta name="description" content="Pharmacy Discovery by Xalveriq. Medical store and hospital pharmacy websites. ${p.start}. ${p.subdomainNote}">
<meta property="og:description" content="${p.start}. ${p.subdomainNote}">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Pharmacy Discovery',
    provider: { '@type': 'Organization', name: 'Xalveriq' },
    description: p.start + '. ' + p.subdomainNote,
    offers: ids.map(id => {
      const plan = plans[id];
      return {
        '@type': 'Offer',
        name: plan.name,
        url: 'https://xalveriq.vercel.app/industries/pharmacy/?plan=' + id + '#pricing',
        priceSpecification: [
          { '@type': 'UnitPriceSpecification', name: 'One-time setup', priceCurrency: 'INR', price: plan.setup },
          { '@type': 'UnitPriceSpecification', name: 'Annual subscription', priceCurrency: 'INR', price: plan.annual, billingDuration: 'P1Y' }
        ]
      };
    })
  })}</script>`
};

for (const path of ['index.html', 'india/index.html', 'workflows/index.html', 'industries/pharmacy/index.html', 'terms/index.html']) {
  const html = read(path).replace(/<!--xq:(\w+)-->[\s\S]*?<!--\/xq-->/g, (_, key) => {
    if (!Object.hasOwn(blocks, key)) throw Error('Unknown fragment ' + key);
    return '<!--xq:' + key + '-->' + blocks[key] + '<!--/xq-->';
  });
  update(path, html);
}
const css = 'assets/pharmacy-solutions/xalveriq-shared.css';
update(css, read(css).split(':root{')[0] + read('index.html').split('<style>')[1].split('</style>')[0].trim() + '\n');
console.log('Pharmacy Discovery · ' + p.version + ' · static pages up to date');

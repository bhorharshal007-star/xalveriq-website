// Standalone, printable annual estimate document built only from the central catalogue.
window.XQ.estimate = state => {
  const p = window.XQ_PHARMACY;
  const s = p.parse(p.encode(state));
  if (!s.plan) return '';
  const plan = p.plans[s.plan];
  const q = p.quote(s);
  if (!q) return '';
  const fmt = n => (q.fromOnly ? 'From ' : '') + p.money(n);
  const row = (label, value) => '<tr><th scope="row">' + label + '</th><td>' + value + '</td></tr>';
  const reqNames = p.catalogue.filter(m => s.requests.includes(m.id)).map(m => m.name);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Xalveriq — ${plan.name} estimate</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@page{size:A4;margin:13mm}
*{box-sizing:border-box}body{max-width:180mm;margin:auto;color:#161711;font:11pt/1.4 "Segoe UI",Arial,sans-serif}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:2px solid #00665c;padding:12px 0}
b,h2,header strong{color:#00665c}header strong{font-size:20pt}h1{font-size:21pt;margin:14px 0 4px}h2{font-size:13pt;margin:15px 0 4px}
p{margin:5px 0}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border-bottom:1px solid #ddd;padding:6px;text-align:left}
td{text-align:right;font-weight:bold}th{font-weight:400}tr:nth-child(1){background:#edf8f5;color:#00665c;font-size:12pt}tr:nth-child(1) th{font-weight:bold}
section,table,footer{break-inside:avoid}footer{border-top:1px solid #444;border-bottom:0;margin-top:12px;font-size:10pt}
@media screen{body{padding:20px}button{padding:12px 18px;background:#122;border:0;border-radius:8px;color:white;cursor:pointer}}
@media print{button{display:none}body{font-size:10.5pt;line-height:1.33}th,td{padding:5px}h2{margin-top:12px}}
</style></head><body>
<header><strong>Xalveriq</strong><span>${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })} · INR · Annual Billing</span></header>
<h1>Pharmacy Discovery ${q.fromOnly ? 'starting estimate' : 'estimate'}</h1>
<p>${plan.name} · ${s.type === 'hospital' ? 'Hospital website with pharmacy section' : 'Medical store website'} · ${s.maintenance ? 'Optional managed assistance requested' : 'Self-service stock updates'}${s.disclosure ? ' · PTR/PTC requested' : ''}</p>
${q.fromOnly ? '<p><b>Note:</b> Enterprise Custom uses "from" starting figures. Final scope and advance depend on the approved written quote.</p>' : ''}
<table><tbody>
${row('First-year total (setup + year 1)', fmt(q.firstYear))}
${row('One-time setup fee', fmt(q.setup))}
${row('Annual subscription (year 1)', fmt(q.annual))}
${row(q.fromOnly ? 'Illustrative 50% booking advance' : '50% booking advance', fmt(q.advance))}
${row('Remaining 50% before launch', fmt(q.balance))}
${row('From year 2 (annual renewal)', fmt(q.year2) + '/year')}
${s.maintenance ? row('Optional managed assistance (billed separately)', p.money(p.maintenance) + '/month') : ''}
</tbody></table>
<p>${s.maintenance ? 'Optional managed assistance (' + p.money(p.maintenance) + '/month) is separate from the annual plan and is not included in the 50% yearly booking advance.' : 'Self-service stock updates are included in the plan.'}</p>
<section><h2>To be confirmed or quoted separately</h2>${q.pending.map(t => '<p>' + t + '</p>').join('')}${reqNames.length ? '<p>Add-ons to discuss (unpriced): ' + reqNames.join(', ') + '</p>' : ''}</section>
<section><h2>Included scope (${plan.name})</h2><p>${plan.bullets.join(' · ')}</p></section>
<section><h2>Booking &amp; service terms</h2>
<p>1. Request quote → 2. Confirm written scope &amp; full costs → 3. Pay 50% advance → 4. Private preview prepared → 5. Review &amp; approve → 6. Pay remaining balance before launch → 7. Go live &amp; owner training.</p>
<p>Setup is charged once. Subscriptions renew yearly at the agreed rate. No payment has been received and no booking is confirmed by this planning estimate.</p>
<p>Existing signed quotations and customer terms remain unchanged. These prices apply to new enquiries only. Refund, cancellation, delivery and domain ownership terms are set in the written agreement.</p></section>
<footer><b>Xalveriq · ${window.XQ_SITE.phoneDisplay}</b><span>Pricing version ${p.version}</span></footer>
<button onclick="window.print()">Print / Save PDF</button></body></html>`;
};

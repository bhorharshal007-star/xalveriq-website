// Standalone, printable document built only from the validated catalogue.
window.XQ.estimate = state => {
  const p = window.XQ_PHARMACY;
  const s = p.parse(p.encode(state));
  const plan = p.plans[s.plan];
  const q = p.quote(s);
  if (!q) return '';
  const row = (label,value) => '<tr><th scope="row">'+label+'</th><td>'+p.money(value)+'</td></tr>';
  const features = p.features.map(r => [r[0],r[1+p.ids.indexOf(s.plan)]]);
  const extras = s.addons.map(id=>p.catalogue.find(m=>m.id===id).name + ' · ' + p.money(p.fees[id].setup) + ' setup + ' + p.money(p.fees[id].monthly) + '/month');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Xalveriq — ${plan.name} pharmacy estimate</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@page{size:A4;margin:13mm}
*{box-sizing:border-box}body{max-width:180mm;margin:auto;color:#161711;font:11pt/1.4 "Segoe UI",Arial,sans-serif}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:2px solid #00665c;padding:12px 0}
b,h2,header strong{color:#00665c}header strong{font-size:20pt}h1{font-size:21pt;margin:14px 0 4px}h2{font-size:13pt;margin:15px 0 4px}
p{margin:5px 0}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border-bottom:1px solid #ddd;padding:6px;text-align:left}
td{text-align:right;font-weight:bold}th{font-weight:400}tr:nth-child(-n+2){background:#edf8f5;color:#00665c;font-size:12pt}tr:nth-child(-n+2) th{font-weight:bold}
section,table,footer{break-inside:avoid}footer{border-top:1px solid #444;border-bottom:0;margin-top:12px;font-size:10pt}
@media screen{body{padding:20px}button{padding:12px 18px;background:#122;border:0;border-radius:8px;color:white;cursor:pointer}}
@media print{button{display:none}body{font-size:10.5pt;line-height:1.33}th,td{padding:5px}h2{margin-top:12px}}
</style></head><body>
<header><strong>Xalveriq</strong><span>${new Date().toLocaleDateString('en-IN',{dateStyle:'long'})} · INR</span></header>
<h1>Pharmacy Discovery estimate</h1>
<p>${plan.name} · ${s.type === 'hospital' ? 'Hospital' : 'Retail'} pharmacy · ${s.maintenance ? 'Managed edits requested' : 'Self-service'}${s.disclosure?' · PTR/PTC requested':''}</p>
<table><tbody>
${row('First month including setup',q.initial)}${row('Then each month',q.monthly)}
${row('One-time setup',plan.setup)}
${s.maintenance || s.addons.length ? row('Monthly plan before extras',plan.monthly) : ''}
${s.maintenance?row('Managed edits · monthly',p.maintenance):''}
${s.addons.length ? row('Confirmed add-ons · setup',q.setup-plan.setup)+row('Confirmed add-ons · monthly',q.monthly-plan.monthly-(s.maintenance?p.maintenance:0)):''}
${row('12-month illustration including setup',q.twelve)}
</tbody></table>
<p>The same monthly rate continues from month 13 if your plan and rates stay unchanged.</p>
<section><h2>To be quoted or reviewed separately</h2>${q.pending.map(t=>'<p>'+t+'</p>').join('')}</section>
<section><h2>Included scope</h2><p>${features.filter(([,v])=>!['No','None','Extra'].includes(v)).map(([k,v])=>v==='Included'?k:k+' ('+v+')').concat(extras).join(' · ')}</p>
<p>Excluded from plan · ${features.filter(([,v])=>['No','None','Extra'].includes(v)).map(([k])=>k).join(', ') || 'custom integrations and additional usage'}.</p></section>
<section><h2>Terms for new enquiries</h2>
<p>Owner approval is required before publication. Self-service, bug fixes and core support are included. Optional managed edits cover minor changes and supplied files, subject to written scope of up to four requests and two hours total per month.</p>
<p>Integrations depend on compatibility and configuration. The written quote sets domain renewals, hosting limits, messaging allowances and overages. The agreement governs cancellation, refunds and service levels. Existing signed quotes remain unchanged.</p>
<p>No tax added. No automatic subscription or payment. This estimate is for planning only and is not a receipt or invoice.</p></section>
<footer><b>Xalveriq · ${window.XQ_SITE.phoneDisplay}</b><span>Pricing version ${p.version}</span></footer>
<button onclick="window.print()">Print / Save PDF</button></body></html>`;
};

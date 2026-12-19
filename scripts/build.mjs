// Regenerate marked static fragments in place. The site is served from the repository root.
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const settings = {};
for (const file of ['site','pharmacy-pricing']) {
  const filename = 'assets/config/'+file+'.js';
  runInNewContext(readFileSync(filename,'utf8'), {window:settings, URLSearchParams}, {filename});
}
const p = settings.XQ_PHARMACY;
const {money, plans, ids} = p;
const read = path => readFileSync(path, 'utf8');
function update(path, value) {
  if (read(path) === value) return;
  if (process.argv.includes('--check')) throw Error('Run npm run build to refresh ' + path);
  writeFileSync(path, value);
}
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const each = fn => ids.map(id => fn(plans[id], id, p.quote(p.parse(new URLSearchParams({plan:id}))))).join('\n');
const cells = values => values.map(v => '<td>' + esc(v) + '</td>').join('');
const pricingRows = p.features;
const blocks = {
  start:p.start,
  maintenance:money(p.maintenance) + '/month',
  contact:read('scripts/pharmacy-form.html').trim().replaceAll('CONTACT_NUMBER',settings.XQ_SITE.whatsapp).replaceAll('CONTACT_TEL',settings.XQ_SITE.phone),
  terms:each(plan => `<tr><th scope="row">${plan.name}</th><td>${money(plan.setup)} setup + ${money(plan.monthly)} per month</td></tr>`),
  cards:each((plan,id) => `<article class="tier ${id}" data-tier="${id}">
  <h3>${plan.name}</h3>${id === 'professional' ? '<b class="recommend">Recommended</b>' : ''}
  <p class="cost">${money(plan.monthly)}<small>/month</small></p>
  <p>+ ${money(plan.setup)} one-time setup</p>
  <ul>${[6,8,9,10,11,12,13].map(row => {
    const val = p.features[row][ids.indexOf(id)+1];
    if (val === 'No' || val === 'None') return '';
    const text = {6:'Hosting and domain ' + val.toLowerCase(),8:val + ' Excel upload',9:'WhatsApp owner reminders',10:val,11:val + ' analytics',12:'PTR/PTC publication tools',13:'Multiple branches'}[row];
    return '<li>'+esc(text)+'</li>';
  }).join('')}</ul>
  <button type="button" class="btn js-only" aria-pressed="false" data-plan="${id}">Choose ${plan.name}</button>
</article>`),
  comparison:'<thead><tr><th scope="col">Features</th>'+each(plan=>'<th scope="col">'+plan.name+'</th>')+'</tr></thead><tbody>'+
    pricingRows.map(([label,...values])=>'<tr><th scope="row">'+esc(label)+'</th>'+cells(values)+'</tr>').join('\n')+'</tbody>',
  catalogue:p.categories.map((name,i)=>`<section class="module-group" data-group="${i}"><h3>${name}</h3><div class="modules">`+
    p.catalogue.filter(m=>m.category===i).map(m=>`<article><h4>${m.name}</h4><p>${m.description}</p>
    <button class="js-only" type="button" data-module="${m.id}" aria-pressed="false" aria-label="Discuss requirements for ${m.name}">${p.confirmed(m.id) ? 'Add · '+money(p.fees[m.id].setup)+' setup + '+money(p.fees[m.id].monthly)+'/month' : 'Discuss requirements'}</button></article>`).join('\n')+'</div></section>').join('\n'),
  metadata:`<meta name="description" content="Pharmacy Discovery. Searchable stock, owner review and a counter QR poster. ${p.start} on Basic. Hosting and domain extra.">
<meta property="og:description" content="${p.start}. Basic hosting and domain cost extra.">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Service',name:'Pharmacy Discovery',provider:{'@type':'Organization',name:'Xalveriq'},description:p.start+'. Basic hosting and domain cost extra.',offers:ids.map(id=>({'@type':'Offer', name:plans[id].name,url:'https://xalveriq.vercel.app/industries/pharmacy/?plan='+id+'#pricing',priceSpecification:[['One-time setup','setup'],['Monthly subscription','monthly']].map(([name,key])=>({'@type':'UnitPriceSpecification',name,priceCurrency:'INR',price:plans[id][key],...(key==='monthly'?{billingDuration:'P1M'}:{})}))}))})}</script>`
};
for (const path of ['index.html','industries/pharmacy/index.html','terms/index.html']) {
  const html = read(path).replace(/<!--xq:(\w+)-->[\s\S]*?<!--\/xq-->/g,(_,key)=>{
    if (!Object.hasOwn(blocks,key)) throw Error('Unknown fragment '+key);
    return '<!--xq:'+key+'-->'+blocks[key]+'<!--/xq-->';
  });
  update(path,html);
}
const css='assets/pharmacy-solutions/xalveriq-shared.css';
update(css,read(css).split(':root{')[0]+read('index.html').split('<style>')[1].split('</style>')[0].trim()+'\n');
console.log('Pharmacy Discovery · '+p.version+' · static pages up to date');



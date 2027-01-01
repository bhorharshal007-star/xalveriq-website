// Public homepage. No stock changes, private enquiry fields or demo data
// are written to analytics, browser storage or the address bar.
(() => {
  const site=window.XQ_SITE;
  const byId=id=>document.getElementById(id);
  const params=new URLSearchParams(location.search);
  const redirects={
    '#pricing':'/india/#pricing','#rates':'/india/#rates','#comparison':'/india/#comparison',
    '#industries':'/workflows/#industries','#tabs':'/india/#comparison','#sw-ph':'/workflows/#sw-ph',
    '#sw-lead':'/workflows/#sw-lead','#scenario':'/workflows/#scenario'
  };
  function route(){
    if(['#work','#sample-stock','#pharmacy-discovery'].includes(location.hash)){
      byId('pharmacy-discovery').open=true;
      requestAnimationFrame(()=>byId(location.hash.slice(1)).scrollIntoView());
    }
    if(params.get('industry')==='pharmacy'){
      location.replace('/india/'+location.search+'#contact');
      return;
    }
    if(Object.hasOwn(redirects,location.hash))location.replace(redirects[location.hash]);
  }
  route();
  window.addEventListener('hashchange',route);
  const stock=byId('sample-stock');
  const states=[
    ['In stock','One pack left','Sell last pack'],
    ['In stock','Sold · Awaiting review','Approve update'],
    ['Out of stock','Published to sample store','Reset demo']
  ];
  let stage=0;
  stock.onclick=()=>{
    stage=(stage+1)%states.length;
    const [status,note,label]=states[stage];
    stock.closest('.counter').dataset.state=String(stage);
    byId('public-status').textContent=status;
    byId('stock-note').textContent=note;
    stock.textContent=label;
  };

  // These local events intentionally contain no URLs or field values.
  function measure(event){
    document.dispatchEvent(new CustomEvent('xq:interaction',{detail:{event}}));
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('a.btn,a.onward'))measure('cta_click');
  });
  const form=byId('brief'), f=form.elements;
  const submit=form.querySelector('button[type=submit]');
  const status=byId('brief-status');
  const agency=params.get('topic')==='agency';
  if(agency){
    byId('reach-title').textContent='Discuss a partner pilot.';
    f.problem.placeholder='What does your team need to deliver for a client?';
  }
  form.addEventListener('input',()=>measure('form_start'),{once:true});
  const local=Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Kolkata';
  const zones=Intl.supportedValuesOf?.('timeZone')||['UTC','Asia/Kolkata','Europe/London','America/New_York'];
  for(const name of new Set([local,'UTC',...zones]))f.zone.add(new Option(name.replaceAll('_',' '),name));
  function callTime(){
    f.call.setCustomValidity('');
    byId('time-help').textContent='We’ll confirm availability by email. This is a request only.';
    if(!f.call.value)return '';
    const val=f.call.value;
    const clock=new Intl.DateTimeFormat('sv-SE',{timeZone:f.zone.value,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    const target=Date.parse(val+'Z');
    let utc=target;
    for(let i=0;i<3;i++){
      const asLocal=clock.format(utc).replace(' ','T');
      utc+=target-Date.parse(asLocal+'Z');
    }
    const error=clock.format(utc).replace(' ','T')!==val?'Choose a time that exists in this time zone.':utc<=Date.now()?'Choose a future time.':'';
    if(error){f.call.setCustomValidity(error);byId('time-help').textContent=error;return '';}
    const ist=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}).format(utc);
    byId('time-help').textContent=ist+' in Pune. We’ll confirm availability by email.';
    return val.replace('T',' ')+' ('+f.zone.value+') / '+ist+' IST';
  }
  f.call.onchange=f.zone.onchange=callTime;
  const draft=byId('draft');
  let requestId;
  form.addEventListener('input',e=>{
    e.target.setCustomValidity('');
    draft.hidden=true;
    status.textContent='';
    requestId=undefined;
  });
  form.addEventListener('invalid',e=>{
    const details=e.target.closest('details');
    if(details)details.open=true;
  },true);
  byId('copy-draft').onclick=async()=>{
    const preview=byId('preview');
    try{await navigator.clipboard.writeText(preview.value);status.textContent='Copied. Paste into your email to '+site.email+'.';}
    catch{preview.focus();preview.select();status.textContent='Select Copy to save the highlighted message.';}
  };
  if(site.schedulingUrl?.startsWith('https://')){
    const booking=document.createElement('a');
    booking.href=site.schedulingUrl;
    booking.textContent='See available times ↗';
    booking.target='_blank';
    booking.rel='noopener noreferrer';
    booking.onclick=()=>measure('calendar_open');
    document.querySelector('.reach-links').append(booking);
  }
  if(site.enquiryUrl){
    submit.textContent='Send enquiry';
    byId('delivery-note').textContent='Send your request to Xalveriq. A call time still needs confirmation.';
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(submit.disabled)return;
    const data=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
    if(!data.name)f.name.setCustomValidity('Enter your name.');
    if(!data.problem)f.problem.setCustomValidity('Describe the task you want to improve.');
    if(data.website&&!/^https?:\/\//i.test(data.website))f.website.setCustomValidity('Use an https:// or http:// address.');
    const time=callTime();
    if(!form.reportValidity())return;
    const subject=agency?'Agency partner pilot':'Workflow enquiry';
    const body=['Hello Xalveriq,','',data.problem,'',time?'Preferred 20-minute call: '+time:'',data.scope?'Budget or timeline: '+data.scope:'',data.website,data.name,data.email].filter(Boolean).join('\n');
    const mail='mailto:'+site.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    byId('preview').value=body;
    byId('mail-draft').href=mail;
    if(!site.enquiryUrl){
      draft.hidden=false;
      status.textContent='Draft ready. Open your email app to review and send, or copy the text below.';
      measure('draft_prepared');
      byId('mail-draft').focus();
      return;
    }
    requestId??=crypto.randomUUID();
    submit.disabled=true;
    const fields=[...form.querySelectorAll('input,textarea,select')];
    fields.forEach(field=>{field.readOnly=true;});
    f.zone.disabled=true;
    status.textContent='Sending…';
    try{
      const response=await fetch(site.enquiryUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,requestId,agency}),signal:AbortSignal.timeout(12000)});
      const result=await response.json();
      if(!response.ok||result.received!==true||result.requestId!==requestId)throw Error();
      status.textContent='Enquiry received. Any requested call time still needs confirmation.';
      measure('enquiry_received');
      draft.hidden=true;
      form.reset();
      requestId=undefined;
      callTime();
    }catch{
      status.textContent='We couldn’t confirm receipt. Your details are still here. Retry or use email.';
      draft.hidden=false;
    }finally{
      fields.forEach(field=>{field.readOnly=false;});
      f.zone.disabled=false;
      submit.disabled=false;
    }
  });
  submit.disabled=false;
})();


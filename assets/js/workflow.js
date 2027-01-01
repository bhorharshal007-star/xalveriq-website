// Illustrative sequences only. No customer connections or network activity.
(() => {
  const el = id => document.getElementById(id);
  const example = el('scenario');
  const tabs = [el('sw-ph'), el('sw-lead')];
  const examples = [
    ['meta','New enquiry','NEET Foundation','Brochure sent','Counsellor assigned','Demo class booked','Can you confirm my NEET demo class?', 'Yes! Your demo class is booked for Saturday at 10 am.'],
    ['phone','Missed call','Clinic reception','Booking link sent','Visit confirmed','Reminder scheduled','Can I book a check-up?', 'Yes. Choose a time using the appointment link.'],
    ['google','New enquiry','Dental check-up','Time slots sent','Visit confirmed','Recall scheduled','Can I book a dental check-up?', 'Your dental check-up is confirmed for Tuesday.'],
    ['meta','New property lead','Apartment enquiry','Brochure sent','Agent assigned','Site visit booked','Can I visit the apartment?', 'Your site visit is booked. Here is the location.'],
    ['gmail','New client','Tax return','Checklist sent','Files tracked','Reminder scheduled','Which documents do you need?', 'Here is the checklist for your tax return.'],
    ['gmail','New application','Sales role','Details collected','Recruiter notified','Interview booked','When is my interview?', 'Your interview is confirmed for Tuesday morning.'],
    ['ig','New enquiry','Salon appointment','Time slots sent','Stylist notified','Booking confirmed','Do you have a slot on Friday?', 'Yes, your Friday appointment is confirmed.']
  ];
  const icons = {
    phone: '<path d="M4 3h4l2 5-2 2q2 4 6 6l2-2 5 2v4q-6 3-13-4T4 3Z"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    list: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8m-8 5h8"/>',
    user: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2q0-4 6-4t6 4v2m1-11 2 2 4-5"/>'
  };
  function row(icon, title, note) {
    const li = document.createElement('li');
    const graphic = icons[icon]
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + icons[icon] + '</svg>'
      : '<svg><use href="#' + icon + '"/></svg>';
    li.innerHTML = '<span aria-hidden="true">' + graphic + '</span><div><b></b><small></small></div>';
    li.querySelector('b').textContent = title;
    li.querySelector('small').textContent = note;
    return li;
  }
  el('ph-steps').append(row('xlsx','Stock imported','Excel or CSV'), row('list','Changes reviewed','Inventory draft'),
    row('user','Owner approved','Ready to publish'), row('check','Catalogue updated','Search and QR poster'));
  function render() {
    const [icon,start,subject,message,assign,finish,ask,reply] = examples[example.selectedIndex];
    el('lead-steps').replaceChildren(row(icon,start,subject),row('wa',message,'WhatsApp'),
      row('user',assign,'Team update'),row('gcal',finish,'Calendar'));
    el('ask').textContent = ask;
    el('reply').textContent = reply;
  }
  example.addEventListener('change', render);
  function switchDemo(i) {
    tabs.forEach((tab,j) => {
      tab.tabIndex = i === j ? 0 : -1;
      tab.setAttribute('aria-selected',String(i === j));
      el(tab.getAttribute('aria-controls')).hidden = i !== j;
    });
    el('chat').hidden = i === 0;
    el('stock').hidden = i === 1;

  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => switchDemo(i);
    tab.onkeydown = e => {
      if (!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : 1-i;
      switchDemo(next);
      tabs[next].focus();
    };
  });
  if(new URLSearchParams(location.search).get('demo')==='onboarding')example.value='onboarding';
  render();
  function fromLocation(){
    if(location.hash==='#booking')el('booking').open=true;
    if(['#sw-lead','#scenario'].includes(location.hash))switchDemo(1);
    else if(location.hash==='#sw-ph'||!location.hash)switchDemo(0);
  }
  fromLocation();
  window.addEventListener('hashchange',fromLocation);
})();

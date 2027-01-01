// Shared by the marketing, pharmacy and terms pages.
(() => {
  const header = document.getElementById('navwrap');
  const button = document.getElementById('menubtn');
  const menu = document.getElementById('mmenu');
  function expand(open) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  // Some mobile browsers suppress the next click after a fast globe drag.
  // Accept a tap on release, and ignore only its following compatibility click.
  let tap=null,lastTap=-Infinity;
  button.addEventListener('pointerdown',e=>{
    if(e.isPrimary && e.pointerType==='touch')tap={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  button.addEventListener('pointercancel',()=>{tap=null;});
  button.addEventListener('pointerup',e=>{
    if(tap?.id!==e.pointerId)return;
    const moved=Math.hypot(e.clientX-tap.x,e.clientY-tap.y);
    tap=null;
    if(moved>10)return;
    lastTap=e.timeStamp;
    expand(menu.hidden);
  });
  button.addEventListener('click',e=>{
    if(e.detail>0 && e.timeStamp-lastTap<500)return;
    expand(menu.hidden);
  });
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    expand(false);
    if (link.pathname === location.pathname && link.hash) {
      const section = document.getElementById(link.hash.slice(1));
      if (section) {
        section.tabIndex = -1;
        section.focus({preventScroll:true});
      }
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) { expand(false); button.focus(); }
  });
  for (const name of ['click','focusin']) {
    document.addEventListener(name, event => {
      if (!menu.hidden && !header.contains(event.target)) expand(false);
    });
  }
  matchMedia('(max-width: 1020px)').addEventListener('change', () => expand(false));
  const scroll = () => header.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', scroll, {passive:true});
  scroll();

  // Only display channels with an explicitly configured public address.
  const footer=document.querySelector('footer .foot');
  const channels=window.XQ_SITE?.socials;
  if(footer && channels){
    const group=document.createElement('nav');
    group.className='social-links';
    group.setAttribute('aria-label','Xalveriq on social media');
    const icons={
      Instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.25"/><circle cx="17.45" cy="6.65" r=".53"/>',
      LinkedIn:'<path stroke="none" fill="currentColor" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2m1 7h3v10H5zm1.5-4.8a1.75 1.75 0 1 0 .01 3.5 1.75 1.75 0 0 0-.01-3.5M10 9v10h3v-5.3c0-3.1 3.45-3.1 3.45 0V19h3v-6.2c0-4.55-4.8-5.15-6.5-2.55V9z"/>',
      YouTube:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M2 6Q3 4.5 12 4.5T22 6Q23 7 23 12T22 18Q21 19.5 12 19.5T2 18Q1 17 1 12T2 6M10 8.5v7l6-3.5z"/>'
    };
    for(const [name,icon] of Object.entries(icons)){
      const address=channels[name.toLowerCase()];
      if(!address?.startsWith('https://'))continue;
      const link=document.createElement('a');
      link.href=address;
      link.target='_blank';
      link.rel='noopener noreferrer';
      const founder=name==='YouTube';
      link.title=founder?'BuildXHarshal on YouTube':('Xalveriq on '+name);
      link.setAttribute('aria-label',link.title+' (opens in a new tab)');
      link.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9">'+icon+'</svg>';
      if(founder){
        link.className='founder-channel';
        const caption=document.createElement('span');
        caption.textContent='Harshal’s founder journey';
        link.append(caption);
      }
      group.append(link);
    }
    if(group.childElementCount)footer.append(group);
  }

  const track=document.querySelector('.tool-track');
  if(track){
    const copy=track.firstElementChild.cloneNode(true);
    copy.setAttribute('aria-hidden','true');
    track.append(copy);
    const windowEl=track.parentElement;
    windowEl.classList.add('loop');
    if('IntersectionObserver' in window){
      new IntersectionObserver(([entry])=>{
        windowEl.classList.toggle('on-screen',entry.isIntersecting);
      }).observe(windowEl);
    }else windowEl.classList.add('on-screen');
  }
  if('IntersectionObserver' in window){
    // Stagger only rows arriving together, even on a deep link to pricing.
    const appear=new IntersectionObserver(entries=>{
      let order=0;
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue;
        target.style.setProperty('--arrival',Math.min(order++,5)*65+'ms');
        target.classList.add('arrived');
        appear.unobserve(target);
      }
    },{rootMargin:'0px 0px -4% 0px'});
    document.querySelectorAll('.service-list tr,#pricing .pc,#pricing .tier,#pricing .rate-strip>a').forEach(el=>appear.observe(el));
  }
  if (!document.querySelector('.launch,.studio')) return;
  const sections = document.querySelectorAll('.reveal,.stagger,.timeline');
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        reveal.unobserve(entry.target);
      }
    });
    sections.forEach(section => reveal.observe(section));
  } else sections.forEach(section => section.classList.add('in'));
  document.addEventListener('focusin', event => {
    event.target.closest('.reveal,.stagger')?.classList.add('in');
  });
})();

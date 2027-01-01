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

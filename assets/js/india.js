// India price cards and legacy quote links.
(() => {
  const comparison=document.getElementById('comparison');
  function reveal(){
    if(location.hash==='#comparison')comparison.open=true;
    if(location.hash==='#rates')document.getElementById('rates').open=true;
  }
  reveal();
  window.addEventListener('hashchange',reveal);
  const dialog=document.getElementById('contact');
  let trigger;
  function sync(){
    if(location.hash==='#contact'){
      if(!dialog.open)dialog.showModal();
    }else if(dialog.open)dialog.close();
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href="#contact"]');
    if(!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    e.preventDefault();
    trigger=link.closest('#mmenu')?document.getElementById('menubtn'):link;
    if(location.hash!=='#contact')history.pushState(null,'','#contact');
    const card=link.closest('.pc');
    if(card){
      const form=document.getElementById('form');
      const index=[...card.parentNode.children].indexOf(card);
      if(document.getElementById('general-contact').hidden){
        history.replaceState(null,'',location.pathname+'#contact');
        document.getElementById('ph-industry').selectedIndex=0;
        document.getElementById('ph-industry').dispatchEvent(new Event('change'));
      }
      form.elements.type.selectedIndex=[6,0,1,2,4,7,3,5,7][index];
      form.elements.need.value=index===5?'New website':'Automation setup';
    }
    sync();
  });
  dialog.querySelector('.close-form').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const box=dialog.getBoundingClientRect();
    if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>{
    if(location.hash==='#contact')history.replaceState(null,'',location.pathname+location.search);
    trigger?.focus({preventScroll:true});
  });
  window.addEventListener('hashchange',sync);
  window.addEventListener('pageshow',sync);
  sync();
})();


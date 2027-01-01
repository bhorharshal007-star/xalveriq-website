// Each phase sweeps a field of rays over a half sphere. The tilt determines
// depth, so the tips move independently without detaching from their rays.
(() => {
  const canvas=document.getElementById('sky');
  const ctx=canvas.getContext('2d');
  const section=document.getElementById('playbook');
  let focusX=0,focusY=0,aimX=0,aimY=0;
  const limit=v=>Math.max(-1,Math.min(1,v));
  section.addEventListener('pointermove',e=>{
    if(motion.matches)return;
    const rect=canvas.getBoundingClientRect();
    aimX=limit((e.clientX-rect.left)/rect.width*2-1);
    aimY=limit((e.clientY-rect.top)/rect.height*2-1);
  },{passive:true});
  section.addEventListener('pointerleave',()=>{aimX=aimY=0;});
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,min}=Math;
  let w,h,view=false,frame=0,clock=0,last=0;
  // Three overlapping layers. Each filament has a fixed heading and seed.
  // A moving wave passes across neighbours instead of spinning the whole fan.
  const rays=Array.from({length:348},(_,i)=>{
    const band=i%3,seed=(i*.618033989)%1;
    return {band,seed,t:(Math.floor(i/3)+seed)/116,variation:sin(17.19*i)};
  });
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  function paint(){
    if(!w||!h)return;
    const sunset=.5-.5*cos(clock*.38);
    const focus=.5+.22*focusX;
    const r=min(w*.51,h*.96);
    const reach=min(w*.475,r*1.25);
    const rise=motion.matches?1:1-Math.pow(1-min(1,clock/1.35),3);
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w*(.5+.072*focusX),h+1);
    const sky=ctx.createRadialGradient(0,0,0,0,0,h*1.18);
    sky.addColorStop(0,'#fff5c6');
    sky.addColorStop(.18,'rgb('+mix([255,198,89],[255,165,84],sunset)+')');
    sky.addColorStop(.42,'rgb('+mix([225,215,181],[255,213,164],sunset)+')');
    sky.addColorStop(.72,'rgb('+mix([189,222,255],[200,209,255],sunset)+')');
    sky.addColorStop(1,'rgba(224,242,255,0)');
    ctx.save();
    ctx.scale(1.67,1);
    ctx.fillStyle=sky;
    ctx.fillRect(-w,-h-2,w*2,h+2);
    ctx.restore();
    const colors=[[44,144,255],[45,87,245],[54,61,237]].map((a,i)=>mix(a,[[64,107,255],[88,74,236],[52,55,218]][i],sunset));
    const strokes=colors.map(c=>{
      const g=ctx.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,'rgba(255,176,52,0)');
      g.addColorStop(.24,'rgba(236,136,55,.54)');
      g.addColorStop(.69,'rgba('+c+',.78)');
      g.addColorStop(1,'rgb('+c+')');
      return g;
    });
    for(const {band,t,seed,variation} of rays){
      if(w<620 && seed<.35)continue;
      const wave=sin(t*12-clock*1.04+band*.85);
      const sweep=cos(t*5+clock*.67);
      const near=Math.exp(-95*(t-focus)**2);
      const angle=t*PI+.016*wave*sin(t*PI);
      const length=(.85-band*.163+.105*variation+.055*wave+.026*sweep+
        .085*near*(Math.abs(focusX)-focusY))*(.49+.51*rise);
      const x=-cos(angle)*reach*length,y=-sin(angle)*r*length;
      const k=(seed>.81?2:band);
      const size=(w<620?1.05:1.64)*(.6+1.15*seed);
      ctx.lineWidth=(w<620?.58:.93)*(.68+seed*.68);
      ctx.globalAlpha=(.52+.43*seed)*(.68+rise*.32);
      ctx.strokeStyle=strokes[k];
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle='rgb('+colors[k]+')';
      ctx.beginPath();ctx.arc(x,y,size,0,2*PI);ctx.fill();
      if(seed>.79){
        const p=(clock*.3+t*2.5+seed)%1;
        ctx.globalAlpha=sin(p*PI)*.85;
        ctx.strokeStyle='#fff';ctx.lineWidth=size*.83;
        ctx.beginPath();ctx.moveTo(x*p,y*p);ctx.lineTo(x*(p-.038),y*(p-.038));ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
    const light=ctx.createRadialGradient(0,0,0,0,0,r*.42);
    light.addColorStop(0,'#fff');
    light.addColorStop(.13,'#fffadc');
    light.addColorStop(.46,'rgba(255,197,76,.55)');
    light.addColorStop(1,'rgba(255,153,0,0)');
    ctx.fillStyle=light;
    ctx.fillRect(-r,-r,r*2,r+2);
    ctx.restore();
  }
  function schedule(){
    if(!frame&&view&&!document.hidden&&!motion.matches)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!view||document.hidden||motion.matches)return;
    const dt=min(.06,(now-last)/1000);

    last=now;
    clock+=dt;

    focusX+=(aimX-focusX)*(1-Math.exp(-dt*7));
    focusY+=(aimY-focusY)*(1-Math.exp(-dt*7));
    paint();
    schedule();
  }
  motion.addEventListener('change',()=>{
    focusX=aimX=focusY=aimY=0;
    if(w)paint();
    schedule();
  });
  document.addEventListener('visibilitychange',schedule);
  new ResizeObserver(()=>{
    const scale=min(devicePixelRatio,2);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=w*scale;canvas.height=h*scale;
    ctx.scale(scale,scale);paint();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{view=entry.isIntersecting;schedule();}).observe(canvas);
})();

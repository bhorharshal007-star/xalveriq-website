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
  let w,h,view=false,shade=0;
  let last=0,frame=0,index=0,phase=0,clock=0;
  const rays=Array.from({length:584},(_,i)=>{
    const depth=(i+.5)/584;
    return [i*2.399963,depth,Math.sqrt(1-depth*depth),.81+.175*sin(i*8.122),i%11];
  });
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  const palettes=[
    [[36,93,244],[41,146,248],[49,69,238]],
    [[43,118,244],[46,180,215],[61,94,233]],
    [[57,96,234],[58,152,238],[60,69,212]],
    [[34,86,224],[54,150,247],[68,102,230]]
  ];
  function paint(){
    const t=phase/5, twilight=t*t*(3-2*t);
    const next=palettes[(index+1)%4];
    const colors=palettes[index].map((rgb,i)=>mix(rgb,next[i],twilight));
    const r=min(w*.50,h*.93);
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w*(.5+.135*focusX),h+1);
    // Backlight, orbiting filaments, the solar limb and a thin horizon.
    const glow=ctx.createRadialGradient(0,0,0,0,0,r*1.24);
    glow.addColorStop(0,'#ffb64a');
    glow.addColorStop(.23,'rgba('+mix([255,198,87],[255,231,169],shade)+',.93)');
    glow.addColorStop(.54,'rgba(255,216,140,.46)');
    glow.addColorStop(1,'rgba(220,239,255,0)');
    ctx.save();
    ctx.scale(1.55,1);
    ctx.fillStyle=glow;
    ctx.fillRect(-w,-h-2,w*2,h+2);
    ctx.restore();
    const blueprints=colors.map(colour=>{
      const brush=ctx.createRadialGradient(0,0,0,0,0,r);
      brush.addColorStop(0,'rgba(255,165,76,.38)');
      brush.addColorStop(.32,'rgba('+colour+',.53)');
      brush.addColorStop(.68,'rgba('+colour+',.68)');
      brush.addColorStop(1,'rgba('+colour+',.8)');
      return brush;
    });
    ctx.save();
    ctx.scale(min(w*.485/r,1.23),1);
    const length= w<630?315:rays.length;
    for(let i=0;i<length;i++){
      const [phi,depth,horizontal,len,accent]=rays[Math.floor(i*rays.length/length)];
      const angle=phi+clock*.185+focusX*.49;
      const z=horizontal*sin(angle);
      const wave=sin(depth*13+2*angle+clock*.83);
      const size=r*len*(.95+.046*wave-.07*focusY);
      const x=size*horizontal*cos(angle),y=-size*depth;
      const k=accent%3;
      const intensity=.79+z*.2;
      ctx.lineWidth=w<630?.68:1.04;
      ctx.globalAlpha=intensity;
      ctx.strokeStyle=blueprints[k];
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.lineTo(x,y);
      ctx.stroke();
      const dot=(w<630?1.18:2.16)*(1+z*.42)*(accent===1?1.6:.95);
      ctx.globalAlpha=.82+z*.16;
      ctx.fillStyle='rgb('+colors[k]+')';
      ctx.beginPath();
      ctx.arc(x,y,dot,0,PI*2);
      ctx.fill();
      if(accent===1 || accent===2){
        const p=(depth*47+clock*.27)%1;
        ctx.globalAlpha=sin(p*PI);
        ctx.strokeStyle='white';
        ctx.lineWidth=dot;
        ctx.beginPath();
        ctx.moveTo(x*p,y*p);
        ctx.lineTo(x*(p-.025),y*(p-.025));
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.globalAlpha=1;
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
    phase=clock%5;
    index=Math.floor(clock/5)%palettes.length;
    shade=.46*(1-cos(clock*.34));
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
    const scale=min(devicePixelRatio,1.5);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=w*scale;canvas.height=h*scale;
    ctx.scale(scale,scale);paint();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{view=entry.isIntersecting;schedule();}).observe(canvas);
})();

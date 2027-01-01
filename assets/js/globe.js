// Perspective texture sampling with an independently projected network.
// Coastlines from Natural Earth 1:50m land, simplified in hundredths of a degree.
// All routes are illustrative. This renderer never reads visitor locations.
(() => {
  let globe = document.getElementById('planet');
  if (!globe) return;
  let gpu,ctx;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = globe.parentElement;
  const PI = Math.PI, rad = PI / 180, tau = 2 * PI;
  const { sin, cos, sqrt, max, min } = Math;
  const tilt = 14 * rad, roll = -16 * rad;
  const cr = cos(roll), sr = sin(roll), ct = cos(tilt), st = sin(tilt);
  let seed = 207;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // Inverse projection shared by both render paths. Distance in Earth radii.
  const distance=2.23, focal=sqrt(distance*distance-1);
  const magnification=z=>focal/(distance-z);
  const horizon=1/distance;
  const textureWidth = 2048;
  const mask = textureWidth - 1;
  let atlas, bands, pixels, image, coords, spans, diam, centre, radius, rim;
  let vx=0, vy=0, paused = reduce.matches, visible = true, frame = 0, last = 0;
  let clock=0, drag=null, driftX=0, driftY=0, targetX=0, targetY=0;
  const colours = ['#ff5e22','#14eacc','#ffffff','#4858fb','#b67bff','#ff8152','#ffffff','#9bcaff'];
  const nodes = [[73,19],[77,28.6],[77,13],[80,13],[88,22],[55.3,25.2],[51.5,25.29],[103.85,1.3],[100,14],[121,31],
    [139,36],[127,37],[114,22.6],[151.16,-33.87],[144.96,-37.81],[116,-32],[107,-6],[37,-1],[18.5,-33.93],[28,-26],[31,30],
    [29,41],[13,52],[0,51],[2,49],[-4,40],[10,45],[18,59],[-9,39],[-74,41],[-79,44],[-87.7,41.89],[-123,49],
    [-118,34],[-122,38],[-99,19],[-46,-23],[-58.44,-34.61],[-70,-33],[-77,-12],[-80.25,25.8],[-96,33],[-157.85,21.3],
    [174.76,-36.85],[3.4,6.5],[115,40],[-21,64],[121,14],[90,24],[67,25]];
  // Same order as nodes. These are illustrative destinations, never visitor data.
  const countries=[
    'India','India','India','India','India','UAE','Qatar','Singapore','Thailand','China',
    'Japan','South Korea','China','Australia','Australia','Australia','Indonesia','Kenya','South Africa','South Africa',
    'Egypt','Türkiye','Germany','UK','France','Spain','Italy','Sweden','Portugal','USA',
    'Canada','USA','Canada','USA','USA','Mexico','Brazil','Argentina','Chile','Peru',
    'USA','USA','USA','New Zealand','Nigeria','China','Iceland','Philippines','Bangladesh','Pakistan'
  ];
  const vector = ([lon,lat]) => [cos(lat*rad)*sin(lon*rad),sin(lat*rad),cos(lat*rad)*cos(lon*rad)];
  const centres = nodes.map(vector);
  const lights = nodes.flatMap(([lon,lat],i) => Array.from({length: i<5?29:18},(_,j) =>
    [...vector([lon+(rand()-.5)*10,lat+(rand()-.5)*7]),rand()*tau,j===0?2.3:rand()*1.15+.45]));
  // Smaller lights follow coastlines. Select a sparse subset of vertices
  // from the local Natural Earth data instead of sampling the ocean.
  function coastLights(rings){
    const rng=()=>{seed=seed*16807%2147483647;return seed;};
    for(const ring of rings){
      if(ring.length<60)continue;
      for(let i=0;i<ring.length;i+=2){
        if(Math.abs(ring[i+1])>6500 || rng()%31!==0)continue;
        lights.push([...vector([ring[i]/100,ring[i+1]/100]),rand()*tau,rand()*.67+.58]);
      }
    }
  }
  const lines = [];
  // Raised great-circle segments remain attached to their endpoints as the earth turns.
  for (let i=0; i<103; i++) {
    const a = centres[i % centres.length];
    const candidates = centres.filter(b => {
      const dot = a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
      return dot > (i%3 ? .25 : -.53) && dot < .98;
    });
    if (!candidates.length) continue;
    const b = candidates[Math.floor(rand()*candidates.length)];
    const theta = Math.acos(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]);
    const height = min(.213,theta*(.095+rand()*.107));
    const path = [];
    for (let j=0; j<=48; j++) {
      const t = j/48, length = (1+height*sin(PI*t))/sin(theta);
      const m = sin(theta*(1-t))*length, n = sin(theta*t)*length;
      path.push([a[0]*m+b[0]*n,a[1]*m+b[1]*n,a[2]*m+b[2]*n]);
    }
    lines.push({path, end:b, country:countries[centres.indexOf(b)], phase:rand(), rate:.135+rand()*.105, colour:colours[i%colours.length]});
  }

  // Short, concentrated flights across regional hubs. The endpoints use
  // the same geographic coordinate system as intercontinental flights.
  const hubs=[
    [[72.88,19.08],[77.21,28.61],[73.86,18.52],[80.27,13.08],[78.49,17.38],[88.36,22.57],[77.59,12.97],[75.79,26.91]],
    [[-122.42,37.77],[-118.24,34.05],[-95.37,29.76],[-97.74,30.27],[-87.63,41.88],[-84.39,33.75],[-74,40.71],[-77.04,38.91],[-71.06,42.36],[-80.2,25.76],[-104.99,39.74]],
    [[-.12,51.51],[2.35,48.86],[13.4,52.52],[4.9,52.37],[8.68,50.11],[9.19,45.46],[-3.7,40.42],[2.17,41.39],[16.37,48.21],[12.57,55.68]]
  ];
  for(const hub of hubs){
    for(let i=0;i<51;i++){
      const j=i%hub.length;
      const a=vector(hub[j]),b=vector(hub[(j+1+Math.floor(rand()*(hub.length-1)))%hub.length]);
      const height=.018+rand()*.066;
      const path=Array.from({length:49},(_,k)=>{
        const t=k/48;
        const pt=a.map((v,n)=>v+(b[n]-v)*t);
        const scale=(1+sin(PI*t)*height)/Math.hypot(...pt);
        return pt.map(v=>v*scale);
      });
      lines.push({path,end:b,phase:rand(),rate:.24+rand()*.22,colour:colours[i%8]});
    }
  }

  // Use the software path if the device has no compatible graphics context.
  function software(){
    if(!globe.getContext('2d',{willReadFrequently:true})){
      const replacement=globe.cloneNode(false);
      globe.replaceWith(replacement);
      globe=replacement;
    }
    ctx=globe.getContext('2d');
    gpu=null;
  }
  function makeMap(rings) {
    const surface = document.createElement('canvas');
    surface.width = textureWidth;
    surface.height = textureWidth/2;
    const g = surface.getContext('2d',{willReadFrequently:true});
    g.scale(textureWidth/4096,textureWidth/4096);
    // Oversized type and inset caption strips wrap continuously at the seam.
    const ink='#1a1821', ivory='#faf9fe';
    g.fillStyle=ink;
    g.fillRect(0,0,4096,2048);
    g.textAlign='center';
    g.lineJoin='round';
    function type(label,x,y,width,height,weight,outline=0){
      g.save();
      g.font=weight+' 220px "DM Sans",sans-serif';
      const m=g.measureText(label);
      g.translate(x,y);
      g.scale(width/m.width,height/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));
      const baseline=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
      if(outline){
        g.lineWidth=outline;
        g.strokeStyle=g.fillStyle;
        g.strokeText(label,0,baseline);
      }
      g.fillText(label,0,baseline);
      g.restore();
    }
    for(let i=-3;i<=3;i++){
      const y=1024+i*310;
      g.fillStyle=ivory;
      g.fillRect(0,y-155,4096,58);
      for(let j=-1;j<=3;j++){
        type('XALVERIQ',j*4096/3+220+i*452,y+29,1260,212,800,10);
      }
      for(let j=0;j<4;j++){
        const x=1024*j;
        g.fillStyle=ink;
        type('WEBSITES',x+178,y-126,291,32,800);
        type('AUTOMATION',x+686,y-126,389,32,800);
        for(const [offset,caption] of [[408,'WEB'],[955,'AI']]){
          g.fillStyle=ink;
          g.beginPath();g.roundRect(x+offset-56,y-149,112,46,23);g.fill();
          g.fillStyle=ivory;
          type(caption,x+offset,y-126,caption==='AI'?36:74,26,700);
        }
      }
    }
    // Close the texture with a plain cap so the letters don't pinch at the pole.
    g.fillStyle=ink;
    for(const y of [0,2048]){
      const edge=y===0?1:-1;
      g.fillRect(0,y,4096,edge*38);
      g.fillStyle=ivory;g.fillRect(0,y+edge*32,4096,edge*2);
      g.fillStyle=ink;
    }
    // The ribbons travel independently beneath the stationary land texture.
    if(gpu)gpu.upload(surface,0);
    else bands=new Uint32Array(g.getImageData(0,0,surface.width,surface.height).data.buffer);
    g.clearRect(0,0,4096,2048);
    const continents = new Path2D();
    for (const ring of rings) {
      for(let i=0;i<ring.length;i+=2) {
        const x=(18000+ring[i])*4096/36000, y=(9000-ring[i+1])*4096/36000;
        if(i===0) continents.moveTo(x,y);
        else continents.lineTo(x,y);
      }
      continents.closePath();
    }
    g.lineJoin='round';
    g.lineWidth=5.5;
    g.strokeStyle='#c18cff';
    g.shadowBlur=4;
    g.shadowColor='#8347ef';
    g.stroke(continents);
    g.shadowBlur=0;
    const land=g.createLinearGradient(0,180,0,1690);
    land.addColorStop(0,'#4160fa');
    land.addColorStop(.54,'#4666ff');
    land.addColorStop(1,'#425cf5');
    g.fillStyle=land;
    g.shadowBlur=6;g.shadowColor='rgba(17,8,61,.4)';g.shadowOffsetY=5;
    g.fill(continents,'evenodd');
    if(gpu){gpu.upload(surface,1);atlas=true;}
    else atlas = new Uint32Array(g.getImageData(0,0,surface.width,surface.height).data.buffer);
    surface.width=1;
  }

  // Rows of a world-to-camera basis. Rotate all three together so the
  // geography, trails and light sources stay attached across either pole.
  const initial=()=>{
    const s=sin(67*rad), c=cos(67*rad);
    return [
      cr*c-sr*st*s, sr*ct,-cr*s-sr*st*c,
      sr*c+cr*st*s,-cr*ct,-sr*s+cr*st*c,
      ct*s,st,ct*c
    ];
  };
  let basis=initial();
  // Unit quaternions estimated at four-frame intervals in the supplied clip.
  // Interpolate at display refresh rate. Direct interaction takes priority.
  let tour=null;
  const tourLength=10.91;
  function sampleTour(t){
    const pos=min(1,t/tourLength)*(tour.length-1);
    const i=Math.floor(pos), f=pos-i;
    const a=tour[i], b=tour[min(i+1,tour.length-1)];
    let x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
    let z=a[2]+(b[2]-a[2])*f,w=a[3]+(b[3]-a[3])*f;
    const k=2/(x*x+y*y+z*z+w*w);
    basis=[1-k*(y*y+z*z),-k*(x*y-z*w),k*(x*z+y*w),
      k*(x*y+z*w),k*(x*x+z*z)-1,k*(y*z-x*w),
      k*(x*z-y*w),-k*(y*z+x*w),1-k*(x*x+y*y)];
  }
  function move(dx,dy){
    const a=cos(dx), b=sin(dx), c=cos(dy), d=sin(dy);
    for(let i=0;i<3;i++){
      const x=basis[i],y=basis[3+i],z=basis[6+i];
      const depth=z*a-x*b;
      basis[i]=x*a+z*b;
      basis[i+3]=c*y+d*depth;
      basis[i+6]=c*depth-d*y;
    }
  }
  function spin(angle){
    const c=cos(angle), s=sin(angle);
    for(let i=0;i<9;i+=3){
      const x=basis[i],z=basis[i+2];
      basis[i]=x*c-z*s;
      basis[i+2]=x*s+z*c;
    }
  }

  // Cache the angular lookup tables rather than evaluating two inverse
  // trig functions per pixel on every frame.
  const N=16384;
  const atan=Float32Array.from({length:N+1},(_,i)=>Math.atan(i/N)*textureWidth/tau);
  const lat=Uint32Array.from({length:2*N+1},(_,i)=>{
    const fraction=.25-Math.asin((i-N)/N)/tau;
    return min(textureWidth/2-1,Math.floor(textureWidth*fraction))*textureWidth;
  });
  const offsets=new Int32Array(textureWidth/2);
  function texture(){
    for(let row=0;row<offsets.length;row++){
      const band=(row*4096/textureWidth-1024+155)/310;
      const narrow=(band-Math.floor(band))<58/310;
      const direction=(Math.floor(band)%2===0?1:-1)*(narrow?-1.45:1);
      offsets[row]=Math.round(textureWidth*clock*direction*.006);
    }
    const [ax,ay,az,bx,by,bz,cx,cy,cz]=basis;
    for(const [start,end] of spans){
      for(let i=start;i<end;i++){
        const u=coords[3*i], w=coords[3*i+1], rowY=coords[3*i+2];
        const x=ax*u+bx*rowY+cx*w;
        const y=ay*u+by*rowY+cy*w;
        const z=az*u+bz*rowY+cz*w;
        const a=Math.abs(x), b=Math.abs(z);
        let angle=a<=b?atan[(a/b*N)|0]:textureWidth/4-atan[(b/a*N)|0];
        if(z<0)angle=textureWidth/2-angle;
        const col=(textureWidth/2+(x<0?-angle:angle))&mask;
        const base=lat[Math.round((y+1)*N)];
        const cover=atlas[base+col];
        const alpha=cover>>>24;
        if(alpha>250){pixels[i]=cover;continue;}
        const ocean=bands[base+((col+offsets[base/textureWidth])&mask)];
        if(alpha===0){pixels[i]=ocean;continue;}
        const inv=255-alpha;
        const rg=(((cover&0xff00ff)*alpha+(ocean&0xff00ff)*inv)>>>8)&0xff00ff;
        const green=(((cover&0xff00)*alpha+(ocean&0xff00)*inv)>>>8)&0xff00;
        pixels[i]=0xff000000|rg|green;
      }
    }
  }

  function flare(colour){
    const c=document.createElement('canvas');
    c.width=c.height=48;
    const brush=c.getContext('2d');
    const halo=brush.createRadialGradient(24,24,0,24,24,24);
    halo.addColorStop(0,'#fff');
    halo.addColorStop(.12,'#fff');
    halo.addColorStop(.26,colour+'ac');
    halo.addColorStop(.54,colour+'35');
    halo.addColorStop(1,colour+'00');
    brush.fillStyle=halo;
    brush.fillRect(0,0,48,48);
    return c;
  }
  const flares=['#ffffff','#37ffef','#ff763c','#de79ff'].map(flare);

  // Track one arriving route in the same coordinate system as the canvas.
  const pin=document.createElement('span');
  pin.className='landing-pin';
  pin.setAttribute('aria-hidden','true');
  const label=document.createElement('span');
  pin.append(label);
  stage.append(pin);
  let landing=null, landedAt=-2, cssRadius=0;
  const project=(v,i)=>basis[i]*v[0]+basis[i+1]*v[1]+basis[i+2]*v[2];
  function showArrival(){
    if(reduce.matches)return;
    if(clock-landedAt>2.6 && clock>.9 && !drag && !(tour && clock>3.3)){
      const next=lines.find(route=>{
        const elapsed=((route.phase+clock*route.rate)%1-1/1.38)/route.rate;
        return route.country && elapsed>=0 && elapsed<.08 && route.country!==landing?.country && project(route.end,6)>.52;
      });
      if(next){
        landing=next;
        landedAt=clock;
        label.textContent=next.country;
        pin.classList.toggle('west',project(next.end,0)>0);
      }
    }
    if(!landing)return;
    const age=clock-landedAt;
    if(age>2.24 || (tour && clock>3.5)){
      if(pin.style.opacity!=='0')pin.style.opacity='0';
      return;
    }
    const zoom=magnification(project(landing.end,6));
    const x=project(landing.end,0)*zoom, y=project(landing.end,3)*zoom;
    const visibility=min(1,max(0,(project(landing.end,6)-horizon)*4));
    pin.style.opacity=String(visibility*max(0,min(1,age*6,(2.24-age)*3)));
    pin.style.transform='translate3d('+x*cssRadius+'px,'+y*cssRadius+'px,0)';
    pin.style.setProperty('--spread',String(1+min(1,age)*3.6));
    pin.style.setProperty('--glow',String(max(0,1-age)));
  }

  function resize() {
    cssRadius=globe.clientWidth*.358;
    const size = gpu ? min(1390,Math.round(globe.clientWidth*min(2,devicePixelRatio*1.4)))
      : min(640,Math.round(globe.clientWidth*min(1.45,devicePixelRatio)));
    if (!size || globe.width===size && (image||stage.classList.contains("painted"))) return;
    globe.width=globe.height=size;
    if(gpu){render();return;}
    centre=size/2;
    diam=2*Math.round(size*.358);
    radius=diam/2;
    image=ctx.createImageData(diam,diam);
    pixels=new Uint32Array(image.data.buffer);
    coords=new Float32Array(3*diam*diam);
    spans=[];
    for(let y=0;y<diam;y++){
      const v=(y+.5-radius)/radius, extent=sqrt(1-v*v)*radius;
      const start=Math.ceil(radius-extent-.5), end=diam-start;
      spans.push([y*diam+start,y*diam+end]);
      for(let x=start;x<end;x++){
        const u=(x+.5-radius)/radius;
        const k=3*(y*diam+x);
        const t=(distance-sqrt(max(0,1-u*u-v*v)))/(focal*focal+u*u+v*v);
        coords[k]=u*focal*t;
        coords[k+1]=distance-focal*focal*t;
        coords[k+2]=v*focal*t;
      }
    }
    rim=ctx.createRadialGradient(-radius*.24,-radius*.3,radius*.06,0,0,radius);
    rim.addColorStop(0,'rgba(170,200,255,.12)');
    rim.addColorStop(.54,'rgba(80,84,238,0)');
    rim.addColorStop(.86,'rgba(22,13,79,.12)');
    rim.addColorStop(.967,'rgba(30,21,90,.28)');
    rim.addColorStop(1,'rgba(172,176,255,.53)');
    render();
  }
  function render() {
    if(!atlas)return;
    showArrival();
    if(gpu){
      gpu.draw(basis,clock);
      if(!stage.classList.contains('painted'))stage.classList.add('painted');
      return;
    }
    if(!image)return;
    texture();
    ctx.clearRect(0,0,globe.width,globe.height);
    ctx.putImageData(image,Math.round(centre-radius),Math.round(centre-radius));
    ctx.save();
    ctx.translate(centre,centre);
    ctx.beginPath();
    ctx.arc(0,0,radius,0,tau);
    ctx.fillStyle=rim;
    ctx.fill();
    const [ax,ay,az,bx,by,bz,cx,cy,cz]=basis;
    const scale=radius/260;
    ctx.lineCap='round';
    for(const {path,phase,rate,colour} of lines) {
      const t=(clock*rate+phase)%1;
      const tip=Math.floor(t*66.24);
      const start=max(0,tip-30), finish=min(48,tip);
      let active=false,x,y;
      ctx.beginPath();
      for(let j=start;j<=finish;j++) {
        let [a,b,d]=path[j];
        if(j===tip && j<48){
          const next=path[j+1], u=t*66.24-tip;
          a+=(next[0]-a)*u;
          b+=(next[1]-b)*u;
          d+=(next[2]-d)*u;
        }
        x=ax*a+ay*b+az*d; y=bx*a+by*b+bz*d;
        const z=cx*a+cy*b+cz*d, zoom=magnification(z);
        x*=zoom;y*=zoom;
        if(z<horizon && x*x+y*y<1) {active=false;continue;}
        if(!active)ctx.moveTo(x*radius,y*radius);
        else ctx.lineTo(x*radius,y*radius);
        active=true;
      }
      ctx.globalAlpha=.93*min(1,(1-t)*4,t*7);
      ctx.strokeStyle=colour;
      ctx.lineWidth=max(.72,scale*1.45);
      ctx.stroke();
      if(active && tip<=48){
        ctx.drawImage(flares[colour==='#11bc99'||colour==='#15bfbe'?1:2],(x*radius)-scale*9,(y*radius)-scale*9,scale*18,scale*18);
        ctx.fillStyle=colour;
        ctx.beginPath();
        ctx.arc(x*radius,y*radius,scale*2.25,0,tau);
        ctx.fill();
        ctx.fillStyle='#fff';
        ctx.fillRect(x*radius-scale,y*radius-scale,scale*2,scale*2);
      }
    }
    ctx.globalCompositeOperation='lighter';
    for(const [a,b,d,phase,r] of lights) {
      const z=cx*a+cy*b+cz*d;
      if(z<horizon)continue;
      const zoom=magnification(z);
      const x=(ax*a+ay*b+az*d)*radius*zoom, y=(bx*a+by*b+bz*d)*radius*zoom;
      const w=scale*r*(1.25+.54*sin(clock*1.85+phase));
      ctx.globalAlpha=.76;
      ctx.drawImage(flares[Math.floor(phase*2)%4],x-w*3.6,y-w*3.6,w*7.2,w*7.2);
      if(r>2){
        ctx.globalAlpha=.63;
        ctx.fillStyle='#fff';
        ctx.fillRect(x-3*w,y-.18*w,6*w,.36*w);
        ctx.fillRect(x-.18*w,y-3*w,.36*w,6*w);
      }
    }
    ctx.restore();
    stage.classList.add('painted');
  }

  // Pointer position steers the view over the whole hero. Drag gives a
  // free two-axis roll, with angular velocity decaying after release.
  const hero=stage.closest('.launch');
  // Apply only the change in page progress. Scrolling back unwinds the
  // scroll component without resetting pointer rotation or momentum.
  let heroHeight=1,scrollRoll=0;
  const progress=()=>min(1,max(0,window.scrollY/heroHeight));
  new ResizeObserver(([entry])=>{
    heroHeight=max(1,entry.target.offsetHeight);
  }).observe(hero);
  hero.addEventListener('pointermove',e=>{
    if(paused||drag||e.pointerType!=='mouse')return;
    const rect=hero.getBoundingClientRect();
    targetX=((e.clientX-rect.left)/rect.width-.5)*1.42;
    targetY=((e.clientY-rect.top)/rect.height-.5)*1.05;
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{targetX=targetY=0;});
  function schedule(){
    if(frame||!visible||document.hidden||!atlas||paused)return;
    frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!visible||document.hidden||paused)return;
    const dt=last?max(0,min(.12,(now-last)/1000)):0;

    last=now;
    clock+=dt;
    if(tour && progress()>.014)tour=null;
    if(tour){
      sampleTour(clock);
      const ease=1-Math.exp(-5*dt);
      driftX+=(targetX*.12-driftX)*ease;driftY+=(targetY*.12-driftY)*ease;
      move(driftX,driftY);
      if(clock>=tourLength){tour=null;driftX=targetX*.12;driftY=targetY*.12;}
    }else if(!drag){
      const ease=1-Math.exp(-6*dt);
      const x=(targetX-driftX)*ease, y=(targetY-driftY)*ease;
      driftX+=x;driftY+=y;
      const change=(progress()-scrollRoll)*(1-Math.exp(-10*dt));
      scrollRoll+=change;
      move(x+vx*dt+change*.58,y+vy*dt-change*1.65);
      const damping=Math.exp(-dt*3.15);
      vx*=damping;
      vy*=damping;
      spin(dt*.061);
    }
    render();
    schedule();
  }
  function pause(value){
    paused=value;
    last=0;
    scrollRoll=progress();
    vx=vy=0;
    schedule();
  }
  globe.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    targetX=driftX=targetY=driftY=0;
    vx=vy=0;
    tour=null;
    stage.classList.add('by-pointer');
    drag={x:e.clientX,y:e.clientY,ts:e.timeStamp};
    globe.setPointerCapture(e.pointerId);
  });
  globe.addEventListener('pointermove',e=>{
    if(!drag || !globe.hasPointerCapture(e.pointerId))return;
    const factor=3.4/globe.clientWidth;
    const dx=(e.clientX-drag.x)*factor;
    const dy=(e.clientY-drag.y)*factor;
    const rate=1000/max(8,e.timeStamp-drag.ts);
    vx=max(-4,min(4,dx*rate));
    vy=max(-4,min(4,dy*rate));
    drag={x:e.clientX,y:e.clientY,ts:e.timeStamp};
    move(dx,dy);
    if(paused)render();
  });
  globe.addEventListener('lostpointercapture',e=>{
    if(!drag)return;
    if(e.timeStamp-drag.ts>80 || paused)vx=vy=0;
    drag=null;
    render();
  });
  const reset=()=>{
    targetX=driftX=targetY=driftY=0;
    vx=vy=0;
    scrollRoll=progress();
    tour=null;
    basis=initial();
    render();
  };
  globe.addEventListener('dblclick',reset);
  globe.addEventListener('blur',()=>stage.classList.remove('by-pointer'));
  globe.addEventListener('keydown',e=>{
    stage.classList.remove('by-pointer');
    if(e.key===' '){e.preventDefault();pause(!paused);return;}
    const moves={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(e.key==='Home'){e.preventDefault();reset();return;}
    const delta=moves[e.key];
    if(!delta)return;
    e.preventDefault();
    targetX=driftX=targetY=driftY=0;
    vx=vy=0;
    tour=null;
    move(delta[0]*PI/10,delta[1]*PI/10);
    render();
  });
  reduce.addEventListener('change',()=>pause(reduce.matches));
  document.addEventListener('visibilitychange',()=>{last=0;schedule();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)last=0;schedule();}).observe(globe);
  pause(paused);
  const lettering=document.fonts?.load('800 32px "DM Sans"', 'XALVERIQ').catch(()=>[]);
  const shot=reduce.matches?null:fetch('/assets/orbit.json').then(res=>res.json()).catch(()=>null);
  Promise.all([fetch('/assets/earth.json').then(res=>res.json()),lettering,shot]).then(([rings,,motion])=>{
    coastLights(rings);
    try {
      gpu=window.xqSphere?.(globe,lines,lights);
      if(!gpu)software();
    }catch{software();}
    if(motion && !paused && !drag && !window.scrollY){tour=motion;sampleTour(0);}
    if(gpu){
      globe.addEventListener('webglcontextlost',e=>{e.preventDefault();atlas=null;});
      globe.addEventListener('webglcontextrestored',()=>{
        gpu=window.xqSphere(globe,lines,lights);
        makeMap(rings);
        render();
        schedule();
      });
    }
    makeMap(rings);
    resize();
    new ResizeObserver(resize).observe(globe);
    schedule();
  }).catch(()=>stage.classList.add('unavailable'));
})();


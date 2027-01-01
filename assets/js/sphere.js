// The web globe uses two static map layers and a camera matrix. Upload
// geography, routes and lettering once. Only time and camera change per frame.
window.xqSphere = function createSphere(canvas, paths, sparks) {
  const gl = canvas.getContext('webgl2', {failIfMajorPerformanceCaveat:true, alpha:true, antialias:true, depth:false, premultipliedAlpha:true});
  if (!gl) return null;
  function program(vertex, fragment) {
    const object=gl.createProgram();
    for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+source);
      gl.compileShader(shader);
      gl.attachShader(object,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(object);
    if(!gl.getProgramParameter(object,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(object));
    const locate=key=>gl.getUniformLocation(object,key);
    const camera=locate('camera'), time=locate('time');
    return {locate, use(matrix,seconds){
      gl.useProgram(object);
      gl.uniformMatrix3fv(camera,false,matrix);
      gl.uniform1f(time,seconds);
    }};
  }
  const globe=program(`
    out vec2 pos;
    void main(){
      vec2 v=vec2(gl_VertexID==1 ? 3.:-1.,gl_VertexID==2 ? 3.:-1.);
      gl_Position=vec4(v,0,1);
      pos=vec2(v.x,-v.y)/.716;
    }`,`
    in vec2 pos;
    out vec4 colour;
    uniform mat3 camera;
    uniform float time,detail;
    uniform sampler2D typeMap, land;
    void main(){
      float r2=dot(pos,pos);
      if(r2>1.) discard;
      float z=sqrt(1.-r2);
      const float d=2.23;
      const float f2=d*d-1.;
      float t=(d-z)/(f2+r2);
      vec3 n=camera*vec3(pos*sqrt(f2)*t,d-f2*t);
      vec2 uv=vec2(.5+atan(n.x,n.z)*.159154943, .5-asin(clamp(n.y,-1.,1.))*.318309886);
      float line=(uv.y*2048.-869.)/310.;
      float speed=mix(-1.45,1.,step(.187097,fract(line))) * (1.-2.*mod(floor(line),2.));
      float level=clamp(log2(detail/max(.06,z)),0.,3.);
      vec4 coast=textureLod(land,uv,level);
      vec3 bands=textureLod(typeMap,uv+vec2(time*.006*speed,0.),level).rgb;
      vec3 tint=mix(bands,coast.rgb,coast.a);
      tint*=1.-.085*smoothstep(.65,1.,r2);
      tint+=vec3(.053,.064,.086)*max(.0,.58-dot(pos+.35,pos+.35));
      tint=mix(tint,vec3(.67,.79,1.),.53*pow(1.-z,5.));
      colour=vec4(tint,1.);
    }`);
  // Each arc is a screen-space strip. Vary its width and light along the
  // path, so that both high-DPI and standard displays get a tapered trail.
  const routes=program(`
    layout(location=0) in vec3 spot;
    layout(location=1) in vec4 timing;
    layout(location=2) in vec3 pigment;
    layout(location=3) in vec3 tangent;
    uniform mat3 camera;
    uniform float time, scale;
    out vec4 tint;
    out vec3 coord;
    out float across,age;
    const float d=2.23;
    vec3 mapPoint(vec3 world){
      vec3 eye=transpose(camera)*world;
      eye.xy*=sqrt(d*d-1.)/(d-eye.z);
      return eye;
    }
    void main(){
      coord=mapPoint(spot);
      vec2 screen=coord.xy;
      age=fract(timing.y+time*timing.z)*1.38-timing.x;
      across=timing.w;
      float alpha=1.;
      gl_PointSize=1.;
      if(abs(across)==1.){
        vec2 delta=mapPoint(spot+tangent).xy-screen;
        vec2 normal=vec2(-delta.y,delta.x)/max(.000001,length(delta));
        screen+=normal*across*.013;
      }else{
        float size=abs(across);
        if(across<0.){
          float progress=fract(timing.y+time*timing.z)*1.38;
          // A single vertex per moving light. Interpolate on the great
          // circle between the two unit vectors, then raise it above land.
          float theta=acos(clamp(dot(spot,tangent),-.99999,.99999));
          float t=min(progress,1.);
          vec3 v=(sin((1.-t)*theta)*spot+sin(t*theta)*tangent)/sin(theta);
          coord=mapPoint(v*(1.+timing.x*sin(3.14159265*t)));
          screen=coord.xy;
          float burst=smoothstep(.95,1.,progress);
          size*=1.+burst*2.25;
          alpha=1.-smoothstep(1.,1.15,progress);
        }else{
          alpha=.7+.26*sin(time*2.4+timing.y);
          size*=1.+.2*sin(time*2.1+timing.y);
        }
        gl_PointSize=max(1.,scale*size);
      }
      gl_Position=vec4(screen*vec2(.716,-.716),0,1);
      tint=vec4(pigment,alpha);
    }`,`
    in vec4 tint;
    in vec3 coord;
    in float across,age;
    uniform bool points;
    out vec4 colour;
    void main(){
      if(coord.z<1./2.23 && dot(coord.xy,coord.xy)<1.)discard;
      colour=tint;
      if(points){
        float r=length(gl_PointCoord-.5)*2.;
        float core=1.-smoothstep(.14,.34,r);
        colour.a*=min(1.,core+.56*exp(-r*r*5.5));
        colour.rgb=mix(colour.rgb,vec3(1.),1.-smoothstep(.05,.16,r));
      }else{
        float trail=smoothstep(-.006,.012,age)*(1.-smoothstep(.05,.82,age));
        float edge=abs(across);
        float width=.06+.21*trail;
        float line=1.-smoothstep(width*.4,width+.13,edge);
        colour.a*=trail*(.86*line+.24*exp(-edge*edge*4.));
        colour.rgb=mix(tint.rgb,vec3(1.),line*.34*exp(-age*age*90.));
      }
    }`);
  const vertices=[];
  const rgbOf=colour=>[1,3,5].map(i=>parseInt(colour.slice(i,i+2),16)/255);
  const indices=[];
  for(const {path,phase,rate,colour} of paths){
    const rgb=rgbOf(colour);
    for(let j=0;j<path.length;j++){
      const prev=path[Math.max(0,j-1)],next=path[Math.min(path.length-1,j+1)];
      const tangent=next.map((v,k)=>(v-prev[k])*.5);
      const base=vertices.length/13;
      for(const side of [-1,1])vertices.push(...path[j],j/(path.length-1),phase,rate,side,...rgb,...tangent);
      if(j)indices.push(base-2,base-1,base,base,base-1,base+1);
    }
  }
  const count=vertices.length/13;
  for(const [x,y,z,phase,r] of sparks){
    const rgb=phase<1.6?[1,.28,.12]:phase<3.1?[.08,1,.95]:phase<4.9?[.97,.42,1]:[.94,.97,1];
    vertices.push(x,y,z,0,phase,0,r*7.6,...rgb,0,0,0);
  }
  for(const {path,phase,rate,colour} of paths){
    const height=Math.hypot(...path[24])-1;
    vertices.push(...path[0],height,phase,rate,-10,...rgbOf(colour),...path[48]);
  }
  const pointCount=vertices.length/13-count;
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  for(const [index,size,offset] of [[0,3,0],[1,4,12],[2,3,28],[3,3,40]]){
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index,size,gl.FLOAT,false,52,offset);
  }
  const detail=globe.locate('detail'),scale=routes.locate('scale'),points=routes.locate('points');
  const matrix=new Float32Array(9);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  function upload(surface,unit) {
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface);
    gl.generateMipmap(gl.TEXTURE_2D);
    globe.use(matrix,0);
    gl.uniform1i(globe.locate(unit?'land':'typeMap'),unit);
  }
  function draw(basis,clock){
    matrix.set(basis);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    globe.use(matrix,clock);
    gl.uniform1f(detail,610./canvas.width);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);
    gl.bindVertexArray(vao);
    routes.use(matrix,clock);
    gl.uniform1f(scale,canvas.width*.00138);
    gl.uniform1i(points,0);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(points,1);
    gl.drawArrays(gl.POINTS,count,pointCount);
  }
  return {upload,draw};
};


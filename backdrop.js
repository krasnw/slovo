'use strict';
/* Живой фон для темы «Стекло». Перенесён из odin (apps/web/src/app/core/theme/live-backdrop.ts) без Angular.
   Пятно в цветах акцента, нарезанное на стеклянные панельки и закрученное; тянется за касанием.
   Шевелится при касаниях и свайпах, через IDLE_MS после последнего плавно замирает — кадры больше не рисуются,
   стекло поверх не пересчитывает размытие. Без WebGL2 остаются CSS-пятна (.c-backdrop::before),
   при prefers-reduced-motion — неподвижный кадр. Включается, когда у темы --live-bg: on. */
var Backdrop=(()=>{
  const IDLE_MS=2500;          // на телефоне жест короткий: замираем быстрее, чем в odin (там 15 с для мыши)
  const SPEED_EASE_S=.8,POINTER_EASE_S=1.2;
  const FRAME_MS=1000/30,MAX_DENSITY=1;
  const HUE_SPAN=135,STOPS=5;

  /* ---------- цвет: OKLab/OKLCH (Björn Ottosson) ---------- */
  const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,gam=c=>c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055,cl=c=>Math.min(1,Math.max(0,c));
  const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  function toOklch([r,g,b]){
    const[lr,lg,lb]=[r,g,b].map(lin);
    const l=Math.cbrt(.4122214708*lr+.5363325363*lg+.0514459929*lb),m=Math.cbrt(.2119034982*lr+.6806995451*lg+.1073969566*lb),s=Math.cbrt(.0883024619*lr+.2817188376*lg+.6299787005*lb);
    const L=.2104542553*l+.793617785*m-.0040720468*s,A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;
    return[L,Math.hypot(A,B),(Math.atan2(B,A)*180/Math.PI+360)%360];
  }
  function fromOklch([L,C,h]){
    const r=h*Math.PI/180,A=C*Math.cos(r),B=C*Math.sin(r);
    const l=(L+.3963377774*A+.2158037573*B)**3,m=(L-.1055613458*A-.0638541728*B)**3,s=(L-.0894841775*A-1.291485548*B)**3;
    return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(c=>cl(gam(c)));
  }
  // от акцента к акценту + HUE_SPAN°; светлота и насыщенность выровнены, чтобы и блёклый акцент давал сочное пятно
  function palette(accent){
    const[L,C,h]=toOklch(hexRgb(accent)),l=Math.min(Math.max(L,.58),.72),c=Math.min(Math.max(C,.14),.2);
    return Array.from({length:STOPS},(_,i)=>fromOklch([l,c,h+HUE_SPAN*i/(STOPS-1)]));
  }

  const VERTEX=`#version 300 es
in vec2 aPos;
void main(){gl_Position=vec4(aPos,0.0,1.0);}`;
  // Шейдер — как в odin: пятно с рябью → шум → стеклянные панельки → закручивание, сверху цветное зерно.
  const FRAGMENT=`#version 300 es
precision highp float;
uniform vec2 uRes;uniform float uTime;uniform vec2 uPointer;uniform vec2 uShift;uniform vec3 uBg;uniform float uOpacity;
uniform vec3 uPalette[${STOPS}];
out vec4 outColor;
const float STOPS=${STOPS-1}.0;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x),u.y);}
float fbm(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=0.5;}return v;}
vec3 palette(float t){float x=clamp(t,0.0,1.0)*STOPS;int i=int(min(floor(x),STOPS-1.0));return mix(uPalette[i],uPalette[i+1],x-float(i));}
vec2 twist(vec2 p,vec2 c,float angle,float radius){vec2 d=p-c;float a=angle*exp(-dot(d,d)/(radius*radius));float s=sin(a);float k=cos(a);return c+mat2(k,s,-s,k)*d;}
void main(){
  float aspect=uRes.x/uRes.y;vec2 p=vec2(gl_FragCoord.x/uRes.y,gl_FragCoord.y/uRes.y);float t=uTime;
  float portrait=clamp((1.0-aspect)/0.5,0.0,1.0);
  vec2 center=mix(vec2(aspect-0.05,0.5),vec2(aspect*0.8,-0.12),portrait)+uShift*vec2(0.06,0.05);
  float radius=1.05*mix(1.0,0.62,portrait);
  vec2 swirlCenter=mix(center,uPointer,0.35);
  float swirl=0.6+0.18*sin(t*0.13)+uShift.x*0.25;
  vec2 q=twist(p,swirlCenter,swirl,1.4);
  float w=0.11;float col=floor(q.x/w);float u=fract(q.x/w);
  vec2 s=vec2((col+0.5)*w+(u-0.5)*w*2.4,q.y+col*0.06+0.03*sin(col*1.3+t*0.12));
  vec2 n=vec2(fbm(s*1.4+vec2(0.0,t*0.04)),fbm(s*1.4+vec2(4.1,7.3)-vec2(t*0.03,0.0)));
  s+=(n-0.5)*0.12;
  vec2 d=s-center;d.y*=0.7;float r=length(d)/radius;
  float ripple=0.5+0.5*sin(r*18.0+fbm(s*2.0)*3.0-t*0.25);
  vec3 blob=palette(pow(r,2.2)*0.9+(ripple-0.5)*0.45);
  blob*=0.6+0.55*ripple;blob*=0.78+0.22*sin(u*3.14159);
  float mask=1.0-smoothstep(1.0-1.5/uRes.y,1.0,r);
  vec2 g=gl_FragCoord.xy;vec3 grain=vec3(hash(g),hash(g+17.3),hash(g+41.9))-0.5;blob+=grain*0.22;
  vec3 color=mix(uBg,blob,mask*uOpacity);color+=(hash(g+7.7)-0.5)*0.05;
  outColor=vec4(color,1.0);
}`;

  let el=null,canvas=null,gl=null,U={},failed=false,live=false;
  let frame=0,lastFrameAt=0,lastMoveAt=0,time=Math.random()*100,speed=0;
  const pointer={x:.5,y:.5},target={x:.5,y:.5};
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(){
    gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'});
    if(!gl)return false;
    const prog=gl.createProgram();
    for(const[type,src]of[[gl.VERTEX_SHADER,VERTEX],[gl.FRAGMENT_SHADER,FRAGMENT]]){
      const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.warn('Фон: шейдер не скомпилирован',gl.getShaderInfoLog(sh));gl=null;return false}
      gl.attachShader(prog,sh);
    }
    gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){gl=null;return false}
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(prog,'aPos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    for(const n of['uRes','uTime','uPointer','uShift','uBg','uOpacity','uPalette'])U[n]=gl.getUniformLocation(prog,n);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();gl=null;failed=true;el.classList.remove('is-live')});
    return true;
  }
  function colors(){
    if(!gl)return;
    const cs=getComputedStyle(document.documentElement),v=n=>cs.getPropertyValue(n).trim(),hex=x=>/^#[0-9a-f]{6}$/i.test(x);
    const bg=v('--color-bg'),acc=v('--color-accent'),op=parseFloat(v('--blob-opacity'));
    gl.uniform3fv(U.uBg,hex(bg)?hexRgb(bg):[0,0,0]);
    gl.uniform1f(U.uOpacity,Math.min(1,(Number.isFinite(op)?op:.8)+.1));
    gl.uniform3fv(U.uPalette,palette(hex(acc)?acc:'#0070eb').flat());
  }
  function resize(){
    if(!gl||!live)return;
    const d=Math.min(devicePixelRatio,MAX_DENSITY);
    canvas.width=Math.max(1,Math.round(innerWidth*d));canvas.height=Math.max(1,Math.round(innerHeight*d));
    gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(U.uRes,canvas.width,canvas.height);
    if(!frame)draw();
  }
  function draw(){
    if(!gl)return;const a=canvas.width/canvas.height;
    gl.uniform1f(U.uTime,time);gl.uniform2f(U.uPointer,pointer.x*a,pointer.y);gl.uniform2f(U.uShift,pointer.x*2-1,pointer.y*2-1);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function stop(){cancelAnimationFrame(frame);frame=0}
  function start(){
    if(frame||!gl||!live||document.hidden)return;
    if(reduced()){draw();return}
    lastFrameAt=performance.now();frame=requestAnimationFrame(tick);
  }
  function tick(now){
    const el_=now-lastFrameAt;if(el_<FRAME_MS-2){frame=requestAnimationFrame(tick);return}
    const dt=Math.min(el_/1000,.1);lastFrameAt=now;
    const active=now-lastMoveAt<IDLE_MS,ease=tau=>1-Math.exp(-dt/tau);
    speed+=((active?1:0)-speed)*ease(SPEED_EASE_S);time+=dt*speed;
    const k=ease(POINTER_EASE_S)*Math.max(speed,.15);pointer.x+=(target.x-pointer.x)*k;pointer.y+=(target.y-pointer.y)*k;
    draw();
    if(!active&&speed<.03){speed=0;frame=0;return}   // замерли: кадры не рисуем до следующего касания
    frame=requestAnimationFrame(tick);
  }
  // касание, свайп или движение мыши: фон оживает и тянется к пальцу
  function poke(e){
    if(!live)return;
    if(e&&Number.isFinite(e.clientX)){target.x=e.clientX/innerWidth;target.y=1-e.clientY/innerHeight}
    lastMoveAt=performance.now();start();
  }

  function sync(){
    el=el||document.getElementById('backdrop');if(!el)return;canvas=canvas||el.querySelector('canvas');
    const want=getComputedStyle(document.documentElement).getPropertyValue('--live-bg').trim()==='on';
    el.hidden=!want;
    if(!want){live=false;stop();el.classList.remove('is-live');return}
    if(!gl&&(failed||!init())){failed=true;el.classList.remove('is-live');return}   // без WebGL2 — CSS-пятна
    live=true;el.classList.add('is-live');colors();resize();
    if(!frame)draw();
  }

  addEventListener('pointerdown',poke,{passive:true});
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons||e.pressure)poke(e)},{passive:true});
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(live&&performance.now()-lastMoveAt<IDLE_MS)start()});
  return{sync,poke};
})();

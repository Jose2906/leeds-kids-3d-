/* Leeds Kids · Probador 360° para Ciudad Leeds 
   Niño 3D realista (cuerpo y cabeza hechos a partir de fotos) que se prueba los conjuntos dentro del probador de la ciudad.
   La ciudad lo carga al abrir el probador (con ?p360=0 se apaga en ese navegador). Si el navegador no tiene WebGL2 o algo falla,
   el probador sigue mostrando las fotos de frente y espalda como siempre.
   Conjunto nuevo en 360: su tela en kit_<id>.webp (mismo formato que los otros) y una línea en KITS. */
(function(){
'use strict';
if(window.LK360)return;
const SRC=(document.currentScript&&document.currentScript.src)||'';
const BASE=SRC.replace(/[?#].*$/,'').replace(/[^\/]*$/,'');
const AV='4';/* súbelo si cambian avatar.json, telas o sala, para que los celulares no usen la copia vieja */
const url=f=>BASE+f+'?v='+AV;
const KITS={everyday:{s:[.115,.115,.12,1]},airjumping:{h:.515},chasers:{g:2,p:[.45,.50,.22,.11]},staywild:{g:1,p:[.40,.36,.30,.22]},anton:{e:[.80,.09,.11,1]},brilliant:{},human:{h:.57},yankees:{},lds:{},minecraft:{},nyclassic:{},dbzkame:{},amazingspider:{},yup:{},nyc:{}};
const NO=[0,0,0,0],ONE=[0,0,1,1],rad=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mod=(a,b)=>((a%b)+b)%b;
/* Ajuste de las telas al niño nuevo: k = cuánto se estira la tela (ancho, alto) en camiseta y pantaloneta; o = dónde cae el centro y el borde de arriba en el molde de las telas */
const FIT=Object.assign({k0:[1,.845],k1:[1.12,.93],o0:[.037,.801],o1:[.012,.458],br:1.0},window.LK360_FIT||{});
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* En celulares (la ciudad avisa con LK360_LITE) las telas van a la mitad y los conjuntos se cargan solo al verlos */
const LITE=!!window.LK360_LITE;

/* ¿Este navegador puede? (sin dejar un contexto abierto) */
let CAN=false;try{const c=document.createElement('canvas'),g=c.getContext('webgl2');CAN=!!g;const x=g&&g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){}

/* ---- escena: los mismos números de cámara con los que se hizo la foto de la sala ---- */
const CAM={f:2.57,hy:.417,cy:.55,D:5,R:.56};
const py=(y,z)=>CAM.hy+CAM.f*(CAM.cy-y)/(CAM.D-z);
const HEAD=py(1.135,0),RING=py(0,CAM.R),HALF=CAM.R*CAM.f/CAM.D*.5625;
/* ventana de la foto que se muestra: cabe el aro completo y el muñeco de pies a cabeza */
function win(w,h){const a=w/h,cx0=.5-HALF-.03,cx1=.5+HALF+.03,cy0=HEAD-.05,cy1=RING+.04,cw=(cx1-cx0)*16/9,ch=cy1-cy0;let x0,x1,y0,y1;
 if(a<cw/ch){x0=cx0;x1=cx1;const H=cw/a,c=(cy0+cy1)/2-.02;y0=c-H/2;y1=c+H/2;if(y0<0){y1-=y0;y0=0}}
 else{y0=cy0;y1=cy1;const W=ch*a*9/16;x0=.5-W/2;x1=.5+W/2}
 return [x0,x1,y0,y1]}

const N=(n)=>n.toFixed(4);
const PROJ=`uniform float uA;uniform vec2 uX,uW;vec4 proj(vec3 p){float d=${N(CAM.D)}-p.z,s=${N(CAM.f)}/d;vec2 q=vec2(.5+p.x*s*.5625,${N(CAM.hy)}+(${N(CAM.cy)}-p.y)*s);
 return vec4(((q.x-uX.x)/(uX.y-uX.x)*2.-1.)*d,(1.-2.*(q.y-uW.x)/(uW.y-uW.x))*d,(d-5.)*.8*d,d);}
 vec3 ry(vec3 p){float c=cos(uA),s=sin(uA);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}`;
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 a;layout(location=1)in vec2 b;layout(location=2)in vec3 c;layout(location=3)in vec2 sd;uniform vec3 uLo,uHi;uniform float uFl;${PROJ}
out vec3 P,N,R,W;out vec2 T,Sd;void main(){P=mix(uLo,uHi,a);N=c;T=b;Sd=sd;W=ry(P);R=ry(c);gl_Position=proj(vec3(W.x,W.y*uFl,W.z));}`;
const FS=`#version 300 es
precision highp float;in vec3 P,N,R,W;in vec2 T,Sd;out vec4 o;uniform sampler2D uB,uM,uK0,uK1;uniform vec3 uS;uniform float uMix,uG0,uG1,uFl,uBr,uH0,uH1;uniform vec4 uD0,uD1,uE0,uE1,uP0,uP1,uT0,uT1;uniform vec2 uO0,uO1;vec2 GX,GY;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 cloth(sampler2D t,float g,vec4 pr,vec4 sd,vec4 st,vec3 n,float lay,float slv,float hm){
 vec4 tt=(lay<1.||slv>.5)?uT0:uT1;vec2 oo=(lay<1.||slv>.5)?uO0:uO1;vec3 Q=vec3((P.x-tt.x)*tt.y+oo.x,(P.y-tt.z)*tt.w+oo.y,P.z*tt.y);
 if(slv>.5){float dx=P.x-tt.x;Q.x=.0275+sign(dx)*(.136+clamp((abs(dx)-.15)*.25,-.011,.011));Q.y=.697+clamp((P.y-tt.z+.13)*.25,-.011,.011);}else if(lay<1.){Q.y=max(Q.y,hm);Q.x=oo.x+clamp(Q.x-oo.x,-.112,.112);}else Q.y=max(Q.y,.276);
 float z=Sd.x,e=abs(z),xf=Q.x,xb=Q.x,v=((.5-(Q.y-uS.y)*uS.z)*1248.-318.)/632.,k1=uS.z*1248./408.;
 vec2 F=clamp(vec2(176./408.+xf*k1,v),.006,.994),K=clamp(vec2(176./408.-xb*k1,v),.006,.994);
 float soft=1.+4.*smoothstep(.5,.18,e);vec2 gx=GX*soft,gy=GY*soft;
 vec3 f=textureGrad(t,vec2((F.x+lay)/4.,F.y),gx,gy).rgb,k=textureGrad(t,vec2((K.x+1.+lay)/4.,K.y),gx,gy).rgb;
 vec3 c=lin(mix(k,f,smoothstep(-.16,.16,z)));float w=fwidth(z)+.01;
 vec2 q=vec2(Q.z*k1*1.+Q.x*.6*k1,-Q.y*uS.z*1248./632.)/pr.zw;q=abs(fract(q*.5)*2.-1.);vec3 pc=lin(textureGrad(t,vec2((pr.x+q.x*pr.z)/4.,pr.y+q.y*pr.w),GX,GY).rgb);
 float sideW=smoothstep(.62,.40,e);if(lay>1.&&slv<.5&&z<0.&&g>1.5)sideW=1.;if(lay>1.&&slv<.5&&g<1.5)sideW=0.;c=mix(c,pc,step(.5,g)*sideW);
 if(lay<1.)c=mix(c,lin(sd.rgb),sd.a*(1.-slv)*smoothstep(.55+w,.55-w,e)*smoothstep(.715,.695,Q.y));
 return mix(c,lin(st.rgb),st.a*slv*step(0.,Sd.y)*smoothstep(.15+w,.15-w,e));}
void main(){vec2 sc=vec2(uS.z*1248./1632.,-uS.z*1248./632.);GX=dFdx(P.xy)*sc;GY=dFdy(P.xy)*sc;vec3 n=normalize(N),r=normalize(R);vec3 m=texture(uM,vec2(min(T.x*2.,1.),T.y)).rgb*step(T.x,.5);vec3 b0=texture(uB,T).rgb,c=lin(b0);
 float shirt=m.r+m.g,all_=smoothstep(.3,.6,shirt+m.b),lay=(m.b+m.g)>m.r?2.:0.,sv=m.g>.5?1.:0.;
 if(all_>0.){vec3 k=mix(cloth(uK0,uG0,uP0,uD0,uE0,n,lay,sv,uH0),cloth(uK1,uG1,uP1,uD1,uE1,n,lay,sv,uH1),uMix);
  float sh=shirt>m.b?clamp((b0.r+b0.g+b0.b)/2.6,.55,1.08):1.;c=mix(c*uBr,k*1.04*mix(1.,sh,.6),all_);}else c*=uBr;
 vec3 V=normalize(vec3(0.,.55,5.)-W);float nv=max(dot(r,V),0.);
 float key=max(0.,dot(r,normalize(vec3(-.35,.5,.85)))*.75+.25);
 vec3 L=vec3(.47,.47,.47)+vec3(.82,.81,.79)*key;
 L+=vec3(1.,1.,1.)*pow(max(0.,dot(r,normalize(vec3(-.95,.25,-.35)))),1.6)*.32;
 L+=vec3(1.,1.,1.)*pow(max(0.,dot(r,normalize(vec3(.95,.3,-.35)))),1.6)*.32;
 L+=vec3(1.,1.,1.)*exp(-W.y*4.5)*(.55-.45*r.y)*.5;
 vec3 x=c*L+vec3(1.,1.,1.)*pow(1.-nv,3.5)*.12*step(T.x,.5);
 x=mix(x,1.-exp(-x*1.15),smoothstep(.55,1.2,max(x.r,max(x.g,x.b))));
 x=pow(clamp(x,0.,1.),vec3(1./2.2));
 float al=1.;if(uFl<0.){al=.22*exp(-W.y*2.6);if(W.y<0.002)al=.0;}
 o=vec4(x*al,al);}`;
const FV=`#version 300 es
precision highp float;layout(location=0)in vec2 a;uniform float uA;uniform vec2 uX,uW;out vec2 q;vec4 proj(vec3 p){float d=${N(CAM.D)}-p.z,s=${N(CAM.f)}/d;vec2 q=vec2(.5+p.x*s*.5625,${N(CAM.hy)}+(${N(CAM.cy)}-p.y)*s);return vec4(((q.x-uX.x)/(uX.y-uX.x)*2.-1.)*d,(1.-2.*(q.y-uW.x)/(uW.y-uW.x))*d,.9*d,d);}
void main(){q=a*.95;gl_Position=proj(vec3(q.x,0.,q.y));}`;
const FF=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform float uA,uArc;uniform vec4 uFt;
float foot(vec2 c){float s=sin(uA),k=cos(uA);vec2 w=vec2(c.x*k+c.y*s,-c.x*s+c.y*k),d=q-w;d=vec2(d.x*k-d.y*s,d.x*s+d.y*k);return exp(-dot(d*vec2(13.,8.),d*vec2(13.,8.)));}
void main(){float r=length(q);float sh=clamp(foot(uFt.xy)+foot(uFt.zw),0.,1.)*.72+exp(-r*r*9.)*.22;sh*=smoothstep(.55,.40,r);
 float a=atan(q.x,q.y)-uA;a=abs(atan(sin(a),cos(a)));float e=abs(r-${N(CAM.R)}),on=smoothstep(.52,.44,a);
 float g=on*(smoothstep(.013,.007,e)*1.1+exp(-e*34.)*.55+exp(-e*9.)*.16);
 vec2 dt=q-vec2(sin(uA),cos(uA))*${N(CAM.R)};float D=length(dt);g+=smoothstep(.031,.024,D)*1.2+exp(-D*22.)*.6;g*=uArc;
 o=vec4(vec3(1.)*g,0.)+vec4(vec3(.03)*sh,sh*.8);}`;
const QV=`#version 300 es
precision highp float;layout(location=0)in vec2 a;out vec2 t;void main(){t=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const QF=`#version 300 es
precision highp float;in vec2 t;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform float uY;
void main(){float d=max(0.,uY-t.y);float s=d*26.+.6;vec4 c=vec4(0.);float w=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){vec2 k=vec2(i,j);float g=exp(-dot(k,k)*.16);c+=texture(uT,t+k*uPx*s)*g;w+=g;}c/=w;o=vec4(c.rgb,c.a*.65);}`;

/* ---- datos que se bajan una sola vez (quedan en memoria aunque se cierre el probador) ---- */
let J=null,jP=null,IMG={},prog=0;
const img=u=>IMG[u]||(IMG[u]=new Promise((ok,no)=>{const i=new Image;i.crossOrigin='anonymous';i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>{delete IMG[u];no(Error('img '+u))};i.src=url(u)}));
function getJ(onP){if(J)return Promise.resolve(J);if(jP)return jP;
 jP=(async()=>{const r=await fetch(url('avatar.json'));if(!r.ok)throw Error('avatar '+r.status);let txt;
  if(r.body&&r.body.getReader){const rd=r.body.getReader(),ch=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;prog=Math.min(.85,n/1868094*.85);onP&&onP()}txt=await new Blob(ch).text()}else txt=await r.text();
  J=JSON.parse(txt);return J})();jP.catch(()=>{jP=null});return jP}

/* ---- estado de la vista abierta ---- */
let S=null;
function css(){if(document.getElementById('p3css'))return;const s=document.createElement('style');s.id='p3css';s.textContent=
`#prob .stage.p3{aspect-ratio:3/4;background:#f4f5f7 no-repeat;cursor:grab;touch-action:none}
#prob .stage.p3.drag{cursor:grabbing}
#prob .stage.p3 #pbi{visibility:hidden}
#prob .stage .p3c{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .35s;touch-action:none}
#prob .stage .p3c.on{opacity:1}
#prob .stage .p3l{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);padding:8px 14px;border-radius:999px;background:#1d1d1fcc;color:#fff;font:600 13px/1.2 system-ui,sans-serif;white-space:nowrap;pointer-events:none;transition:opacity .3s}
#prob .stage .p3h{position:absolute;left:50%;top:12px;transform:translateX(-50%);padding:6px 12px;border-radius:999px;background:#1d1d1f99;color:#fff;font:600 12px/1.2 system-ui,sans-serif;white-space:nowrap;pointer-events:none;transition:opacity .4s}`;
 document.head.appendChild(s)}

function mkProg(gl,v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return {p,u}}

function texFrom(gl,im,full){if(LITE&&!full&&im.width>1024){const c=document.createElement('canvas');c.width=im.width>>1;c.height=im.height>>1;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im=c}const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}

function buildMesh(gl,j){const s=atob(j.d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const v=j.v,q=new Uint16Array(u.buffer,0,v*3);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,u.subarray(0,v*15),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,0,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.UNSIGNED_SHORT,true,0,v*6);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.BYTE,true,5,v*10);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.BYTE,true,5,v*10+3);
 const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,u.slice(v*15+(v*15&1)),gl.STATIC_DRAW);
 const lo=[j.lo[0]-j.cx,j.lo[1],j.lo[2]],hi=[j.hi[0]-j.cx,j.hi[1],j.hi[2]],f=[[0,0,0],[0,0,0]];
 for(let i=0;i<v;i+=7){const y=lo[1]+q[i*3+1]/65535*(hi[1]-lo[1]);if(y<.04){const x=lo[0]+q[i*3]/65535*(hi[0]-lo[0]),z=lo[2]+q[i*3+2]/65535*(hi[2]-lo[2]),k=f[x<0?0:1];k[0]+=x;k[1]+=z;k[2]++}}
 const feet=f[0][2]&&f[1][2]?[f[0][0]/f[0][2],f[0][1]/f[0][2],f[1][0]/f[1][2],f[1][1]/f[1][2]]:[-.17,.05,.17,.05];
 const g0=j.g0,g1=j.g1;
 return {vao,n:j.i,lo,hi,s:[0,j.cy,j.sc],feet,t0:[g0[0],FIT.k0[0],g0[1],FIT.k0[1]],t1:[g1[0],FIT.k1[0],g1[1],FIT.k1[1]]}}

function open(host){css();
 const cv=document.createElement('canvas');cv.className='p3c';cv.setAttribute('aria-hidden','true');
 const ld=document.createElement('div');ld.className='p3l';ld.textContent='Preparando 360°…';
 const hi=document.createElement('div');hi.className='p3h';hi.textContent='↔ Arrastra para girar';hi.style.opacity=0;
 host.append(cv,ld,hi);
 const gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)throw Error('sin webgl2');
 const s={host,cv,ld,hi,gl,ready:false,dead:false,kit:null,kA:null,kB:null,mix:1,tex:{},spin:0,vel:0,tw:null,drag:null,face:0,dirty:true,raf:0,last:performance.now(),onFace:null,onReady:null,win:[.3,.7,0,1],moved:0};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();s.dead=true});
 /* girar con el dedo o el mouse */
 cv.addEventListener('pointerdown',e=>{if(!s.ready)return;s.drag={x:e.clientX,y:e.clientY,t:performance.now(),m:0};s.tw=null;s.vel=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}host.classList.add('drag');hi.style.opacity=0});
 cv.addEventListener('pointermove',e=>{const d=s.drag;if(!d)return;const dx=e.clientX-d.x,n=performance.now(),k=360/Math.max(240,cv.clientWidth*1.15);d.m+=Math.abs(dx)+Math.abs(e.clientY-d.y);d.x=e.clientX;d.y=e.clientY;s.spin+=dx*k;s.vel=s.vel*.5+dx*k/Math.max(1,(n-d.t)/16.7)*.5;d.t=n;s.dirty=true});
 const up=()=>{const d=s.drag;if(!d)return;if(performance.now()-d.t>90)s.vel=0;s.moved=d.m;s.drag=null;host.classList.remove('drag')};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 /* un arrastre no es un toque: así no se voltea solo ni cambia de conjunto */
 cv.addEventListener('click',e=>{if(s.moved>8){e.stopPropagation();e.preventDefault()}s.moved=0});
 cv.addEventListener('touchstart',e=>{if(s.ready)e.stopPropagation()},{passive:true});
 if(window.ResizeObserver){s.ro=new ResizeObserver(()=>{size(s);s.dirty=true});s.ro.observe(host)}
 return s}

function size(s){const cv=s.cv,w=Math.max(2,cv.clientWidth),h=Math.max(2,cv.clientHeight),d=Math.min(window.devicePixelRatio||1,2),k=Math.min(1,1400/(Math.max(w,h)*d));
 cv.width=Math.round(w*d*k);cv.height=Math.round(h*d*k);s.win=win(w,h);const [x0,x1,y0,y1]=s.win,bw=w/(x1-x0),bh=h/(y1-y0);
 if(s.G){const st=s.host.style;st.backgroundImage=`url("${url('room.jpg')}")`;st.backgroundSize=`${bw}px ${bh}px`;st.backgroundPosition=`${-x0*bw}px ${-y0*bh}px`}
 if(s.G){const gl=s.gl,G=s.G;G.FW=Math.max(2,cv.width>>1);G.FH=Math.max(2,cv.height>>1);gl.bindTexture(gl.TEXTURE_2D,G.fbT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,G.FW,G.FH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindRenderbuffer(gl.RENDERBUFFER,G.fbD);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,G.FW,G.FH)}}

function initGL(s){const gl=s.gl,G={};G.pM=mkProg(gl,VS,FS);G.pF=mkProg(gl,FV,FF);G.pQ=mkProg(gl,QV,QF);
 G.quad=gl.createVertexArray();gl.bindVertexArray(G.quad);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 G.fbT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,G.fbT);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 G.fbD=gl.createRenderbuffer();s.G=G;size(s);G.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,G.fbT,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,G.fbD);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}

function model(s,a,fl){const gl=s.gl,G=s.G,M=s.mesh,{p,u}=G.pM,A=KITS[s.kA]||{},B=KITS[s.kB]||{};gl.useProgram(p);gl.bindVertexArray(M.vao);
 gl.uniform1f(u.uA,a);gl.uniform2f(u.uX,s.win[0],s.win[1]);gl.uniform2f(u.uW,s.win[2],s.win[3]);gl.uniform3fv(u.uLo,M.lo);gl.uniform3fv(u.uHi,M.hi);gl.uniform3fv(u.uS,M.s);gl.uniform1f(u.uFl,fl);gl.uniform1f(u.uMix,s.mix);gl.uniform1f(u.uBr,FIT.br);gl.uniform4fv(u.uT0,M.t0);gl.uniform4fv(u.uT1,M.t1);gl.uniform2fv(u.uO0,FIT.o0);gl.uniform2fv(u.uO1,FIT.o1);
 gl.uniform1f(u.uG0,A.g||0);gl.uniform1f(u.uG1,B.g||0);gl.uniform1f(u.uH0,A.h||.452);gl.uniform1f(u.uH1,B.h||.452);gl.uniform4fv(u.uD0,A.s||NO);gl.uniform4fv(u.uD1,B.s||NO);gl.uniform4fv(u.uP0,A.p||ONE);gl.uniform4fv(u.uP1,B.p||ONE);gl.uniform4fv(u.uE0,A.e||NO);gl.uniform4fv(u.uE1,B.e||NO);
 [['uB',s.tex.base],['uM',s.tex.mask],['uK0',s.tex[s.kA]],['uK1',s.tex[s.kB]]].forEach(([k,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u[k],i)});gl.activeTexture(gl.TEXTURE0);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.drawElements(gl.TRIANGLES,M.n,gl.UNSIGNED_SHORT,0)}

function draw(s){const gl=s.gl,G=s.G,cv=s.cv,a=s.spin*rad,[x0,x1,y0,y1]=s.win;
 gl.bindFramebuffer(gl.FRAMEBUFFER,G.fb);gl.viewport(0,0,G.FW,G.FH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);model(s,a,-1);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(G.quad);
 gl.useProgram(G.pQ.p);gl.bindTexture(gl.TEXTURE_2D,G.fbT);gl.uniform1i(G.pQ.u.uT,0);gl.uniform2f(G.pQ.u.uPx,1/G.FW,1/G.FH);gl.uniform1f(G.pQ.u.uY,1-(py(0,0)-y0)/(y1-y0));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 gl.useProgram(G.pF.p);gl.uniform1f(G.pF.u.uA,a);gl.uniform2f(G.pF.u.uX,x0,x1);gl.uniform2f(G.pF.u.uW,y0,y1);gl.uniform1f(G.pF.u.uArc,1);gl.uniform4fv(G.pF.u.uFt,s.mesh.feet);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 model(s,a,1)}

const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function tick(now){const s=S;if(!s||s.dead)return;s.raf=requestAnimationFrame(tick);const k=Math.min(3,(now-s.last)/16.7);s.last=now;if(!s.ready)return;
 if(s.tw){const t=clamp((now-s.tw.s)/s.tw.d,0,1);s.spin=s.tw.f+(s.tw.t-s.tw.f)*ease(t);s.dirty=true;if(t>=1)s.tw=null}
 else if(!s.drag&&Math.abs(s.vel)>.01){s.spin+=s.vel*k;s.vel*=Math.pow(.945,k);s.dirty=true}
 if(s.mix<1){s.mix=RM?1:Math.min(1,s.mix+k/18);s.dirty=true;if(s.mix>=1)s.kA=s.kB}
 if(s.dirty){s.dirty=false;try{draw(s)}catch(e){console.warn('p360',e)}
  const f=Math.cos(s.spin*rad)<0?1:0;if(f!==s.face){s.face=f;s.onFace&&s.onFace(f)}}}

async function kitTex(s,id){if(s.tex[id])return s.tex[id];const im=await img('kit_'+id+'.webp');if(s.dead||S!==s)throw Error('cerrado');return s.tex[id]=texFrom(s.gl,im)}

async function boot(s){const bar=()=>{if(!s.ready)s.ld.textContent='Preparando 360° · '+Math.round(prog*100)+'%'};bar();
 const [j,b,m]=await Promise.all([getJ(bar),img('base.webp'),img('mask.png'),img('room.jpg').catch(()=>null)]);
 if(s.dead||S!==s)return;prog=.95;bar();initGL(s);s.mesh=buildMesh(s.gl,j);s.tex.base=texFrom(s.gl,b);s.tex.mask=texFrom(s.gl,m,1);s.gl.texParameteri(s.gl.TEXTURE_2D,s.gl.TEXTURE_MIN_FILTER,s.gl.LINEAR);/* la máscara sin versiones pequeñas: así no se mezclan zonas vecinas */
 const id=s.kit;await kitTex(s,id);if(S!==s)return;s.kA=s.kB=s.kit;s.mix=1;s.ready=true;prog=1;
 s.host.classList.add('p3');s.cv.classList.add('on');s.ld.style.opacity=0;setTimeout(()=>{s.ld.remove()},400);
 s.spin=RM?0:-360;s.face=0;if(!RM)s.tw={f:-360,t:0,s:performance.now(),d:1500};s.dirty=true;s.onReady&&s.onReady();
 setTimeout(()=>{if(S===s){s.hi.style.opacity=1;setTimeout(()=>{s.hi.style.opacity=0},2600)}},1500);
 if(!LITE)for(const k in KITS)if(k!==id)kitTex(s,k).catch(()=>{})}

const LK360={
 has:id=>CAN&&!!KITS[id],
 get busy(){return !!(S&&S.ready&&!S.dead)},
 /* muestra el conjunto <id> en 3D dentro de <host> (el recuadro del probador) */
 show(host,id,o={}){if(!this.has(id)){this.off();return false}
  if(S&&S.host!==host)this.off();
  try{if(!S){S=open(host);S.kit=id;S.onFace=o.onFace;S.onReady=o.onReady;S.raf=requestAnimationFrame(tick);boot(S).catch(e=>{console.warn('p360',e);const f=o.onFail;this.off();f&&f(e)});return true}}catch(e){console.warn('p360',e);this.off();o.onFail&&o.onFail(e);return false}
  const s=S;s.onFace=o.onFace;s.onReady=o.onReady;s.kit=id;
  if(s.ready){kitTex(s,id).then(()=>{if(S!==s||s.kit!==id)return;if(s.mix<1)s.kA=s.kB;s.kB=id;s.mix=0;s.dirty=true;
   /* al cambiar de conjunto se vuelve a poner de frente */
   const t=Math.round(s.spin/360)*360;if(Math.abs(t-s.spin)>1&&!RM){s.vel=0;s.tw={f:s.spin,t,s:performance.now(),d:700}}o.onReady&&o.onReady()}).catch(()=>{})}
  return true},
 /* 0 = frente, 1 = espalda: gira hasta ahí por el camino corto */
 view(v){const s=S;if(!s||!s.ready)return false;let d=mod(v*180-s.spin,360);if(d>180)d-=360;s.vel=0;s.tw={f:s.spin,t:s.spin+d,s:performance.now(),d:RM?1:650};return true},
 /* cierra la vista 3D, suelta la memoria de la tarjeta de video y vuelve a dejar la foto */
 off(){const s=S;if(!s)return;S=null;cancelAnimationFrame(s.raf);try{s.ro&&s.ro.disconnect()}catch(_){}
  try{const x=s.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(_){}
  s.cv.remove();s.ld.remove();s.hi.remove();s.host.classList.remove('p3','drag');const st=s.host.style;st.backgroundImage=st.backgroundSize=st.backgroundPosition=''}
};
window.LK360=LK360;
})();

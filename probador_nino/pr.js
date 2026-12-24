/* Leeds Kids · Probador 360° con el niño 3D realista (figura nueva).
   Uso:  LKR.open({items:[{id,nombre,precio,antes,tallas,sin}], id, onAdd(id,talla), onClose()})   ·   LKR.tiene(id)
   Cada prenda es una hoja piel/ID.webp: camiseta de frente y de espalda, mangas y pantaloneta, planas y nítidas; el sombreador las proyecta sobre el niño.
   La figura (malla.json + forma.json), la cabeza, el cuerpo (piel y sombras de la tela) y zonas.png (qué parte es tela) son las mismas para todas. */
(function(){
'use strict';
if(window.LKR)return;
const BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'');
/* prendas que ya tienen su ropa pintada (la lista la escribe herramientas/probador_real/pintar.py) */
const IDS=["inv-pmxcb98kqwca5","inv-pmxcg8d27vh81","inv-pmxcgggk2wowz","inv-pmxdktdyxztpi","inv-pmxdmr7c2xly3","inv-pmxhxbmmz2st3","inv-pmxhxeq1p4s39","inv-pmxhxiwef6hmr","inv-pmxhxk1ownk2a","inv-pmxhxn91kdnfp","inv-pmxhyaz2f38ne","inv-pmxhydgbax6g6","inv-pmxhyg7q3rmu8","inv-pmxhyvyindcgo","inv-pmxhyxp4gs2eo","inv-pmxhzynxgujb0","inv-pmxw0etrr8nwo","inv-pmxw7ygm03j1b","magical","racing","cruces","rita","leedsstyle","colombia","neverlookback","candidate","legendathletics","favoriteseason","california95","passion99","usaraiders","championships32","hopeclub","mondayfriday","hollywood","paristokyo","artinprogress","kidsclub","timetoeat","hellosmile","clubmoney","bulldogs","human","airjumping","dbzkame","yup"];
const $=(s,r)=>(r||document).querySelector(s),rad=Math.PI/180,mod=(a,b)=>((a%b)+b)%b,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>'$'+Math.round(n).toLocaleString('es-CO');
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- escena: los mismos números con los que se hizo la foto de la sala ---- */
const CAM={f:2.57,hy:.417,cy:.55,D:5,R:.56},AR=16/9,X0=.2,X1=.8,CXR='-.0274';
const py=(y,z)=>CAM.hy+CAM.f*(CAM.cy-y)/(CAM.D-z),HEAD=py(1.135,0),RING=py(0,CAM.R);

const CSS=`
#lkr{position:fixed;inset:0;z-index:2147483000;background:#1A1140;color:#fff;font:500 15px/1.3 Outfit,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden;display:none;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#lkr.on{display:block}
#lkr *{box-sizing:border-box}
#lkr button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
#lkr-pic{position:absolute;overflow:hidden}
#lkr-pic img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
#lkr-gl{position:absolute;display:block}
#lkr-stage{position:absolute;inset:0;cursor:grab}
#lkr-stage.on{cursor:grabbing}
#lkr-top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top)) 14px 10px 18px;background:linear-gradient(#1A1140cc,#1A114000)}
#lkr-top b{font-weight:600;letter-spacing:.18em;font-size:12.5px}
#lkr-top small{display:block;opacity:.8;font-size:12.5px;letter-spacing:0;font-weight:400;margin-top:2px}
#lkr-x{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.16)!important;font-size:20px!important;display:grid;place-items:center;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
#lkr-hint{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:13.5px;text-shadow:0 1px 10px #1A1140,0 0 3px #1A1140;pointer-events:none;transition:opacity .3s}
#lkr-vw{position:absolute;right:12px;display:flex;flex-direction:column;gap:8px}
#lkr-vw button{width:46px;height:46px;border-radius:50%;background:rgba(26,17,64,.5)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.45);font-size:11.5px!important;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
#lkr-vw button.on{background:#fff!important;color:#3d2a80!important}
#lkr-bot{position:absolute;left:0;right:0;bottom:0;padding:0 10px calc(10px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
#lkr-bot>*{pointer-events:auto;width:100%;max-width:560px}
#lkr-strip{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 6px;scrollbar-width:none;touch-action:pan-x;-webkit-overflow-scrolling:touch}
#lkr-strip::-webkit-scrollbar{display:none}
#lkr-strip button{flex:0 0 58px;height:70px;border-radius:14px;background-color:#ece9f1!important;background-repeat:no-repeat!important;overflow:hidden;opacity:.72;transition:opacity .2s,transform .2s,box-shadow .2s}
#lkr-strip button.on{opacity:1;box-shadow:0 0 0 2.5px #fff,0 0 0 5px #b78cff;transform:translateY(-2px)}
#lkr-card{border-radius:22px;padding:14px 16px 14px;background:linear-gradient(140deg,rgba(255,255,255,.2),rgba(255,255,255,.08));box-shadow:inset 0 0 0 1px rgba(255,255,255,.32),0 14px 34px -14px rgba(10,4,30,.8);backdrop-filter:blur(18px) saturate(1.3);-webkit-backdrop-filter:blur(18px) saturate(1.3)}
#lkr-hd{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
#lkr-nm{font-size:16px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#lkr-pr{white-space:nowrap}#lkr-pr b{font-size:19px;font-weight:600}#lkr-pr s{opacity:.7;font-size:12.5px;margin-left:6px}
#lkr-sz{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 12px}
#lkr-sz button{min-width:42px;height:38px;padding:0 10px;border-radius:99px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.55);font-size:14.5px!important}
#lkr-sz button[aria-pressed=true]{background:#fff!important;color:#3d2a80!important}
#lkr-sz button:disabled{opacity:.35;text-decoration:line-through}
#lkr-add{width:100%;height:48px;border-radius:99px;background:#fff!important;color:#3d2a80!important;font-weight:600!important;font-size:16px!important;transition:opacity .2s}
#lkr-add.off{background:none!important;color:#fff!important;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.8)}
#lkr-toast{position:absolute;left:50%;top:calc(64px + env(safe-area-inset-top));transform:translate(-50%,-140px);background:#fff;color:#3d2a80;border-radius:99px;padding:10px 20px;font-weight:600;font-size:14px;white-space:nowrap;transition:transform .45s cubic-bezier(.2,.9,.3,1);pointer-events:none}
#lkr-toast.on{transform:translate(-50%,0)}
@media(min-width:900px){#lkr-bot{left:auto;right:28px;bottom:28px;width:400px;padding:0}#lkr-vw{right:auto;left:28px}}
`;
const HTML=`<div id="lkr-pic"><img alt=""><canvas id="lkr-gl"></canvas></div><div id="lkr-stage"></div>
<div id="lkr-top"><div><b>PROBADOR 360°</b><small>Leeds Kids · míralo por todos los lados</small></div><button id="lkr-x" aria-label="Cerrar probador">✕</button></div>
<div id="lkr-hint">Preparando 360°</div>
<div id="lkr-vw"><button data-a="0" aria-label="Ver de frente">Frente</button><button data-a="90" aria-label="Ver de lado">Lado</button><button data-a="180" aria-label="Ver la espalda">Atrás</button></div>
<div id="lkr-bot"><div id="lkr-strip" role="listbox" aria-label="Prendas"></div>
<div id="lkr-card"><div id="lkr-hd"><div id="lkr-nm" aria-live="polite"></div><div id="lkr-pr"></div></div><div id="lkr-sz" role="group" aria-label="Talla"></div><button id="lkr-add" class="off">Elige una talla</button></div></div>
<div id="lkr-toast" role="status"></div>`;

/* si el servidor de archivos rechaza una descarga, se reintenta en su servidor gemelo */
const ALT=/\/\/cdn\.jsdelivr\.net\//.test(BASE)?BASE.replace('//cdn.','//fastly.'):/\/\/fastly\.jsdelivr\.net\//.test(BASE)?BASE.replace('//fastly.','//cdn.'):BASE;
/* y si tampoco, directo de GitHub (sirve imágenes y datos, no programas) */
const RAW=(m=>m?'https://raw.githubusercontent.com/'+m[1]+'/'+m[2]+'/'+m[3]:BASE)(BASE.match(/jsdelivr\.net\/gh\/([^@]+)@([^/]+)\/(.*)$/));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* miniaturas: una sola imagen (mini.webp) con todas, en 8 columnas y en el orden de IDS */
const mini=id=>{const i=IDS.indexOf(id);return `background-image:var(--lkr-mini);background-size:464px 420px;background-position:-${i%8*58}px -${Math.floor(i/8)*70}px`};
let root=null,cv,gl=null,O=null,items=[],cur=-1,talla=null,open=false,ready=false,failed=false;
let pic={x:0,y:0,w:0,h:0},dirty=true,ang=0,mesh,shape,kits=new Map(),kA=null,kB=null,mixK=1,feet=[-.17,.05,.17,.05];

function build(){
 const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 root=document.createElement('div');root.id='lkr';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Probador 360° de Leeds Kids');root.innerHTML=HTML;document.body.appendChild(root);
 trae('room.jpg',u=>loadImg(u,1)).then(i=>{$('#lkr-pic img').src=i.src}).catch(()=>{});trae('mini.webp',u=>loadImg(u,1)).then(i=>root.style.setProperty('--lkr-mini',`url("${i.src}")`)).catch(()=>{});cv=$('#lkr-gl');
 $('#lkr-x').onclick=()=>close();
 $('#lkr-strip').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i)};
 $('#lkr-sz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)size(b.dataset.s)};
 $('#lkr-vw').onclick=e=>{const b=e.target.closest('button');if(b&&ready){folT=0;to(near(+b.dataset.a),420)}};
 $('#lkr-add').onclick=add;
 const stg=$('#lkr-stage');
 stg.addEventListener('pointerdown',e=>{if(!ready)return;drag={x:e.clientX,t:performance.now()};tw=null;vel=0;try{stg.setPointerCapture(e.pointerId)}catch(_){ }stg.classList.add('on');$('#lkr-hint').style.opacity=0});
 stg.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,n=performance.now(),k=innerWidth<700?.7:.42;drag.x=e.clientX;spin+=dx*k;vel=vel*.5+dx*k/Math.max(1,(n-drag.t)/16.7)*.5;drag.t=n});
 const up=()=>{if(!drag)return;if(performance.now()-drag.t>90)vel=0;drag=null;stg.classList.remove('on')};
 stg.addEventListener('pointerup',up);stg.addEventListener('pointercancel',up);
 stg.addEventListener('wheel',e=>{if(!ready)return;tw=null;vel+=clamp((Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*.012,-5,5)},{passive:true});
 addEventListener('keydown',e=>{if(!open)return;if(e.key==='Escape'){e.stopPropagation();close()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){tw=null;vel+=e.key==='ArrowRight'?3.4:-3.4;e.preventDefault()}},true);
 addEventListener('resize',()=>{if(open)layout()});
}

function layout(){
 const W=innerWidth,H=innerHeight,wide=W>=900,top=$('#lkr-top').offsetHeight,bot=wide?24:$('#lkr-bot').offsetHeight;
 const free=Math.max(160,H-top-bot-34);let h=free/(RING-HEAD);if(wide)h=Math.max(h*.86,W/AR*.9,H);
 const w=h*AR;let y=top+6-HEAD*h;if(wide)y=Math.min(y,(H-h)/2+Math.max(0,top+16-((H-h)/2+HEAD*h)));
 pic={x:(W-w)/2+(wide?-W*.08:0),y,w,h};const P=$('#lkr-pic');Object.assign(P.style,{left:pic.x+'px',top:y+'px',width:w+'px',height:h+'px'});
 const m=[];if(y+h<H-1)m.push('linear-gradient(#000 82%,transparent)');if(y>1)m.push('linear-gradient(transparent,#000 10%)');if(pic.x>1||pic.x+w<W-1)m.push('linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)');
 const im=$('#lkr-pic img').style;im.webkitMaskImage=im.maskImage=m.join(',')||'none';im.webkitMaskComposite='source-in';im.maskComposite='intersect';
 const ring=y+RING*h;$('#lkr-hint').style.top=Math.min(ring+10,H-bot-26)+'px';$('#lkr-vw').style.top=Math.max(top+10,y+HEAD*h+10)+'px';
 sizeGL();dirty=true}
function sizeGL(){if(!gl)return;const d=Math.min(devicePixelRatio||1,2),w=pic.w*(X1-X0);Object.assign(cv.style,{left:pic.w*X0+'px',top:0,width:w+'px',height:pic.h+'px'});const s=Math.min(1,1900/(pic.h*d));cv.width=Math.max(2,Math.round(w*d*s));cv.height=Math.max(2,Math.round(pic.h*d*s));fboSize()}

/* ---- WebGL ---- */
const PROJ=`uniform float uA;uniform vec2 uX;vec4 proj(vec3 p){p.x+=${CXR};float d=${CAM.D}.-p.z,s=${CAM.f}/d;vec2 q=vec2(.5+p.x*s*.5625,${CAM.hy}+(${CAM.cy}-p.y)*s);
 return vec4(((q.x-uX.x)/(uX.y-uX.x)*2.-1.)*d,(1.-2.*q.y)*d,(d-5.)*.8*d,d);}
 vec3 ry(vec3 p){float c=cos(uA),s=sin(uA);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}`;
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 a;layout(location=1)in vec2 b;layout(location=2)in vec3 c;layout(location=3)in vec2 e;uniform vec3 uLo,uHi;uniform float uFl;${PROJ}
out vec3 R,W,Q;out float N;out vec2 T,S;void main(){vec3 p=mix(uLo,uHi,a);T=b;Q=p;S=p.xy+e*.03;N=c.z;W=ry(p);R=ry(c);gl_Position=proj(vec3(W.x,W.y*uFl,W.z));}`;
/* la foto ya trae su luz: aquí solo se le suma la de la sala (borde morado, reflejo del aro) */
const FS=`#version 300 es
precision highp float;in vec3 R,W,Q;in float N;in vec2 T,S;out vec4 o;uniform sampler2D uK0,uK1,uHT,uBT,uZT;uniform float uMix,uFl,uA;
/* hoja: 1536×1696 · fila 1: frente y espalda (768×1216) · fila 2: mangas y pantaloneta (384×448 c/u) */
vec3 pz(sampler2D t,vec2 u,vec4 b){u=clamp(u,.008,.992);return texture(t,(b.xy+u*b.zw)/vec2(1536.,1696.)).rgb;}
vec3 manga(sampler2D t,vec3 c,vec3 a,vec3 e,vec3 f,vec2 l,float sg,float x0){vec3 q=Q-c;float h=atan(dot(q,f),dot(q,e))/6.2832;vec2 u=clamp(vec2(.5-sg*h,(dot(q,a)-l.x)/(l.y-l.x)),.01,.99);return textureLod(t,(vec2(x0,1216.)+u*vec2(384.,448.))/vec2(1536.,1696.),clamp(log2(length(fwidth(Q))*1800.),0.,3.)).rgb;}
vec3 tela(sampler2D t,vec3 z,float fr){vec2 u=vec2(S.x/.30+.5,(.935-S.y)/.475),b=vec2(1.-u.x,u.y);
 vec3 c=mix(pz(t,b,vec4(768.,0.,768.,1216.)),pz(t,u,vec4(0.,0.,768.,1216.)),fr);
 vec3 m=Q.x>0.?manga(t,vec3(0.12501,0.79150,-0.02668),vec3(0.26155,-0.96317,0.06238),vec3(0.96519,0.26100,-0.01690),vec3(-0.00000,0.06463,0.99791),vec2(-0.0986,0.1025),1.,384.):manga(t,vec3(-0.12700,0.78188,-0.02392),vec3(-0.26250,-0.96426,0.03613),vec3(-0.96493,0.26231,-0.00983),vec3(0.00000,0.03744,0.99930),vec2(-0.1070,0.0924),-1.,0.);
 c=mix(c,m,step(z.g,z.b)*smoothstep(.096,.106,abs(Q.x)));
 float ha=texture(t,vec2(.75,.991)).g*.0255;if(ha>.0006){float hz=Q.z+.025,hf=fwidth(Q.z)+1e-5;c=mix(c,texture(t,vec2(.25,.991)).rgb,clamp((ha-abs(hz))/hf+.5,0.,1.)*step(.84,Q.y)*smoothstep(.058,.061,abs(Q.x)));}
 vec2 s=vec2(S.x/.30+.5,(.52-S.y)/.25);vec3 p=mix(pz(t,vec2(1.-s.x,s.y),vec4(1152.,1216.,384.,448.)),pz(t,s,vec4(768.,1216.,384.,448.)),fr);
 return mix(c,p,max(smoothstep(.35,.65,z.r),step(Q.y,.4745)));}
float gW=0.;
vec3 skin(){vec2 q=vec2(T.x*2.,T.y);vec3 B=texture(uBT,q).rgb,z=texture(uZT,q).rgb;if(Q.y>.30&&Q.y<.472&&abs(Q.x)<.08){z=vec3(1.,0.,0.);}if(Q.y<.476){float e=exp(-Q.x*Q.x/.0011)*smoothstep(.30,.40,Q.y),y=Q.y,p=(.985-.055*e-.30*exp(-max(0.4761-y,0.)/.011)+.014*sin(Q.x*62.+y*9.+Q.z*40.))*(1.-.16*exp(-pow((y-0.2975)/.0016,2.)));B=mix(B,vec3(.9*p),smoothstep(.3,.7,z.r));}float zw=smoothstep(.3,.6,max(z.r,max(z.g,z.b))),gx=max(B.r,max(B.g,B.b))-min(B.r,min(B.g,B.b)),w=max(zw,smoothstep(.13,.07,gx)*smoothstep(.45,.6,B.g)*step(.275,Q.y)*step(Q.y,.925)),fr=smoothstep(-.012,.012,Q.z-mix(.004,-.026,smoothstep(.80,.87,Q.y))+N*.02);
 vec3 c=tela(uK1,z,fr);if(uMix<1.)c=mix(tela(uK0,z,fr),c,smoothstep(0.,1.,uMix));
 gW=w*step(T.x,.5);float s=mix(max(B.g/.9,.95),B.g/.9,zw);c=c*s+vec3(.05)*max(0.,s-.93)*(1.-c);
 return mix(mix(B,c,w),texture(uHT,q-vec2(1.,0.)).rgb,step(.5,T.x));}
void main(){vec3 c=skin();c=pow(c,vec3(2.2));
 vec3 r=normalize(R),V=normalize(vec3(0.,.55,5.)-W);if(dot(r,V)<0.)r=-r;if(gW>0.&&Q.y<.4745){float cx=.056*smoothstep(.45,.37,Q.y)*clamp(Q.x*30.,-1.,1.),c0=cos(uA),s0=sin(uA);vec3 k=normalize(vec3(Q.x-cx,.012,(Q.z+.005)*1.15));r=normalize(mix(r,vec3(k.x*c0+k.z*s0,k.y,-k.x*s0+k.z*c0),.85*gW));}float nv=max(dot(r,V),0.);
 vec3 L=vec3(.80,.775,.84)+vec3(.25,.24,.20)*max(0.,dot(r,normalize(vec3(-.35,.45,.85))));
 float e=pow(1.-nv,2.2);L+=(vec3(.95,.45,1.25)*e*max(0.,-r.x)*.85+vec3(.5,.5,1.45)*e*max(0.,r.x)*.75)*(1.-.72*gW);L*=1.-.055*gW;
 L+=vec3(.55,.42,.75)*exp(-W.y*5.)*.55;
 vec3 x=c*L+vec3(.35,.18,.55)*pow(1.-nv,4.)*.12*(1.-.7*gW);x=mix(x,1.-exp(-x*1.6),smoothstep(.75,1.3,max(x.r,max(x.g,x.b)))*.6);x=pow(clamp(x,0.,1.),vec3(1./2.2));
 float al=1.;if(uFl<0.){al=.55*exp(-W.y*2.6);if(W.y<0.002)al=.0;}o=vec4(x*al,al);}`;
const FV=`#version 300 es
precision highp float;layout(location=0)in vec2 a;uniform float uA;uniform vec2 uX;out vec2 q;vec4 proj(vec3 p){p.x+=${CXR};float d=${CAM.D}.-p.z,s=${CAM.f}/d;p.x+=${CXR};vec2 q=vec2(.5+p.x*s*.5625,${CAM.hy}+(${CAM.cy}-p.y)*s);return vec4(((q.x-uX.x)/(uX.y-uX.x)*2.-1.)*d,(1.-2.*q.y)*d,.9*d,d);}
void main(){q=a*.95;gl_Position=proj(vec3(q.x,0.,q.y));}`;
const FF=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform float uA;uniform vec4 uFt;
float foot(vec2 c){float s=sin(uA),k=cos(uA);vec2 w=vec2(c.x*k+c.y*s,-c.x*s+c.y*k),d=q-w;d=vec2(d.x*k-d.y*s,d.x*s+d.y*k);return exp(-dot(d*vec2(13.,8.),d*vec2(13.,8.)));}
void main(){float r=length(q);float sh=clamp(foot(uFt.xy)+foot(uFt.zw),0.,1.)*.72+exp(-r*r*9.)*.22;sh*=smoothstep(.55,.40,r);
 float a=atan(q.x,q.y)-uA;a=abs(atan(sin(a),cos(a)));float e=abs(r-${CAM.R}),on=smoothstep(.52,.44,a);
 float g=on*(smoothstep(.013,.007,e)*1.1+exp(-e*34.)*.55+exp(-e*9.)*.16);
 vec2 dt=q-vec2(sin(uA),cos(uA))*${CAM.R};float D=length(dt);g+=smoothstep(.031,.024,D)*1.2+exp(-D*22.)*.6;
 o=vec4(vec3(1.,.96,1.)*g,0.)+vec4(vec3(.05,.02,.12)*sh,sh);}`;
const QV=`#version 300 es
precision highp float;layout(location=0)in vec2 a;out vec2 t;void main(){t=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const QF=`#version 300 es
precision highp float;in vec2 t;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform float uY;
void main(){float d=max(0.,uY-t.y);float s=d*26.+.6;vec4 c=vec4(0.);float w=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){vec2 k=vec2(i,j);float g=exp(-dot(k,k)*.16);c+=texture(uT,t+k*uPx*s)*g;w+=g;}c/=w;o=vec4(c.rgb,c.a*.65);}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}}
let pM,pF,pQ,quad,fb,fbT,fbD,FW=0,FH=0,headT=null,cuerT=null,zonT=null;
function fboSize(){if(!gl||!pM)return;FW=Math.max(2,cv.width>>1);FH=Math.max(2,cv.height>>1);gl.bindTexture(gl.TEXTURE_2D,fbT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,FW,FH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindRenderbuffer(gl.RENDERBUFFER,fbD);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,FW,FH)}
function initGL(){pM=prog(VS,FS);pF=prog(FV,FF);pQ=prog(QV,QF);
 quad=gl.createVertexArray();gl.bindVertexArray(quad);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 fbT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,fbT);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 fbD=gl.createRenderbuffer();fboSize();fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fbT,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,fbD);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
const loadImg=(u,libre)=>new Promise((ok,no)=>{const i=new Image;if(!libre)i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>no(Error('No cargó '+u));i.src=u});
async function trae(f,g){let e;for(const[b,ms]of[[BASE,0],[RAW,500],[ALT,900],[BASE,1800]]){if(ms)await wait(ms);try{return await g(b+f)}catch(x){e=x}}throw e}
const traeJ=f=>trae(f,u=>fetch(u).then(r=>{if(!r.ok)throw Error('No cargó '+u);return r.json()}));
async function texOf(f){const i=await trae(f,loadImg),t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);return t}
const b64=s=>{s=atob(s);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
const buf=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
function buildMesh(j,f,L){
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);buf(gl.ARRAY_BUFFER,b64(j.u));gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.UNSIGNED_SHORT,true,0,0);
 buf(gl.ELEMENT_ARRAY_BUFFER,b64(j.i));
 const q=new Uint16Array(b64(f.p).buffer),n=new Int8Array(j.v*4),d=[0,1,2].map(k=>j.hi[k]-j.lo[k]);
 for(const[o,r,c]of j.g)for(let i=0;i<r;i++)for(let k=0;k<c;k++){const a=o+Math.max(0,i-1)*c+k,b=o+Math.min(r-1,i+1)*c+k,e=o+i*c+(k?k-1:c-2),g=o+i*c+(k<c-1?k+1:1),D=(x,y,m)=>(q[x*3+m]-q[y*3+m])*d[m],ux=D(b,a,0),uy=D(b,a,1),uz=D(b,a,2),vx=D(g,e,0),vy=D(g,e,1),vz=D(g,e,2);
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=127/(Math.hypot(x,y,z)||1),p=(o+i*c+k)*4;n[p]=x*l;n[p+1]=y*l;n[p+2]=z*l}
 if(j.nn)n.set(new Int8Array(b64(j.nn).buffer,0,j.v*4));
 const F=[[0,0,0],[0,0,0]];for(let i=0;i<j.v;i+=5){const y=j.lo[1]+q[i*3+1]/65535*d[1];if(y<.05){const x=j.lo[0]+q[i*3]/65535*d[0],k=F[x<0?0:1];k[0]+=x;k[1]+=j.lo[2]+q[i*3+2]/65535*d[2];k[2]++}}
 feet=F.flatMap(k=>[k[0]/(k[2]||1),k[1]/(k[2]||1)]);
 buf(gl.ARRAY_BUFFER,q);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,0,0);
 buf(gl.ARRAY_BUFFER,n);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.BYTE,true,4,0);
 if(L){buf(gl.ARRAY_BUFFER,b64(L.d));gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.BYTE,true,4,0)}
 gl.bindVertexArray(null);return{vao,n:j.n,lo:j.lo,hi:j.hi,hd:j.head}}
/* texturas: se guardan pocas a la vez para no gastar memoria del teléfono */
function getKit(id){let k=kits.get(id);if(k){kits.delete(id);kits.set(id,k);return k.p}
 k={t:null};k.p=texOf('piel/'+id+'.webp').then(t=>(k.t=t,k),e=>{kits.delete(id);throw e});kits.set(id,k);
 for(const[i,o]of kits){if(kits.size<=(innerWidth<700?2:3))break;if(o===kA||o===kB||!o.t)continue;gl.deleteTexture(o.t);kits.delete(i)}
 return k.p}
function model(a,fl){const{p,u}=pM;gl.useProgram(p);gl.bindVertexArray(mesh.vao);
 gl.uniform1f(u.uA,a);gl.uniform2f(u.uX,X0,X1);gl.uniform3fv(u.uLo,mesh.lo);gl.uniform3fv(u.uHi,mesh.hi);gl.uniform1f(u.uFl,fl);gl.uniform1f(u.uMix,mixK);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,headT);gl.uniform1i(u.uHT,2);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,cuerT);gl.uniform1i(u.uBT,3);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,zonT);gl.uniform1i(u.uZT,4);
 [['uK0',kA.t],['uK1',kB.t]].forEach(([k,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u[k],i)});gl.activeTexture(gl.TEXTURE0);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.drawElements(gl.TRIANGLES,mesh.n,gl.UNSIGNED_SHORT,0)}
function draw(){const a=ang*rad;
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,FW,FH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);model(a,-1);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(quad);
 gl.useProgram(pQ.p);gl.bindTexture(gl.TEXTURE_2D,fbT);gl.uniform1i(pQ.u.uT,0);gl.uniform2f(pQ.u.uPx,1/FW,1/FH);gl.uniform1f(pQ.u.uY,1-py(0,0));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 gl.useProgram(pF.p);gl.uniform1f(pF.u.uA,a);gl.uniform2f(pF.u.uX,X0,X1);gl.uniform4fv(pF.u.uFt,feet);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 model(a,1)}

/* ---- giro ---- */
let spin=0,vel=0,folT=0,drag=null,tw=null,raf=0,last=0,lastA=1e9,act=-1;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const to=(a,ms)=>{vel=0;if(RM){spin=a;dirty=true;return}tw={f:spin,t:a,s:performance.now(),d:ms}};
const near=a=>{let d=mod(a-spin,360);if(d>180)d-=360;return spin+d};
function tick(now){if(!open){raf=0;return}const k=Math.min(3,(now-last)/16.7);last=now;
 if(ready){
  if(tw){const t=clamp((now-tw.s)/tw.d,0,1);spin=tw.f+(tw.t-tw.f)*ease(t);if(t>=1)tw=null}
  else if(!drag&&Math.abs(vel)>.01){spin+=vel*k;vel*=Math.pow(.945,k)}
  if(mixK<1){mixK=RM?1:Math.min(1,mixK+k/20);dirty=true;if(mixK===1)kA=kB}
  ang=spin;
  if(Math.abs(ang-lastA)>.02||dirty){lastA=ang;dirty=false;draw();const q=mod(Math.round(ang/90),4),v=q===0?0:q===2?2:1;if(v!==act){act=v;[...$('#lkr-vw').children].forEach((b,i)=>b.classList.toggle('on',i===v))}}}
 raf=requestAnimationFrame(tick)}

/* ---- prenda, talla, bolsa ---- */
let tok=0;
function paint(i){const p=items[i];$('#lkr-nm').textContent=p.nombre||'';$('#lkr-pr').innerHTML=p.precio?`<b>${fmt(p.precio)}</b>${p.antes>p.precio?`<s>${fmt(p.antes)}</s>`:''}`:'';
 const sin=p.sin||[];$('#lkr-sz').innerHTML=(p.tallas||[]).map(s=>`<button data-s="${esc(s)}" aria-pressed="false"${sin.includes(s)?' disabled':''} aria-label="Talla ${esc(s)}">${esc(s)}</button>`).join('');
 talla=null;const b=$('#lkr-add');b.className='off';b.textContent=(p.tallas||[]).length?'Elige una talla':'Ver esta prenda';
 [...$('#lkr-strip').children].forEach((x,j)=>{x.classList.toggle('on',j===i);x.setAttribute('aria-selected',j===i)});
 const el=$('#lkr-strip').children[i];if(el){const s=$('#lkr-strip');s.scrollTo({left:el.offsetLeft-(s.clientWidth-el.offsetWidth)/2,behavior:RM?'auto':'smooth'})}}
async function pick(i,now){if(i<0||i>=items.length||(i===cur&&!now))return;cur=i;paint(i);const my=++tok;if(!ready)return;
 $('#lkr-hint').style.opacity=1;$('#lkr-hint').textContent='Cambiando de prenda…';
 let k;try{k=await getKit(items[i].id)}catch(e){if(my===tok)$('#lkr-hint').textContent='Esta prenda aún no está en el probador';return}
 if(my!==tok)return;if(mixK<1)kA=kB;kB=k;mixK=now?1:0;if(now)kA=k;dirty=true;$('#lkr-hint').textContent='Arrastra para girar 360°';
 const nx=items[i+1];if(nx)getKit(nx.id).catch(()=>{})}
function size(s){talla=s;[...$('#lkr-sz').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===s));const b=$('#lkr-add');b.className='';b.textContent='Agregar a la bolsa'}
let t1,t2;
function toast(m){const t=$('#lkr-toast');t.textContent=m;t.classList.add('on');clearTimeout(t2);t2=setTimeout(()=>t.classList.remove('on'),2300)}
function add(){const p=items[cur];if(!p)return;if(!(p.tallas||[]).length){const f=O&&O.onDetalle;close();if(f)f(p.id);return}
 if(!talla){toast('Primero elige una talla');return}
 let r=true;try{r=O&&O.onAdd?O.onAdd(p.id,talla):true}catch(e){r=false}
 if(r===false){toast('No quedan más unidades de esa talla');return}
 const b=$('#lkr-add');b.textContent='Agregado ✓';clearTimeout(t1);t1=setTimeout(()=>{if(talla)b.textContent='Agregar a la bolsa'},1800);toast(typeof r==='string'?r:`${p.nombre} · Talla ${talla} en tu bolsa`)}

/* ---- arranque ---- */
async function boot(){const say=p=>$('#lkr-hint').textContent=`Preparando 360° · ${p}%`;say(5);
 try{gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true})}catch(e){}
 if(!gl)throw Error('sin WebGL2');
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;failed=true;$('#lkr-hint').textContent='Toca ✕ y vuelve a abrir el probador'});
 sizeGL();initGL();let n=0;const step=p=>p.then(v=>(say(Math.round(++n/4*90)),v));
 const J=traeJ('malla.json'),F=traeJ('forma.json'),LI=traeJ('lisa.json').catch(()=>null),first=cur,K=getKit(items[first].id);
 const HT=texOf('cabeza.webp'),CT=texOf('cuerpo.webp'),ZT=texOf('zonas.png');const[j,f]=[await step(J),await step(F)];mesh=buildMesh(j,f,await LI);headT=await step(HT);cuerT=await CT;zonT=await ZT;let k=await step(K);if(cur!==first)k=await getKit(items[cur].id);
 kA=kB=k;mixK=1;ready=true;dirty=true;$('#lkr-hint').textContent='Arrastra para girar 360°';if(!RM){spin=-360;to(0,1500)}
 const nx=items[cur+1];if(nx)getKit(nx.id).catch(()=>{})}
function fail(e){console.warn('[LKR]',e);failed=true;$('#lkr-hint').textContent='Este dispositivo no puede mostrar el giro 360°';if(O&&O.onFail)O.onFail(e)}

function openLKR(o){O=o||{};items=(O.items||[]).filter(p=>p&&IDS.includes(p.id));if(!items.length)return false;if(!root)build();
 $('#lkr-strip').innerHTML=items.map((p,i)=>`<button data-i="${i}" role="option" aria-label="${esc(p.nombre)}" style="${mini(p.id)}"></button>`).join('');
 root.classList.add('on');open=true;const i=Math.max(0,items.findIndex(p=>p.id===O.id));cur=-1;
 if(ready){pick(i,true);layout();spin=RM?0:-360;if(!RM)to(0,1300)}else{cur=i;paint(i);layout();if(!gl&&!failed)boot().catch(fail)}
 last=performance.now();if(!raf)raf=requestAnimationFrame(tick);return true}
function close(){if(!open)return;open=false;root.classList.remove('on');const f=O&&O.onClose;if(f)f()}
window.LKR={open:openLKR,close,ids:IDS,tiene:id=>IDS.includes(id),get isOpen(){return open},get ok(){return ready},set:(a,i)=>{tw=null;vel=0;spin=a;dirty=true;return i==null?Promise.resolve():pick(i,true)},base:BASE};
})();

# Ciudad más liviana (sin cambiar cómo se ve): se aplica después de parche.py
#   python3 rapida.py nueva.html rapida.html
import sys
src,dst=sys.argv[1:3]; s=open(src,encoding='utf8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)

# 1) Interior de cada tienda en su propio grupo: solo se dibuja cuando la cámara está cerca
R("const S=new THREE.Scene();","""const S=new THREE.Scene();
/* Zonas: lo que hay dentro de cada tienda va en un grupo aparte que solo se dibuja de cerca (de lejos no se alcanza a ver y
   costaba casi la mitad del dibujo). ZN es la zona que se está construyendo. */
let ZN=null;const ZONAS=[],WQ=[],S_add=S.add;S.add=function(...a){return ZN?ZN.add(...a):S_add.apply(S,a)};
function zona(o){const g=new THREE.Group();S_add.call(S,g);ZONAS.push({g,c:o.ctr});g.userData.zi=ZONAS.length-1;return g}
const ZIN=(PHONE?38:TOUCH?46:58)**2,ZOUT=(PHONE?42:TOUCH?50:62)**2;
function armaWQ(){if(LQ)return;const inZ=new Set(),ext=[];ZONAS.forEach(z=>z.g.traverse(o=>{if(o.isMesh||o.isPoints)inZ.add(o)}));
 S.traverse(o=>{if((o.isMesh||o.isPoints)&&o.frustumCulled&&!inZ.has(o))ext.push(o)});for(let i=0;i<ext.length;i+=10)WQ.push(ext.slice(i,i+10));
 ZONAS.forEach(z=>{const L=[];z.g.traverse(o=>{if((o.isMesh||o.isPoints)&&o.frustumCulled)L.push(o)});for(let i=0;i<Math.max(1,L.length);i+=30){const c=L.slice(i,i+30);c.z=z.g;WQ.push(c)}})}""")
R("const GM={};const gm=k=>GM[k]||(GM[k]={p:[],n:[],u:[],i:[]});","const GM={};const gm=k0=>{const k=(ZN?ZN.userData.zi+'~':'')+k0;return GM[k]||(GM[k]={p:[],n:[],u:[],i:[]})};")
R("{const k=g+'|'+m;(BK[k]||(BK[k]=[])).push(","{const k=(ZN?ZN.userData.zi+'~':'')+g+'|'+m;(BK[k]||(BK[k]=[])).push(")
R("function flush(){for(const k in GM)gmesh(GM[k],k.slice(0,2)==='f_'?FMg(k.slice(2)):M[k]);for(const k in BK){const [g,m]=k.split('|'),a=BK[k],im=",
  "function flush(){const zq=k=>{const q=k.indexOf('~');return q<0?[null,k]:[ZONAS[+k.slice(0,q)].g,k.slice(q+1)]};for(const k0 in GM){const [zg,k]=zq(k0);gmesh(GM[k0],k.slice(0,2)==='f_'?FMg(k.slice(2)):M[k],zg)}for(const k0 in BK){const [zg,k]=zq(k0),[g,m]=k.split('|'),a=BK[k0],im=")
R("im.receiveShadow=!M[m].userData.nr;S.add(im)}","im.receiveShadow=!M[m].userData.nr;(zg||S).add(im)}")
R(" L('rug',0,b+.105,.6,"," ZN=zona(o);\n L('rug',0,b+.105,.6,")
R("deco(o,L,b,w,d,h);SHOPS.push(o)}","deco(o,L,b,w,d,h);ZN=null;SHOPS.push(o)}")
R(" if(QN===2)R.shadowMap.needsUpdate=(fr&1)===0;R.render(S,cam);",
  """ for(const z of ZONAS){const dx=cam.position.x-z.c[0],dz=cam.position.z-z.c[1],d2=dx*dx+dz*dz,v=d2<(z.g.visible?ZOUT:ZIN);if(v!==z.g.visible){z.g.visible=v;if(v&&qEsp<2)qEsp=2}}
 /* Preparación por partes: mientras se lee el aviso de entrada (o hay un panel abierto) se van subiendo a la tarjeta gráfica las piezas que
    aún no se han visto, unas pocas por cuadro. Así no se alarga el "Cargando" y después no hay tirones al voltear o al llegar a una tienda. */
 let wg=null;if(WQ.length&&(!playing||modal)&&fr%4===0){wg=WQ.shift();for(const o of wg)if(!(o.material&&o.material.userData&&o.material.userData.ph))o.frustumCulled=false;if(wg.z){wg.zv=wg.z.visible;wg.z.visible=true}if(qEsp<2)qEsp=2}
 if(QN===2)R.shadowMap.needsUpdate=(fr&1)===0;R.render(S,cam);if(wg){for(const o of wg)o.frustumCulled=true;if(wg.z)wg.z.visible=wg.zv}""")

# 2) Calidad automática por escalones, sin subir y bajar una y otra vez (cada cambio da un tirón)
R("ft=0,fn=0,QN=0,qEsp=0;","ft=0,fn=0,f2=0,okN=0,NI=0,TOPE=0,QN=0,qEsp=3;")
R("function guardaQ(){try{localStorage.setItem('lkCityQ',JSON.stringify({q:QN,pr,t:Date.now()}))}catch(_){}}",
  """/* Escalones de calidad, del mejor al más liviano: [nitidez, sombras]. En celular se aligeran las sombras antes de dejar la imagen borrosa. */
const ESC=(()=>{const P=[];for(let p=prMax;p>prMin+.01;p-=.25)P.push(+p.toFixed(2));P.push(prMin);if(!TOUCH)return P.map(p=>[p,0]).concat([[prMin,1],[prMin,2],[prMin,3]]);
 let a=P.filter(p=>p>=1.25).map(p=>[p,0]);if(!a.length)a=[[P[0],0]];const m=a[a.length-1][0];return a.concat([[m,2],[m,3]],P.filter(p=>p<m).map(p=>[p,3]))})();
function nivel(i){NI=Math.max(0,Math.min(ESC.length-1,i));const [p,q]=ESC[NI];if(p!==pr){pr=p;R.setPixelRatio(pr);size()}if(q!==QN)setQ(q)}
let falloT=0;function guardaQ(){try{localStorage.setItem('lkCityQ',JSON.stringify({q:QN,pr,t:Date.now(),f:falloT}))}catch(_){}}""")
R("try{const g=JSON.parse(localStorage.getItem('lkCityQ')||'null');if(g&&Date.now()-g.t<6048e5){pr=Math.max(prMin,Math.min(prMax,+g.pr||prMax));R.setPixelRatio(pr);setQ(Math.max(0,Math.min(3,g.q|0)))}}catch(_){}",
  """/* Se arranca en el escalón que le sirvió a este equipo la última vez. Si en el último día ya falló el de arriba, no se vuelve a probar hoy.
   Un celular que entra por primera vez arranca en nitidez 1.5 y sube solo si le sobra. */
{let ini=PHONE?Math.max(0,ESC.findIndex(e=>e[0]<=1.5)):0;try{const g=JSON.parse(localStorage.getItem('lkCityQ')||'null');if(g&&Date.now()-g.t<6048e5){const gp=+g.pr||prMax,gq=g.q|0;let k=ESC.findIndex(e=>e[0]<=gp+.01&&e[1]>=gq);if(k<0)k=ESC.length-1;ini=k;if(g.f&&Date.now()-g.f<864e5){TOPE=k;falloT=g.f}}}catch(_){}
 NI=ini;const [p,q]=ESC[NI];pr=p;R.setPixelRatio(pr);setQ(q)}""")
R("const rd=(now-(frame.prev||now))/1000;frame.prev=now;if(rd>0&&rd<.25){ft+=rd;fn++}if(fn>=60){const a=ft/fn;ft=fn=0;if(qEsp>0)qEsp--;else if(a>1/48){if(pr>prMin){pr=Math.max(prMin,pr-.25);R.setPixelRatio(pr);size()}else if(QN<3)setQ(QN+1);qEsp=2;guardaQ()}else if(a<1/57){if(pr<prMax){pr=Math.min(prMax,pr+.25);R.setPixelRatio(pr);size();qEsp=2;guardaQ()}else if(QN>0&&a<1/59){setQ(QN-1);qEsp=3;guardaQ()}}}}",
  """const rd=(now-(frame.prev||now))/1000;frame.prev=now;if(rd>0&&rd<.25){ft+=rd;f2+=rd*rd;fn++}
 if(fn>=60){const a=ft/fn,sd=Math.sqrt(Math.max(0,f2/fn-a*a));ft=fn=f2=0;
  /* 30 cuadros exactos y parejos = el equipo los limita (modo de ahorro de batería): bajar la calidad no lo arregla */
  const tope30=a>.031&&a<.0355&&sd<.004;
  if(qEsp>0){qEsp--;okN=0}
  else if(a>1/48&&!tope30){okN=0;if(NI<ESC.length-1){TOPE=Math.max(TOPE,NI+1);falloT=Date.now();nivel(NI+1);qEsp=2;guardaQ()}}
  else if(a<1/57){if(++okN>=4&&NI>TOPE){okN=0;nivel(NI-1);qEsp=2;guardaQ()}}
  else okN=0}}""")
R("window.__lkQ=()=>({pr,q:QN});","window.__lkQ=()=>({pr,q:QN,n:NI,tope:TOPE,esc:ESC,wq:WQ.length,zonas:ZONAS.map(z=>z.g.visible?1:0).join('')});")

# 3) Fotos: se decodifican aparte y se procesan de a una (antes llegaban todas juntas y daban tirones al entrar)
R("function ldImg(u){return new Promise((ok,no)=>{if(!u)return no(0);const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>no(0);i.src=u})}",
  """function ldImg(u){return new Promise((ok,no)=>{if(!u)return no(0);const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{if(i.decode)i.decode().then(()=>ok(i),()=>ok(i));else ok(i)};i.onerror=()=>no(0);i.src=u})}
/* trabajos pesados de a uno, con respiro entre ellos, para no trabar el movimiento */
const COLA=[];let colaT=0;function pasoCola(){colaT=0;const j=COLA.shift();if(j)j();if(COLA.length)colaT=setTimeout(pasoCola,playing?50:12)}
function enCola(f){return new Promise((ok,no)=>{COLA.push(()=>{try{ok(f())}catch(e){no(e)}});if(!colaT)colaT=setTimeout(pasoCola,0)})}
/* sube la textura a la tarjeta gráfica de una vez (así no se sube toda junta al acercarse a una tienda) */
function subeT(t){try{R.initTexture(t)}catch(_){}}""")
R("function fotoDe(p){return p._f||(p._f=ldImg(imgS(imgURL(p.foto),FW)).then(im=>{muestra(p,im);return im}))}",
  "function fotoDe(p){return p._f||(p._f=ldImg(imgS(imgURL(p.foto),FW)).then(im=>enCola(()=>{muestra(p,im);return im})))}")
R(" s.t.needsUpdate=true}"," s.t.needsUpdate=true;if(im)subeT(s.t)}")
R("t.needsUpdate=true;m.map.dispose();m.map=t;m.needsUpdate=true;p.tex=1","t.needsUpdate=true;m.map.dispose();m.map=t;m.needsUpdate=true;p.tex=1;subeT(t)")

# 4) Entrada: la letra se pide desde el principio y el primer dibujo (el más pesado) se hace con el aviso de "Cargando",
#    no después de mostrar el botón (antes el botón aparecía y la página quedaba quieta un momento)
R("const __INV=await(window.__lkInv||null);","const __FNT=(()=>{try{return Promise.race([document.fonts.load('600 40px Outfit'),new Promise(r=>setTimeout(r,1500))]).catch(()=>0)}catch(_){return 0}})();\nconst __INV=await(window.__lkInv||null);")
R("async function start(){try{await Promise.race([document.fonts.load('600 40px Outfit'),new Promise(r=>setTimeout(r,1500))])}catch(_){}","async function start(){try{await __FNT}catch(_){}")
R(" hero.position.copy(PL.p);hero.rotation.y=PL.face;dayK=-1;$('#load').style.opacity=0;",
  """ hero.position.copy(PL.p);hero.rotation.y=PL.face;dayK=-1;
 /* el primer dibujo (compila los materiales y sube lo que se ve) se hace antes de mostrar el botón */
 try{frame(performance.now())}catch(_){}armaWQ();await new Promise(r=>setTimeout(r,30));
 $('#load').style.opacity=0;""")
R("const enter=()=>{$('#intro').remove();playing=true;","const enter=()=>{$('#intro').remove();playing=true;qEsp=Math.max(qEsp,3);")

# 5) Letreros flotantes de las tiendas: se movían leyendo el ancho de cada uno en cada cuadro (eso obliga al navegador a
#    recalcular la pantalla 5 veces por cuadro). Ahora se centran solos y solo se toca lo que cambia.
R("if(!playing||modal||fit||inShop===s||d<6){s.wp.style.display='none';continue}s.wp.style.display='';s.wpS.textContent=Math.round(d)+' m';",
  "if(!playing||modal||fit||inShop===s||d<6){if(s._v!==0){s._v=0;s.wp.style.display='none'}continue}if(s._v!==1){s._v=1;s.wp.style.display=''}{const m=Math.round(d);if(m!==s._m){s._m=m;s.wpS.textContent=m+' m'}}")
R("const off=behind||x<20||x>W-20||y<top||y>H-bot;s.wp.classList.toggle('off',off);","const off=behind||x<20||x>W-20||y<top||y>H-bot;if(off!==s._o){s._o=off;s.wp.classList.toggle('off',off)}")
R("s.wp.style.transform=`translate(${(x-s.wp.offsetWidth/2)|0}px,${(y-18)|0}px)`;s.wp.style.opacity=d>80?.7:1}}","s.wp.style.transform=`translate(${x|0}px,${(y-18)|0}px) translateX(-50%)`;{const op=d>80?.7:1;if(op!==s._op){s._op=op;s.wp.style.opacity=op}}}}")

# 6) En celulares y tabletas se quita el desenfoque de fondo de los letreros y botones: desenfocar encima del 3D en cada
#    cuadro es de lo más costoso en un celular. Se compensa con un fondo un poco más sólido.
R("</style>","""body.touch .wp,body.touch .bbox,body.touch .tb,body.touch #hint,body.touch .rb,body.touch #fit,body.touch #prob .vw,body.touch #sheet,body.touch #mon{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
body.touch .wp{background:#0e1218ee}body.touch .bbox,body.touch #hint{background:#10141bdb}body.touch .tb{background:#10141be6}body.touch .rb{background:#1b223075}
</style>""",s.count("</style>"))

# 7) Lo que sí se alcanza a ver desde lejos por la vitrina (pared de listones del fondo y letrero de neón) se queda siempre a la vista
R("L('slat',0,b+.15,-d/2+.32,w-1.2,h-.5,.04,0);","{const zz=ZN;ZN=null;L('slat',0,b+.15,-d/2+.32,w-1.2,h-.5,.04,0);ZN=zz}",2)
R("{const big=h>8,sw=big?9:5.6,[x,z]=o.W(0,-d/2+.37);","{const zz=ZN;ZN=null;const big=h>8,sw=big?9:5.6,[x,z]=o.W(0,-d/2+.37);")
R("transparent:true,toneMapped:false,depthWrite:false}),x,b+(big?5.3:3.85),z,th,0);m.renderOrder=2}","transparent:true,toneMapped:false,depthWrite:false}),x,b+(big?5.3:3.85),z,th,0);m.renderOrder=2;ZN=zz}")

# 8) Los cuadros con foto pendiente no se preparan por adelantado (se subiría el cartel de "Cargando foto" para borrarlo enseguida)
R("const m=new THREE.MeshBasicMaterial({map:draw('Cargando foto…'),toneMapped:false});PHM[p.id]=m;","const m=new THREE.MeshBasicMaterial({map:draw('Cargando foto…'),toneMapped:false});m.userData.ph=1;PHM[p.id]=m;")
R("m.needsUpdate=true;p.tex=1;subeT(t)","m.needsUpdate=true;p.tex=1;m.userData.ph=0;subeT(t)")

# 9) El avatar ya no se pone la ropa (José: "se ve horrible"). El botón de probar solo sale en las prendas que tienen fotos de
#    "cómo queda puesto" (frente y espalda); en las demás queda solo el botón de agregar al carrito.
R("""<div class="row"><button class="bt" id="try">${PIA_FRENTE.includes(p.id)?'Probar en el muñeco':(worn?'Quitar del avatar':'Probar en mi avatar')}</button><button class="bt p" id="add">""",
  """<div class="row">${PIA_FRENTE.includes(p.id)?'<button class="bt" id="try">Ver cómo queda puesto</button>':''}<button class="bt p" id="add">""")
R("$('#try').onclick=()=>{if(PIA_FRENTE.includes(p.id)){openProb(p);return}if(wearing===p){dress(null);endFit();toast('Volviste a tu ropa');closeSheet();return}closeSheet();startFit(p)};",
  "{const tb=$('#try');if(tb)tb.onclick=()=>openProb(p)}")
R("toast('Elige una prenda y toca «Probar en mi avatar»')","toast('Elige una prenda y toca «Ver cómo queda puesto»')")
open(dst,'w',encoding='utf8').write(s); print('ok',len(s))

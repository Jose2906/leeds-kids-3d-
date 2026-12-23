import re,sys
src,dst=sys.argv[1:3]; s=open(src,encoding='utf8').read(); P=open('piezas.js',encoding='utf8').read()+open('perchas.js',encoding='utf8').read()+open('interior.js',encoding='utf8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
def X(a,b,new):  # reemplaza desde a hasta antes de b
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
# piezas nuevas en lugar de las viejas
X('function building(x,z,w,d,h,kind,o={}){','/* ---------- tiendas ---------- */',P+'\n')
# hojas automáticas sobre cada bola de follaje
R("if(m==='neon'&&g==='b')","if(g==='i'&&!LQ&&M[m+'_t'])I('lf',m+'_t',x,y,z,sx,sy,sz,ry,rx,rz);if(m==='neon'&&g==='b')")
R("function flush(){for(const k in BK)","function flush(){for(const k in GM)gmesh(GM[k],k.slice(0,2)==='f_'?FMg(k.slice(2)):M[k]);for(const k in BK)")
# fachadas: colores alegres, ventanas claras con marco, cortinas y persianas
R("const base={concrete:'#8d8f93',dark:'#33363d',brick:'#74402f',stone:'#b4ab9c',glass:'#1f2a3a',cream:'#ddd2bf',sage:'#93a593',terra:'#a9603f',white:'#e7e3da'}[kind]","const base={concrete:'#c9d3dc',dark:'#5d7693',brick:'#b4634a',stone:'#e2cfae',glass:'#7fa6c4',cream:'#f2dfb8',sage:'#a8cbb0',terra:'#e39a73',white:'#f4eee2'}[kind]")
X(" const draw=(x,md)=>{"," const map=tex(512,512,x=>draw(x,0))",""" const mc=kind==='white'?'#5b7c99':'#fbf7ee',cor=['#f3e3c8','#f6c9b8','#cfe3ef','#f4e6a8'];
 const draw=(x,md)=>{x.fillStyle=md===1?'#000':md===2?'rgb(0,225,0)':base;x.fillRect(0,0,512,512);
  if(md===0){if(kind==='brick'){for(let r=0;r<64;r++)for(let c=0;c<17;c++){x.fillStyle=`hsl(${13+Math.random()*7},${38+Math.random()*12}%,${44+Math.random()*9}%)`;x.fillRect(c*32-(r%2)*16+1,r*8+1,30,6.6)}}else speck(x,512,512,5000,170,255);
   x.fillStyle='#ffffff30';for(let j=0;j<4;j++)x.fillRect(0,j*128,512,5);x.fillStyle='#00000014';for(let j=0;j<4;j++)x.fillRect(0,j*128+5,512,3)}
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=lit[j*4+i],b=bl[j*4+i],arco=/cream|terra|stone/.test(kind),X=i*128,Y=j*128,gw=62,gh=82,gx=X+33,gy=Y+22;
   const F=(m)=>{x.beginPath();const a=gx-m,c=gy-m,w=gw+2*m,h=gh+2*m;if(arco){x.moveTo(a,c+h);x.lineTo(a,c+w*.32);x.quadraticCurveTo(a,c,a+w/2,c);x.quadraticCurveTo(a+w,c,a+w,c+w*.32);x.lineTo(a+w,c+h)}else x.rect(a,c,w,h);x.closePath()};
   if(md===0){x.fillStyle='#0000001c';x.save();x.translate(3,5);F(8);x.fill();x.restore();x.fillStyle=mc;F(7);x.fill();
    x.save();F(0);x.clip();const g=x.createLinearGradient(gx,gy,gx+gw*.4,gy+gh);g.addColorStop(0,'#a9d4f2');g.addColorStop(.5,'#6fa3cc');g.addColorStop(1,'#3f6a92');x.fillStyle=g;x.fillRect(gx,gy,gw,gh);
    if(b<.6){x.fillStyle=cor[(i+j*3)%4];x.globalAlpha=.88;[0,1].forEach(k=>{x.beginPath();const e=gx+k*gw,dd=k?-1:1;x.moveTo(e,gy);x.lineTo(e+dd*gw*.42,gy);x.quadraticCurveTo(e+dd*gw*.3,gy+gh*.6,e+dd*gw*.12,gy+gh);x.lineTo(e,gy+gh);x.fill()});x.globalAlpha=1}
    x.fillStyle='#ffffff38';x.beginPath();x.moveTo(gx,gy+gh*.6);x.lineTo(gx+gw*.6,gy);x.lineTo(gx+gw*.85,gy);x.lineTo(gx,gy+gh*.85);x.fill();x.restore();
    x.fillStyle=mc;x.fillRect(gx+gw/2-2,gy,4,gh);x.fillRect(gx,gy+gh*.36,gw,3.5);
    if(/cream|terra|sage|white/.test(kind)){x.fillStyle={cream:'#5f9c93',terra:'#4f8f8a',sage:'#f7f0df',white:'#7fa9c9'}[kind];[gx-27,gx+gw+8].forEach(a=>{x.fillRect(a,gy+6,19,gh-2);x.fillStyle='#00000022';for(let q=0;q<9;q++)x.fillRect(a+3,gy+12+q*8.4,13,2.5);x.fillStyle={cream:'#5f9c93',terra:'#4f8f8a',sage:'#f7f0df',white:'#7fa9c9'}[kind]})}
    x.fillStyle=mc;x.fillRect(gx-12,gy+gh+4,gw+24,7);x.fillStyle='#00000026';x.fillRect(gx-12,gy+gh+11,gw+24,3);
    if(v>.62){for(let q=0;q<13;q++){x.fillStyle=q%3?['#4c8f3f','#68a84c'][q%2]:['#e8574a','#f0a530','#e58fb3'][(i+j)%3];x.beginPath();x.arc(gx-6+q*(gw+12)/12,gy+gh+(q%2?0:-4),q%3?6:4.5,0,7);x.fill()}}}
   else if(md===1){if(v<.5){const g=x.createRadialGradient(gx+gw/2,gy+gh*.25,4,gx+gw/2,gy+gh*.4,gw);g.addColorStop(0,v<.07?'#bcd8ff':'#ffd08a');g.addColorStop(1,'#6a4520');x.globalAlpha=Math.min(1,.6+v*.9);x.fillStyle=g;F(-1);x.fill();x.globalAlpha=1;x.fillStyle='#000';x.fillRect(gx+gw/2-2,gy,4,gh);x.fillRect(gx,gy+gh*.36,gw,3.5)}}
   else{x.fillStyle='rgb(0,40,70)';F(0);x.fill()}}};
""")
R("emissiveIntensity:.15,roughnessMap:rm,metalnessMap:rm,roughness:1,metalness:1,normalMap:nrm(map,1.2),envMapIntensity:1.1","emissiveIntensity:.15,roughnessMap:rm,metalnessMap:rm,roughness:1,metalness:1,normalMap:nrm(map,.7),envMapIntensity:.9")
# tiendas: segundo piso y cornisas redondeadas
R(" rm(GEO.b,M.trim,0,b+h+.2,0,w+.5,.4,d+.5);\n",""" const RT=(mt,y,ww,hh,dd,r,e=.1)=>{const g={p:[],n:[],u:[],i:[]};RB(g,0,0,0,ww,hh,dd,r,0,e,6);const m=gmesh(g,mt,top),[x,z]=W(0,0);m.position.set(x,y,z);m.rotation.y=th;return m};
 RT(M.marco,b+h,w+.7,.42,d+.7,1.1);
""")
X(" const up=o.up||0;if(up){"," for(let i=-1;i<=1;i++)for(const j of [-1,1])rm(GEO.b,M.warm",""" const up=o.up||0;if(up){const g={p:[],n:[],u:[],i:[]},y=b+h+.4,[x,z]=W(0,0),ww=w+.3,dd=d+.3,ot=rOut(ww,dd,1.3,6);let L0=0;for(let i=1;i<ot.length;i++)L0+=Math.hypot(ot[i][0]-ot[i-1][0],ot[i][1]-ot[i-1][1]);const nf=Math.max(1,Math.round(up/3.5));
  rings(g,ot,[[0,0,0],[up,0,0]],0,0,0,0,Math.round(L0/4)/4,nf/4/up);const m=gmesh(g,FMg(o.kind),top);m.position.set(x,y,z);m.rotation.y=th;
  RT(M[NE],b+h+.36,w+.74,.07,d+.74,1.1,.02);RT(M.marco,y+up-.1,w+.9,.5,d+.9,1.5,.16);
  if(o.style==='brick'||o.style==='arch'){const q={p:[],n:[],u:[],i:[]};rings(q,rOut(w+.4,d+.4,1.3,6),[[0,-.3,.45],[1.3,.9,.45],[2.3,2,.6]],0,0,0,0,Math.round((w+d)/2),.5,1);const t=gmesh(q,o.style==='arch'?M.pizarra:M.teja,top);t.position.set(x,y+up+.35,z);t.rotation.y=th}
  else{RT(M.cesped,y+up+.3,w-1,.3,d-1,1.2);for(let i=-2;i<=2;i++)rm(GEO.i,M[i&1?'leaf2':'leaf'],i*w/5.5,y+up+1.1,(i&1?-1:1)*d/5,1.8,1.5,1.8)}}
""")
# plaza: piso en abanico, bandas de color y fuente de tazas
R("{map:T.plz,roughness:.42,normalMap:nrm(T.plz,1.8),envMapIntensity:1}","{map:T.plaza,roughness:.6,normalMap:nrm(T.plaza,1.4),envMapIntensity:.7}")
i=s.index("T.grass=tex("); s=s[:i]+"""T.plaza=tex(2048,2048,(x)=>{x.fillStyle='#d8c6a6';x.fillRect(0,0,2048,2048);x.translate(1024,1024);const rr0=(r)=>r/16*1024;for(let k=0;k<32;k++){const r0=rr0(k*.5),r1=rr0(k*.5+.5),R1=k*.5+.25,n=Math.max(8,Math.round(R1*6.283/.95)),bl=R1>8.2&&R1<8.9||R1>14.9&&R1<15.5,co=R1>11.9&&R1<12.5;for(let i=0;i<n;i++){const a=(i+(k%2)*.5)/n*6.2832,b=a+6.2832/n,v=Math.random()*14-7;x.fillStyle=bl?`hsl(203,${46+v}%,${62+v*.6}%)`:co?`hsl(14,${56+v}%,${66+v*.6}%)`:`hsl(${36+v*.4},${36+v}%,${78+v*.55}%)`;x.beginPath();x.arc(0,0,r1-1.5,a+.0025,b-.0025);x.arc(0,0,r0+1.5,b-.0025,a+.0025,true);x.fill()}}},1,1,1);
"""+s[i:]
R("[8.5,12,15.2].forEach(r=>","[15.95].forEach(r=>")
X("mesh(new THREE.CylinderGeometry(6,6.3,.8,60)","FT.wm=wm;","const wm=fuente();\n  ")
R("fpos[i*3+1]=3;fpos","fpos[i*3+1]=4.75;fpos");R("fvel[i*3+1]=rr(5.5,7);","fvel[i*3+1]=rr(3.2,4.4);")
R("(o.soon?fillSoon:fillRopa)(o,L,b,w,d,h);SHOPS.push(o)}","(o.soon?fillSoon:fillRopa)(o,L,b,w,d,h);deco(o,L,b,w,d,h);SHOPS.push(o)}")
R("if(list.length>3){L('wood',0,b,.4,2.8,.85,1.3);","if(list.length>3){{const [tx,tz]=o.W(0,.4);colR(tx,tz,1.45,.7,o.th,b+.87,b);RB('madC',tx,b+.78,tz,2.9,.09,1.4,.3,o.th,.035,5);RB('marco',tx,b+.1,tz,2.5,.68,1,.2,o.th,.05,4);RB('madC',tx,b+.1,tz,2.62,.07,1.12,.24,o.th,.02,4)}")
R("prod(o,p,-.65+j*1.3,b+.95,.4,0,mkFold)","prod(o,p,-.65+j*1.3,b+.875,.4,0,mkFold)")
R("const NE='ne_'+id,shell=o.style==='arch'?'stoneL':'trim';","const NE='ne_'+id,shell=o.style==='arch'?'stoneL':'concL';")
# más definición: resolución y texturas de fachada al doble
R("const PRX=TOUCH?(LQ?1:1.5):1.5;","const PRX=LQ?1:2;")
R(" const map=tex(512,512,x=>draw(x,0)),"," const map=tex(1024,1024,x=>{x.scale(2,2);draw(x,0)}),")
R("for(let k=0;k<16;k++){const a=k/16*Math.PI*2;I('c','warm',Math.cos(a)*8,.15,Math.sin(a)*8,.18,.25,.18)}","for(let k=0;k<16;k++){const a=k/16*Math.PI*2;I('s','globo',Math.cos(a)*8,.12,Math.sin(a)*8,.26,.26,.26)}\n  banderines([0,1,2,3,4,5,6,7].map(k=>{const a=(k+.5)/8*Math.PI*2;return [Math.sin(a)*14.6,Math.cos(a)*14.6]}),4.02);GAPS.forEach((a,i)=>[-1,1].forEach((k,j)=>{if((i+j)%2||!i)sombrilla(...AT(a+k*.2,17.9),i+j)}));")
R("box('steel',x,0,z,.9,1.5,.5);","RB('steel',x,0,z,.95,1.55,.42,.16,0,.08,5);RB('marco',x,0,z,1.15,.12,.62,.2,0,.04,5);col(x-.45,x+.45,z-.25,z+.25,1.5);")
R("I('b',mat,x,1.15,z+.26,.7,.45,.02);","I('b',mat,x,1.12,z+.215,.72,.5,.02);")
# palmas al fondo de los senderos y a los lados
R("47.5);tree(ex,ez,1.1);","47.5);palm(ex,ez,1.15,am);[-1,1].forEach(k=>palm(...AT(am+k*.1,RR(am)+ROADW/2+2.2),.95,am+k));")
# seto del borde redondeado y edificios lejanos más bajos para que se vean las montañas
R("I('b','hedge',x,.55,z,3,1.1,1,a)}","I('i',i%3?'leaf':'leaf3',x,.6,z,3.6,1.7,1.7,a)}")
R("rr(14,22),rr(12,18),rr(22,55)","rr(14,20),rr(12,17),rr(17,38)")
# cielo: nubes y montañas
R("fragmentShader:'uniform float uK;varying vec3 v;void main(){float h=v.y;","fragmentShader:'uniform float uK;varying vec3 v;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}float B(vec2 p){return N(p)*.5+N(p*2.1+3.)*.27+N(p*4.3+7.)*.15+N(p*8.7)*.08;}void main(){float h=v.y;")
R("if(h<0.)c=mix(mix(vec3(.3,.33,.44)","""if(h>.02){vec2 q=v.xz/(h+.16)*1.25;float d=smoothstep(.5,.74,B(q+4.));float l=B(q+4.+vec2(.12,.16));vec3 nc=mix(mix(vec3(.2,.22,.34),vec3(.34,.33,.44),1.-l),mix(vec3(1.,.99,.97),vec3(.8,.86,.93),smoothstep(.45,.8,l)),uK);c=mix(c,nc,d*smoothstep(.03,.2,h)*.92);}{float a=atan(v.z,v.x);float m1=.17+.05*sin(a*3.+1.)+.032*sin(a*7.+2.)+.014*sin(a*17.)+.006*sin(a*41.),m2=.105+.03*sin(a*4.+4.)+.018*sin(a*9.)+.008*sin(a*23.);vec3 g1=mix(vec3(.1,.13,.24),vec3(.5,.66,.78),uK),g2=mix(vec3(.07,.1,.17),vec3(.4,.6,.52),uK);c=mix(c,g1,smoothstep(.004,-.004,h-m1));c=mix(c,mix(g2,g1,smoothstep(.0,.12,h)*.35),smoothstep(.004,-.004,h-m2));}if(h<0.)c=mix(mix(vec3(.3,.33,.44)""")
# luz más cálida
R("sun.intensity=.3+1.05*k","sun.intensity=.3+1.5*k")
R("M.pool.opacity=.5*(1-k)","M.globo.color.setRGB(1,.82+.1*k,.55+.33*k);M.pool.opacity=.5*(1-k)")

# ================= catálogo real de la tienda (inventario en vivo) =================
FEED="""<script>/* Inventario de la tienda (el mismo enlace de solo lectura que usa leedskids.com.co): se pide apenas abre la página, mientras baja el motor 3D.
   Se guarda una copia en el equipo: si es de hace menos de 10 minutos se usa de una vez; si el inventario no responde a tiempo, se usa la última copia. */
(function(){var API='https://script.google.com/macros/s/AKfycbx5lZxmKeO40XcAiOqa_MOr7uk9VA47TOs-MLm_Bu6-4eFJ-IPmO1YH8prcCO8CzTIJ/exec',K='lkInv1',c=null;
try{c=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}if(!c||!c.d||!Array.isArray(c.d.p)||!c.d.p.length)c=null;
function pedir(ms){return new Promise(function(ok){var fin=0,t=setTimeout(function(){if(!fin){fin=1;ok(null)}},ms);if(!window.fetch){fin=1;clearTimeout(t);ok(null);return}
fetch(API+'?_='+Date.now(),{cache:'no-store',credentials:'omit'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){if(!d||!Array.isArray(d.p)||!d.p.length)throw 0;try{localStorage.setItem(K,JSON.stringify({t:Date.now(),d:d}))}catch(e){}if(!fin){fin=1;clearTimeout(t);ok(d)}}).catch(function(){if(!fin){fin=1;clearTimeout(t);ok(null)}})})}
if(/[?&]inv=0(&|$)/.test(location.search))window.__lkInv=Promise.resolve(null);
else if(c&&Date.now()-c.t<6e5){window.__lkInv=Promise.resolve(c.d);pedir(20000)}
else window.__lkInv=pedir(c?3000:6000).then(function(d){return d||(c&&c.d)||null});})();</script>
"""
R('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',FEED+'<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>')
R("<script>\n{\nconst $=s=>document.querySelector(s);","<script>\n(async()=>{\nconst __INV=await(window.__lkInv||null);\nconst $=s=>document.querySelector(s);")
assert s.rstrip().endswith("}\n</script>\n</body>\n</html>"),s[-60:]
i=s.rindex("}\n</script>\n</body>");s=s[:i]+"})().catch(e=>setTimeout(()=>{throw e}));\n</script>\n</body>"+s[i+len("}\n</script>\n</body>"):]
CAT=open('catalogo.js',encoding='utf8').read().replace('/*CATDATA*/',open('catdata.js',encoding='utf8').read().rstrip())
X("const CATALOGO=RAW.map(k=>","/* Tiendas de la ciudad. a = ángulo",CAT)
X("/* id, nombre, color camiseta, color short, foto, foto espalda  (datos del archivo original) */","/* Misma distribución que la versión anterior","")
R("o.list=CATALOGO.filter(p=>p.tiendas.includes(id));o.soon=!o.list.length;","{const rp=reparto()[id]||{w:[],r:[]};o.list=rp.w;o.rk=rp.r;o.all=[...new Set(rp.w.concat(rp.r))];o.soon=!o.list.length}")
R("const list=o.list,back=list.slice(0,7),rest=list.slice(7),lw=rest.slice(0,4),rw=rest.slice(4,8),","const list=o.list,nb=cupoB(o),nl=cupoL(o),back=list.slice(0,nb),rest=list.slice(nb),lw=rest.slice(0,nl),rw=rest.slice(nl,2*nl),")
R("[manWhite,pmat(p.arriba),pmat(p.abajo)]","[manWhite,matA(p),matB(p)]")
R("g.add(new THREE.Mesh(PG.pant,pmat(p.abajo)));const t=new THREE.Mesh(PG.pant,pmat(p.arriba));","g.add(new THREE.Mesh(PG.pant,p.cat==='Camisetas'?matA(p):matB(p)));const t=new THREE.Mesh(PG.pant,matA(p));")
R("const w=p.nombre.replace(/^Conjunto /,'').split(' ');","const w=corto(p).split(' ');")
R(" TL.load(imgURL(p.foto),t=>{t.image=achica(t.image,PHONE?(LQ?320:512):(LQ?1024:2048));t.encoding=THREE.sRGBEncoding;t.anisotropy=ANI;m.map.dispose();m.map=t;m.needsUpdate=true;p.tex=1},undefined,()=>{",
  " fotoDe(p).then(im=>{const t=new THREE.Texture(achica(im,FW));t.encoding=THREE.sRGBEncoding;t.anisotropy=ANI;t.needsUpdate=true;m.map.dispose();m.map=t;m.needsUpdate=true;p.tex=1},()=>{")
# unidades reales por talla
R("const q=Math.max(1,Math.min(STOCK,i.q|0||1)),ex=out.find","const q=Math.max(1,Math.min(lim(PRODS[i.id],s),i.q|0||1)),ex=out.find")
R("function addToCart(p,s,q=1){const ex=cart.find(i=>i.id===p.id&&i.s===s);if(ex&&ex.q>=STOCK){toast(`Máximo ${STOCK} unidades por talla`);return false}ex?ex.q=Math.min(STOCK,ex.q+q):cart.push({id:p.id,s,q});",
  "function addToCart(p,s,q=1){const ex=cart.find(i=>i.id===p.id&&i.s===s),L=lim(p,s);if(ex&&ex.q>=L){toast(L<STOCK?`Solo ${L===1?'queda 1 unidad':'quedan '+L+' unidades'} en talla ${s}`:`Máximo ${STOCK} unidades por talla`);return false}ex?ex.q=Math.min(L,ex.q+q):cart.push({id:p.id,s,q:Math.min(L,q)});")
R("const i=cart[+b.dataset.iq];if(i.q>=STOCK){toast(`Máximo ${STOCK} unidades por talla`);return}","const i=cart[+b.dataset.iq],L=lim(PRODS[i.id],i.s);if(i.q>=L){toast(L<STOCK?`Solo ${L===1?'queda 1 unidad':'quedan '+L+' unidades'} en talla ${i.s}`:`Máximo ${STOCK} unidades por talla`);return}")
R("if(ex){ex.q=Math.min(STOCK,ex.q+i.q);cart.splice(k,1)}else i.s=s.value;","if(ex){ex.q=Math.min(lim(PRODS[i.id],ex.s),ex.q+i.q);cart.splice(k,1)}else{i.s=s.value;i.q=Math.min(i.q,lim(PRODS[i.id],i.s))}")
R("function goPay(){if(!cart.length)return;","function goPay(){if(!cart.length)return;/* copia para la tienda: las prendas nuevas de la app aparecen allá unos segundos después de abrir */try{localStorage.setItem('lk-ciudad-cart',JSON.stringify({t:Date.now(),l:cart.map(i=>({id:i.id,size:+i.s,qty:i.q}))}))}catch(_){}")
# ficha de la prenda
R("front=imgURL(p.foto),back=imgURL(p.fotoEspalda),worn=wearing===p;","front=imgS(imgURL(p.foto),1000),back=imgS(imgURL(p.fotoEspalda),1000),worn=wearing===p,cam=p.cat==='Camisetas';")
R("""<span class="sw" style="background:${p.abajo}"></span> Colores de referencia (camiseta y short). No hay otras variantes cargadas para este conjunto.</div>""","""${cam?'':`<span class="sw" style="background:${p.abajo}"></span>`} ${esc(p.desc||'')}</div>""")
R('<div class="lbl">Variantes</div><div class="sm" style="margin-top:6px"><span class="sw" style="background:${p.arriba}"></span>','<div class="lbl">Color</div><div class="sm" style="margin-top:6px"><span class="sw" style="background:${p.arriba}"></span>')
R("""<img src="${imgURL(p.foto)}" alt="" onerror="this.replaceWith(""","""<img src="${imgS(imgURL(p.foto),300)}" alt="" onerror="this.replaceWith(""")
R("Entra a una tienda, acércate a un conjunto y elige tu talla.","Entra a una tienda, acércate a una prenda y elige tu talla.")
# directorio y catálogo
R(""">Todos los conjuntos (${CATALOGO.length})</button>""",""">Catálogo (${CATALOGO.length})</button>""")
R("${s.soon?'Próximamente':s.list.length+' conjuntos'}","${s.soon?'Próximamente':s.all.length+' prendas'}")
X(" const cat=()=>{body.innerHTML='<div class=\"grid\">'+CATALOGO.map(p=>"," const sw=t=>{$('#tS').classList.toggle",""" const cat=()=>{body.innerHTML=[['Conjuntos',CONJ],['Camisetas',CAMI]].filter(g=>g[1].length).map(g=>`<div class="lbl" style="margin:6px 0 10px">${g[0]} (${g[1].length})</div><div class="grid" style="margin-bottom:16px">${g[1].map(tarjeta).join('')}</div>`).join('')||'<p class="mut">En este momento no hay prendas disponibles.</p>';body.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>openProd(PRODS[b.dataset.p]))};
""")
R("function openSoon(o){","""const tarjeta=p=>`<button class="card" data-p="${p.id}"><div class="im"><img loading="lazy" src="${imgS(imgURL(p.foto),400)}" alt="" onerror="this.parentNode.innerHTML='<span class=fb>Foto no disponible</span>'"></div><div class="t">${esc(corto(p))}<b>${fmt(p.precio)}</b></div></button>`;
function openLista(t,list){openSheet(`<h2 id="shT">${esc(t)}</h2><p class="mut sm" style="margin-top:0">Toca una prenda para ver sus tallas y agregarla al carrito.</p><div class="grid">${list.map(tarjeta).join('')}</div>`);$('#shc').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>openProd(PRODS[b.dataset.p]))}
function openSoon(o){""")
R("if(!it)return;const fx=Math.sin(it.face)","if(!it){const r=INT.find(i=>i.ds&&i.ds.includes(p));if(!r)return;const n=r.shop.n;teleport(r.p.x+n[0]*1.9,r.p.z+n[1]*1.9,Math.atan2(-n[0],-n[1]),Math.atan2(n[0],n[1]));toast(p.nombre+': está en este perchero');return}const fx=Math.sin(it.face)")
# probador y vestuario
R("function openProb(p){if(!p)return;","function openProb(p){if(!p){openDir('cat');toast('Elige una prenda y toca «Probar en mi avatar»');return}")
R("Probador: mira al muñeco con cada conjunto","Probador: mira al muñeco con la ropa puesta")
R("const ZONA={","const ZONAV={")
R("function ldImg(u){","/* Encuadre de las fotos de la tienda: conjunto (camiseta arriba y short abajo) y camiseta sola */\nconst ZONA={camFrente:[.29,.12,.43,.5],camEspalda:[.29,.12,.43,.5],short:[.3,.7,.4,.2],manga:[.18,.22,.06,.1],tela:[.32,.52,.1,.1],colorShort:[.33,.8,.1,.07]},ZONAC={camFrente:[.27,.17,.46,.63],camEspalda:[.27,.17,.46,.63],short:[.3,.6,.2,.1],manga:[.15,.32,.07,.1],tela:[.3,.6,.1,.12],colorShort:[.3,.6,.1,.1]};\nfunction ldImg(u){")
R(" const Z=ZONA;U.uCF.value.fromArray(Z.camFrente);"," const cam=p.cat==='Camisetas',Z=cam?ZONAC:ZONA;U.uCF.value.fromArray(Z.camFrente);")
R("Promise.all([ldImg(imgURL(p.foto)),ldImg(imgURL(p.fotoEspalda)).catch(()=>null)])","Promise.all([ldImg(imgS(imgURL(p.foto),900)),ldImg(imgS(imgURL(p.fotoEspalda),900)).catch(()=>null)])",2)
R("const Z=ZONA,manga=avgC(f,Z.manga),tela=avgC(f,Z.tela),cs=avgC(f,Z.colorShort);","const cam=p.cat==='Camisetas',Z=cam?ZONAC:ZONA,manga=avgC(f,Z.manga),tela=avgC(f,Z.tela),cs=cam?DENIM:avgC(f,Z.colorShort);")
R("legL:mk(leg(-1),0,1),legR:mk(leg(1),0,1)}","legL:cam?mk(null,DENIM,1):mk(leg(-1),0,1),legR:cam?mk(null,DENIM,1):mk(leg(1),0,1)}")
R("U.uTe.value.set(avgC(f,Z.tela)).convertSRGBToLinear();","U.uTe.value.set(avgC(f,Z.tela)).convertSRGBToLinear();if(cam){U.uS.value=gaColorTex(DENIM);U.uCS.value.set(0,0,1,1);U.uSh.value.set(DENIM).convertSRGBToLinear()}")
# fuente: el agua sigue el día y la noche; los chorros caen en la taza grande
R("function applyDay(k){","function applyDay(k){if(FT.wU)FT.wU.uD.value=k;")
R("fvel[i*3]=-Math.cos(a)*rr(1.6,2.2);fvel[i*3+1]=rr(3.8,4.6);fvel[i*3+2]=-Math.sin(a)*rr(1.6,2.2)}","fpos[i*3+1]=.97;const vi=rr(2.5,2.78);fvel[i*3]=-Math.cos(a)*vi;fvel[i*3+1]=rr(6,6.4);fvel[i*3+2]=-Math.sin(a)*vi}")
R("if(fpos[i*3+1]<.75)fspawn(i)}","if(fpos[i*3+1]<.75||(fvel[i*3+1]<0&&fpos[i*3+1]<2.5&&fpos[i*3]*fpos[i*3]+fpos[i*3+2]*fpos[i*3+2]<7.8)||(fvel[i*3+1]<0&&fpos[i*3+1]<4.5&&fpos[i*3]*fpos[i*3]+fpos[i*3+2]*fpos[i*3+2]<.7))fspawn(i)}")
R("size:.32,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending","size:.2,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending")
R("<small>Tu avatar lleva puesta la camiseta y el short del conjunto, con sus diseños. Gira la cámara para verlo por detrás.</small>","<small>${p.cat==='Camisetas'?'Tu avatar lleva puesta la camiseta, con su diseño. Gira la cámara para verla por detrás.':'Tu avatar lleva puesta la camiseta y el short del conjunto, con sus diseños. Gira la cámara para verlo por detrás.'}</small>")
# juego de las 5 monedas (cajita sorpresa con descuento)
R("/* ---------- arranque ---------- */",open('monedas.js',encoding='utf8').read()+"/* ---------- arranque ---------- */")
R("makeSignals();drawMapBg();size();","makeSignals();drawMapBg();size();JUEGO.init();")
R("function drawMap(){mx.drawImage(mbg,0,0);","function drawMap(){mx.drawImage(mbg,0,0);JUEGO.mapa(mx,m2);")
R("url=WEB+'?lk_cart='+encodeURIComponent(q);","url=WEB+'?lk_cart='+encodeURIComponent(q)+JUEGO.q();")
R("o para enviar tu pedido por WhatsApp.</p>","o para enviar tu pedido por WhatsApp.</p>${JUEGO.nota()}")
R("window.LK={S,M,T,cam,","window.LK={juego:JUEGO,tp:teleport,S,M,T,cam,")
open(dst,'w',encoding='utf8').write(s); print('ok',len(s))

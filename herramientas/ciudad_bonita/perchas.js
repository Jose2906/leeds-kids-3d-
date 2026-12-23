
/* ---------- fotos, colores y prendas colgadas ---------- */
const FW=PHONE?(LQ?256:320):TOUCH?(LQ?384:512):(LQ?384:640);
function fotoDe(p){return p._f||(p._f=ldImg(imgS(imgURL(p.foto),FW)).then(im=>{muestra(p,im);return im}))}
function muestra(p,im){try{const cam=p.cat==='Camisetas';p.arriba=avgC(im,cam?[.27,.28,.46,.46]:[.3,.28,.4,.28]);if(!cam)p.abajo=avgC(im,[.33,.8,.1,.07]);
 if(p.mA)p.mA.color.set(p.arriba).convertSRGBToLinear();if(p.mB)p.mB.color.set(p.abajo).convertSRGBToLinear();if(p.skin)pintaSkin(p,im)}catch(_){}}
const matA=p=>p.mA||(fotoDe(p).catch(()=>0),p.mA=ST(p.arriba,{roughness:.85,map:T.fab,normalMap:T.fabN}));
const matB=p=>p.mB||(p.mB=ST(p.abajo,{roughness:.85,map:T.fab,normalMap:T.fabN}));
/* Prenda colgada con volumen: delantero y espalda abombados, mangas en tubo, cuello abierto y pliegues en el ruedo.
   La textura lleva el frente (con el estampado) en la mitad izquierda y la tela lisa en la derecha (espalda, mangas por detrás y short). */
function prendaGeo(conj){const P=[],U=[],IX=[],lo=PHONE||LQ,H=.52,nw=.078,XB=.34,Y0=conj?-.86:-H,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const put=(x,y,z,back)=>{P.push(x,y,z);const u=(x+XB)/(2*XB);U.push(back?.5+u*.5:u*.5,(y-Y0)/-Y0);return P.length/3-1};
 const grid=(nu,nv,fn,back)=>{const o=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=fn(i/nu,j/nv);o.push(put(q[0],q[1],q[2],back))}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o[j*(nu+1)+i],b=a+1,c=o[(j+1)*(nu+1)+i],d=c+1;back?IX.push(a,b,c,b,d,c):IX.push(a,c,b,b,c,d)}};
 /* cuerpo */
 const NS=lo?8:16,NT=lo?6:12;[1,-1].forEach(f=>grid(NS,NT,(a,t)=>{const s=a*2-1,w=.215-.02*sm(0,.3,t)+.012*sm(.55,1,t),x=s*w,ax=Math.abs(x),e=Math.sqrt(Math.max(0,1-s*s));
  const yt=ax<nw?-(f>0?.062:.02)*(1-(ax/nw)*(ax/nw)):-(ax-nw)/(.215-nw)*.036,y=yt*(1-t)-H*t-.008*Math.sin(s*7+1)*t*t;
  const z0=.042*(1-sm(nw*.75,nw*1.5,ax)),zb=(f>0?.078:.062)*Math.pow(e,.62)*(1-.18*sm(.25,.6,t)*(1-sm(.6,1,t))),k=sm(0,.28,t);
  const pl=.016*sm(.3,1,t)*Math.sin(s*8.5+(f>0?1.1:2.6))*Math.pow(e,.4);return[x,y,f*(z0*(1-k)+zb*k+pl)]},f<0));
 /* mangas */
 const NA=lo?4:9,NR=lo?2:3;[1,-1].forEach(sx=>[1,-1].forEach(f=>grid(NA,NR,(a,t)=>{const ph=a*Math.PI,cu=Math.cos(ph),sv=Math.sin(ph),ru=.078-.008*t,rz=.04+.008*t,cx=.159+.127*t,cy=-.085-.141*t;
  return[sx*(cx+.742*ru*cu),cy+.67*ru*cu+.006*Math.sin(a*9)*t,f*rz*sv*(1+.12*Math.sin(a*11)*t)]},f<0)));
 /* cuello */
 if(!lo){const NC=18,NR2=5;grid(NC,NR2,(a,b)=>{const th=a*6.2832,ph=b*6.2832,r=.011,cx=Math.sin(th)*nw*.98,cz=Math.cos(th)*.04,cy=-.021-.021*Math.cos(th);return[cx+Math.sin(th)*r*Math.cos(ph),cy+r*Math.sin(ph),cz+Math.cos(th)*r*Math.cos(ph)]},true)}
 if(conj){/* short: cadera y dos piernas */
  const NH=lo?8:12,tubo=(cx,w0,w1,d,y0,y1,nr)=>[1,-1].forEach(f=>grid(NH/2,nr,(a,t)=>{const ph=a*Math.PI,w=w0+(w1-w0)*t;return[cx+Math.cos(ph)*w,y0+(y1-y0)*t,f*Math.sin(ph)*d*(1+.1*Math.sin(a*9+cx*20)*t)]},true));
  tubo(0,.19,.205,.056,-.535,-.7,lo?1:2);tubo(.106,.1,.11,.052,-.68,-.86,lo?1:2);tubo(-.106,.1,.11,.052,-.68,-.86,lo?1:2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(IX);g.computeVertexNormals();return g}
GEO.pCam=prendaGeo(0);GEO.pConj=prendaGeo(1);
/* "piel" de la prenda colgada: color de la tela y, encima, el estampado tomado de la foto */
function pintaSkin(p,im){const s=p.skin,x=s.x,W=s.c.width/2,H=s.c.height,cam=p.cat==='Camisetas',hs=cam?H:Math.round(H*.62);x.globalAlpha=1;x.fillStyle=p.arriba;x.fillRect(0,0,W*2,H);if(!cam){x.fillStyle=p.abajo;x.fillRect(0,hs,W*2,H-hs)}
 if(im){const z=cam?[.12,.165,.76,.65]:[.15,.1,.7,.585],iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;[[.17,.35],[.21,.6],[.25,1]].forEach(([m,a])=>{x.save();x.globalAlpha=a;x.beginPath();x.rect(W*m,hs*m*.55,W*(1-2*m),hs*(1-m*.9));x.clip();x.drawImage(im,z[0]*iw,z[1]*ih,z[2]*iw,z[3]*ih,0,0,W,hs);x.restore()})}
 s.t.needsUpdate=true}
function skinMat(p){if(p.skin)return p.skin.m;const c=document.createElement('canvas'),cam=p.cat==='Camisetas';const w0=PHONE||LQ?128:256;c.width=w0*2;c.height=Math.round(w0*(cam?.78:1.28));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANI;
 p.skin={c,x:c.getContext('2d'),t,m:ST(0xffffff,{map:t,roughness:.9,side:THREE.DoubleSide})};pintaSkin(p,null);fotoDe(p).catch(()=>0);return p.skin.m}
/* perchero redondo con prendas reales de la tienda: al acercarse se abre la lista de ese perchero */
function perchero(o,lx,lz,b,list,grp){const [cx,cz]=o.W(lx,lz),y=b+1.66,R=.8,n=Math.min(list.length,PHONE||LQ?9:12);
 I('c','chrome',cx,b+.1+.78,cz,.05,1.56,.05);I('c','chrome',cx,b+.13,cz,.8,.05,.8);I('aro','chrome',cx,y,cz,R/.62,1,R/.62);I('c','chrome',cx,y,cz,.04,.03,R*2,o.th,Math.PI/2);I('c','chrome',cx,y,cz,.04,.03,R*2,o.th+Math.PI/2,Math.PI/2);I('s','chrome',cx,b+1.68,cz,.1,.1,.1);
 for(let i=0;i<n;i++){const a=i/n*6.2832+o.th,p=list[i],conj=p.cat==='Conjuntos',m=new THREE.Mesh(conj?GEO.pConj:GEO.pCam,skinMat(p)),ry=Math.PI/2-a+.95,s=.9+((i*37)%5)*.012;
  m.position.set(cx+Math.cos(a)*R,y-.075,cz+Math.sin(a)*R);m.rotation.set(0,ry,(((i*53)%7)-3)*.012,'YXZ');m.scale.setScalar(s);m.castShadow=!PHONE;grp.add(m);I('hg','chrome',m.position.x,y-.045,m.position.z,.52,.52,.52,ry)}
 CIR.push({x:cx,z:cz,r:R+.12,top:b+1.75});
 const cam=list.every(p=>p.cat==='Camisetas'),con=list.every(p=>p.cat==='Conjuntos'),que=cam?'camisetas':con?'conjuntos':'prendas';
 INT.push({p:new THREE.Vector3(cx,b+1,cz),t:'btn',label:`Ver ${cam?'las':'los'} ${list.length} ${que} de este perchero`.replace('los '+list.length+' prendas','las '+list.length+' prendas'),act:()=>openLista((cam?'Camisetas':con?'Conjuntos':'Prendas')+' de este perchero',list),y:b+2.25,ds:list,shop:o})}


/* ---------- fotos, colores y prendas colgadas ---------- */
const FW=PHONE?(LQ?256:320):TOUCH?(LQ?384:512):(LQ?384:640);
function fotoDe(p){return p._f||(p._f=ldImg(imgS(imgURL(p.foto),FW)).then(im=>{muestra(p,im);return im}))}
function muestra(p,im){try{const cam=p.cat==='Camisetas';p.arriba=avgC(im,cam?[.27,.28,.46,.46]:[.3,.28,.4,.28]);if(!cam)p.abajo=avgC(im,[.33,.8,.1,.07]);
 if(p.mA)p.mA.color.set(p.arriba).convertSRGBToLinear();if(p.mB)p.mB.color.set(p.abajo).convertSRGBToLinear();if(p.skin)pintaSkin(p,im)}catch(_){}}
const matA=p=>p.mA||(fotoDe(p).catch(()=>0),p.mA=ST(p.arriba,{roughness:.85,map:T.fab,normalMap:T.fabN}));
const matB=p=>p.mB||(p.mB=ST(p.abajo,{roughness:.85,map:T.fab,normalMap:T.fabN}));
function prendaGeo(conj){const sh=new THREE.Shape(),P=[[.075,0],[.215,-.035],[.335,-.15],[.275,-.255],[.21,-.2],[.2,-.52]];
 sh.moveTo(-.075,0);sh.quadraticCurveTo(0,-.075,.075,0);P.slice(1).forEach(q=>sh.lineTo(q[0],q[1]));for(let i=P.length-1;i>=1;i--)sh.lineTo(-P[i][0],P[i][1]);sh.lineTo(-.075,0);
 const L=[sh];if(conj){const b=new THREE.Shape();b.moveTo(-.19,-.535);b.lineTo(.19,-.535);b.lineTo(.215,-.86);b.lineTo(.02,-.86);b.lineTo(0,-.7);b.lineTo(-.02,-.86);b.lineTo(-.215,-.86);b.lineTo(-.19,-.535);L.push(b)}
 const g=new THREE.ExtrudeGeometry(L,{depth:.03,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:PHONE||LQ?1:2,curveSegments:PHONE||LQ?3:6});g.translate(0,0,-.015);g.computeBoundingBox();
 const bb=g.boundingBox,q=g.attributes.position,uv=g.attributes.uv;for(let k=0;k<q.count;k++)uv.setXY(k,(q.getX(k)-bb.min.x)/(bb.max.x-bb.min.x),(q.getY(k)-bb.min.y)/(bb.max.y-bb.min.y));return g}
GEO.pCam=prendaGeo(0);GEO.pConj=prendaGeo(1);
/* "piel" de la prenda colgada: color de la tela y, encima, el estampado tomado de la foto */
function pintaSkin(p,im){const s=p.skin,x=s.x,W=s.c.width,H=s.c.height,cam=p.cat==='Camisetas',hs=cam?H:Math.round(H*.62);x.globalAlpha=1;x.fillStyle=p.arriba;x.fillRect(0,0,W,H);if(!cam){x.fillStyle=p.abajo;x.fillRect(0,hs,W,H-hs)}
 if(im){const z=cam?[.12,.165,.76,.65]:[.15,.1,.7,.585],iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;[[.17,.35],[.21,.6],[.25,1]].forEach(([m,a])=>{x.save();x.globalAlpha=a;x.beginPath();x.rect(W*m,hs*m*.55,W*(1-2*m),hs*(1-m*.9));x.clip();x.drawImage(im,z[0]*iw,z[1]*ih,z[2]*iw,z[3]*ih,0,0,W,hs);x.restore()})}
 s.t.needsUpdate=true}
function skinMat(p){if(p.skin)return p.skin.m;const c=document.createElement('canvas'),cam=p.cat==='Camisetas';c.width=PHONE||LQ?96:160;c.height=Math.round(c.width*(cam?.78:1.28));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANI;
 p.skin={c,x:c.getContext('2d'),t,m:ST(0xffffff,{map:t,roughness:.88})};pintaSkin(p,null);fotoDe(p).catch(()=>0);return p.skin.m}
/* perchero redondo con prendas reales de la tienda: al acercarse se abre la lista de ese perchero */
function perchero(o,lx,lz,b,list,grp){const [cx,cz]=o.W(lx,lz),y=b+1.66,R=.8,n=Math.min(list.length,PHONE||LQ?9:12);
 I('c','chrome',cx,b+.1+.78,cz,.05,1.56,.05);I('c','chrome',cx,b+.13,cz,.8,.05,.8);I('aro','chrome',cx,y,cz,R/.62,1,R/.62);I('c','chrome',cx,y,cz,.04,.03,R*2,o.th,Math.PI/2);I('c','chrome',cx,y,cz,.04,.03,R*2,o.th+Math.PI/2,Math.PI/2);I('s','chrome',cx,b+1.68,cz,.1,.1,.1);
 for(let i=0;i<n;i++){const a=i/n*6.2832+o.th,p=list[i],conj=p.cat==='Conjuntos',m=new THREE.Mesh(conj?GEO.pConj:GEO.pCam,skinMat(p)),ry=Math.PI/2-a+.95,s=.84;
  m.position.set(cx+Math.cos(a)*R,y-.075,cz+Math.sin(a)*R);m.rotation.y=ry;m.scale.setScalar(s);m.castShadow=!PHONE;grp.add(m);I('hg','chrome',m.position.x,y-.045,m.position.z,.52,.52,.52,ry)}
 CIR.push({x:cx,z:cz,r:R+.12,top:b+1.75});
 const cam=list.every(p=>p.cat==='Camisetas'),con=list.every(p=>p.cat==='Conjuntos'),que=cam?'camisetas':con?'conjuntos':'prendas';
 INT.push({p:new THREE.Vector3(cx,b+1,cz),t:'btn',label:`Ver ${cam?'las':'los'} ${list.length} ${que} de este perchero`.replace('los '+list.length+' prendas','las '+list.length+' prendas'),act:()=>openLista((cam?'Camisetas':con?'Conjuntos':'Prendas')+' de este perchero',list),y:b+2.25,ds:list,shop:o})}

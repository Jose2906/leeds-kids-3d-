
/* ---------- fuente de tres niveles ---------- */
function aguaMat(){const U={uT:{value:0},uD:{value:1},uG:{value:.34},uE:{value:new THREE.Color(0x1f8fff).convertSRGBToLinear()}};
 const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 vW;uniform float uT,uD,uG;uniform vec3 uE;
float hh(vec2 p){float r=length(p);return sin(r*6.5-uT*3.2)*.35*smoothstep(6.2,2.6,r)+sin(p.x*2.9+uT*1.2)*sin(p.y*3.3-uT*.9)*.4+sin((p.x-p.y)*6.1+uT*2.3)*.18+sin((p.x+p.y*.6)*11.+uT*3.1)*.07;}
void main(){vec2 p=vW.xz;float e=.05,h0=hh(p);vec3 n=normalize(vec3(hh(p-vec2(e,0.))-hh(p+vec2(e,0.)),e*9.,hh(p-vec2(0.,e))-hh(p+vec2(0.,e))));
vec3 V=normalize(cameraPosition-vW),L=normalize(vec3(.45,.75,.35));float f=pow(1.-max(dot(n,V),0.),3.),sp=pow(max(dot(n,normalize(L+V)),0.),90.);
vec3 c=mix(vec3(.06,.46,.8),vec3(.42,.85,.96),.5+.5*h0);c*=.32+.68*uD;vec3 sky=mix(vec3(.05,.07,.16),vec3(.8,.91,1.),uD);
c=mix(c,sky,f*.55)+sp*(.25+.9*uD)+uE*uG*(1.7-uD)+pow(.5+.5*sin(h0*5.+uT*1.5),10.)*.16*uD;
gl_FragColor=vec4(c,clamp(.5+f*.42+sp,0.,.96));}`});
 m.emissive=U.uE.value;return m}
function fuente(){const SEG=PHONE?40:72,V=a=>a.map(q=>new THREE.Vector2(q[0],q[1]));
 const LT=(p,m,ond)=>{const g=new THREE.LatheGeometry(V(p),SEG);if(ond){const P=g.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),z=P.getZ(k),r=Math.hypot(x,z);if(r>ond){const f=1+.045*Math.cos(Math.atan2(z,x)*12)*Math.min(1,(r-ond)/.5);P.setX(k,x*f);P.setZ(k,z*f)}}g.computeVertexNormals()}return mesh(g,m,0,0,0,0)};
 /* escalones, muro con mosaico y borde */
 LT([[7.4,0],[7.4,.11],[7.33,.14],[6.95,.14],[6.95,.25],[6.88,.28],[6.5,.28],[6.5,.3],[6.47,.72],[6.6,.75],[6.68,.8],[6.68,.88],[6.6,.93],[5.92,.93],[5.8,.88],[5.76,.78],[5.74,.32]],M.concL);
 CIR.push({x:0,z:0,r:7.4,top:.14},{x:0,z:0,r:6.95,top:.28},{x:0,z:0,r:6.62,top:.93});
 const mosT=tex(512,64,x=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){x.fillStyle=`hsl(${196+Math.random()*22},${55+Math.random()*25}%,${42+Math.random()*30}%)`;x.fillRect(i*16+1,j*16+1,14,14)}x.fillStyle='#f4efe4';for(let i=0;i<8;i++){x.save();x.translate(i*64+32,32);x.rotate(Math.PI/4);x.fillRect(-9,-9,18,18);x.restore()}},10,1);
 mesh(new THREE.CylinderGeometry(6.5,6.52,.4,SEG,1,true),ST(0xffffff,{map:mosT,roughness:.25,envMapIntensity:1.1}),0,.5,0,0);
 const fonT=tex(1024,1024,x=>{x.fillStyle='#5fc3ea';x.fillRect(0,0,1024,1024);x.translate(512,512);for(let k=0;k<22;k++){const r0=k*23,n=Math.max(6,Math.round(k*5.5));for(let i=0;i<n;i++){const a=(i+(k%2)*.5)/n*6.2832,b=a+6.2832/n;x.fillStyle=`hsl(${192+Math.random()*20},${58+Math.random()*22}%,${50+Math.random()*26}%)`;x.beginPath();x.arc(0,0,r0+21,a+.012,b-.012);x.arc(0,0,r0+2,b-.012,a+.012,true);x.fill()}}
  x.fillStyle='#fdf6e3';for(let i=0;i<16;i++){x.save();x.rotate(i/16*6.2832);x.beginPath();x.moveTo(0,-150);x.lineTo(26,-330);x.lineTo(0,-470);x.lineTo(-26,-330);x.fill();x.restore()}x.fillStyle='#f0a530';for(let i=0;i<16;i++){x.save();x.rotate((i+.5)/16*6.2832);x.beginPath();x.arc(0,-395,13,0,7);x.fill();x.restore()}},1,1,1);
 {const g=new THREE.CircleGeometry(5.76,SEG);g.rotateX(-Math.PI/2);mesh(g,ST(0xffffff,{map:fonT,roughness:.5}),0,.33,0,0,0).receiveShadow=true}
 /* agua: superficie con ondas, reflejo del cielo y brillo */
 const wm=aguaMat();FT.wU=wm.uniforms;
 const disco=(r,y)=>{const g=new THREE.CircleGeometry(r,SEG);g.rotateX(-Math.PI/2);const m=mesh(g,wm,0,y,0,0,0);m.renderOrder=2;return m};disco(5.78,.8);disco(2.72,2.47);disco(1.5,3.75);disco(.8,4.47);
 /* pedestal, dos tazas onduladas y remate */
 const P=M.fpiedra=ST(0xf3ede2,{roughness:.42,envMapIntensity:.9});
 LT([[1.55,.3],[1.55,.52],[1.45,.58],[1.1,.64],[.8,.8],[.6,1.05],[.52,1.5],[.6,1.7],[.82,1.8],[1.2,1.9],[2,2.02],[2.62,2.2],[2.86,2.4],[2.9,2.52],[2.8,2.56],[2.62,2.46],[1.8,2.3],[.62,2.26]],P,1.9);
 LT([[.5,2.28],[.4,2.6],[.34,3.05],[.46,3.2],[.8,3.32],[1.36,3.5],[1.58,3.68],[1.62,3.8],[1.52,3.84],[1.34,3.74],[.6,3.6],[.3,3.62]],P,1.2);
 LT([[.26,3.62],[.22,4.05],[.36,4.18],[.66,4.28],[.86,4.42],[.86,4.52],[.78,4.54],[.3,4.42],[.15,4.5],[.1,4.72]],P);
 mesh(new THREE.SphereGeometry(.2,20,14),ST(0xf0b93a,{roughness:.22,metalness:.9,envMapIntensity:1.6}),0,4.86,0);
 CIR.push({x:0,z:0,r:1.6,top:1.9});
 /* cortinas de agua que caen de cada taza */
 const ct=tex(256,256,x=>{x.clearRect(0,0,256,256);for(let i=0;i<90;i++){const a=Math.random()*256,w=1+Math.random()*4,y=Math.random()*256,l=40+Math.random()*160;const g=x.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${.35+Math.random()*.5})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;for(const o of [0,-256])x.fillRect(a,y+o,w,l)}},10,1);
 const cm=new THREE.MeshBasicMaterial({map:ct,color:0xdff3ff,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});FT.cm=cm;
 [[2.88,3.1,2.52,.8],[1.6,1.78,3.8,2.47],[.85,.98,4.5,3.75]].forEach(([r0,r1,y0,y1])=>{const m=mesh(new THREE.CylinderGeometry(r0,r1,y0-y1,SEG,1,true),cm,0,(y0+y1)/2,0,0,0);m.renderOrder=3});
 /* chorros en arco: de cada boquilla del borde a la taza grande */
 const jt=tex(256,64,x=>{x.clearRect(0,0,256,64);for(let i=0;i<70;i++){const a=Math.random()*256,y=Math.random()*64,l=30+Math.random()*90,g=x.createLinearGradient(a,0,a+l,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${.5+Math.random()*.5})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;for(const o of [0,-256])x.fillRect(a+o,y,l,2+Math.random()*5)}x.fillStyle='rgba(235,247,255,.42)';x.fillRect(0,0,256,64)},3,1);
 M.aguaJ=new THREE.MeshBasicMaterial({map:jt,color:0xeaf6ff,transparent:true,opacity:.88,depthWrite:false,toneMapped:false});
 GEO.jet=(()=>{const q=[];for(let i=0;i<=14;i++){const t=i/14*.9;q.push(new THREE.Vector3(-2.64*t,6.2*t-4.9*t*t,0))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),PHONE?10:20,.045,PHONE?5:8,false)})();
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2;I('jet','aguaJ',Math.cos(a)*4.6,.97,Math.sin(a)*4.6,1,1,1,-a)}
 {const m=mesh(new THREE.CylinderGeometry(.025,.07,1.05,8,1,true),cm,0,5.25,0,0,0);m.renderOrder=3}
 ANIM.push(t=>{wm.uniforms.uT.value=t;ct.offset.y=t*.9;jt.offset.x=-t*1.7});
 /* espuma donde cae el agua, boquillas y esferas en el borde */
 {const g=new THREE.RingGeometry(2.7,3.6,SEG,1),u=g.attributes.uv,q=g.attributes.position;for(let k=0;k<u.count;k++){const r=Math.hypot(q.getX(k),q.getY(k));u.setXY(k,.5,r<3.1?.5:1)}g.rotateX(-Math.PI/2);const fm=new THREE.MeshBasicMaterial({map:glowT,color:0xffffff,transparent:true,opacity:.75,depthWrite:false,toneMapped:false}),m=mesh(g,fm,0,.82,0,0,0);m.renderOrder=3;ANIM.push(t=>{fm.opacity=.62+.14*Math.sin(t*5.)})}
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2;I('c','fpiedra',Math.cos(a)*4.6,.84,Math.sin(a)*4.6,.26,.12,.26);I('c','chrome',Math.cos(a)*4.6,.92,Math.sin(a)*4.6,.09,.1,.09);I('s','fpiedra',Math.cos(a+.39)*6.3,1.1,Math.sin(a+.39)*6.3,.5,.5,.5);I('c','fpiedra',Math.cos(a+.39)*6.3,.96,Math.sin(a+.39)*6.3,.34,.1,.34)}
 mesh(new THREE.TorusGeometry(6.56,.05,8,90),M.neon,0,.33,0,0,0).rotation.x=Math.PI/2;
 return wm}

/* ---------- interior de las tiendas ---------- */
T.piso=tex(1024,1024,x=>{x.fillStyle='#c9a271';x.fillRect(0,0,1024,1024);const pl=(X,Y,r)=>{x.save();x.translate(X,Y);x.rotate(r);const v=Math.random();x.fillStyle=`hsl(${28+v*8},${38+v*14}%,${62+v*13}%)`;x.fillRect(0,0,180,44);x.strokeStyle='rgba(90,55,25,.1)';x.lineWidth=1;for(let q=0;q<4;q++){x.beginPath();x.moveTo(0,6+q*10+Math.random()*4);x.bezierCurveTo(60,2+q*10,120,12+q*10,180,6+q*10);x.stroke()}x.strokeStyle='rgba(80,50,25,.45)';x.lineWidth=1.6;x.strokeRect(0,0,180,44);x.restore()};
 const s=Math.SQRT1_2,U=256;for(let j=-2;j<10;j++)for(let i=-2;i<7;i++){const X=i*U,Y=j*U/2+(0);pl(X,Y,Math.PI/4);pl(X+U/2+44*s,Y-44*s,3*Math.PI/4)}},4,3);
M.floorS.map=T.piso;M.floorS.roughness=.32;M.floorS.envMapIntensity=.7;M.floorS.normalMap=nrm(T.piso,.6);
M.rug.map=tex(512,512,x=>{x.fillStyle='#f3ead8';x.fillRect(0,0,512,512);speck(x,512,512,5000,200,255);x.strokeStyle='#27456b';x.lineWidth=16;x.strokeRect(20,20,472,472);x.strokeStyle='#e0a13a';x.lineWidth=5;x.strokeRect(42,42,428,428);x.strokeStyle='#27456b';x.lineWidth=3;for(let i=0;i<6;i++)for(let j=0;j<6;j++){x.save();x.translate(92+i*66,92+j*66);x.rotate(Math.PI/4);x.strokeRect(-17,-17,34,34);x.restore()}},1,1,1);
M.espejo=ST(0xe6eef2,{metalness:1,roughness:.03,envMapIntensity:1.8});M.cuerda=ST(0x2b3138,{roughness:.6});
GEO.aro=(()=>{const g=new THREE.TorusGeometry(.62,.022,6,PHONE?20:32);g.rotateX(Math.PI/2);return g})();
GEO.cort=(()=>{const g=new THREE.PlaneGeometry(1,1,24,1);g.translate(0,.5,0);const p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,Math.sin(p.getX(k)*38)*.035*(1.15-p.getY(k)*.3));g.computeVertexNormals();return g})();
GEO.bolsa=PG.bag;GEO.gorra=PG.cap;GEO.zapa=PG.shoe;
PG.pant=rGeo(B=>{[0,.075,.15].forEach((y,i)=>B(0,y,0,.44-i*.01,.07,.32,.06,0,.025))});GEO.pila=PG.pant;
function neonTex(t,ac){return tex(1024,256,x=>{x.clearRect(0,0,1024,256);x.textAlign='center';x.textBaseline='middle';x.font='italic 600 150px Outfit, sans-serif';x.lineJoin='round';for(const [bl,a,lw,c] of [[46,.9,16,ac],[18,1,10,ac],[0,1,5,'#ffffff']]){x.shadowColor=ac;x.shadowBlur=bl;x.globalAlpha=a;x.strokeStyle=c;x.lineWidth=lw;x.strokeText(t,512,120)}x.shadowBlur=0;x.lineWidth=6;x.strokeStyle=ac;x.beginPath();x.moveTo(250,222);x.quadraticCurveTo(512,244,774,222);x.stroke();x.strokeStyle='#fff';x.lineWidth=2;x.stroke()},1,1,1)}
function deco(o,L,b,w,d,h){const id=o.id,th=o.th,AC='aw_'+id,PA='pa_'+id,CO='co_'+id;
 if(!M[PA]){M[PA]=ST(new THREE.Color(o.ac).lerp(new THREE.Color(0xffffff),.62).getHex(),{roughness:.8});M[CO]=ST(new THREE.Color(o.ac).lerp(new THREE.Color(0xffffff),.15).getHex(),{roughness:.9,side:THREE.DoubleSide})}
 const Q=(m,lx,y,lz,bw,bh,bd,r=.08,ry=0,e=.03,n=3)=>{const [x,z]=o.W(lx,lz);RB(m,x,y,z,bw,bh,bd,r,th+ry,e,n)},
  A=(g,m,lx,y,lz,sx=1,sy=1,sz=1,ry=0,rx=0,rz=0)=>{const [x,z]=o.W(lx,lz);I(g,m,x,y,z,sx,sy,sz,th+ry,rx,rz)},
  cR=(lx,lz,hx,hz,top)=>{const [x,z]=o.W(lx,lz);colR(x,z,hx,hz,th,top,b)},cC=(lx,lz,r,top)=>{const [x,z]=o.W(lx,lz);CIR.push({x,z,r,top})};
 /* zócalo de color, guardaescoba y repisas en las paredes de los lados */
 [-1,1].forEach(k=>{Q(PA,k*(w/2-.352),b+.1,0,.03,1.05,d-.8,.01);Q('marco',k*(w/2-.36),b+1.15,0,.05,.07,d-.8,.02);Q('marco',k*(w/2-.36),b+.1,0,.05,.14,d-.8,.02);
  const sy=b+3.25,sl=d-4.2;Q('madC',k*(w/2-.52),sy,-.5,.36,.05,sl,.02);for(let i=0;i<3;i++)Q('marco',k*(w/2-.42),sy-.22,-.5+(i-1)*sl*.42,.14,.22,.04,.015);
  const n=Math.floor(sl/1.05);for(let i=0;i<n;i++){const lz=-.5-sl/2+.55+i*(sl-1.1)/Math.max(1,n-1),t=(i+(k>0?1:0))%3,cm=['prop',AC,'prop2',PA][(i+(k>0?2:0))%4];
   if(t===0)A('bolsa',cm,k*(w/2-.52),sy+.05,lz,.95,.95,.95,k*Math.PI/2);else if(t===1)A('pila',cm,k*(w/2-.52),sy+.05,lz,.8,.8,.8,k*Math.PI/2);else A('gorra',cm,k*(w/2-.52),sy+.06,lz,1.1,1.1,1.1,-k*Math.PI/2)}});
 Q('marco',0,b+.1,-d/2+.34,w-.7,.14,.05,.02);
 /* lámparas colgantes */
 const py=b+Math.min(h-1.4,3.5),lam=(lx,lz,s=1,y=py)=>{A('globo','globo',lx,y,lz,s,s,s);A('gorro','steel',lx,y+.2*s,lz,s,s,s);A('c','cuerda',lx,(y+.3*s+b+h)/2,lz,.025,b+h-y-.3*s,.025)};
 [-1,0,1].forEach(i=>lam(i*1.25,.4,i?1:1.25,py+(i?0:.25)));[-1,1].forEach(k=>{lam(k*w/4,-d/4,1,py+.2);lam(k*w/4,d/4.4,1,py+.2)});if(h>8)[-1,1].forEach(k=>[0,1,2].forEach(i=>lam(k*(w/2-2.2-i*.9),-d/2+2.2+i*2.6,1.15,b+5+i*1.1)));
 /* tapete redondo de bienvenida */
 {const g=new THREE.CircleGeometry(1.05,40);g.rotateX(-Math.PI/2);const [x,z]=o.W(0,d/2-1.55);const m=mesh(g,new THREE.MeshStandardMaterial(Object.assign({map:tex(512,512,c=>{c.fillStyle='#1c2430';c.beginPath();c.arc(256,256,256,0,7);c.fill();c.strokeStyle=o.ac;c.lineWidth=10;c.beginPath();c.arc(256,256,226,0,7);c.stroke();c.fillStyle='#f7f5f0';c.textAlign='center';c.textBaseline='middle';c.font='600 76px Outfit, sans-serif';c.fillText('LEEDS',256,216);c.fillStyle=o.ac;c.font='600 54px Outfit, sans-serif';c.fillText('K I D S',256,298)},1,1,1),transparent:true,roughness:.95},OFF)),x,b+.108,z,th,0);m.receiveShadow=true;m.renderOrder=1}
 if(o.soon)return;
 /* letrero de neón en la pared del fondo */
 {const big=h>8,sw=big?9:5.6,[x,z]=o.W(0,-d/2+.37);Q('steel',0,b+(big?5.3:3.85)-sw/8-.12,-d/2+.345,sw+.5,sw/4+.24,.035,.015,0,.01,2);const m=mesh(new THREE.PlaneGeometry(sw,sw/4),new THREE.MeshBasicMaterial({map:neonTex('Leeds Kids',o.ac),transparent:true,toneMapped:false,depthWrite:false}),x,b+(big?5.3:3.85),z,th,0);m.renderOrder=2}
 /* pufs junto a la mesa */
 [-1,1].forEach(k=>{Q(AC,k*2.35,b+.1,.4,.8,.4,.8,.39,0,.12,6);Q('marco',k*2.35,b+.1,.4,.66,.05,.66,.32,0,.01,6);cC(k*2.35,.4,.42,b+.5)});
 /* percheros redondos con prendas de la tienda */
 {const rk=o.rk||[],h1=Math.ceil(rk.length/2),grp=new THREE.Group();S.add(grp);[rk.slice(0,h1),rk.slice(h1)].forEach((ls,j)=>{if(ls.length)perchero(o,(j?1:-1)*Math.min(w/4-.4,3.6),d/2-3.3,b,ls,grp)});
  ANIM.push(()=>{const dx=cam.position.x-o.x,dz=cam.position.z-o.z;grp.visible=dx*dx+dz*dz<1500})}
 /* mostrador de caja (pared izquierda) */
 {const lx=-(w/2-1.05),lz=d/2-4.1;Q('madC',lx,b+.1,lz,.95,1,2.5,.3,0,.04,5);Q(AC,lx+.01,b+.55,lz,.98,.1,2.53,.31,0,.02,5);Q('marco',lx,b+1.1,lz,1.08,.07,2.64,.34,0,.03,5);Q('marco',lx,b+.1,lz,1,.09,2.55,.31,0,.02,5);cR(lx,lz,.5,1.28,b+1.17);
  Q('steel',lx+.12,b+1.17,lz-.55,.05,.34,.46,.02,0,.01,2);Q('steel',lx+.1,b+1.17,lz-.55,.2,.03,.26,.02);A('bolsa',AC,lx,b+1.17,lz+.35,1,1,1,Math.PI/2);A('bolsa','prop',lx-.05,b+1.17,lz+.75,.8,.8,.8,Math.PI/2+.3);A('i','leaf2',lx,b+1.42,lz-1,.32,.4,.32);A('c','pot',lx,b+1.25,lz-1,.2,.17,.2);
  const [x,z]=o.W(-(w/2-.37),lz);const m=mesh(new THREE.PlaneGeometry(1.5,.3),new THREE.MeshBasicMaterial({map:signTex('CAJA',o.ac,''),toneMapped:false}),x,b+2.75,z,th+Math.PI/2,0)}
 /* probadores con cortina y espejo (pared derecha) */
 {const x0=w/2-1.15,z0=d/2-4.3,cw=1.15;[-1,0,1].forEach(i=>Q('marco',x0,b+.1,z0+i*cw,1.55,2.35,.07,.03));Q('marco',x0,b+2.38,z0,1.62,.1,cw*2+.16,.04);Q('marco',x0+.74,b+.1,z0,.05,2.3,cw*2,.02);
  [-.5,.5].forEach((i,j)=>{A('cort',CO,x0-.76,b+.22,z0+i*cw,cw-(j?.32:.12),2.05,1,Math.PI/2);Q(AC,x0+.3,b+.1,z0+i*cw,.42,.42,.6,.2,0,.08,4);A('c','chrome',x0-.76,b+2.3,z0+i*cw,.03,.03,cw-.1,0,Math.PI/2)});
  cR(x0+.05,z0,.82,cw+.1,b+2.5);
  const [sx,sz]=o.W(x0-.8,z0);mesh(new THREE.PlaneGeometry(1.7,.34),new THREE.MeshBasicMaterial({map:signTex('PROBADOR',o.ac,''),toneMapped:false}),sx,b+2.72,sz,th-Math.PI/2,0);
  Q('marco',w/2-.4,b+.25,d/2-2.45,.06,2,1,.03);Q('espejo',w/2-.44,b+.32,d/2-2.45,.02,1.86,.86,.008,0,.004,2);
  const [ix,iz]=o.W(x0-1.2,z0);INT.push({p:new THREE.Vector3(ix,b+1,iz),t:'btn',label:'Probarme la ropa en el probador',act:()=>{const q=wearing&&PIA_FRENTE.includes(wearing.id)?wearing:((o.all||o.list).find(p=>PIA_FRENTE.includes(p.id))||PIA_LIST()[0]);openProb(q)},y:b+2.6})}}

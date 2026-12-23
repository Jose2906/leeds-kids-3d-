/* ---------- formas redondeadas (edificios, muebles) ---------- */
/* contorno de un rectángulo con esquinas redondas; empieza en la mitad del frente (+z). Cada punto: x, z, normal x, normal z */
function rOut(w,d,r,n){r=Math.min(r,w/2-.01,d/2-.01);const o=[[0,d/2,0,1]];[[1,1,Math.PI/2],[1,-1,0],[-1,-1,-Math.PI/2],[-1,1,-Math.PI]].forEach(([a,b,t0])=>{for(let i=0;i<=n;i++){const t=t0-i/n*Math.PI/2,c=Math.cos(t),s=Math.sin(t);o.push([a*(w/2-r)+c*r,b*(d/2-r)+s*r,c,s])}});o.push([0,d/2,0,1]);return o}
/* piezas fijas de la ciudad agrupadas por material: se dibujan todas juntas (más rápido) */
const GM={};const gm=k=>GM[k]||(GM[k]={p:[],n:[],u:[],i:[]});
function gmesh(g,mat,parent){const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));b.setIndex(g.i);b.computeBoundingSphere();const m=new THREE.Mesh(b,mat);m.castShadow=!mat.userData.nc;m.receiveShadow=!mat.userData.nr;(parent||S).add(m);return m}
/* anillos: [y, metido hacia adentro, inclinación de la normal]. cap: tapa de arriba */
function rings(g,out,rs,x,y,z,th,U,V,cap,capG,capS){const co=Math.cos(th),si=Math.sin(th),P=(a,c)=>[x+a*co+c*si,z-a*si+c*co];let base=g.p.length/3;const N=out.length,len=[0];for(let i=1;i<N;i++)len.push(len[i-1]+Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));const L=len[N-1];
 rs.forEach(([yy,ins,ny],ri)=>out.forEach((o,i)=>{const [px,pz]=P(o[0]-o[2]*ins,o[1]-o[3]*ins),h=Math.sqrt(1-ny*ny),[nx,nz]=[o[2]*co+o[3]*si,-o[2]*si+o[3]*co];g.p.push(px,y+yy,pz);g.n.push(nx*h,ny,nz*h);g.u.push(len[i]/L*U,V?yy*V:yy)}));
 for(let r=0;r<rs.length-1;r++)for(let i=0;i<N-1;i++){const a=base+r*N+i,b=a+1,c=a+N,d=c+1;g.i.push(a,b,c,b,d,c)}
 if(cap){const q=capG||g,[yy,ins]=rs[rs.length-1];base=q.p.length/3;const [cx,cz]=P(0,0);q.p.push(cx,y+yy,cz);q.n.push(0,1,0);q.u.push(0,0);out.forEach(o=>{const [px,pz]=P(o[0]-o[2]*ins,o[1]-o[3]*ins);q.p.push(px,y+yy,pz);q.n.push(0,1,0);q.u.push(o[0]/(capS||4),o[1]/(capS||4))});for(let i=0;i<N-1;i++)q.i.push(base,base+1+i,base+2+i)}}
/* caja con esquinas y bordes suaves. y = base */
function RB(m,x,y,z,w,h,d,r=.2,th=0,e=.05,n=4){if(PHONE||LQ)n=Math.min(n,3);e=Math.min(e,h/2-.001);const g=typeof m==='string'?gm(m):m;rings(g,rOut(w,d,r,n),[[0,e,-.7],[e,0,0],[h-e,0,0],[h,e,.7]],x,y,z,th,(w+d)/2,1,1)}
/* cuerpo de edificio: las ventanas siempre quedan completas */
function rBody(g,x,y,z,w,h,d,r,th,top,mansard){const o=rOut(w,d,r,PHONE||LQ?4:6);let L=0;for(let i=1;i<o.length;i++)L+=Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]);const nc=Math.max(4,Math.round(L/4)),nf=Math.max(1,Math.round(h/3.5));
 rings(g,o,[[0,0,0],[h,0,0]],x,y,z,th,nc/4,nf/4/h,top,gm('roof'));return {cw:L/nc,fh:h/nf,nf}}
function rRoof(x,y,z,w,d,r,th,h,m){const o=rOut(w,d,r,PHONE||LQ?4:6),ins=Math.min(2.2,Math.min(w,d)*.22);rings(gm(m),o,[[0,-.35,.45],[h*.55,ins*.4,.45],[h,ins,.6]],x,y,z,th,Math.round((w+d)/2),.5,1,gm('roof'))}
/* geometría suelta (para repetir muchas veces) a partir de varias cajas suaves */
function rGeo(fn){const g={p:[],n:[],u:[],i:[]};fn((x,y,z,w,h,d,r,th,e)=>RB(g,x,y,z,w,h,d,r,th||0,e===undefined?.02:e,PHONE||LQ?1:2));const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));b.setIndex(g.i);return b}

/* follaje: bola suave por dentro y ramitos de hojas por fuera */
const LFN=LQ?16:PHONE?22:64;
GEO.i=(()=>{const g=new THREE.SphereGeometry(.44,PHONE?8:14,PHONE?6:10),p=g.attributes.position,n=g.attributes.normal;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),f=1+.09*Math.sin(x*13+y*9)*Math.cos(z*11-y*7);p.setXYZ(k,x*f,y*f,z*f);n.setXYZ(k,x/.44,y/.44,z/.44)}return g})();
GEO.lf=(()=>{const pos=[],nor=[],uv=[],q=new THREE.Quaternion(),q2=new THREE.Quaternion(),v=new THREE.Vector3(),n=new THREE.Vector3(),Z=new THREE.Vector3(0,0,1);let sd=11;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 for(let k=0;k<LFN;k++){const y=1-2*(k+.5)/LFN,a=k*2.39996,c=Math.sqrt(1-y*y);n.set(Math.cos(a)*c,y,Math.sin(a)*c);const R0=.4+r()*.1,s=(LFN>40?.2:.3)*(.8+r()*.5);v.copy(n).add(new THREE.Vector3(r()-.5,r()-.5,r()-.5).multiplyScalar(1.1)).normalize();q.setFromUnitVectors(Z,v);q2.setFromAxisAngle(Z,r()*6.28);q.multiply(q2);
  [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].forEach(([i,j])=>{v.set(i*s,j*s,0).applyQuaternion(q).addScaledVector(n,R0);pos.push(v.x,v.y,v.z);nor.push(n.x,n.y*.8+.25,n.z);uv.push(i*.5+.5,j*.5+.5)})}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g})();
const leafT=tex(128,128,x=>{x.clearRect(0,0,128,128);for(let i=0;i<17;i++){const a=i*2.4,r=Math.sqrt(i/17)*44,v=175+Math.random()*80|0;x.save();x.translate(64+Math.cos(a)*r,64+Math.sin(a)*r);x.rotate(a+.6);x.fillStyle=`rgb(${v},${v},${v*.86|0})`;x.beginPath();x.moveTo(-16,0);x.quadraticCurveTo(0,-11,16,0);x.quadraticCurveTo(0,11,-16,0);x.fill();x.strokeStyle='rgba(0,0,0,.18)';x.beginPath();x.moveTo(-13,0);x.lineTo(13,0);x.stroke();x.restore()}},1,1,1);
const uW={value:0};
[['leaf',0x4f9440],['leaf2',0x7bb850],['leaf3',0x37783c]].forEach(([k,c])=>{const m=M[k+'_t']=ST(c,{map:leafT,alphaTest:.5,side:THREE.DoubleSide,roughness:.85,envMapIntensity:.5});m.userData.nc=1;M[k].color.setHex(c).convertSRGBToLinear().multiplyScalar(.55);
 m.onBeforeCompile=s=>{s.uniforms.uW=uW;s.vertexShader='uniform float uW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat wq=instanceMatrix[3].x+instanceMatrix[3].z+position.y*5.;transformed+=vec3(sin(uW*1.3+wq),.4*sin(uW*1.7+wq*1.3),cos(uW*1.1+wq))*.018;\n#endif');
  /* las hojas se iluminan parejo por los dos lados */ s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal=normal*faceDirection;\n#endif')}});
ANIM.push(t=>{uW.value=t});
/* tronco que se abre abajo, con curva */
GEO.tk=(()=>{const g=new THREE.CylinderGeometry(.3,.5,1,9,6),p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k)+.5,f=1+.8*Math.pow(1-y,5);p.setX(k,p.getX(k)*f+Math.sin(y*3)*.18*y);p.setZ(k,p.getZ(k)*f)}g.computeVertexNormals();return g})();
/* palma: tronco y corona de hojas */
GEO.pt=(()=>{const g=new THREE.CylinderGeometry(.1,.17,1,9,12),p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k)+.5,f=1+(Math.round(y*12)%2?.09:-.03)+.5*Math.pow(1-y,8);p.setXYZ(k,p.getX(k)*f+y*y*.5,y,p.getZ(k)*f)}g.computeVertexNormals();return g})();
GEO.pf=(()=>{const pos=[],nor=[],uv=[],NF=PHONE?9:13;for(let f=0;f<NF;f++){const a=f/NF*6.283+(f%2)*.2,c=Math.cos(a),s=Math.sin(a),up=f%2?.55:.95,L=1.9,pt=t=>[t*L*(1-.12*t),up*t*1.1-1.75*t*t,.42*Math.sin(Math.PI*Math.min(1,t*.95+.05))+.03];
  for(let i=0;i<6;i++){const A=pt(i/6),B=pt((i+1)/6),q=[[A,-1],[B,-1],[B,1],[A,-1],[B,1],[A,1]];q.forEach(([P,k],j)=>{const w=k*P[2],y=P[1]-Math.abs(w)*.28,u=(j===0||j===3||j===5)?i/6:(i+1)/6;pos.push(P[0]*c-w*s,y,P[0]*s+w*c);nor.push(c*.35,.93,s*.35);uv.push(u,k*.5+.5)})}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g})();
M.palm=ST(0x66a845,{side:THREE.DoubleSide,alphaTest:.5,roughness:.7,envMapIntensity:.6,map:tex(256,128,x=>{x.clearRect(0,0,256,128);x.lineWidth=5.5;for(let i=0;i<25;i++){const v=170+Math.random()*80|0;x.strokeStyle=`rgb(${v},${v},${v*.8|0})`;[-1,1].forEach(k=>{x.beginPath();x.moveTo(i*10,64);x.quadraticCurveTo(i*10+10,64+k*30,i*10+20,64+k*62);x.stroke()})}x.strokeStyle='#d9d6a0';x.lineWidth=6;x.beginPath();x.moveTo(0,64);x.lineTo(252,64);x.stroke()},1,1,1)});M.palm.userData.nc=1;M.ptrunk=ST(0x9a7d5c,{roughness:.9});

/* toldos a rayas, sombrillas y banderines */
const stripeT=(a,b,n)=>tex(256,64,x=>{for(let i=0;i<n;i++){x.fillStyle=i%2?a:b;x.fillRect(i*256/n,0,256/n+1,64)}x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,56,256,8)});
const AWC=['#e8574a','#2f9ed8','#2fa77f','#f0a530'];AWC.forEach((c,i)=>{M['toldo'+i]=ST(0xffffff,{map:stripeT(c,'#fff7ea',10),roughness:.85,side:THREE.DoubleSide});M['somb'+i]=ST(0xffffff,{map:stripeT(c,'#fff7ea',8),roughness:.85,side:THREE.DoubleSide})});
GEO.toldo=(()=>{const pos=[],nor=[],uv=[],P=[[0,1],[.45,.86],[.8,.55],[1,.12],[1,-.14]];const quad=(a,b,u0,u1)=>{const dy=b[1]-a[1],dz=b[0]-a[0],l=Math.hypot(dy,dz),n=[0,dz/l,-dy/l];[[u0,a],[u0,b],[u1,b],[u0,a],[u1,b],[u1,a]].forEach(([u,p])=>{pos.push(u-.5,p[1],p[0]);nor.push(...n);uv.push(u,1-p[0])})};for(let i=0;i<P.length-1;i++)quad(P[i],P[i+1],0,1);
 [-.5,.5].forEach(x=>{for(let i=0;i<3;i++){[[0,-.0],[P[i][0],P[i][1]],[P[i+1][0],P[i+1][1]]].forEach(p=>{pos.push(x,p[1],p[0]);nor.push(Math.sign(x),0,0);uv.push(.05,.5)})}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g})();
GEO.somb=new THREE.ConeGeometry(1,.55,16,1,true);
/* faroles */
GEO.poste=(()=>{const V=(a,b)=>new THREE.Vector2(a,b);return new THREE.LatheGeometry([V(.24,0),V(.24,.12),V(.17,.2),V(.13,.5),V(.075,.62),V(.055,1.2),V(.05,3.7),V(.09,3.76),V(.05,3.84),V(.05,3.98),V(.17,4.06),V(.2,4.12)],PHONE?8:12)})();
GEO.globo=new THREE.SphereGeometry(.31,PHONE?10:16,PHONE?8:12);GEO.gorro=new THREE.LatheGeometry([[.23,0],[.2,.06],[.06,.13],[.03,.22],[0,.24]].map(a=>new THREE.Vector2(a[0],a[1])),12);
M.globo=BS(0xffe9c4);M.globo.userData.nc=1;
/* bancas de listones con patas curvas */
GEO.bM=rGeo(B=>{[-.2,0,.2].forEach(z=>B(0,.43,z,2.2,.06,.17,.05,0,.02));[.66,.88].forEach((y,i)=>B(0,y,-.32-i*.05,2.2,.17,.05,.02,0,.02))});
GEO.bP=merge([-.86,.86].flatMap(x=>[[x,.215,.2,.07,.43,.07],[x,.215,-.24,.07,.43,.07],[x,.405,0,.07,.05,.56],[x,.74,-.3,.06,.62,.05],[x,.645,0,.06,.05,.5],[x,.53,.22,.06,.2,.05]].map(a=>[GEO.b,a[0],a[1],a[2],a[3],a[4],a[5],0,0])));GEO.fl=new THREE.SphereGeometry(.5,6,4);
/* carros redondeados */
{const ext=(pts,w,b)=>{const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);s.splineThru(pts.slice(1).map(p=>new THREE.Vector2(p[0],p[1])));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b*.8,bevelSegments:3,curveSegments:PHONE?14:26});g.translate(0,0,-(w-2*b)/2);g.rotateY(-Math.PI/2);return g};
 GEO.carB=ext([[-2.05,.42],[-2.12,.75],[-1.9,1.02],[-1.1,1.08],[.6,1.1],[1.5,1],[2,.86],[2.1,.6],[2.02,.4],[0,.34]],1.84,.16);
 GEO.carG=ext([[-1.55,1],[-1.2,1.45],[-.6,1.66],[.05,1.64],[.6,1.42],[1.12,1.02],[0,.98]],1.6,.2);GEO.carT=rGeo(B=>B(0,1.57,.35,1.12,.1,1.15,.3,0,.05));
 GEO.rued=new THREE.CylinderGeometry(.36,.36,.26,20);GEO.rued.rotateZ(Math.PI/2);GEO.rin=new THREE.CylinderGeometry(.21,.21,.275,10);GEO.rin.rotateZ(Math.PI/2)}
Object.assign(M,{car1:ST(0xf2b632,{roughness:.22,metalness:.25}),car2:ST(0xe9eef0,{roughness:.22,metalness:.25}),car3:ST(0x2f87c9,{roughness:.22,metalness:.25}),car4:ST(0xd8483c,{roughness:.22,metalness:.25})});
Object.assign(M,{teja:ST(0xb9603f,{roughness:.8,map:tex(256,256,x=>{x.fillStyle='#d9d9d9';x.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=-1;i<8;i++){const v=205+Math.random()*50|0;x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.arc(i*32+(j%2)*16+16,j*32+10,17,0,Math.PI);x.lineTo(i*32+(j%2)*16-1,j*32-6);x.lineTo(i*32+(j%2)*16+33,j*32-6);x.fill();x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=2;x.stroke()}})}),pizarra:ST(0x4f6377,{roughness:.6}),cesped:ST(0x6fae4e,{roughness:.95,map:T.grass}),flw4:ST(0xe0523f,{roughness:.8}),flw5:ST(0x8d6fd1,{roughness:.8}),madC:ST(0xb98352,{roughness:.6}),marco:ST(0xf6f1e6,{roughness:.6})});M.pizarra.map=M.teja.map;M.roof.color.setHex(0x9a938a).convertSRGBToLinear();
M.wood.color.setHex(0xb07a48).convertSRGBToLinear();M.steel.color.setHex(0x2b3138).convertSRGBToLinear();M.hedge.color.setHex(0x4b8a3c).convertSRGBToLinear();M.hedge.map=T.grass;

function building(x,z,w,d,h,kind,o={}){const th=o.th||0,co=Math.cos(th),si=Math.sin(th),W=(lx,lz)=>[x+lx*co+lz*si,z-lx*si+lz*co];FMg(kind);
 const lg={concrete:'concL',brick:'marco',stone:'marco',dark:'concL',glass:'steel',cream:'marco',sage:'marco',terra:'marco',white:'concL'}[kind],n=(x*7+z*13|0)&3;
 if(o.far){const r=2.5+(n*.7),h1=h*(.62+.08*n);rBody(gm('f_'+kind),x,0,z,w,h1,d,r,th,1);RB(lg,x,h1-.2,z,w+.5,.55,d+.5,r+.2,th,.12,PHONE?3:5);rBody(gm('f_'+kind),x,h1,z,w-3.5,h-h1,d-3.5,r,th,1);RB(lg,x,h-.2,z,w-3,.6,d-3,r,th,.12,PHONE?3:5);if(n&1)RB('concL',x,h,z,4,2.4,4,1.8,th,.1);return}
 colR(x,z,w/2,d/2,th,h);MAPR.push({x,z,w,d,th,c:'#4b4f58'});
 const r=1.5+n*.45,B=rBody(gm('f_'+kind),x,0,z,w,h,d,r,th,1),gar=o.garden&&n<2;
 I('p','ao',x,.012,z,w+5,1,d+5,th);RB('stoneL',x,0,z,w+.24,.5,d+.24,r+.1,th,.06,5);
 /* cornisa y línea de piso */
 RB(lg,x,B.fh-.16,z,w+.36,.3,d+.36,r+.16,th,.08,5);RB(lg,x,h-.25,z,w+.7,.5,d+.7,r+.3,th,.16,5);
 /* balcones con matas: solo en el frente */
 const nb=Math.floor((w/2-r)/B.cw);for(let f=1;f<B.nf&&!LQ;f++)for(let i=-nb;i<nb;i++){if((f*3+i*5+n)%3)continue;const [bx,bz]=W((i+.5)*B.cw,d/2+.42),y=f*B.fh+.28;RB('marco',bx,y,bz,2.5,.16,1,.35,th,.05,3);if(!LQ&&!PHONE){RB('steel',bx,y+.86,bz,2.5,.05,1,.35,th,.02,3);RB('glass',bx,y+.16,bz,2.42,.7,.94,.33,th,.02,3)}
  const [px,pz]=W((i+.5)*B.cw+((f+i)&1?.8:-.8),d/2+.55);I('i',(f+i)&1?'leaf2':'leaf',px,y+.55,pz,.7,.75,.6);if((f+i)%2)I('fl','flw'+(1+(f+n)%5),px,y+.9,pz+.05,.18,.18,.18)}
 /* techo: tejado, terraza verde o plano con equipos */
 if(!gar&&/brick|terra|cream|sage/.test(kind)){rRoof(x,h+.2,z,w+.2,d+.2,r,th,2.4,kind==='sage'||kind==='cream'?'pizarra':'teja')}
 else if(gar||n===0){RB('cesped',x,h+.1,z,w-1.6,.3,d-1.6,r,th,.1,5);for(let i=0;i<5;i++){const [px,pz]=W((i-2)*w/6,((i%2)*2-1)*d/5);I('i',['leaf','leaf2','leaf3'][i%3],px,h+.9,pz,1.7,1.5,1.7,i)}}
 else for(let i=0;i<2;i++){const [px,pz]=W((i*2-1)*w/5,-d/6);RB('ac',px,h+.2,pz,2.2,1.1,1.5,.25,th,.08,3)}
 /* local de abajo con vitrina y toldo a rayas */
 const vw=Math.min(w*.62,8.4),[fx,fz]=W(0,d/2+.07);I('b','lobby',fx,1.75,fz,vw,2.5,.1,th);[-1,0,1].forEach(k=>{const [mx,mz]=W(k*vw/2,d/2+.12);RB('marco',mx,.4,mz,.2,2.75,.16,.05,th,.03,2)});{const [mx,mz]=W(0,d/2+.12);RB('marco',mx,2.95,mz,vw+.4,.28,.22,.08,th,.05,2)}
 {const [tx,tz]=W(0,d/2+.2);I('toldo','toldo'+(n+(x>0?1:0))%4,tx,2.75,tz,vw+.7,.85,1.5,th)}
 if(!LQ)[-1,1].forEach(k=>{const [px,pz]=W(k*(vw/2+.75),d/2+.55);I('c','pot',px,.32,pz,.55,.64,.55);I('i','leaf',px,1,pz,.95,1.1,.95,k)})}
/* ---------- naturaleza y mobiliario ---------- */
function tree(x,z,s=1,y=0,nocol){for(let q=0;q<5;q++)rnd();const a0=(x*3.1+z*1.7)%6.28,pal=[['leaf','leaf2'],['leaf3','leaf'],['leaf2','leaf']][Math.abs(x*5+z*3|0)%3];I('tk','trunk',x,y+1.4*s,z,.36*s,2.8*s,.36*s,a0);
 const c=Math.cos(a0),q=Math.sin(a0);[[0,3.7,0,3,2.5,0],[1.05,3.15,.4,2.2,1.9,1],[-.95,3.25,-.4,2.3,2,1],[.2,4.6,-.15,2.1,1.8,1],[-.35,3.05,1,1.9,1.7,0],[.5,3.35,-1,1.9,1.6,0]].forEach(([a,b,e,f,h,k],i)=>I('i',pal[k],x+(a*c+e*q)*s,y+b*s,z+(e*c-a*q)*s,f*s,h*s,f*s,i*1.3+a0));
 if(y<.5)I('p','aoR',x,.02,z,4.5*s,1,4.5*s);if(!nocol)col(x-.3,x+.3,z-.3,z+.3,3,0,1)}
function palm(x,z,s=1,a=0){I('pt','ptrunk',x,0,z,2*s,6.2*s,2*s,a);const c=Math.cos(a),q=Math.sin(a),tx=x+c*s,tz=z-q*s;I('pf','palm',tx,6.15*s,tz,1.5*s,1.5*s,1.5*s,a+.4);for(let i=0;i<4;i++)I('fl','madC',tx+Math.cos(i*1.6)*.2*s,6*s,tz+Math.sin(i*1.6)*.2*s,.24*s,.28*s,.24*s);I('p','aoR',x,.02,z,2.6*s,1,2.6*s);col(x-.22,x+.22,z-.22,z+.22,4,0,1)}
function planter(x,z,w,d,t){const r=Math.min(w,d)*.42;RB('concL',x,0,z,w,.55,d,r,0,.1,6);RB('stoneL',x,.5,z,w+.1,.1,d+.1,r+.05,0,.04,6);RB('cesped',x,.5,z,w-.45,.24,d-.45,r*.85,0,.12,6);col(x-w/2,x+w/2,z-d/2,z+d/2,.6);
 const n=Math.max(4,Math.round(w*d/1.1));for(let k=0;k<n;k++){const a=k/n*6.28+.3,px=x+Math.cos(a)*(w/2-.62),pz=z+Math.sin(a)*(d/2-Math.min(.62,d/2-.1));if(k%2)I('i',k%4===1?'leaf2':'leaf3',px,.92,pz,.85,.7,.85,k);else for(let f=0;f<5;f++)I('fl','flw'+(1+(k/2+(f>3?1:0)|0)%5),px+Math.cos(f*1.3)*.2,.8+(f%2)*.08,pz+Math.sin(f*1.3)*.2,.17,.15,.17)}
 I('p','aoR',x,.02,z,w+1.6,1,d+1.6);if(t)tree(x,z,.85,.55,1)}
function bench(x,z,th=0){I('bM','wood',x,0,z,1,1,1,th);I('bP','steel',x,0,z,1,1,1,th);colR(x,z,1.1,.3,th,.5)}
function lamp(x,z){I('poste','steel',x,0,z,1,1,1);I('globo','globo',x,4.38,z,1,1,1);I('gorro','steel',x,4.6,z,1,1,1);I('p','pool',x,.03,z,7,1,7);LAMPS.push(x,4.4,z);col(x-.12,x+.12,z-.12,z+.12,4.7,0,1)}
function car(x,z,ry,m){const c=Math.cos(ry),s=Math.sin(ry),P=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];/* frente del carro hacia -z */I('carB',m,x,0,z,1,1,1,ry+Math.PI);I('carG','gdark',x,0,z,1,1,1,ry+Math.PI);I('carT',m,x,0,z,1,1,1,ry+Math.PI);for(const i of [-1,1])for(const j of [-1,1]){const [tx,tz]=P(i*.8,j*1.28);I('rued','tire',tx,.36,tz,1,1,1,ry);I('rin','chrome',tx,.36,tz,1,1,1,ry)}
 for(const i of [-1,1]){const [hx,hz]=P(i*.62,-2.06);I('s','warm',hx,.74,hz,.34,.24,.14,ry);const [rx,rz]=P(i*.66,2.1);I('s','red',rx,.8,rz,.28,.18,.12,ry)}I('p','ao',x,.02,z,3,1,5.4,ry);colR(x,z,.95,2.1,ry,1.5)}
/* mesita con sombrilla */
function sombrilla(x,z,k){I('c','steel',x,1.25,z,.07,2.5,.07);I('somb','somb'+k%4,x,2.55,z,1.55,1,1.55,k);RB('marco',x,.72,z,1.1,.07,1.1,.54,0,.03,6);I('c','steel',x,.04,z,.6,.08,.6);for(let i=0;i<3;i++){const a=i*2.09+k,px=x+Math.cos(a)*.95,pz=z+Math.sin(a)*.95;RB('madC',px,.42,pz,.46,.08,.46,.22,0,.03,4);I('c','steel',px,.21,pz,.07,.42,.07)}I('p','aoR',x,.02,z,3.4,1,3.4);CIR.push({x,z,r:.62,top:.85})}
/* banderines de colores entre los faroles de la plaza */
function banderines(pts,y){const pos=[],nor=[],col3=[],cl=['#e8574a','#f0a530','#2fa77f','#2f9ed8','#8d6fd1'].map(c=>new THREE.Color(c).convertSRGBToLinear()),cw=new THREE.Color('#e9e4da').convertSRGBToLinear();const tri=(a,b,c,k)=>{[a,b,c].forEach(p=>{pos.push(...p);nor.push(0,.6,.8);col3.push(k.r,k.g,k.b)})};let q=0;
 pts.forEach((A,i)=>{const B=pts[(i+1)%pts.length],N=12,P=t=>[A[0]+(B[0]-A[0])*t,y-1.1*4*t*(1-t)*.8,A[1]+(B[1]-A[1])*t];for(let k=0;k<N;k++){const a=P(k/N),b=P((k+1)/N),h=[...b];h[1]-=.03;tri(a,b,h,cw);const h2=[...a];h2[1]-=.03;tri(a,h,h2,cw);const u=P((k+.12)/N),v=P((k+.88)/N),m=P((k+.5)/N);m[1]-=.52;tri(u,v,m,cl[q++%5])}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col3,3));mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.8}),0,0,0,0,!PHONE)}

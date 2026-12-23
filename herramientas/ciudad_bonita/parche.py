import re,sys
src,dst=sys.argv[1:3]; s=open(src,encoding='utf8').read(); P=open('piezas.js',encoding='utf8').read()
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
R("mesh(new THREE.CylinderGeometry(6,6.3,.8,60),M.concL,0,.4,0);","const LT=(p,m,n=60)=>mesh(new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(a[0],a[1])),PHONE?36:n),m,0,0,0,0);LT([[6.35,0],[6.35,.12],[6.12,.2],[6.05,.55],[6.22,.66],[6.25,.76],[6.12,.82],[5.72,.82],[5.6,.74],[5.55,.3],[0,.3]],M.concL,72);")
R("const wm=ST(0x1c7fe0,{emissive:0x1f8fff,emissiveIntensity:.8,roughness:.05,metalness:.2});","""const wt=tex(512,512,(x)=>{x.fillStyle='#4fb4e6';x.fillRect(0,0,512,512);for(let k=0;k<3;k++)for(let i=0;i<90;i++){const a=Math.random()*512,b=Math.random()*512,r=16+Math.random()*30;x.strokeStyle=`rgba(255,255,255,${.1+Math.random()*.22})`;x.lineWidth=1.5+Math.random()*3;for(const ox of [0,512,-512])for(const oy of [0,512,-512]){x.beginPath();x.ellipse(a+ox,b+oy,r,r*.7,i,0,4.6);x.stroke()}}},2,2);const wm=ST(0xffffff,{map:wt,emissive:0x1f8fff,emissiveIntensity:.12,roughness:.08,metalness:0});ANIM.push(t=>{wt.offset.set(t*.012,Math.sin(t*.2)*.05)});""")
R("mesh(new THREE.CylinderGeometry(5.5,5.5,.1,60),wm,0,.75,0,0,0);","mesh(new THREE.CylinderGeometry(5.62,5.62,.02,60),wm,0,.68,0,0,0);")
R("mesh(new THREE.CylinderGeometry(2,2.2,1.4,40),M.concL,0,1.2,0);","LT([[1.1,.6],[.9,.75],[.5,1],[.45,1.35],[.9,1.55],[1.7,1.68],[2.2,1.88],[2.26,1.98],[2.15,2.02],[2,1.96],[1.6,1.8],[0,1.7]],M.concL);")
R("mesh(new THREE.CylinderGeometry(1.75,1.75,.08,40),wm,0,1.88,0,0,0);mesh(new THREE.CylinderGeometry(.35,.5,1.2,20),M.concL,0,2.4,0);","mesh(new THREE.CylinderGeometry(2.02,2.02,.02,40),wm,0,1.93,0,0,0);LT([[.4,1.8],[.28,2],[.2,2.4],[.5,2.55],[.95,2.72],[1,2.8],[.9,2.82],[.3,2.72],[0,2.9]],M.concL,40);")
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
open(dst,'w',encoding='utf8').write(s); print('ok',len(s))

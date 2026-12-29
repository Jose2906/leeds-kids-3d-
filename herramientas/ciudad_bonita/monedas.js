/* ---------- juego de las 5 monedas ----------
   Cinco monedas repartidas por la ciudad. Al juntarlas se gana una cajita sorpresa que se abre al pagar
   en la tienda. El premio lo sortea el servicio de pagos (no esta página), que también cuenta los cupos
   y las 2 jugadas por persona. */
const JUEGO=(()=>{
 const API='https://leeds-pagos.leedstienda.workers.dev/juego/',KM='lk-mon',KC='lk-caja',KD='lk-dev',KR='lk-club',CLUB='https://leeds-pagos.leedstienda.workers.dev/club/entrar',N=5;
 /* dónde van (ángulo, radio). Un juego distinto para la segunda vuelta */
 const SETS=[[[Math.PI,11.5],[2.5,34],[5.06,33.5],[.02,35],[1.26,34.5]],[[1.2,12.5],[3.8,34],[-.2,31.5],[2.2,31.5],[-2.2,31.5]]];
 const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(_){}return null};
 let st=ls(KM),caja=ls(KC),on=false,info=null,dif=0,ac=null,chip=null,nF=0;const coins=[];
 if(!st||!Array.isArray(st.c))st={j:1,c:[]};if(!caja||!/^[a-f0-9]{32}$/.test(caja.tok||''))caja=null;
 /* El juego se habilita al dejar los datos (aquí o en la tienda). El enlace del correo trae ?club=… */
 let reg=ls(KR);try{const q=new URLSearchParams(location.search).get('club');if(q&&/^[a-f0-9]{32}$/.test(q)&&!(reg&&reg.t)){reg={t:q};ls(KR,reg)}}catch(_){}
 const falta=()=>!!(info&&info.activo)&&!caja&&!st.fin&&!on&&!(reg&&reg.t);
 const dev=()=>{let d='';try{d=localStorage.getItem(KD)||''}catch(_){}if(!/^[a-z0-9]{16,40}$/.test(d)){d='';for(const x of crypto.getRandomValues(new Uint8Array(20)))d+='abcdefghijklmnopqrstuvwxyz0123456789'[x%36];try{localStorage.setItem(KD,d)}catch(_){}}return d};
 const api=(r,b)=>fetch(API+r,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{})}).then(async x=>{const d=await x.json();d._s=x.status;return d});
 const ya=()=>Date.now()+dif,viva=()=>caja&&caja.pct&&!caja.usada&&caja.vence>ya();
 const reloj=()=>{const s=Math.max(0,Math.round((caja.vence-ya())/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

 /* sitio libre más cercano al punto pedido (sin muros, bancas ni árboles encima) */
 const QV=new THREE.Vector3();
 const libre=(x,z)=>{if(Math.hypot(x,z)>RMAX-4)return false;QV.set(x,0,z);collide(QV,0,2.6,9);return Math.hypot(QV.x-x,QV.z-z)<.01&&groundAt(x,z,0,2.2)===0};
 const sitio=(a,r)=>{const [x,z]=AT(a,r);for(let k=0;k<110;k++){const rr=k*.3,an=k*2.4,px=x+Math.cos(an)*rr,pz=z+Math.sin(an)*rr;if(libre(px,pz))return[px,pz]}return[x,z]};

 const sonido=n=>{try{if(!ac)return;const t=ac.currentTime;[[880,0],[1320,.09],...(n>=N?[[1760,.2],[2093,.32]]:[])].forEach(([f,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.16,t+d+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d+.22);o.connect(g);g.connect(ac.destination);o.start(t+d);o.stop(t+d+.25)})}catch(_){}};
 const audio=()=>{try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(A)ac=new A()}if(ac&&ac.state==='suspended')ac.resume()}catch(_){}};
 addEventListener('pointerdown',audio,{passive:true});addEventListener('keydown',audio);

 function construir(){
  quitar();const set=SETS[(Math.max(1,st.j|0)-1)%SETS.length];
  const cg=new THREE.CylinderGeometry(.46,.46,.09,PHONE?18:30);cg.rotateX(Math.PI/2);
  const ct=tex(128,128,x=>{const g=x.createRadialGradient(52,46,6,64,64,64);g.addColorStop(0,'#fff3b0');g.addColorStop(.55,'#f6c12b');g.addColorStop(1,'#b97a00');x.fillStyle=g;x.fillRect(0,0,128,128);x.strokeStyle='#8a5a00';x.lineWidth=5;x.beginPath();x.arc(64,64,52,0,7);x.stroke();
   x.fillStyle='#8a5a00';x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?16:38;x[i?'lineTo':'moveTo'](64+Math.cos(a)*r,66+Math.sin(a)*r)}x.closePath();x.fill();x.fillStyle='#ffe680';x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?13:33;x[i?'lineTo':'moveTo'](64+Math.cos(a)*r,64+Math.sin(a)*r)}x.closePath();x.fill()},1,1,1);
  const lado=new THREE.MeshStandardMaterial({color:0xf2b705,metalness:.8,roughness:.3,emissive:0x8a5a00,emissiveIntensity:.6}),cara=new THREE.MeshStandardMaterial({map:ct,metalness:.55,roughness:.35,emissive:0xffffff,emissiveMap:ct,emissiveIntensity:.42});
  const bg=new THREE.CylinderGeometry(.34,.34,24,12,1,true),rg=new THREE.RingGeometry(.6,.82,36);rg.rotateX(-Math.PI/2);
  set.forEach(([a,r],i)=>{if(st.c.includes(i)){coins.push(null);return}
   const [x,z]=sitio(a,r),g=new THREE.Group();g.position.set(x,0,z);
   const m=new THREE.Mesh(cg,[lado,cara,cara]);m.position.y=1.15;m.castShadow=true;g.add(m);
   const b=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({map:beamT,color:0xffd34d,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,toneMapped:false}));b.position.y=12.2;g.add(b);
   const rr=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.8,depthWrite:false,toneMapped:false}));rr.position.y=.05;g.add(rr);
   S.add(g);coins.push({g,m,b,rr,x,z,k:-1})});
  on=true}
 function quitar(){coins.forEach(c=>{if(c)S.remove(c.g)});coins.length=0;on=false}
 const faltan=()=>coins.filter(c=>c&&c.k<0);

 function tomar(i){const c=coins[i];if(!c||c.k>=0)return;c.k=0;if(!st.c.includes(i))st.c.push(i);ls(KM,st);sonido(st.c.length);
  if(st.c.length>=N){toast('¡Las 5 monedas! 🎁');setTimeout(ganar,900)}else toast(`🪙 ¡Moneda ${st.c.length} de ${N}!`);pinta()}

 /* cada cuadro: giro, brillo, recoger */
 ANIM.push(t=>{if(!on)return;const jug=playing&&!modal,px=PL.p.x,pz=PL.p.z;
  coins.forEach((c,i)=>{if(!c||!c.g.visible)return;
   if(c.k>=0){c.k+=.035;const k=Math.min(1,c.k);c.m.position.y=1.15+k*1.6;c.m.scale.setScalar(1+k*.9);c.m.rotation.y+=.5;c.b.material.opacity=.75*(1-k);c.rr.material.opacity=.8*(1-k);c.rr.scale.setScalar(1+k*2);if(k>=1)c.g.visible=false;return}
   c.m.rotation.y=t*2.6+i;c.m.position.y=1.15+Math.sin(t*2.2+i*1.7)*.13;c.rr.scale.setScalar(1+.12*Math.sin(t*3+i));
   if(jug){const dx=px-c.x,dz=pz-c.z;if(dx*dx+dz*dz<1.7&&PL.p.y<2.6)tomar(i)}});
  if(nF++%12===0)pinta()});
 /* a quien entra sin haber dejado sus datos se le piden una vez, un momento después de entrar */
 let nP=0;const ivP=setInterval(()=>{if(!info||!playing||modal)return;if(!falta())return clearInterval(ivP);if(++nP>3){clearInterval(ivP);pedir()}},600);

 /* aviso de arriba: cuántas van y hacia dónde queda la más cercana */
 function pinta(){if(!chip)return;let h='',cl='';
  if(viva()){h=`<span>🎁</span><b>Tu regalo: ${caja.pct}%</b><small>${reloj()}</small>`;cl='ok'}
  else if(caja&&!caja.pct){h='<span>🎁</span><b>Cajita lista</b><small>se abre al pagar</small>';cl='ok'}
  else if(falta()){h='<span>🎁</span><b>Gana hasta 50%</b><small>toca para jugar</small>'}
  else if(on&&st.c.length>=N){h='<span>🎁</span><b>Reclama tu cajita</b>';cl='ok'}
  else if(on){const f=faltan();let best=null,bd=1e9;f.forEach(c=>{const d=Math.hypot(c.x-PL.p.x,c.z-PL.p.z);if(d<bd){bd=d;best=c}});
   let fl='';if(best&&playing){const dx=best.x-PL.p.x,dz=best.z-PL.p.z,fw=-(dx*Math.sin(yaw)+dz*Math.cos(yaw)),rt=dx*Math.cos(yaw)-dz*Math.sin(yaw);fl=`<i style="transform:rotate(${Math.atan2(-fw,rt).toFixed(2)}rad)">➤</i><small>${Math.round(bd)} m</small>`}
   h=`<span>🪙</span><b>${st.c.length}/${N}</b>${fl}`}
  chip.hidden=!h||!playing;if(chip._h!==h){chip._h=h;chip.innerHTML=h;chip.className=cl}}
 function mapa(x,m2){if(!on)return;coins.forEach(c=>{if(!c||c.k>=0)return;x.fillStyle='#ffd34d';x.strokeStyle='#5a3a00';x.lineWidth=2;x.beginPath();x.arc(m2(c.x),m2(c.z),6.5,0,7);x.fill();x.stroke()})}

 /* paneles */
 function pedir(){openSheet(`<h2 id="shT">🪙 Juega y gana hasta 50% de descuento</h2><p>Déjanos tus datos y te habilitamos el juego. <b>Todos ganan: mínimo 10%.</b></p>
  <label class="mlab">Nombre<input id="rN" autocomplete="name" maxlength="60"></label><label class="mlab">Correo<input id="rC" type="email" inputmode="email" autocomplete="email" maxlength="100"></label>
  <label class="mlab">Celular (WhatsApp)<input id="rT" inputmode="tel" autocomplete="tel" placeholder="300 123 4567" maxlength="16"></label>
  <label class="mau"><input type="checkbox" id="rS"><span>Soy mayor de edad y autorizo a Leeds Kid's a guardar mis datos y a escribirme sobre el juego, mis compras y promociones. La política completa está al final de leedskids.com.co.</span></label><p class="note" id="rE" role="alert" hidden></p>
  <div class="row"><button class="bt p" id="rO">Quiero jugar</button></div><p class="mut sm" style="margin-top:12px">Los premios del 50% son limitados y valen para 2 prendas. Máximo 2 jugadas por persona. El descuento vale pagando en línea.</p>`);
  const er=$('#rE'),ok=$('#rO'),mal=(t,c)=>{er.hidden=false;er.textContent=t;if(c)c.focus()};
  ok.onclick=async()=>{const n=$('#rN').value.trim(),c=$('#rC').value.trim().toLowerCase(),t=$('#rT').value.replace(/\D/g,'').replace(/^57(?=3\d{9}$)/,'');
   if(n.length<2)return mal('Escribe tu nombre.',$('#rN'));if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(c))return mal('Revisa tu correo: ahí te llegan los pasos.',$('#rC'));
   if(!/^3\d{9}$/.test(t))return mal('Escribe tu celular: 10 números, empieza por 3.',$('#rT'));if(!$('#rS').checked)return mal('Marca la casilla para poder habilitarte el juego.');
   ok.disabled=true;ok.textContent='Habilitando…';let d=null;try{d=await(await fetch(CLUB,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:n,correo:c,tel:t,acepta:1})})).json()}catch(_){}
   if(!d||!d.tok){ok.disabled=false;ok.textContent='Quiero jugar';return mal(d&&d.error?d.error:'No pudimos guardar tus datos. Revisa tu conexión e intenta otra vez.')}
   reg={t:d.tok,n:n.split(' ')[0],tel:t};ls(KR,reg);construir();closeSheet();pinta();toast('¡Listo! Busca las 5 monedas doradas. Míralas en el mapa.')}}
 function ganar(){if(caja)return lista();
  openSheet(`<h2 id="shT">🎁 ¡Lo lograste!</h2><p>Encontraste las 5 monedas y ganaste una <b>cajita sorpresa</b>. Adentro hay un descuento de <b>10% a 50%</b>. El de 50% vale para 2 prendas; los demás, para toda tu compra.</p>
  <label class="mlab">Escribe tu WhatsApp para guardar tu cajita<input id="mTel" inputmode="tel" autocomplete="tel" placeholder="300 123 4567" maxlength="16"></label><p class="note" id="mErr" hidden></p>
  <div class="row"><button class="bt p" id="mOk">Guardar mi cajita</button></div>
  <p class="mut sm" style="margin-top:12px">Se puede jugar máximo 2 veces por persona. Al continuar autorizas a Leeds Kid's a guardar tu número y a escribirte por WhatsApp sobre tu regalo y sus promociones.</p>`);
  const tel=$('#mTel'),err=$('#mErr'),ok=$('#mOk');if(reg&&reg.tel)tel.value=reg.tel;try{tel.focus({preventScroll:true})}catch(_){}
  const ir=async()=>{const v=tel.value.replace(/\D/g,'').replace(/^57(?=3\d{9}$)/,'');if(!/^3\d{9}$/.test(v)){err.hidden=false;err.textContent='Escribe tu número de WhatsApp: 10 dígitos, empieza por 3.';return}
   ok.disabled=true;ok.textContent='Guardando…';let d=null;try{d=await api('caja',{tel:v,dev:dev()})}catch(_){}
   if(!d||(d.error&&!d.fin)){ok.disabled=false;ok.textContent='Guardar mi cajita';err.hidden=false;err.textContent=d&&d.error?d.error:'No pudimos guardar tu cajita. Revisa tu conexión e intenta otra vez.';return}
   if(d.fin){st={j:st.j,c:[],fin:1};ls(KM,st);quitar();pinta();openSheet(`<h2 id="shT">¡Gracias por jugar!</h2><p>${esc(d.error||'Ya jugaste tus 2 veces.')}</p><div class="row"><button class="bt p" id="mC">Ver el catálogo</button></div>`);$('#mC').onclick=()=>openDir('cat');return}
   dif=(d.ahora||Date.now())-Date.now();caja={tok:d.tok,n:d.n,pct:d.pct||0,vence:d.vence||0,usada:!!d.usada};ls(KC,caja);quitar();pinta();lista()};
  ok.onclick=ir;tel.onkeydown=e=>{if(e.key==='Enter')ir()}}
 function lista(){const v=viva();
  openSheet(`<h2 id="shT">🎁 ${v?`Tu regalo: ${caja.pct}% de descuento`:'¡Tu cajita ya es tuya!'}</h2>
  ${v?`<p>Te quedan <b>${reloj()}</b> minutos para pagar con tu descuento en leedskids.com.co.</p>`:`<ol class="mpas"><li>Entra a una tienda y elige tus prendas.</li><li>Agrégalas al carrito y toca <b>Continuar en leedskids.com.co</b>.</li><li>Allá, en tu carrito, abre tu cajita y descubre tu descuento.</li></ol>
  <p class="note">⏳ Ábrela cuando ya tengas tu pedido listo: desde que la abres tienes pocos minutos para pagar.${caja&&caja.n>=2?' Esta es tu segunda y última cajita: trae 10% de descuento.':''}</p>`}
  <div class="row"><button class="bt p" id="mA">Ir a Conjuntos</button><button class="bt" id="mB">Ir a Camisetas</button></div>${cart.length?'<div class="row" style="margin-top:10px"><button class="bt" id="mK">Ver mi carrito</button></div>':''}`);
  const ir=id=>()=>{closeSheet();const s=SHOPS.find(s=>s.id===id);if(s)goShop(s)};$('#mA').onclick=ir('infantiles');$('#mB').onclick=ir('urbana');const k=$('#mK');if(k)k.onclick=openCart}

 async function init(){
  const s=document.createElement('style');s.textContent=`#mon{position:fixed;z-index:6;left:max(12px,env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 62px);display:flex;align-items:center;gap:7px;min-height:34px;padding:5px 13px 5px 9px;border-radius:999px;border:1px solid #ffd34d;background:#1a1405e6;color:#fff;font:600 14px Outfit,sans-serif;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 4px 18px #0006}
#mon[hidden]{display:none}#mon span{font-size:17px}#mon b{color:#ffd34d}#mon small{font-weight:400;font-size:12px;color:#e8dcb5}#mon i{display:inline-block;font-style:normal;color:#ffd34d;font-size:13px}
#mon.ok{border-color:var(--ok);background:#06180fe6}#mon.ok b{color:var(--ok)}
.mlab{display:block;font-size:14px;margin-top:14px}.mlab input{display:block;width:100%;margin-top:6px;min-height:50px;border-radius:14px;border:1px solid var(--line);background:#ffffff12;color:#fff;font:600 19px Outfit,sans-serif;padding:8px 14px;letter-spacing:.04em}
.mau{display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:13px;line-height:1.4}.mau input{width:22px;height:22px;flex:none;margin:0}
.mpas{margin:12px 0 0;padding-left:22px}.mpas li{margin:6px 0}
#intro .promo{margin:16px 0 0;padding:12px 14px;border-radius:14px;border:1px solid #ffd34d88;background:#ffd34d1c;color:#fff;font-size:15px}#intro .promo b{color:#ffd34d}#intro .promo small{display:block;margin-top:3px;color:#e8dcb5;font-size:13px}`;document.head.appendChild(s);
  chip=document.createElement('button');chip.id='mon';chip.hidden=true;chip.setAttribute('aria-label','Juego de las monedas');document.body.appendChild(chip);
  chip.onclick=()=>{if(modal||!playing)return;if(falta())pedir();else if(caja)lista();else if(on&&st.c.length>=N)ganar();else toast(`Busca las monedas doradas: te faltan ${N-st.c.length}. Míralas en el mapa.`)};
  try{info=await api('estado')}catch(_){return}
  if(!info||!info.activo)return;
  if(caja){try{const d=await api('ver',{tok:caja.tok});
    if(d._s===404||d._s===400){caja=null;ls(KC,null)}
    else if(!d.error){dif=d.ahora-Date.now();Object.assign(caja,{n:d.n,pct:d.pct||0,vence:d.vence||0,usada:!!d.usada});
     if(d.usada||d.vencida){caja=null;ls(KC,null);st=d.quedan>0?{j:d.n+1,c:[]}:{j:d.n,c:[],fin:1};ls(KM,st)}else ls(KC,caja)}}catch(_){}}
  if(!caja&&!st.fin){if(reg&&reg.t||st.c.length)construir();const b=$('#intro .box p');
   if(b)b.insertAdjacentHTML('afterend',`<div class="promo">🪙 <b>Encuentra las 5 monedas doradas</b> escondidas en la ciudad y gana una cajita sorpresa con <b>10% a 50% de descuento</b> en tu compra.${on?'':' <b>Al entrar te pedimos tus datos para habilitar el juego.</b>'}${info.q50>0&&st.j<2?`<small>Quedan ${info.q50} ${info.q50===1?'premio':'premios'} del 50%. Solo se puede jugar 2 veces.</small>`:''}</div>`);
   if(st.c.length>=N&&playing)setTimeout(ganar,600)}
  pinta()}
 return{init,mapa,q:()=>caja?'&lk_caja='+caja.tok:'',
  nota:()=>viva()?`<p class="note">🎁 Tu regalo de ${caja.pct}% se aplica al pagar en leedskids.com.co. Te quedan ${reloj()} minutos.</p>`:caja?'<p class="note">🎁 Tienes una cajita sorpresa: ábrela en el carrito de leedskids.com.co y descubre tu descuento.</p>':'',
  get coins(){return coins},get st(){return st},get caja(){return caja},falta,pedir,tomar,ganar}})();


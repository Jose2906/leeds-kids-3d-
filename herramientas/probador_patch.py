import sys
src,dst,commit=sys.argv[1],sys.argv[2],sys.argv[3]
s=open(src,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    assert s.count(old)==count,(old[:80],s.count(old))
    s=s.replace(old,new)

CSS=r"""/* probador con IA: el muñeco con el conjunto puesto (frente y espalda) */
#prob{position:fixed;inset:0;z-index:45;display:none;flex-direction:column;background:radial-gradient(120% 75% at 50% 32%,#1f2d44 0%,#0d1118 58%,#06080b 100%);color:var(--ink);overscroll-behavior:contain}
#prob.on{display:flex;animation:pin .28s ease}
@keyframes pin{from{opacity:0;transform:scale(1.015)}}
#prob .top{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 16px 4px}
#prob .top .brand{font-size:11px}
#prob .top .tl{font-size:12px;color:var(--mut)}
#prob .x{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:#ffffff12;color:var(--ink);font-size:19px;display:grid;place-items:center}
#prob .body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}
#prob .ph{position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;padding:4px 12px 0;touch-action:pan-y}
#prob .pwrap{flex:1 1 0;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;perspective:1400px}
#prob .stage{position:relative;height:100%;aspect-ratio:2/3;max-width:100%;border-radius:26px;overflow:hidden;background:#ebecee;box-shadow:0 26px 70px #000c,0 0 0 1px #ffffff1c;transition:transform .2s ease-in;cursor:pointer}
#prob .stage.turn{transform:rotateY(90deg)}
#prob .stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:opacity .25s}
#prob .vw{min-height:46px;flex:0 0 auto;margin-top:10px;display:flex;gap:4px;padding:4px;border-radius:999px;background:#0d1118d0;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
#prob .vw button{min-height:38px;padding:0 16px;border-radius:999px;border:0;background:none;color:#cfd5de;font-weight:600;font-size:14px}
#prob .vw button.on{background:var(--ac);color:#06111b}
#prob .nav{position:absolute;z-index:3;top:50%;transform:translateY(-50%);width:46px;height:46px;border-radius:50%;border:1px solid var(--line);background:#0d1118c0;color:#fff;font-size:26px;line-height:1;display:grid;place-items:center;padding-bottom:3px}
#prob .nav.l{left:max(8px,calc(50% - 31vh - 64px))}#prob .nav.r{right:max(8px,calc(50% - 31vh - 64px))}
#prob .info{flex:0 0 auto;max-height:39vh;max-height:39svh;overflow:auto;padding:10px 16px calc(14px + env(safe-area-inset-bottom))}
#prob .info .tag{margin-top:0}
#prob .info h2{margin:4px 0 2px;font-size:20px}
#prob .hint{font-size:12px;color:var(--mut);margin-top:6px}
@media (max-width:899px){#prob .info .price b{font-size:22px}#prob .vw button{min-height:36px}#prob .vw{margin-top:8px;min-height:44px}}
#toast{z-index:60}
#prob .strip{position:relative;display:flex;gap:8px;overflow-x:auto;padding:12px 2px 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#prob .strip::-webkit-scrollbar{display:none}
#prob .strip button{flex:0 0 auto;width:54px;height:80px;border-radius:12px;border:2px solid transparent;padding:0;overflow:hidden;background:#ebecee}
#prob .strip button img{width:100%;height:100%;object-fit:cover;display:block;transform:scale(1.8);transform-origin:50% 50%}
#prob .strip button.on{border-color:var(--ac)}
@media (min-width:900px){#prob .body{flex-direction:row;align-items:stretch}#prob .ph{flex:1 1 auto;padding:8px 24px 28px}#prob .info{flex:0 0 400px;max-height:none;align-self:center;padding:24px 32px 24px 8px}#prob .strip{flex-wrap:wrap;overflow:visible}#prob .nav.l{left:max(12px,calc(50% - 33vh - 70px))}#prob .nav.r{right:max(12px,calc(50% - 33vh - 70px))}}
@media (prefers-reduced-motion:reduce){#prob .stage{transition:none}#prob.on{animation:none}}
/* bienvenida */"""
rep("/* bienvenida */",CSS)

rep('<div id="zoom" role="dialog" aria-label="Foto ampliada"><img alt=""></div>',
    '<div id="zoom" role="dialog" aria-label="Foto ampliada"><img alt=""></div>\n<div id="prob" role="dialog" aria-modal="true" aria-label="Probador de Leeds Kids"></div>')

# botón Probador en la barra superior
rep('''  <button class="tb" id="bDay"''','''  <button class="tb" id="bProb" aria-label="Probador: mira al muñeco con cada conjunto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 4.5 6.5 6 11l2-1v10h8V10l2 1 1.5-4.5L15 4c-.6 1.3-1.7 2-3 2s-2.4-.7-3-2Z"/></svg><span class="lb">Probador</span></button>
  <button class="tb" id="bDay"''')

# tecla Escape y flechas dentro del probador
rep("""addEventListener('keydown',e=>{if($('#zoom').classList.contains('on')){if(e.code==='Escape'||e.code==='Enter'||e.code==='Space'){closeZoom();e.preventDefault()}return}""",
    """addEventListener('keydown',e=>{if($('#zoom').classList.contains('on')){if(e.code==='Escape'||e.code==='Enter'||e.code==='Space'){closeZoom();e.preventDefault()}return}
 if($('#prob').classList.contains('on')){if(e.code==='Escape')closeProb();else if(e.code==='ArrowRight'){probStep(1);e.preventDefault()}else if(e.code==='ArrowLeft'){probStep(-1);e.preventDefault()}return}""")

# botón de la ficha del producto
rep("""<button class="bt" id="try">${worn?'Quitar del avatar':'Probar en mi avatar'}</button>""",
    """<button class="bt" id="try">${PIA_FRENTE.includes(p.id)?'Probar en el muñeco':(worn?'Quitar del avatar':'Probar en mi avatar')}</button>""")
rep("""$('#try').onclick=()=>{if(wearing===p){""","""$('#try').onclick=()=>{if(PIA_FRENTE.includes(p.id)){openProb(p);return}if(wearing===p){""")
rep("""$('#bCart').onclick=()=>{if(playing)openCart()};""","""$('#bCart').onclick=()=>{if(playing)openCart()};$('#bProb').onclick=()=>{if(playing)openProb(wearing&&PIA_FRENTE.includes(wearing.id)?wearing:PIA_LIST()[0])};""")

JS=r"""/* ---------- Probador con IA ----------
   Fotos del muñeco con cada conjunto puesto (frente y espalda), hechas con IA a partir de las fotos de la tienda.
   Conjunto nuevo: sube <id>_frente.webp (y <id>_espalda.webp si tiene foto de espalda) a probador_ia/conjuntos
   en GitHub y agrega el id en las listas de abajo. */
const PIA='https://cdn.jsdelivr.net/gh/Jose2906/leeds-kids-3d-@__COMMIT__/probador_ia/conjuntos/';
const PIA_FRENTE=['everyday','human','yankees','lds','brilliant','staywild','airjumping','chasers','minecraft','anton','nyclassic','dbzkame','amazingspider','yup','nyc'];
const PIA_ESPALDA=['everyday','human','lds','brilliant','staywild','airjumping','chasers','minecraft','anton','dbzkame','amazingspider'];
const PIA_LIST=()=>CATALOGO.filter(p=>PIA_FRENTE.includes(p.id));
const piaSrc=(id,v)=>PIA+id+(v?'_espalda':'_frente')+'.webp';
const PIC={};function piaPre(id){[0,1].forEach(v=>{if(v&&!PIA_ESPALDA.includes(id))return;const k=id+v;if(PIC[k])return;const i=new Image();i.decoding='async';i.src=piaSrc(id,v);PIC[k]=i})}
let PB=null;
function openProb(p){if(!p)return;if(!PIA_FRENTE.includes(p.id)){openProd(p);return}
 if($('#sheet').classList.contains('on'))closeSheet();
 const z=$('#prob'),L=PIA_LIST();
 z.innerHTML=`<div class="top"><div><div class="brand">PROBADOR · LEEDS KIDS</div><div class="tl">Así le queda cada conjunto</div></div><button class="x" id="pbx" aria-label="Cerrar probador">✕</button></div>
 <div class="body"><div class="ph" id="pph"><button class="nav l" id="pbl" aria-label="Conjunto anterior">‹</button><div class="pwrap"><div class="stage" id="pst" role="button" tabindex="0" aria-label="Girar el muñeco"><img id="pbi" alt=""></div></div><div class="vw" id="pbv"><button data-v="0" class="on">Frente</button><button data-v="1">Espalda</button></div><button class="nav r" id="pbr" aria-label="Conjunto siguiente">›</button></div>
 <div class="info"><div id="pbd"></div><div class="strip" id="pbs">${L.map(q=>`<button data-p="${q.id}" aria-label="${esc(q.nombre)}"><img loading="lazy" src="${piaSrc(q.id,0)}" alt=""></button>`).join('')}</div></div></div>`;
 z.classList.add('on');modal=true;document.body.classList.add('modal');for(const k in K)K[k]=false;JX=JY=0;$('#knob').style.transform='';if(document.pointerLockElement)document.exitPointerLock();
 $('#pbx').onclick=closeProb;$('#pbl').onclick=()=>probStep(-1);$('#pbr').onclick=()=>probStep(1);
 $('#pbv').onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(b)probView(+b.dataset.v)};
 const st=$('#pst');st.onclick=()=>probView(PB.v?0:1);st.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();st.onclick()}};
 $('#pbs').onclick=e=>{const b=e.target.closest('button');if(b)probShow(PRODS[b.dataset.p])};
 const ph=$('#pph');let sx=null,sy=0;
 ph.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY},{passive:true});
 ph.addEventListener('touchend',e=>{if(sx===null)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3){probStep(dx<0?1:-1);st.dataset.sw=1;setTimeout(()=>delete st.dataset.sw,350)}},{passive:true});
 st.addEventListener('click',e=>{if(st.dataset.sw)e.stopImmediatePropagation()},true);
 probShow(p);setTimeout(()=>{try{$('#pbx').focus({preventScroll:true})}catch(_){}},60)}
function closeProb(){$('#prob').classList.remove('on');modal=false;document.body.classList.remove('modal');PB=null;cv.focus({preventScroll:true})}
function probStep(d){if(!PB)return;const L=PIA_LIST(),i=L.indexOf(PB.p);probShow(L[(i+d+L.length)%L.length])}
function probView(v){if(!PB||v===PB.v)return;if(v&&!PIA_ESPALDA.includes(PB.p.id)){toast('Este conjunto aún no tiene vista de espalda');return}
 const st=$('#pst'),im=$('#pbi'),p=PB.p;PB.v=v;[...$('#pbv').children].forEach(b=>b.classList.toggle('on',+b.dataset.v===v));
 st.classList.add('turn');setTimeout(()=>{if(!PB||PB.p!==p)return;im.src=piaSrc(p.id,v);im.alt=p.nombre+(v?' puesto en el muñeco, de espaldas':' puesto en el muñeco, de frente');st.classList.remove('turn')},200)}
function probShow(p){if(!p)return;const first=!PB;PB={p,v:0,sel:null};const im=$('#pbi'),L=PIA_LIST(),i=L.indexOf(p);
 im.style.opacity=first?1:0;im.onload=()=>im.style.opacity=1;im.onerror=()=>{im.style.opacity=1;toast('No pudimos cargar la imagen. Revisa tu conexión.')};
 im.src=piaSrc(p.id,0);im.alt=p.nombre+' puesto en el muñeco, de frente';$('#pst').classList.remove('turn');
 const back=PIA_ESPALDA.includes(p.id),vw=$('#pbv');vw.style.visibility=back?'':'hidden';[...vw.children].forEach(b=>b.classList.toggle('on',b.dataset.v==='0'));
 [L[(i+1)%L.length],L[(i-1+L.length)%L.length],p].forEach(q=>piaPre(q.id));
 const sp=$('#pbs');[...sp.children].forEach(b=>{const on=b.dataset.p===p.id;b.classList.toggle('on',on);if(on&&sp.scrollWidth>sp.clientWidth)sp.scrollTo({left:b.offsetLeft-sp.clientWidth/2+b.offsetWidth/2,behavior:first?'auto':'smooth'})});$('#prob .info').scrollTop=0;
 const disc=p.antes>p.precio?Math.round((1-p.precio/p.antes)*100):0;
 $('#pbd').innerHTML=`<div class="tag">${esc(p.tipo)} · ${i+1} de ${L.length}</div><h2>${esc(p.nombre)}</h2>
 <div class="price"><b>${fmt(p.precio)}</b>${p.antes>p.precio?`<s>${fmt(p.antes)}</s>`:''}${disc?` <span class="sm" style="color:var(--ok);font-weight:600">-${disc}%</span>`:''}</div>
 <div class="hint">${back?'Toca el muñeco para verlo de frente o de espaldas.':'Vista de espalda próximamente.'} Desliza o usa las flechas para ver otro conjunto.</div>
 <div class="lbl">Elige una talla</div><div class="chips" id="pbz">${p.tallas.map(s=>`<button data-s="${s}" aria-pressed="false">${s}</button>`).join('')}</div>
 <div id="pba"></div>`;
 probActs();
 $('#pbz').onclick=e=>{const b=e.target.closest('button');if(!b||!PB)return;PB.sel=b.dataset.s;[...$('#pbz').children].forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});probActs()}}
function probActs(){const a=$('#pba'),p=PB.p,sel=PB.sel;
 a.innerHTML=`<div class="row"><button class="bt p" id="pbAdd">${sel?'Agregar al carrito · Talla '+sel:'Elige una talla'}</button><button class="bt" id="pbDet">Ver fotos del producto</button></div>`;
 $('#pbDet').onclick=()=>{closeProb();openProd(p)};
 $('#pbAdd').onclick=()=>{if(!PB.sel){const c=$('#pbz');c.classList.remove('need');void c.offsetWidth;c.classList.add('need');toast('Primero elige una talla');return}
  if(!addToCart(p,PB.sel))return;
  a.innerHTML=`<div class="okm">✓ Agregado al carrito: ${esc(p.nombre)} · Talla ${PB.sel}</div><div class="row"><button class="bt" id="pbMore">Seguir probando</button><button class="bt p" id="pbCart">Ver carrito (${cartCount()})</button></div>`;
  $('#pbMore').onclick=()=>probStep(1);$('#pbCart').onclick=()=>{closeProb();openCart()}}}
function teleport("""
rep("function teleport(",JS.replace('__COMMIT__',commit))
open(dst,'w',encoding='utf-8').write(s)
print('ok',len(s))

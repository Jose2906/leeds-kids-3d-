# pub.html (la ciudad publicada) -> real.html (con el probador 360° del niño realista)
import sys,json,re
S=sys.argv[2]; H=sys.argv[1]   # uso: ciudad_real.py HASH CARPETA/  (CARPETA con ciu/pub.html = ciudad publicada y av/ids.json)
s=open(S+'ciu/pub.html').read(); ids=json.load(open(S+'av/ids.json'))
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
rep("const piaSrc=(id,v)=>PIA+id+(v?'_espalda':'_frente')+'.webp';","""const piaSrc=(id,v)=>PIA+id+(v?'_espalda':'_frente')+'.webp';
/* Probador 360° con el niño realista (probador_real/pr.js). Se descarga solo cuando alguien lo abre. */
const LKR_H=['cdn','fastly'],LKR_R='.jsdelivr.net/gh/Jose2906/leeds-kids-3d-@%s/probador_real/pr.js',LKR_IDS=%s;
let LKR_P=null,LKR_NO=false;const lkrLoad=()=>LKR_P||(LKR_P=new Promise((ok,no)=>{let i=0;(function go(){const e=document.createElement('script');e.src='https://'+LKR_H[i]+LKR_R;e.onload=()=>window.LKR?ok():no();e.onerror=()=>{e.remove();if(++i<LKR_H.length)go();else{LKR_P=null;no()}};document.head.appendChild(e)})()}));
const tieneProb=p=>!!p&&((!LKR_NO&&LKR_IDS.includes(p.id))||PIA_FRENTE.includes(p.id));
function openReal(p){if($('#sheet').classList.contains('on'))closeSheet();
 modal=true;document.body.classList.add('modal');for(const k in K)K[k]=false;JX=JY=0;$('#knob').style.transform='';if(document.pointerLockElement)document.exitPointerLock();toast('Abriendo el probador 360°…');
 const fin=()=>{modal=false;document.body.classList.remove('modal');if(!running){running=true;last=performance.now();requestAnimationFrame(loop)}cv.focus({preventScroll:true})};
 lkrLoad().then(()=>{const items=CATALOGO.filter(q=>LKR_IDS.includes(q.id)).map(q=>({id:q.id,nombre:q.nombre,precio:q.precio,antes:q.antes,tallas:q.tallas}));
  const ok=window.LKR.open({items,id:p.id,onAdd:(id,t)=>addToCart(PRODS[id],t),onClose:fin,onFail:()=>{LKR_NO=true;window.LKR.close();openProb(p)}});
  if(ok)running=false;else{fin();openProd(p)}}).catch(()=>{fin();if(PIA_FRENTE.includes(p.id)){LKR_NO=true;openProb(p);LKR_NO=false}else{openProd(p);toast('No se pudo abrir el probador. Revisa tu conexión e inténtalo de nuevo')}})}"""%(H,json.dumps(ids,separators=(',',':'))))
rep("if(!PIA_FRENTE.includes(p.id)){openProd(p);return}","if(!LKR_NO&&LKR_IDS.includes(p.id)){openReal(p);return}if(!PIA_FRENTE.includes(p.id)){openProd(p);return}")
rep("${PIA_FRENTE.includes(p.id)?'<button class=\"bt\" id=\"try\">","${tieneProb(p)?'<button class=\"bt\" id=\"try\">")
rep("const q=wearing&&PIA_FRENTE.includes(wearing.id)?wearing:((o.all||o.list).find(p=>PIA_FRENTE.includes(p.id))||PIA_LIST()[0]);openProb(q)","const q=tieneProb(wearing)?wearing:((o.all||o.list).find(tieneProb)||CATALOGO.find(tieneProb));openProb(q)")
rep("openProb(wearing&&PIA_FRENTE.includes(wearing.id)?wearing:PIA_LIST()[0])","openProb(tieneProb(wearing)?wearing:CATALOGO.find(tieneProb))")
open(S+'ciu/real.html','w').write(s); print(len(s))

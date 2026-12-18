import sys
src,dst,commit=sys.argv[1],sys.argv[2],sys.argv[3]
s=open(src,encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(old[:90],s.count(old)); s=s.replace(old,new)
# guardar los materiales del muñeco y su textura original
rep("const m=o.material;m.roughness=.78;m.metalness=0;gaShader(m)}});",
    "const m=o.material;m.roughness=.78;m.metalness=0;gaShader(m);(GA.mats||(GA.mats=[])).push(m);GA.base=m.map}});")
# ponerle al muñeco la textura con el conjunto pintado (imágenes IA) cuando exista
rep("function gaDress(p){const U=GA.U;if(!U)return;const tk=++GA.tok;if(!p){U.uOn.value=0;return}",
"""function gaSetMap(t){(GA.mats||[]).forEach(m=>{m.map=t;m.needsUpdate=true})}
function gaDress(p){const U=GA.U;if(!U)return;const tk=++GA.tok;if(GA.base)gaSetMap(GA.base);if(!p){U.uOn.value=0;return}
 if(PIA_TEX.includes(p.id)){U.uOn.value=0;new THREE.TextureLoader().load(AVT_IA+p.id+'.jpg',t=>{if(tk!==GA.tok)return;t.flipY=false;t.encoding=THREE.sRGBEncoding;t.anisotropy=ANI;gaSetMap(t)},undefined,()=>toast('No pudimos cargar la prenda. Revisa tu conexión.'));return}""")
# lista de conjuntos con textura lista
rep("const PIA_LIST=()=>",f"""/* Conjuntos que el muñeco de la ciudad ya puede ponerse (textura pintada desde las imágenes IA, carpeta avatar/ropa_ia) */
const AVT_IA='https://cdn.jsdelivr.net/gh/Jose2906/leeds-kids-3d-@{commit}/avatar/ropa_ia/';
const PIA_TEX=['everyday'];
const PIA_LIST=()=>""")
# ficha del producto: si el muñeco puede ponérselo, el botón lo viste; el probador queda como segundo botón
rep("""<button class="bt" id="try">${PIA_FRENTE.includes(p.id)?'Probar en el muñeco':(worn?'Quitar del avatar':'Probar en mi avatar')}</button>""",
    """<button class="bt" id="try">${PIA_TEX.includes(p.id)?(worn?'Quitar del muñeco':'Ponérselo al muñeco'):PIA_FRENTE.includes(p.id)?'Probar en el muñeco':(worn?'Quitar del avatar':'Probar en mi avatar')}</button>${PIA_TEX.includes(p.id)?'<button class="bt" id="try2">Ver en el probador</button>':''}""")
rep("""$('#try').onclick=()=>{if(PIA_FRENTE.includes(p.id)){openProb(p);return}if(wearing===p){""",
    """if($('#try2'))$('#try2').onclick=()=>openProb(p);
 $('#try').onclick=()=>{if(PIA_FRENTE.includes(p.id)&&!PIA_TEX.includes(p.id)){openProb(p);return}if(wearing===p){""")
# en el probador: botón para ponérselo al muñeco
rep("""a.innerHTML=`<div class="row"><button class="bt p" id="pbAdd">${sel?'Agregar al carrito · Talla '+sel:'Elige una talla'}</button><button class="bt" id="pbDet">Ver fotos del producto</button></div>`;""",
    """a.innerHTML=`<div class="row"><button class="bt p" id="pbAdd">${sel?'Agregar al carrito · Talla '+sel:'Elige una talla'}</button><button class="bt" id="pbDet">Ver fotos del producto</button></div>${PIA_TEX.includes(p.id)?'<div class="row"><button class="bt" id="pbWear">Ponérselo al muñeco y pasear</button></div>':''}`;
 if($('#pbWear'))$('#pbWear').onclick=()=>{closeProb();startFit(p)};""")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))

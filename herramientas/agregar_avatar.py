"""Toma el HTML original de Ciudad Leeds y le agrega el avatar 3D (GLB) de Leeds Kids.
Uso: python3 patch.py ENTRADA.html SALIDA.html URL_BASE_AVATAR URL_GLTFLOADER
"""
import sys

entrada, salida, AVB, GLTF = sys.argv[1:5]
src = open(entrada, encoding="utf-8").read()


def rep(a, b):
    global src
    n = src.count(a)
    assert n == 1, f"esperaba 1 coincidencia y hay {n}: {a[:70]!r}"
    src = src.replace(a, b)


# 1) Cargador de modelos GLB, misma versión r128 de Three.js que ya usa la ciudad
three_tag = next(t for t in [
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',
    '<script src="three.min.js"></script>'] if t in src)
rep(three_tag, three_tag + f'\n<script src="{GLTF}"></script>')

# 2) El avatar nuevo: se carga, reemplaza al muñeco de figuras y anima según la velocidad
GA_CODE = r"""
/* ---------- Avatar 3D de Leeds Kids (modelo GLB con animaciones de Mixamo) ----------
   Cuando el modelo termina de cargar reemplaza al muñeco de figuras. Si no carga (sin internet, bloqueado),
   se queda el muñeco de siempre y todo sigue funcionando.
   Animaciones del archivo: Idle (quieto), Walking, Running y Jump.
   Ropa: ropa_mapa.png dice, para cada punto de la textura del avatar, si es camiseta (frente/espalda/manga) o short
   y qué punto de la foto del producto le corresponde. Así "Probar prenda" usa las mismas fotos de la tienda. */
const AVB='__AVB__';
const AVATAR={url:AVB+'leeds_avatar.glb',mapa:AVB+'ropa_mapa.png',alto:1.62,vw:3.4,vr:7.5};
const GA={ok:false,mix:null,A:{},cur:'',air:false,U:null,tok:0};
function gaPlay(n,f){if(GA.cur===n)return;const a=GA.A[n];if(!a)return;a.reset();a.setEffectiveWeight(1);a.fadeIn(f);a.play();const o=GA.A[GA.cur];if(o)o.fadeOut(f);GA.cur=n}
function gaAnim(dt,spd,air){
 if(air){if(!GA.air)gaPlay('Jump',.12)}
 else if(spd<.3)gaPlay('Idle',.3);else if(spd>5.6)gaPlay('Running',.2);else gaPlay('Walking',.2);
 GA.air=air;const w=GA.A.Walking,r=GA.A.Running;
 if(w)w.timeScale=Math.min(1.6,Math.max(.7,spd/AVATAR.vw));if(r)r.timeScale=Math.min(1.5,Math.max(.9,spd/AVATAR.vr));
 GA.mix.update(dt);
 const T=GA.arm;if(T){T.L.quaternion.multiply(T.qL);T.R.quaternion.multiply(T.qR);T.L2.quaternion.multiply(T.q2L);T.R2.quaternion.multiply(T.q2R);T.L3.quaternion.multiply(T.q3L);T.R3.quaternion.multiply(T.q3R)}}
function gaShader(m){
 const U=GA.U={uOn:{value:0},uMap:{value:null},uF:{value:null},uB:{value:null},uS:{value:null},uHasB:{value:0},
  uCF:{value:new THREE.Vector4()},uCB:{value:new THREE.Vector4()},uCS:{value:new THREE.Vector4()},
  uSl:{value:new THREE.Color()},uSh:{value:new THREE.Color()},uTe:{value:new THREE.Color()}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.fragmentShader=s.fragmentShader.replace('#include <map_pars_fragment>',`#include <map_pars_fragment>
uniform float uOn,uHasB;uniform sampler2D uMap,uF,uB,uS;uniform vec4 uCF,uCB,uCS;uniform vec3 uSl,uSh,uTe;
vec3 lkS(sampler2D t,vec4 c,vec2 q){return sRGBToLinear(texture2D(t,vec2(c.x+q.x*c.z,1.-(c.y+q.y*c.w)))).rgb;}
bool lkBg(vec3 c){float lo=min(c.r,min(c.g,c.b));return lo>.8&&max(c.r,max(c.g,c.b))-lo<.08;}`)
  .replace('#include <map_fragment>',`#include <map_fragment>
 if(uOn>.5){vec4 k=texture2D(uMap,vUv);float r=floor(k.b*255./40.+.5),sh=k.a*255./200.;vec3 c=diffuseColor.rgb;
  if(r==1.){c=lkS(uF,uCF,k.rg);if(lkBg(c))c=uTe;c*=sh;}
  else if(r==2.){c=uHasB>.5?lkS(uB,uCB,k.rg):uTe;if(lkBg(c))c=uTe;c*=sh;}
  else if(r==3.){c=uSl*sh;}
  else if(r==4.){c=lkS(uS,uCS,k.rg);float lo=min(c.r,min(c.g,c.b)),hi=max(c.r,max(c.g,c.b)),ls=dot(uSh,vec3(.33));if(lkBg(c)||(ls<.35&&lo>.35&&hi-lo<.12))c=uSh;}
  else if(r==5.){c=uSh;}
  diffuseColor.rgb=c;}`)};
 m.needsUpdate=true}
function gaImgTex(im){const t=new THREE.Texture(im);t.anisotropy=ANI;t.needsUpdate=true;return t}
function gaColorTex(col){const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,2,2);return new THREE.CanvasTexture(c)}
function gaDress(p){const U=GA.U;if(!U)return;const tk=++GA.tok;if(!p){U.uOn.value=0;return}
 const Z=ZONA;U.uCF.value.fromArray(Z.camFrente);U.uCB.value.fromArray(Z.camEspalda);U.uCS.value.set(Z.short[0]+.025,Z.short[1]+.012,Z.short[2]-.05,Z.short[3]-.03);
 Promise.all([ldImg(imgURL(p.foto)),ldImg(imgURL(p.fotoEspalda)).catch(()=>null)]).then(([f,b])=>{if(tk!==GA.tok)return;
  U.uF.value=gaImgTex(f);U.uS.value=U.uF.value;U.uB.value=b?gaImgTex(b):U.uF.value;U.uHasB.value=b?1:0;
  U.uSl.value.set(avgC(f,Z.manga)).convertSRGBToLinear();U.uSh.value.set(avgC(f,Z.colorShort)).convertSRGBToLinear();U.uTe.value.set(avgC(f,Z.tela)).convertSRGBToLinear();
  U.uOn.value=1},()=>{if(tk!==GA.tok)return;/* sin foto: colores del producto */
  const ft=gaColorTex(p.arriba);U.uF.value=ft;U.uB.value=ft;U.uHasB.value=0;U.uCS.value.set(0,0,1,1);
  U.uSl.value.set(p.arriba).convertSRGBToLinear();U.uTe.value.copy(U.uSl.value);U.uSh.value.set(p.abajo).convertSRGBToLinear();
  U.uS.value=gaColorTex(p.abajo);U.uOn.value=1})}
if(THREE.GLTFLoader){const mapT=new THREE.TextureLoader().load(AVATAR.mapa,t=>{t.flipY=false;t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true});mapT.flipY=false;
 new THREE.GLTFLoader().load(AVATAR.url,g=>{const root=g.scene;
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;const m=o.material;m.roughness=.78;m.metalness=0;gaShader(m)}});
  GA.U.uMap.value=mapT;
  root.updateMatrixWorld(true);const bb=new THREE.Box3(),v=new THREE.Vector3();root.traverse(o=>{if(o.isSkinnedMesh){const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i+=23){v.fromBufferAttribute(pa,i);o.boneTransform(i,v);bb.expandByPoint(v.applyMatrix4(o.matrixWorld))}}});const h=bb.max.y-bb.min.y||1,k=AVATAR.alto/h;
  root.scale.setScalar(k);root.position.y=-bb.min.y*k;
  GA.mix=new THREE.AnimationMixer(root);
  g.animations.forEach(c=>{if(c.name==='Jump')c.tracks=c.tracks.filter(t=>!/Hips\.position$/.test(t.name));
   const a=GA.mix.clipAction(c);if(c.name==='Jump'){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true}GA.A[c.name]=a});
  {const b=n=>root.getObjectByName('mixamorig'+n),A=window.LK_ARMTEST||{ax:'z',a:-.28,f:1.3},ax=new THREE.Vector3(A.ax==='x'?1:0,A.ax==='y'?1:0,A.ax==='z'?1:0);
  const Y=new THREE.Vector3(0,1,0),Q=(v,a)=>new THREE.Quaternion().setFromAxisAngle(v,a);
  if(b('LeftArm')&&b('RightArm')&&b('LeftForeArm')&&b('LeftHand'))GA.arm={L:b('LeftArm'),R:b('RightArm'),qL:Q(ax,A.a),qR:Q(ax,-A.a),
   L2:b('LeftForeArm'),R2:b('RightForeArm'),q2L:Q(Y,A.f||0),q2R:Q(Y,-(A.f||0)),L3:b('LeftHand'),R3:b('RightHand'),q3L:Q(Y,A.h||0),q3R:Q(Y,-(A.h||0))}}
  hero.add(root);rig.visible=false;GA.root=root;GA.ok=true;gaPlay('Idle',0);if(wearing)gaDress(wearing);
  window.LK_AVATAR='ok';window.LKGA=GA},undefined,e=>{console.warn('No se pudo cargar el avatar 3D',e);window.LK_AVATAR='error'})}
"""
GA_CODE = GA_CODE.replace("__AVB__", AVB)

rep('let ph=0,AW=0;\nfunction heroAnim(dt,spd,air,t){',
    'let ph=0,AW=0;' + GA_CODE + 'function heroAnim(dt,spd,air,t){if(GA.ok){gaAnim(dt,spd,air);return}')

# 3) Probar prenda también viste al avatar nuevo
rep(" if(p)wearFor(p).then(w=>{if(wearing===p)wearMats(w)},()=>{})}",
    " if(p)wearFor(p).then(w=>{if(wearing===p)wearMats(w)},()=>{});gaDress(p)}")

# 4) La tela simulada del muñeco viejo no se calcula si está el avatar nuevo
rep("step(dt,t){if(!wearing||dt<=0)return;", "step(dt,t){if(!wearing||dt<=0||GA.ok)return;")

open(salida, "w", encoding="utf-8").write(src)
print("listo", salida, len(src))

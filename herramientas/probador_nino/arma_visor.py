# Arma la carpeta del probador con el niño nuevo: malla, forma, cabeza y el visor (pr.js adaptado).
import json,base64,numpy as np,os,shutil,sys
from PIL import Image
F='/tmp/claude-0/s/165325991321/scratchpad/fal3d/'; REPO='/home/user/leeds-kids-3d-/'; OUT=sys.argv[1] if len(sys.argv)>1 else F+'nino/web/probador_nino/'
os.makedirs(OUT+'piel',exist_ok=True)
J=json.load(open(F+'web/probador360/avatar.json')); raw=base64.b64decode(J['d']); v=J['v']; ni=J['i']
pos=np.frombuffer(raw,np.uint16,v*3,0); uv=np.frombuffer(raw,np.uint16,v*2,v*6); ns=np.frombuffer(raw,np.int8,v*5,v*10).reshape(v,5)
off=v*15; off+=off&1; idx=np.frombuffer(raw,np.uint16,ni,off)
nn=np.zeros((v,4),np.int8); nn[:,:3]=ns[:,:3]
b=lambda a:base64.b64encode(a.tobytes()).decode()
json.dump({'v':v,'n':ni,'lo':J['lo'],'hi':J['hi'],'g':[],'head':[0,0],'u':b(uv),'i':b(idx),'nn':b(nn)},open(OUT+'malla.json','w'),separators=(',',':'))
json.dump({'p':b(pos)},open(OUT+'forma.json','w'),separators=(',',':'))
A=Image.open(F+'web/probador360/base.webp').convert('RGB'); A.crop((2048,0,4096,2048)).resize((1536,1536),Image.LANCZOS).save(OUT+'cabeza.webp',quality=88,method=6)
shutil.copy(REPO+'probador_real/room.jpg',OUT+'room.jpg')
s=open(REPO+'probador_real/pr.js').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
rep("/* Leeds Kids · Probador 360° con niño realista en 3D.","/* Leeds Kids · Probador 360° con el niño 3D realista (figura nueva).")
rep("La figura (malla.json + forma.json) es la misma para todas. */","La figura (malla.json + forma.json) y la cabeza (cabeza.webp) son las mismas para todas. */")
# sombreador: la ropa pintada va en la mitad izquierda del mapa (cuerpo) y la cabeza en una textura aparte
rep("uniform sampler2D uK0,uK1;uniform float uMix,uFl,uA;uniform vec2 uHd;","uniform sampler2D uK0,uK1,uHT;uniform float uMix,uFl,uA;")
rep("vec3 skin(sampler2D t){vec3 c=texture(t,T).rgb;if(T.y<uHd.x){float s=smoothstep(.86,.97,abs(sin(uA)));if(s>0.)c=mix(c,texture(t,T+vec2(uHd.y,0.)).rgb,s);}return c;}",
    "vec3 skin(sampler2D t){vec2 q=vec2(T.x*2.,T.y);return mix(texture(t,q).rgb,texture(uHT,q-vec2(1.,0.)).rgb,step(.5,T.x));}")
rep("gl.uniform1f(u.uMix,mixK);gl.uniform2fv(u.uHd,mesh.hd);","gl.uniform1f(u.uMix,mixK);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,headT);gl.uniform1i(u.uHT,2);")
# normales: vienen en el archivo (la figura nueva no está hecha de rejillas)
rep(" const F=[[0,0,0],[0,0,0]];for(let i=0;i<j.v;i+=5)"," if(j.nn)n.set(new Int8Array(b64(j.nn).buffer,0,j.v*4));\n const F=[[0,0,0],[0,0,0]];for(let i=0;i<j.v;i+=5)")
rep("let pM,pF,pQ,quad,fb,fbT,fbD,FW=0,FH=0;","let pM,pF,pQ,quad,fb,fbT,fbD,FW=0,FH=0,headT=null;")
rep("for(const[i,o]of kits){if(kits.size<=3)break;","for(const[i,o]of kits){if(kits.size<=(innerWidth<700?2:3))break;")
rep("const step=p=>p.then(v=>(say(Math.round(++n/3*90)),v));","const step=p=>p.then(v=>(say(Math.round(++n/4*90)),v));")
rep("const[j,f]=[await step(J),await step(F)];mesh=buildMesh(j,f);","const HT=texOf('cabeza.webp');const[j,f]=[await step(J),await step(F)];mesh=buildMesh(j,f);headT=await step(HT);")
open(OUT+'pr.js','w').write(s); print('pr.js',len(s),'malla',os.path.getsize(OUT+'malla.json'),'forma',os.path.getsize(OUT+'forma.json'),'cabeza',os.path.getsize(OUT+'cabeza.webp'))

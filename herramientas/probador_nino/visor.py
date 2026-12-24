# pr.js nuevo: la ropa se proyecta directa sobre el niño (sin pasar por el mapa del cuerpo), así las letras no se parten.
import json
S='/tmp/claude-0/s/165325991321/scratchpad/fal3d/'; M=json.load(open(S+'hd/medidas.json')); s=open(S+'nino/web/probador_nino/pr.js').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
v=lambda a:'vec3(%s)'%','.join('%.5f'%x for x in a)
rep("Cada prenda usa piel/ID.webp (la ropa pintada sobre el niño). La figura (malla.json + forma.json) y la cabeza (cabeza.webp) son las mismas para todas. */",
"Cada prenda es una hoja piel/ID.webp: camiseta de frente y de espalda, mangas y pantaloneta, planas y nítidas; el sombreador las proyecta sobre el niño.\n   La figura (malla.json + forma.json), la cabeza, el cuerpo (piel y sombras de la tela) y zonas.png (qué parte es tela) son las mismas para todas. */")
rep("out vec3 R,W;out vec2 T;void main(){vec3 p=mix(uLo,uHi,a);T=b;","out vec3 R,W,Q;out float N;out vec2 T,S;void main(){vec3 p=mix(uLo,uHi,a);T=b;Q=p;S=p.xy+e*.03;N=c.z;")
rep("precision highp float;in vec3 R,W;in vec2 T;out vec4 o;uniform sampler2D uK0,uK1,uHT;","precision highp float;in vec3 R,W,Q;in float N;in vec2 T,S;out vec4 o;uniform sampler2D uK0,uK1,uHT,uBT,uZT;")
i=s.index("vec3 skin(sampler2D t){"); j=s.index("\n",i)
m0,m1=M['m0'],M['m1']
s=s[:i]+"""/* hoja: 1536×1696 · fila 1: frente y espalda (768×1216) · fila 2: mangas y pantaloneta (384×448 c/u) */
vec3 pz(sampler2D t,vec2 u,vec4 b){u=clamp(u,.008,.992);return texture(t,(b.xy+u*b.zw)/vec2(1536.,1696.)).rgb;}
vec3 manga(sampler2D t,vec3 c,vec3 a,vec3 e,vec3 f,vec2 l,float sg,float x0){vec3 q=Q-c;float h=atan(dot(q,f),dot(q,e))/6.2832;vec2 u=clamp(vec2(.5-sg*h,(dot(q,a)-l.x)/(l.y-l.x)),.01,.99);return textureLod(t,(vec2(x0,1216.)+u*vec2(384.,448.))/vec2(1536.,1696.),clamp(log2(length(fwidth(Q))*1800.),0.,3.)).rgb;}
vec3 tela(sampler2D t,vec3 z,float fr){vec2 u=vec2(S.x/.30+.5,(.935-S.y)/.475),b=vec2(1.-u.x,u.y);
 vec3 c=mix(pz(t,b,vec4(768.,0.,768.,1216.)),pz(t,u,vec4(0.,0.,768.,1216.)),fr);
 vec3 m=Q.x>0.?manga(t,%s,%s,%s,%s,vec2(%.4f,%.4f),1.,384.):manga(t,%s,%s,%s,%s,vec2(%.4f,%.4f),-1.,0.);
 c=mix(c,m,step(z.g,z.b)*smoothstep(.096,.106,abs(Q.x)));
 float ha=texture(t,vec2(.75,.991)).g*.0255;if(ha>.0006){float hz=Q.z+.025,hf=fwidth(Q.z)+1e-5;c=mix(c,texture(t,vec2(.25,.991)).rgb,clamp((ha-abs(hz))/hf+.5,0.,1.)*step(.84,Q.y)*smoothstep(.058,.061,abs(Q.x)));}
 vec2 s=vec2(S.x/.30+.5,(.52-S.y)/.25);vec3 p=mix(pz(t,vec2(1.-s.x,s.y),vec4(1152.,1216.,384.,448.)),pz(t,s,vec4(768.,1216.,384.,448.)),fr);
 return mix(c,p,max(smoothstep(.35,.65,z.r),step(Q.y,.4745)));}
float gW=0.;
vec3 skin(){vec2 q=vec2(T.x*2.,T.y);vec3 B=texture(uBT,q).rgb,z=texture(uZT,q).rgb;if(Q.y>.30&&Q.y<.472&&abs(Q.x)<.08){z=vec3(1.,0.,0.);}if(Q.y<.476){float e=exp(-Q.x*Q.x/.0011)*smoothstep(.30,.40,Q.y),y=Q.y,p=(.985-.055*e-.30*exp(-max(0.4761-y,0.)/.011)+.014*sin(Q.x*62.+y*9.+Q.z*40.))*(1.-.16*exp(-pow((y-0.2975)/.0016,2.)));B=mix(B,vec3(.9*p),smoothstep(.3,.7,z.r));}float zw=smoothstep(.3,.6,max(z.r,max(z.g,z.b))),gx=max(B.r,max(B.g,B.b))-min(B.r,min(B.g,B.b)),w=max(zw,smoothstep(.13,.07,gx)*smoothstep(.45,.6,B.g)*step(.275,Q.y)*step(Q.y,.925)),fr=smoothstep(-.012,.012,Q.z-mix(.004,-.026,smoothstep(.80,.87,Q.y))+N*.02);
 vec3 c=tela(uK1,z,fr);if(uMix<1.)c=mix(tela(uK0,z,fr),c,smoothstep(0.,1.,uMix));
 gW=w*step(T.x,.5);float s=mix(max(B.g/.9,.95),B.g/.9,zw);c=c*s+vec3(.05)*max(0.,s-.93)*(1.-c);
 return mix(mix(B,c,w),texture(uHT,q-vec2(1.,0.)).rgb,step(.5,T.x));}"""%(v(m1['c']),v(m1['a']),v(m1['o']),v(m1['f']),m1['lo'],m1['hi'],v(m0['c']),v(m0['a']),v(m0['o']),v(m0['f']),m0['lo'],m0['hi'])+s[j:]
rep("vec3 c=mix(skin(uK0),skin(uK1),smoothstep(0.,1.,uMix));c=pow(c,vec3(2.2));","vec3 c=skin();c=pow(c,vec3(2.2));")
rep("gl.uniform1i(u.uHT,2);","gl.uniform1i(u.uHT,2);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,cuerT);gl.uniform1i(u.uBT,3);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,zonT);gl.uniform1i(u.uZT,4);")
rep("FW=0,FH=0,headT=null;","FW=0,FH=0,headT=null,cuerT=null,zonT=null;")
rep("const HT=texOf('cabeza.webp');","const HT=texOf('cabeza.webp'),CT=texOf('cuerpo.webp'),ZT=texOf('zonas.png');")
rep("headT=await step(HT);","headT=await step(HT);cuerT=await CT;zonT=await ZT;")
rep("gl.TEXTURE_MAX_ANISOTROPY_EXT" if False else "x.TEXTURE_MAX_ANISOTROPY_EXT,4","x.TEXTURE_MAX_ANISOTROPY_EXT,8")
rep('L+=vec3(.95,.45,1.25)*e*max(0.,-r.x)*.85+vec3(.5,.5,1.45)*e*max(0.,r.x)*.75;','L+=(vec3(.95,.45,1.25)*e*max(0.,-r.x)*.85+vec3(.5,.5,1.45)*e*max(0.,r.x)*.75)*(1.-.72*gW);L*=1.-.055*gW;')
rep('pow(1.-nv,4.)*.12;','pow(1.-nv,4.)*.12*(1.-.7*gW);')
rep('if(dot(r,V)<0.)r=-r;','if(dot(r,V)<0.)r=-r;if(gW>0.&&Q.y<.4745){float cx=.056*smoothstep(.45,.37,Q.y)*clamp(Q.x*30.,-1.,1.),c0=cos(uA),s0=sin(uA);vec3 k=normalize(vec3(Q.x-cx,.012,(Q.z+.005)*1.15));r=normalize(mix(r,vec3(k.x*c0+k.z*s0,k.y,-k.x*s0+k.z*c0),.85*gW));}')
rep('layout(location=2)in vec3 c;uniform vec3 uLo','layout(location=2)in vec3 c;layout(location=3)in vec2 e;uniform vec3 uLo')
rep(" gl.bindVertexArray(null);return{vao,n:j.n"," if(L){buf(gl.ARRAY_BUFFER,b64(L.d));gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.BYTE,true,4,0)}\n gl.bindVertexArray(null);return{vao,n:j.n")
rep("function buildMesh(j,f){","function buildMesh(j,f,L){")
rep("F=traeJ('forma.json'),","F=traeJ('forma.json'),LI=traeJ('lisa.json').catch(()=>null),")
rep('mesh=buildMesh(j,f);','mesh=buildMesh(j,f,await LI);')
open(S+'hd/web/probador_nino/pr.js','w').write(s); print(len(s))

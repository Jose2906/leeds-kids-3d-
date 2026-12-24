# Ajustes por prenda: rayas, cuellos, puños y estampados tenues que hay que cuidar a mano. Colores en RGB.
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
_rx=[.0,.05,.06,.08,.10,.12,.14]; _ry=[.925,.912,.902,.890,.8795,.862,.820]
ridge=lambda X:np.interp(np.abs(X),_rx,_ry)
W,HH=768,1216
_X=((np.arange(W)+.5)/W-.5)*.30; _Y=.935-(np.arange(HH)+.5)/HH*.475; _X,_Y=np.meshgrid(_X,_Y)
def lado(A,s): return A[:HH,:W] if s=='f' else A[:HH,W:2*W][:,::-1]     # siempre en coordenadas del niño (X)
def pon(A,s,m,col): t=lado(A,s); m=np.clip(m,0,1)[...,None]; t[:]=t*(1-m)+np.array(col[::-1],np.float32)*m
px=.30/W
def linea(P,g):
    """máscara de una curva suave por los puntos P=(X,Y), grosor g; simétrica"""
    from scipy.interpolate import PchipInterpolator
    P=np.array(P,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; q=np.linspace(0,t[-1],400); c=np.c_[PchipInterpolator(t,P[:,0])(q),PchipInterpolator(t,P[:,1])(q)]; m=np.zeros((HH*2,W*2),np.uint8)
    for sg in(1,-1): cv2.polylines(m,[np.round(np.c_[(sg*c[:,0]/.30+.5)*W*2,(.935-c[:,1])/.475*HH*2]*16).astype(np.int32)],False,255,max(1,int(round(g/px*2))),cv2.LINE_AA,4)
    return cv2.resize(m,(W,HH),interpolation=cv2.INTER_AREA)/255.
ab=lambda d,g:np.clip((g-np.abs(d))/px+.5,0,1)
def hombro(col,g):
    """vivo del hombro: lo dibuja el visor en 3D (color y ancho van en la última fila de la hoja)"""
    def f(A,F): A[1664:,:768]=np.array(col[::-1],np.float32); A[1664:,768:]=g/.0255*255
    return f
def curva(P,g,col,lados='fb'): return lambda A,F:[pon(A,s,linea(P,g),col) for s in lados]
def arco(col,g,rx,ry,y0,lados='f'):
    f=np.linspace(0,1.35,40); P=np.c_[rx*np.sin(f),y0-ry*np.cos(f)]; return curva(P,g,col,lados)
def cuello(A,col):
    pon(A,'f',np.clip((1-np.sqrt((_X/.068)**2+(np.minimum(_Y-.902,0)/.044)**2))*.05/px+.5,0,1),col); pon(A,'b',np.clip((1-np.sqrt((_X/.066)**2+(np.minimum(_Y-.915,0)/.019)**2))*.03/px+.5,0,1),col)
def dobla(col,Y0,g): return lambda A,F:[pon(A,s,ab(_Y-Y0,g),col) for s in 'fb']
def varios(*fs):
    def f(A,F): [q(A,F) for q in fs]
    return f
# mangas: th = ángulo (0 = hacia afuera, + hacia el frente), t = 0 hombro → 1 puño
def M(*fs):
    def f(o,F,sg,th,t,k):
        for q in fs: o=q(o,F,sg,th,t)
        return o
    return f
def _mez(o,F,a,col): a=np.clip(a,0,1)[...,None]; return o*(1-a)+(np.array(col[::-1],np.float32)-F)*a
def aro(t0,t1,col): return lambda o,F,sg,th,t:_mez(o,F,np.minimum((t-t0)*448+.5,(t1-t)*448+.5),col)
def franja(w,col,t0=0,t1=1.1,c=0): return lambda o,F,sg,th,t:_mez(o,F,np.clip((w-np.abs(th-c))*61+.5,0,1)*(t>=t0)*(t<=t1),col)
def _fuente(n,z):
    import glob; p=[q for q in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if q.endswith(n)]; return ImageFont.truetype(p[0],z)
def dibujo(im,ancho,alto,t0,th0=0):
    """pega un dibujo RGBA en la manga: ancho en radianes, alto en t, centrado en (th0,t0)"""
    A=np.array(im).astype(np.float32); A[...,:3]*=A[...,3:]/255
    def f(o,F,sg,th,t):
        x=(-sg*(th-th0)/ancho+.5)*A.shape[1]; y=((t-t0)/alto+.5)*A.shape[0]; s=max(A.shape[1]/(ancho/6.2832*384),1); B=cv2.GaussianBlur(A,(0,0),.4*s) if s>1.2 else A
        r=cv2.remap(B,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); a=r[...,3:]/255; return o*(1-a)+(r[...,2::-1]-F*a)
    return f
def texto(s,fu,z,col,gira=90,sep=0):
    f=_fuente(fu,z); w=int(sum(f.getlength(c)+sep for c in s))+40; im=Image.new('RGBA',(w,int(z*1.25)),(*col,0)); d=ImageDraw.Draw(im); x=20
    for c in s: d.text((x,int(z*.05)),c,font=f,fill=(*col,255)); x+=f.getlength(c)+sep
    return im.crop(im.getbbox()).rotate(gira,expand=True)
def estrella(z=400):
    im=Image.new('RGBA',(z,z),(255,255,255,0)); d=ImageDraw.Draw(im)
    for r,c in((.5,(255,255,255,255)),(.40,(15,15,15,255))): d.polygon([(z/2+z*(r if i%2==0 else r*.42)*np.sin(i*np.pi/5),z*.53-z*(r if i%2==0 else r*.42)*np.cos(i*np.pi/5)) for i in range(10)],fill=c)
    return im
ROJO=(186,8,10); GRANATE=(150,10,14); BL=(240,240,238); I='inv-pmx'
def racing(A,F):
    c=np.interp(_Y,[.68,.70,.75,.80,.85,.885,.93],[.128,.118,.102,.092,.088,.089,.092]); pon(A,'f',np.clip((np.abs(_X)-c)/px+.5,0,1)*(_Y>.68),GRANATE)
def rac_m(o,F,sg,th,t): return _mez(o,F,np.clip((th-.35)*61+.5,0,1)*np.clip((.34-.10*np.abs(th-1.5)-t)*448+.5,0,1),GRANATE)
def lados_short(col,g=.0013,x=.100):
    def f(A,P):
        X=((np.arange(384)+.5)/384-.5)*.30; m=np.clip((g-np.abs(np.abs(X)-x))/(.30/384)+.5,0,1)[None,:,None]; A[1216:1664,768:1152]=A[1216:1664,768:1152]*(1-m)+np.array(col[::-1],np.float32)*m
    return f
def patron(A,P):
    q=cv2.resize(A[330:330+640,110:110+768-220],(384,448),interpolation=cv2.INTER_AREA); A[1216:1664,768:1152]=q; A[1216:1664,1152:]=q[:,::-1][::-1] if False else np.roll(q,190,0)
def rita_m(o,F,sg,th,t,k):
    if sg<0: return o
    c=np.load('/tmp/claude-0/s/165325991321/scratchpad/fal3d/hd/can/rita.npz')['cr'][180:620,840:1100].max(-1).astype(np.float32); a=np.clip((120-c)/70,0,1)
    m=np.zeros(c.shape,np.uint8); cv2.fillPoly(m,[(np.array([(35,100),(35,370),(105,640),(185,915),(300,960),(568,960),(568,100)])*[260/568,440/960]).astype(np.int32)],1); a=cv2.resize(a*m,None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC); a=np.clip((a-.5)*2.5+.5,0,1)
    im=np.zeros(a.shape+(4,),np.uint8); im[...,:3]=16; im[...,3]=a*255; R=cv2.getRotationMatrix2D((390,660),-22,1); im=cv2.warpAffine(im,R,(780,1320)); return dibujo(im,2.5,1.0,.52,.62)(o,F,sg,th,t)
TEN=dict(alto=13,l=dict(t0=2.5,t1=7))
CONF={
 I+'cb98kqwca5':dict(libre=1,f=dict(caja=[(.088,.045,.803,1.066)],no=[(.28,.0,.66,.108)],bb=(.09,.05,.82,1.065),hmax=.368,alto=16,ero=3,l=dict(gris=85,t0=3,t1=8,tolL=7,tolc=4))),
 I+'cg8d27vh81':dict(f=dict(caja=[(.22,.05,.78,.34)]),b=dict(caja=[(.18,.12,.83,.87)],ero=5,l=dict(sombra=.2,tolL=14,tolc=7))),
 I+'dmr7c2xly3':dict(b=dict(caja=[(.14,.72,.50,.96)],alto=40),f=dict(no=[(.36,.0,.64,.165)],caja=[(.27,.14,.74,.80)],alto=14,l=dict(t0=4,t1=9))),
 I+'hxbmmz2st3':dict(f=dict(caja=[(.22,.14,.84,.90)],ero=3)),
 I+'hxk1ownk2a':dict(cuello=ROJO,f=dict(caja=[(.40,.14,.82,.44),(.20,.36,.44,.60),(.54,.50,.80,.76)],l=dict(sombra=(.4,.0,.745))),b=dict(caja=[(.20,.09,.82,.80)],no=[(.17,.5,.225,.7),(.79,.45,.83,.7)]),m=dict(puno=(ROJO,.87))),
 I+'hxn91kdnfp':dict(f=dict(caja=[(.36,.26,.78,.66)],alto=18,l=dict(t0=5,t1=11)),b=dict(caja=[(.195,.10,.825,.78)],alto=14,l=dict(t0=5,t1=11)),m=dict(pinta=M(franja(.09,(112,84,50),.05,1)),puno=((112,84,50),.88))),
 I+'hyaz2f38ne':dict(f=dict(caja=[(.26,.18,.76,.50)],l=dict(sombra=(.8,.29,.72))),b=dict(l=dict(sombra=(.8,.27,.73)),caja=[(.14,.10,.88,.985)],ero=3,bb=(.17,.12,.85,.97))),
 I+'hydgbax6g6':dict(f=dict(caja=[(.20,.13,.80,.90)],no=[(.72,.1,.9,.255),(.752,.25,.9,.95),(.3,.0,.515,.17)]),b=dict(caja=[(.20,.09,.82,.94)],no=[(.735,.05,.95,.30),(.765,.3,.95,.62),(.1,.05,.235,.30)])),
 I+'hyg7q3rmu8':dict(cuello=(20,20,20),f=dict(caja=[(.30,.17,.74,.38)],alto=16,l=dict(t0=3,t1=8)),b=dict(caja=[(.18,.12,.80,.66)],alto=16,l=dict(t0=3,t1=8)),p=dict(alto=14,caja=[(.02,.60,.455,.95),(.52,.60,.96,.95)],l=dict(t0=5,t1=10)),
   m=dict(pinta=M(franja(.62,(18,18,18),.10,.92),dibujo(texto('LEEDS  LEEDS','LiberationSans-BoldItalic.ttf',120,(245,245,245),-90),.62,.74,.51)))),
 I+'hyvyindcgo':dict(p=dict(caja=[(.70,.27,.94,.985)]),f=dict(caja=[(.25,.215,.75,.48)]),b=None,extra=varios(hombro((38,36,36),.0017),curva([(.107,.735),(.099,.64),(.092,.55),(.090,.476)],.0024,(38,36,36))),m=dict(pinta=M(franja(.05,(38,36,36),0,.92)))),
 I+'hyxp4gs2eo':dict(f=dict(caja=[(.27,.15,.76,.50)]),m=dict(foto='fb'),p=dict(caja=[(.03,.212,.485,.93)],alto=60,l=dict(sombra=.6))),
 I+'hzynxgujb0':dict(f=dict(caja=[(.15,.13,.88,.97)],alto=10,ero=15,l=dict(t0=3,t1=7),pos=(0,.700,2.35)),b=dict(caja=[(.12,.06,.88,.96)],alto=10,ero=15,l=dict(t0=3,t1=7),pos=(0,.700,2.35)),m=dict(foto='b',l=dict(t0=4,t1=9,alto=12)),extrap=patron,p=dict(caja=[])),
 I+'w0etrr8nwo':dict(f=dict(caja=[(.20,.06,.80,.36)],no=[(.36,.0,.64,.115)],tope=.868),b=dict(caja=[(.25,.35,.745,.62)]),extra=varios(arco(BL,.0016,.066,.066,.920),arco(BL,.0016,.056,.018,.912,'b'),dobla(BL,.489,.0014)),m=dict(pinta=M(aro(.90,.918,BL)))),
 I+'w7ygm03j1b':dict(f=dict(caja=[(.25,.16,.80,.60)])),
 'magical':dict(f=dict(caja=[(.48,.12,.80,.48)],l=dict(gris=85)),b=dict(caja=[(.22,.10,.78,.83)]),extra=hombro(GRANATE,.0017),m=dict(pinta=M(franja(.05,GRANATE,0,.92))),extrap=lados_short(BL)),
 'racing':dict(f=dict(caja=[(.31,.17,.695,.50)],mx=.070),extra=varios(racing,hombro(GRANATE,.0017)),m=dict(pinta=M(rac_m,franja(.05,GRANATE,0,.92)))),
 'cruces':dict(f=dict(caja=[(.2,.18,.80,.64)],alto=30),b=dict(caja=[(.36,.1,.84,.92)],alto=30)),
 'rita':dict(f=dict(caja=[(.13,.17,.95,.985)],bb=(.17,.2,.88,.97),ero=3),m=dict(pinta=rita_m)),
 'leedsstyle':dict(f=dict(caja=[(.24,.18,.78,.34)]),extra=curva([(.121,.745),(.105,.715),(.097,.67),(.092,.60),(.090,.476)],.0021,BL)),
 'colombia':dict(f=[dict(caja=[(.28,.18,.72,.48)]),dict(caja=[(.08,-.05,.29,.29)],ero=5,pos=(-.079,.842,2.75)),dict(caja=[(.71,-.05,.92,.29)],ero=5,pos=(.079,.842,2.75))],b=dict(caja=[(.2,.08,.82,.885)])),
 'neverlookback':dict(f=dict(caja=[(.55,.18,.86,.52)]),b=dict(caja=[(.2,.12,.84,.92)])),
 'candidate':dict(f=dict(caja=[(.22,.12,.80,.90)],alto=34),b=dict(caja=[(.22,.10,.82,.92)],alto=34),m=dict(foto='fb')),
 'legendathletics':dict(f=dict(caja=[(.30,.25,.72,.50)],mx=.080),extra=varios(curva([(.050,.900),(.070,.850),(.080,.78),(.083,.70),(.092,.655),(.121,.632)],.0018,BL),arco(BL,.0013,.061,.058,.922),arco(BL,.0013,.066,.066,.922),arco(BL,.0013,.056,.018,.914,'b')),m=dict(pinta=M(franja(.05,BL,0,.85,.35),franja(.05,BL,0,.85,-.35)))),
 'favoriteseason':dict(f=dict(caja=[(.21,.15,.79,.90)],alto=24,l=dict(t0=6,t1=14)),b=dict(caja=[(.23,.3,.78,.72)],alto=24),p=dict(alto=26),m=dict(pinta=M(aro(.50,.54,BL),aro(.56,.69,(112,150,198)),aro(.71,.75,BL)))),
 'california95':dict(tela=(226,216,196),short=(226,216,196),f=dict(caja=[(.385,.15,.63,.212),(.235,.245,.785,.82)],alto=13,l=dict(t0=3,t1=7,tolL=12,tolc=6,sig=20)),b=dict(caja=[(.2,.18,.82,.58)],alto=13,l=dict(t0=3,t1=7,tolL=12,tolc=6,sig=20)),p=dict(alto=13,l=dict(t0=3,t1=7,tolL=12,tolc=6,sig=20)),m=dict(pinta=M(dibujo(texto('95','LiberationSans-Bold.ttf',220,(252,252,250),0),1.75,.46,.52)))),
 'passion99':dict(f=dict(caja=[(.2,.18,.82,.76)],alto=40,l=dict(sombra=.25)),b=dict(caja=[(.2,.10,.84,.84)],l=dict(sombra=.2))),
 'usaraiders':dict(f=dict(caja=[(.16,.2,.82,.76)],l=dict(sombra=.35)),b=dict(caja=[(.17,.10,.82,.92)],l=dict(sombra=.35))),
 'championships32':dict(f=dict(caja=[(.215,.15,.80,.80)],l=dict(sombra=(.8,.2,.73))),b=None,m=dict(pinta=M(aro(.46,.54,(250,250,250)),aro(.57,.65,(18,18,18)),dibujo(estrella(),1.75,.50,.54)))),
 'mondayfriday':dict(cuello=(222,12,14),f=dict(caja=[(.3,.17,.76,.40)]),b=dict(caja=[(.23,.10,.81,.76)]),m=dict(puno=((222,12,14),.88))),
 'hollywood':dict(f=dict(caja=[(.32,.2,.72,.46)],alto=9,l=dict(t0=2.5,t1=6)),b=dict(caja=[(.26,.08,.78,.88)],alto=7,l=dict(t0=2,t1=5))),
 'artinprogress':dict(f=dict(caja=[(.3,.22,.7,.58)],alto=14,l=dict(t0=4,t1=9)),b=dict(caja=[(.18,.1,.84,.88)],alto=26)),
 'kidsclub':dict(f=dict(caja=[(.28,.22,.72,.60)],alto=12,l=dict(t0=4,t1=8)),b=dict(caja=[(.15,.06,.84,.95)],alto=12,l=dict(t0=4,t1=8))),
 'timetoeat':dict(f=dict(caja=[(.16,.10,.88,.92)],ero=3)),
 'hellosmile':dict(f=dict(caja=[(.15,.04,.85,.60)],alto=8,l=dict(t0=2,t1=5),pos=(0,.777,2.35)),b=dict(caja=[(.12,.03,.88,.60)],alto=8,l=dict(t0=2,t1=5),pos=(0,.777,2.35)),m=dict(foto='fb',l=dict(t0=2,t1=5,alto=8))),
 'clubmoney':dict(f=dict(caja=[(.27,.12,.75,.62)]),b=dict(caja=[(.25,.08,.75,.84)]),m=dict(pinta=M(aro(.90,.96,(28,34,52))))),
 I+'dktdyxztpi':dict(f=dict(caja=[(.22,.12,.80,.76)]),b=dict(caja=[(.24,.18,.78,.66)])),
 I+'cgggk2wowz':dict(f=dict(caja=[(.26,.18,.76,.36),(.24,.36,.50,.80)])),
 I+'hxeq1p4s39':dict(f=dict(caja=[(.22,.16,.82,.64)])),
 I+'hxiwef6hmr':dict(f=dict(caja=[(.22,.12,.84,.84)])),
 'hopeclub':dict(f=dict(caja=[(.36,.2,.66,.46)]),b=dict(caja=[(.2,.12,.86,.88)])),
 'paristokyo':dict(f=dict(caja=[(.34,.2,.68,.50)]),b=dict(caja=[(.2,.10,.80,.92)],l=dict(sombra=.4))),
 'bulldogs':dict(f=dict(caja=[(.2,.14,.84,.76)]),b=dict(caja=[(.2,.10,.84,.92)])),
 'dbzkame':dict(f=dict(caja=[(.3,.16,.72,.50)]),b=dict(caja=[(.22,.1,.84,.92)])),
 'human':dict(f=[dict(caja=[(.50,.24,.82,.40)],alto=20,l=dict(gris=250,t0=4,t1=9)),dict(caja=[(.18,.50,.74,.90)],alto=9,l=dict(t0=3,t1=6))],b=dict(caja=[(.22,.22,.85,.56),(.15,.56,.76,.90)],alto=9,l=dict(t0=3,t1=6)),extra=hombro((196,10,12),.0100),m=dict(pinta=M(franja(.34,(196,10,12))))),
 'airjumping':dict(f=dict(caja=[(.34,.16,.80,.74)],alto=12,l=dict(t0=4,t1=8)),b=dict(caja=[(.13,.13,.74,.82)],alto=12,l=dict(t0=4,t1=8))),
 'yup':dict(cuello=(88,88,88),f=dict(caja=[(.2,.18,.765,.52)],alto=40),m=dict(pinta=M(dibujo(texto('NY','LiberationSerif-Bold.ttf',200,(16,16,16),-90,14),1.5,.50,.60)))),
}

# logos de la pantaloneta: recuadros exactos (el resto de la foto es sombra de la camiseta y no se usa)
_P={I+'hxbmmz2st3':[(.065,.70,.296,.905),(.605,.785,.94,.915)],I+'hxeq1p4s39':[(.597,.763,.91,.905)],I+'hxiwef6hmr':[(.795,.505,.945,.945)],I+'hxk1ownk2a':[(.127,.69,.331,.867),(.616,.785,.93,.915)],
 I+'hxn91kdnfp':[(.616,.64,.895,.90)],I+'hyaz2f38ne':[(.567,.774,.94,.943)],I+'hydgbax6g6':[(.589,.543,.923,.932)],I+'hyvyindcgo':[(.822,.27,.95,.94)],I+'w7ygm03j1b':[(.638,.49,.937,.877)],
 'magical':[(.075,.782,.388,.904),(.80,.768,.905,.89)],'racing':[(.589,.70,.907,.912)],'cruces':[(.075,.592,.306,.885),(.828,.488,.937,.863)],'rita':[(.613,.597,.92,.888)],'favoriteseason':[(.63,.779,.91,.907)],
 'california95':[(.692,.662,.965,.929)],'passion99':[(.62,.698,.91,.907)],'usaraiders':[(.66,.76,.942,.934)],'championships32':[(.703,.733,.926,.904)],'human':[(.597,.725,.95,.896)],'airjumping':[(.70,.426,.931,.931)],
 'dbzkame':[(.63,.524,.915,.926)],'yup':[(.741,.497,.931,.91)]}
_A={'california95':14,'airjumping':14,'favoriteseason':22,'cruces':26,I+'hydgbax6g6':26}
for k,b in _P.items(): p=CONF.setdefault(k,{}).setdefault('p',{}); p['caja']=b; p['alto']=_A.get(k,30)
CONF['cruces']['p']['l']=dict(sombra=.75)

# manchas de la foto que se borran a mano (coordenadas de la hoja del frente a 400 de ancho)
def _borra(*rects,elipse=None):
    def g():
        import numpy as np,cv2
        y,x=np.mgrid[0:1216,0:768].astype(np.float32)/1.92; m=np.zeros((1216,768),np.float32)
        for a in rects: m[(x>a[0])&(x<a[2])&(y>a[1])&(y<a[3])]=1
        if elipse: m[((x-elipse[0])/elipse[2])**2+((y-elipse[1])/elipse[3])**2<1]=1
        return cv2.GaussianBlur(m,(0,0),1.2)
    return g
CONF['inv-pmxw0etrr8nwo']['borra']=_borra((0,0,82,640),(0,158,101,640),(314,0,400,640),(302,130,400,640),(0,202,400,640),elipse=(200,60,84,83))
CONF['airjumping']['borra']=_borra((189,150,205,222),(302,0,400,196),(315,0,400,640),(0,396,400,640))
CONF['yup']['borra']=_borra((319,0,400,640)); CONF['airjumping']['p']['solo_claro']=True

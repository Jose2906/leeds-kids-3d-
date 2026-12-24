# Hoja de ropa de cada prenda: camiseta frente/espalda, mangas y pantaloneta, planas y a máxima calidad.
import numpy as np,cv2,sys,os
from scipy import ndimage as ndi
from PIL import Image
H='/tmp/claude-0/s/165325991321/scratchpad/fal3d/hd/'
from conf import CONF,cuello
U,M=1000,80; US,MS=800,60
cv2.setNumThreads(1)
def GB(a,s):
    if s<8: return cv2.GaussianBlur(a,(0,0),s)
    f=4 if s<20 else 8; h,w=a.shape[:2]; return cv2.resize(cv2.GaussianBlur(cv2.resize(a,(w//f,h//f),interpolation=cv2.INTER_AREA),(0,0),s/f),(w,h),interpolation=cv2.INTER_LINEAR)
ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
lab=lambda i:cv2.cvtColor(np.clip(i,0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)
def color_tela(img,val):
    px=img[val]; q=(lab(px[None])[0]//8).astype(np.int32); key=q[:,0]*1024+q[:,1]*32+q[:,2]; u,c=np.unique(key,return_counts=True); return np.median(px[key==u[c.argmax()]],0).astype(np.float32)
def limpia(I,V,F,t0=3.,t1=9.,tolL=30,tolc=13,sig=12,alto=48,claro=False,gris=0,sombra=0):
    """separa el estampado de los pliegues de la foto: devuelve diferencia limpia (se le suma a la tela lisa)"""
    I=I.astype(np.float32); D=lab(I)-lab(np.broadcast_to(F,I.shape)); ok=V&(np.abs(D[...,0])<tolL)&(np.hypot(D[...,1],D[...,2])<tolc)
    ok=cv2.erode(ok.astype(np.uint8),np.ones((3,3)))>0; f=I.copy(); bg=np.zeros_like(I); w=np.zeros(I.shape[:2],np.float32)
    for s,k in((sig,1.),(sig*3,.05),(sig*9,.002)):
        a=GB(ok.astype(np.float32),s)*k; b=GB(I*ok[...,None],s)*k; bg+=b; w+=a
    bg=np.where(w[...,None]>1e-7,bg/np.maximum(w,1e-7)[...,None],F); d=I-bg
    if F.mean()<62 and not claro: d=np.where((d.sum(-1,keepdims=True)<0)&(np.abs(d).max(-1,keepdims=True)<70),0,d)
    lados=None
    if isinstance(sombra,tuple): sombra,xa,xb=sombra; xx=(np.arange(I.shape[1])-M)/U; lados=((xx<xa)|(xx>xb))[None,:]
    if sombra:   # pliegues y sombras de la foto: mismo color de la tela, más oscuro o más claro
        a_=(d@F)/float(F@F+1); re=np.abs(d-a_[...,None]*F).max(-1); so=(re<(13 if sombra<.5 else 24))&(np.abs(a_)<sombra); so=so if lados is None else so&lados; fu=cv2.morphologyEx((~so).astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2))); d=np.where((so&~(cv2.dilate(fu,np.ones((5,5)))>0))[...,None],0,d)
    if gris:
        a=np.abs(d).max(-1); fu=cv2.dilate((a>gris).astype(np.uint8),np.ones((5,5)))>0; d=np.where(((d.max(-1)-d.min(-1)<14)&(d.sum(-1)<0)&~fu)[...,None],0,d)
    m=np.abs(cv2.GaussianBlur(d,(0,0),.7)).max(-1); g=ss((m-t0)/(t1-t0)); 
    # solo se queda lo que tiene un trazo fuerte: las sombras y arrugas de la foto se van
    mk=(m>min(8,alto*.5)).astype(np.uint8); n,l=cv2.connectedComponents(mk,connectivity=8); hay=np.bincount(l[m>alto],minlength=n)>=4; hay[0]=False; g=g*cv2.GaussianBlur((cv2.dilate(hay[l].astype(np.uint8),np.ones((3,3)))).astype(np.float32),(0,0),.8)
    return d*g[...,None],np.where(hay[l],m,0)
def tronco_mask(back,n=U+2*M):
    y,x=np.mgrid[0:n,0:n].astype(np.float32); x=(x-M)/U; y=(y-M)/U; izq=np.interp(y,[-.1,.0,.085,.534,.6,1.1],[.33,.33,.205,.180,.172,.160]); r=(x>izq)&(x<1-izq)&(y<.985)
    e=((x-.5)/.165)**2+(y/(.055 if back else .128))**2; return r&(e>1)&(y>(0.0))
SIL=None
_f=np.linspace(0,1.45,400); _E=np.concatenate([[0],np.cumsum(np.hypot(np.diff(.122*np.sin(_f)),np.diff(.086*np.cos(_f))))]); _X=.122*np.sin(_f)
def xp(X): a=np.abs(X); return np.sign(X)*(.55*a+.45*np.where(a<_X[-1],np.interp(a,_X,_E),_E[-1]+(a-_X[-1])*2))
def tile_T(k,s,cf,F):
    """dibujo del tronco (frente s='f', espalda s='b') en la hoja 768×1216"""
    W,HH=768,1216; X=((np.arange(W)+.5)/W-.5)*.30; Y=.935-(np.arange(HH)+.5)/HH*.475; X,Y=np.meshgrid(X,Y); out=np.zeros((HH,W,3),np.float32); XP=xp(X)
    z=np.load(H+'can/%s.npz'%k); kk='cr' if s=='f' else 'br'
    if kk not in z: return out,None
    I=z[kk]; V0=z[kk+'_m']>200; V0=V0|True if cf.get('libre') else V0; info=[]; its=cf.get(s,{}); its=its if isinstance(its,list) else [its]
    for c in its:
        if c is None: continue
        V=cv2.erode(V0.astype(np.uint8),cv2.getStructuringElement(2,(c.get('ero',9),)*2))>0
        T=tronco_mask(s=='b')
        if 'caja' in c:
            T=np.zeros_like(T)
            for a in c['caja']: T[int(a[1]*U+M):int(a[3]*U+M),int(a[0]*U+M):int(a[2]*U+M)]=1
        for a in c.get('no',[]): T[int(a[1]*U+M):int(a[3]*U+M),int(a[0]*U+M):int(a[2]*U+M)]=0
        d,m=limpia(I,V,F,**{'alto':c.get('alto',48),**c.get('l',{})}); S=T&V; al=cv2.GaussianBlur(S.astype(np.float32),(0,0),1.)*S; d=d*al[...,None]
        fu=(m>c.get('alto',48)*.6)&S; n,l,st,_=cv2.connectedComponentsWithStats(fu.astype(np.uint8)); fu=np.isin(l,1+np.where(st[1:,4]>=12)[0])
        if fu.sum()<60: continue
        ys,xs=np.where(fu); x0,x1=[(np.percentile(xs,p)-M)/U for p in(.03,99.97)]; y0,y1=[(np.percentile(ys,p)-M)/U for p in(.03,99.97)]
        if 'bb' in c: x0,y0,x1,y1=c['bb']
        mx=float(xp(np.float64(c.get('mx',.096)))); G=max(c.get('G',2.3),max(.5-x0,x1-.5)/mx,(y1-y0)/c.get('hmax',.375)); cx,cy=(x0+x1)/2,(y0+y1)/2; Xc=(cx-.5)/G; al2=(y1-y0)/G/2
        Yc=.922-cy/2.2; Yc=min(Yc,c.get('tope',.862 if s=='f' else .885)-al2); Yc=max(Yc,.476+.016+al2)
        if 'pos' in c: Xc,Yc,G=c['pos']
        u=(cx+(XP-Xc)*G)*U+M; v=(cy+(Yc-Y)*G)*U+M; e=G*.30*U/W; src=cv2.GaussianBlur(d,(0,0),.40*e) if e>1.15 else d
        o=cv2.remap(src,u.astype(np.float32),v.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT); out=np.where(np.abs(o).max(-1,keepdims=True)>np.abs(out).max(-1,keepdims=True),o,out); info.append(tuple(round(float(a),2) for a in(x0,y0,x1,y1,G)))
    return out,info
def manga_xy(sg,w=384,h=448):
    """punto de la prenda plana para cada punto de la manga desenrollada; sg=+1 manga del lado X>0"""
    u,v=np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h); th=(.5-u)*2*np.pi*sg; fr=th>=0; aa=np.abs(th)/np.pi; t=v; aa=np.clip(aa,0,1)
    So,To,Ap,Ti=map(np.array,((.205,.095),(.018,.47),(.176,.505),(.15,.552))); t0=.85; ox=So[0]+(To[0]-So[0])*t; oy=So[1]+(To[1]-So[1])*t; u1=np.clip(t/t0,0,1); u2=np.clip((t-t0)/(1-t0),0,1)
    ix=np.where(t<t0,So[0]+(Ap[0]-So[0])*u1,Ap[0]+(Ti[0]-Ap[0])*u2); iy=np.where(t<t0,So[1]+(Ap[1]-So[1])*u1,Ap[1]+(Ti[1]-Ap[1])*u2)
    x=(1-aa)*ox+aa*ix; y=(1-aa)*oy+aa*iy; izq=fr==(sg<0); return np.where(izq,x,1-x),y,fr,th,t
def tile_M(k,sg,cf,F):
    x,y,fr,th,t=manga_xy(sg); o=np.zeros(x.shape+(3,),np.float32); c=cf.get('m',{}); z=np.load(H+'can/%s.npz'%k)
    if c.get('foto'):
        for kk,q in(('cr',fr),('br',~fr)):
            if kk not in z or (c['foto']!='fb' and kk[0]!={'f':'c','b':'b'}[c['foto']]): continue
            V=z[kk+'_m']>200; V=cv2.erode(V.astype(np.uint8),np.ones((5,5)))>0; d,_=limpia(z[kk],V,F,**c.get('l',{'t0':6,'t1':14,'alto':30})); di,(iy,ix)=ndi.distance_transform_edt(~V,return_indices=True); d=d[iy,ix]*np.clip((c.get('borde',60)-di)/6,0,1)[...,None]
            o=np.where(q[...,None],cv2.remap(d,(x*U+M).astype(np.float32),(y*U+M).astype(np.float32),cv2.INTER_LINEAR),o)
    if 'pinta' in c: o=c['pinta'](o,F,sg,th,t,k)
    if 'puno' in c: col,t0=c['puno']; a=ss((t-t0)/.012)[...,None]; o=o*(1-a)+(np.array(col[::-1],np.float32)-F)*a
    return o
def tile_P(k,cf,F,back,w=384,h=448):
    X,Y=np.meshgrid(((np.arange(w)+.5)/w-.5)*.30,.52-(np.arange(h)+.5)/h*.25); o=np.zeros((h,w,3),np.float32); z=np.load(H+'can/%s.npz'%k)
    if 'sf' not in z or back: return o,None
    c=cf.get('p',{}); I=z['sf']; V=cv2.erode((z['sf_val']).astype(np.uint8),np.ones((3,3)))>0; G=c.get('G',4.45); y,x=np.mgrid[0:I.shape[0],0:I.shape[1]].astype(np.float32); x=(x-MS)/US; y=(y-MS)/US
    if 'caja' in c:
        Z=np.zeros_like(V)
        for a in c['caja']: Z|=(x>a[0])&(x<a[2])&(y>a[1])&(y<a[3])
    else: return o,None
    d,m=limpia(I,V&Z,F,**{'alto':c.get('alto',58),**c.get('l',{})}); d=d*(cv2.GaussianBlur((V&Z).astype(np.float32),(0,0),1)*Z)[...,None]
    if c.get('solo_claro'): d=np.where(d.sum(-1,keepdims=True)>0,np.maximum(d,0),0)
    lado=X>0; cc=np.where(lado,.755,.245); Xo=np.where(lado,c.get('xo',.0615),-.0620); u=(cc+(X-Xo)*G)*US+MS; v=(1-(Y-.284)*G)*US+MS
    e=G*.30*US/w; src=cv2.GaussianBlur(d,(0,0),.40*e) if e>1.15 else d; ok=(u-MS)/US; ok=np.where(lado,ok>.51,ok<.49)
    return cv2.remap(src,u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)*ok[...,None],None
def hoja(k):
    cf=CONF.get(k,{}); z=np.load(H+'can/%s.npz'%k); F=np.array(cf['tela'][::-1],np.float32) if 'tela' in cf else color_tela(z['cr'],cv2.erode((z['cr_m']>200).astype(np.uint8),np.ones((41,41)))>0)
    Fb=color_tela(z['br'],cv2.erode((z['br_m']>200).astype(np.uint8),np.ones((41,41)))>0) if 'br' in z else F
    P=np.array(cf['short'][::-1],np.float32) if 'short' in cf else (color_tela(z['sf'],z['sf_val']) if 'sf' in z else np.array([34,31,30],np.float32))
    A=np.zeros((1696,1536,3),np.float32); f,nf=tile_T(k,'f',cf,F); b,nb=tile_T(k,'b',cf,Fb); ex=cf.get('extra')
    if 'borra' in cf: f=f*(1-cf['borra']())[...,None]
    A[:1216,:768]=F+f; A[:1216,768:]=F+b
    if ex: ex(A,F)
    A[1216:1664,:384]=F+tile_M(k,-1,cf,F); A[1216:1664,384:768]=F+tile_M(k,1,cf,F)
    A[1216:1664,768:1152]=P+tile_P(k,cf,P,0)[0]; A[1216:1664,1152:]=P+tile_P(k,cf,P,1)[0]
    if 'extrap' in cf: cf['extrap'](A,P)
    if 'cuello' in cf: cuello(A,cf['cuello'])
    return np.clip(A,0,255).round().astype(np.uint8),nf,nb,F[::-1],P[::-1]
if __name__=='__main__':
    ids=sys.argv[1:]
    if ids[0]=='todo': ids=open(H+'../nino/ids.txt').read().strip().split(',')[int(sys.argv[2])::int(sys.argv[3])]
    for k in ids:
        A,nf,nb,F,P=hoja(k); p=H+'web/probador_nino/piel/%s.webp'%k; Image.fromarray(A[...,::-1]).save(p,quality=91,method=4); print(k,nf,nb,F.astype(int),P.astype(int),os.path.getsize(p)//1024,'KB',flush=True)

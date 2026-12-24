# Foto del catálogo → prenda plana "canónica" (camiseta frente/espalda y short), siempre con la misma forma.
import cv2,numpy as np,sys,json,os
sys.path.insert(0,'/tmp/claude-0/s/165325991321/scratchpad/av/py')
from fuente import *
from scipy.interpolate import RBFInterpolator
from scipy import ndimage as ndi
U,M=1000,80; N=U+2*M            # lienzo canónico de la camiseta
US,MS=800,60; NS=US+2*MS        # lienzo canónico del short
KE=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
HDS=[None,1,0]; CRUDO={}
def usa(k,src):
    im=cv2.imread(R+'fal3d/hd/src/%s.img'%k); e=im.shape[1]/1000; h=im.shape[0]/e
    HDS[:]=[im,e,(1250-h)/2 if h<1249 else 0]
def hd(mx,my):
    im,e,y0=HDS; f=lambda a,o:((a-o+.5)*e-.5).astype(np.float32)
    return cv2.remap(im,f(mx,0),f(my,y0),cv2.INTER_LANCZOS4 if e<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def C_CAM(back): return np.array([(.365,0),(.5,.04 if back else .10),(.638,0),(.19,.085),(.812,.085),(0,.46),(.163,.58),(.17,.534),(1,.46),(.837,.58),(.83,.534),(.166,1),(.5,1.01),(.834,1)])
C_SHO=np.array([(.03,0),(.97,0),(.5,.55),(0,1),(.47,1),(.53,1),(1,1)])
T2=cv2.imread(R+'av/T_camisa2.png',0)>127
def extra(P):
    P=np.asarray(P,float); mid=lambda a,b:(P[a]+P[b])/2
    return np.vstack([P,mid(7,11),mid(10,13),mid(7,10),mid(11,12),mid(12,13),mid(3,7),mid(4,10),(mid(7,10)+P[12])/2])
def mapa(cp,pp,n):
    rbf=RBFInterpolator(cp,pp,kernel='thin_plate_spline'); g=np.arange(0,n+8,8,dtype=float); X,Y=np.meshgrid(g,g)
    o=rbf(np.c_[X.ravel(),Y.ravel()]).reshape(len(g),len(g),2).astype(np.float32); o=cv2.resize(o,(g[-1].astype(int)+1,)*2,interpolation=cv2.INTER_LINEAR)[:n,:n]
    return o[...,0].copy(),o[...,1].copy()
def rellena(img,val,sig=14,tela=None,lejos=45):
    """lo que no es tela se rellena con la tela más cercana, suavizada; lejos del borde, con el color liso de la tela"""
    if val.all(): return img
    d,(iy,ix)=ndi.distance_transform_edt(~val,return_indices=True); f=img[iy,ix]; b=cv2.GaussianBlur(f,(0,0),sig).astype(np.float32)
    w=np.clip(d/10,0,1)[...,None]; o=f*(1-w)+b*w
    if tela is not None: w2=np.clip(d/lejos,0,1)[...,None]; o=o*(1-w2)+np.asarray(tela,np.float32)*w2
    return np.where(val[...,None],img,np.clip(o,0,255).astype(np.uint8))
def camiseta(src,msk,lm_px,back,ero=13):
    cp=extra(C_CAM(back))*U+M; pp=extra(lm_px); mx,my=mapa(cp,pp,N)
    img=hd(mx,my)
    val=cv2.remap(cv2.erode(msk.astype(np.uint8),KE(ero)),mx,my,cv2.INTER_NEAREST,borderMode=cv2.BORDER_CONSTANT)>0
    v2=val.copy(); v2[:-34]&=val[34:]; v2[-34:]=False   # el borde de abajo se toma de un poco más arriba: ahí se cuela sombra o fondo
    if back:
        # en las fotos de espalda asoma por debajo el revés del frente (una tira más clara): se corta en el dobladillo real
        g=cv2.GaussianBlur(cv2.cvtColor(img,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),2); g=cv2.blur(g,(61,1)); gy=np.abs(g[4:]-g[:-4]); gy=np.vstack([np.zeros((2,N),np.float32),gy,np.zeros((2,N),np.float32)])
        yb=np.where(val.any(0),N-1-np.argmax(val[::-1],0),-1); xs=np.where(yb>N*.6)[0]
        if len(xs)>200:
            cut=np.full(N,np.nan,np.float32)
            for x in xs[::4]:
                y1=yb[x]-14; y0=y1-78; w=gy[y0:y1,x]
                if w.max()>5: cut[x]=y0+w.argmax()
            ok=np.isfinite(cut)
            if ok.sum()>40:
                xi=np.where(ok)[0]; cu=np.interp(np.arange(N),xi,cut[xi]); k=121; cu=np.array([np.median(cu[max(0,i-k//2):i+k//2+1]) for i in range(N)])
                yy=np.arange(N)[:,None]; v2&=~((yy>cu[None,:]-5)&(yy>N*.6)&(np.abs(np.arange(N)-N/2)<N*.33)[None,:])
    CRUDO['cr' if not back else 'br']=(img,cv2.remap(msk.astype(np.uint8)*255,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT))
    return rellena(img,v2,tela=color_tela(img,val),lejos=45 if ero<20 else 110),val
def short(src,msk,lm_px):
    mx,my=mapa(C_SHO*US+MS,np.asarray(lm_px,float),NS); img=hd(mx,my)
    val=cv2.remap(cv2.erode(msk.astype(np.uint8),KE(9)),mx,my,cv2.INTER_NEAREST,borderMode=cv2.BORDER_CONSTANT)>0
    return img,val
def color_tela(img,val):
    """color dominante de la tela (ignora estampado)"""
    px=img[val]; 
    if len(px)<50: return None
    lab=cv2.cvtColor(px[None],cv2.COLOR_BGR2LAB)[0].astype(np.float32); q=(lab//8).astype(np.int32); key=q[:,0]*1024+q[:,1]*32+q[:,2]
    u,c=np.unique(key,return_counts=True); sel=key==u[c.argmax()]; return np.median(px[sel],0)
ESPECIAL={'inv-pmxhyxp4gs2eo_f':dict(cam=[(425,165),(500,200),(577,165),(285,268),(715,268),(145,450),(260,555),(265,540),(855,450),(740,555),(725,540),(265,812),(500,816),(725,812)],
  sho=[(255,650),(715,650),(505,920),(237,1042),(498,1085),(525,1075),(760,1045)],hem=[(0,812),(265,810),(400,790),(500,755),(600,710),(700,660),(725,645),(1000,640)])}
def en_caja(P,caja): return np.array([(caja[0]+a/100*(caja[2]-caja[0]),caja[1]+b/100*(caja[3]-caja[1])) for a,b in P])
def prenda(pid,deb=None):
    """devuelve dict con camiseta frente/espalda canónicas, short (o None) y colores"""
    x=[c for c in CAT if c['id']==pid][0]; out=dict(id=pid,cat=x['cat'],n=x.get('n'))
    for s in 'fb':
        k=pid+'_'+s
        if not os.path.exists(R+f'prob/prod/{k}.img'): continue
        f=familia(x,s); src=carga(k); usa(k,src)
        if k in ESPECIAL:
            e=ESPECIAL[k]; iou,met,m=silueta_foto(src,'T'); arr=np.zeros((1250,1000),np.uint8); cv2.fillPoly(arr,[np.array([(0,0)]+e['hem']+[(1000,0)],np.int32)],1)
            lab_=cv2.cvtColor(src,cv2.COLOR_BGR2LAB); cam=m&arr.astype(bool)&((lab_[...,1]>150)|(np.arange(1250)[:,None]<600)); cam=ndi.binary_fill_holes(cv2.morphologyEx(cam.astype(np.uint8),cv2.MORPH_OPEN,KE(9))); out['cf'],out['cf_val']=camiseta(src,cam,np.array(e['cam'],float),False,ero=31)
            sm=m&~cv2.dilate(cam.astype(np.uint8),KE(41)).astype(bool); out['sf'],out['sf_val']=short(src,sm,e['sho']); out['met_'+s]='esp '+met
        elif f=='T':
            caja,nota,_=ajusta(src,'T'); m=ref_en('T',caja); w,h=caja[2]-caja[0],caja[3]-caja[1]
            Mi=np.float32([[w/680,0,caja[0]],[0,h/952,caja[1]]]); cam=cv2.warpAffine(T2.astype(np.uint8),Mi,(1000,1250),flags=cv2.INTER_NEAREST)>0
            out['cf'],out['cf_val']=camiseta(src,cam,en_caja(T_CAM,caja),False,ero=33)
            sm=m&~cv2.dilate(cam.astype(np.uint8),KE(41)).astype(bool)      # short visible, lejos del borde y la sombra de la camiseta
            out['sf'],out['sf_val']=short(src,sm,en_caja(T_SHO,caja)); out['met_'+s]='T %.0f'%nota
        elif f=='S':
            pass  # foto solo del short (leedsstyle): se trata aparte
        else:
            iou,met,m=silueta_foto(src,f)
            if met=='ref': caja,nota,_=ajusta(src,f); m=cine(src,ref_en(f,caja),dentro=25,fuera=20); met='ref %.0f'%nota
            else: m=fino(src,m)
            lm=np.array(silueta(m,s=='b'))*[10,12.5]
            out['c'+s],out['c'+s+'_val']=camiseta(src,m,lm,s=='b'); out['met_'+s]=met
        if deb is not None: deb[k]=(src,m)
    return out
if __name__=='__main__':
    ids=sys.argv[1:]; T=[]
    for pid in ids:
        o=prenda(pid); print(pid,o.get('met_f'),o.get('met_b'))
        fila=[cv2.resize(o[k],(N//2,N//2)) if k in o else np.zeros((N//2,N//2,3),np.uint8) for k in ('cf','cb')]
        fila.append(cv2.resize(np.where(o['sf_val'][...,None],o['sf'],(o['sf']*.35).astype(np.uint8)),(N//2,N//2)) if 'sf' in o else np.zeros((N//2,N//2,3),np.uint8)); T.append(np.hstack(fila))
    cv2.imwrite(R+'av/canon.jpg',np.vstack(T),[cv2.IMWRITE_JPEG_QUALITY,82])

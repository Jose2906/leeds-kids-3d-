# De cada foto del catálogo: silueta, familia de maqueta y puntos guía.
import cv2,numpy as np,json,os,sys
R='/tmp/claude-0/s/165325991321/scratchpad/'
sys.path.insert(0,R+'prob')
from mask2 import carga as _carga
from mask3 import mascara as m_borde,fondo as m_fondo
from auto import prenda as m_color,silueta
REFS=np.load(R+'prob/refs.npz'); CAT=json.load(open(R+'perf/urls.json'))
def carga(k):
    s=_carga(k)
    if s.shape[0]<1250:
        pad=np.full((1250,1000,3),np.median(s[:8,:8].reshape(-1,3),0),np.uint8); y0=(1250-s.shape[0])//2; pad[y0:y0+s.shape[0]]=s; s=pad
    return s[:1250]
def familia(x,s):
    if x['id']=='leedsstyle': return 'C' if s=='f' else 'S'
    return 'T' if (x['cat']=='Conjuntos' and s=='f') else ('C' if s=='f' else 'B')
def norm(m):
    ys,xs=np.where(m); bb=(xs.min(),ys.min(),xs.max(),ys.max()); return cv2.resize(m[bb[1]:bb[3]+1,bb[0]:bb[2]+1].astype(np.uint8),(160,200),interpolation=cv2.INTER_AREA)>0,bb
REFN={f:norm(REFS[f])[0] for f in 'TCB'}
def silueta_foto(src,f):
    """elige la mejor silueta entre varios métodos, comparando la forma con la de su familia"""
    c=[]
    m,conf=m_color(src)
    if m is not None: c.append(('color',m))
    for thr in (22,14,9,6):
        m=m_borde(src,thr)
        if m is not None: c.append(('b%d'%thr,m))
    for tol in (2,3,5):
        m=m_fondo(src,tol)
        if m is not None: c.append(('f%d'%tol,m))
    orden=['color','b22','b14','f2','f3','f5','b9','b6']; pun={}
    for n,m in c:
        a=m.mean()
        if not .07<a<.5: continue
        mn,bb=norm(m); pun[n]=((mn&REFN[f]).sum()/(mn|REFN[f]).sum(),m)
    for lim in (.945,.92):
        for n in orden:
            if n in pun and pun[n][0]>=lim: return pun[n][0],n,pun[n][1]
    return .0,'ref',REFS[f]
def afina(src,m):
    """quita de la silueta la sombra que rodea la prenda (cuando la tela se distingue del fondo)"""
    from scipy import ndimage as ndi
    K=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
    lab=cv2.cvtColor(cv2.GaussianBlur(src,(0,0),1),cv2.COLOR_BGR2LAB).astype(np.float32)
    bg=np.median(np.vstack([lab[:20,:20].reshape(-1,3),lab[:20,-20:].reshape(-1,3),lab[-20:,:20].reshape(-1,3),lab[-20:,-20:].reshape(-1,3)]),0)
    core=cv2.erode(m.astype(np.uint8),K(61)).astype(bool)
    if core.sum()<500: return m
    q=(lab[core]//10).astype(np.int32); key=q[:,0]*900+q[:,1]*30+q[:,2]; u,cn=np.unique(key,return_counts=True); tela=np.median(lab[core][key==u[cn.argmax()]],0)
    D=np.linalg.norm(tela-bg)
    if D<28: return None
    dbg=np.linalg.norm(lab-bg,axis=2); som=(dbg<.5*D)&(np.linalg.norm(lab[...,1:]-bg[1:],axis=2)<12)
    libre=som|~m; n,l=cv2.connectedComponents(libre.astype(np.uint8)); fuera=np.unique(l[~cv2.dilate(m.astype(np.uint8),K(5)).astype(bool)]); fuera=fuera[fuera>0]
    quita=np.isin(l,fuera)&m&~cv2.erode(m.astype(np.uint8),K(121)).astype(bool)
    m2=cv2.morphologyEx((m&~quita).astype(np.uint8),cv2.MORPH_OPEN,K(11)); n,l,st,_=cv2.connectedComponentsWithStats(m2)
    if n<2: return m
    m2=ndi.binary_fill_holes(l==(1+np.argmax(st[1:,4])))
    return m2 if m2.sum()>.75*m.sum() else m
# puntos de la familia T (conjunto inclinado), en % de la caja de la silueta
T_CAM=[(36.5,.8),(50,8),(63.2,.8),(17.5,10),(82.5,10.5),(0,32.5),(17,41.5),(18,40),(100,34),(82,43),(80.5,41.5),(15.5,76.3),(48,76.6),(80.5,76.5)]
T_SHO=[(15,50),(80,50),(49.5,77),(13,98.5),(47,99.5),(52.5,99),(86.5,97)]
def todo(k,f):
    src=carga(k); iou,met,m=silueta_foto(src,f if f in 'TCB' else 'C'); ys,xs=np.where(m); bb=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())]
    return src,m,bb,met,iou

def _contorno(f):
    cs,_=cv2.findContours(REFS[f].astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=len)[:,0,:].astype(np.float32)
    ys,xs=np.where(REFS[f]); bb=np.array([xs.min(),ys.min(),xs.max(),ys.max()],np.float32); return c[::4],bb
_CT={f:_contorno(f) for f in 'TCB'}
def ajusta(src,f):
    """coloca la silueta de la familia sobre la foto siguiendo el borde; devuelve la caja (x0,y0,x1,y1) y la nota"""
    from mask2 import borde
    e=cv2.GaussianBlur(np.minimum(borde(src),60),(0,0),3); c,bb=_CT[f]; cx,cy=(bb[0]+bb[2])/2,(bb[1]+bb[3])/2; rel=c-[cx,cy]
    def nota(sx,sy,dx,dy):
        x=np.clip(cx+dx+rel[:,0]*sx,0,999).astype(int); y=np.clip(cy+dy+rel[:,1]*sy,0,1249).astype(int); return e[y,x].mean()
    best=(nota(1,1,0,0),1,1,0,0)
    for paso,rs,rd in ((.02,.08,36),(.005,.02,8),(.002,.006,3)):
        _,sx0,sy0,dx0,dy0=best; ds=max(1,rd//6)
        for sx in np.arange(sx0-rs,sx0+rs+1e-6,paso):
            for sy in np.arange(sy0-rs,sy0+rs+1e-6,paso):
                for dx in range(int(dx0-rd),int(dx0+rd)+1,ds):
                    for dy in range(int(dy0-rd),int(dy0+rd)+1,ds):
                        n=nota(sx,sy,dx,dy)
                        if n>best[0]: best=(n,sx,sy,dx,dy)
    n,sx,sy,dx,dy=best; w,h=(bb[2]-bb[0])*sx,(bb[3]-bb[1])*sy
    return [cx+dx-w/2,cy+dy-h/2,cx+dx+w/2,cy+dy+h/2],float(n),(sx,sy,dx,dy)
def ref_en(f,caja):
    """la silueta de la familia llevada a una caja"""
    c,bb=_CT[f]; M=np.float32([[(caja[2]-caja[0])/(bb[2]-bb[0]),0,0],[0,(caja[3]-caja[1])/(bb[3]-bb[1]),0]]); M[0,2]=caja[0]-bb[0]*M[0,0]; M[1,2]=caja[1]-bb[1]*M[1,1]
    return cv2.warpAffine(REFS[f].astype(np.uint8),M,(1000,1250),flags=cv2.INTER_NEAREST)>0

def cine(src,m,dentro=55,fuera=8):
    """ajusta la silueta al borde real de la prenda (para tela clara sobre fondo claro, donde se cuela la sombra)"""
    from mask2 import borde
    from scipy import ndimage as ndi
    e=cv2.GaussianBlur(borde(src),(0,0),1.5); H,W=m.shape
    cs,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=len)[:,0,:].astype(np.float32)[::3]; n=len(c)
    d=cv2.GaussianBlur(cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5),(0,0),4); gy,gx=np.gradient(d)
    xi=np.clip(c[:,0].astype(int),0,W-1); yi=np.clip(c[:,1].astype(int),0,H-1); nx=gx[yi,xi]; ny=gy[yi,xi]
    # normal hacia dentro, suavizada a lo largo del contorno
    k=np.ones(15)/15; nx=np.convolve(np.r_[nx[-7:],nx,nx[:7]],k,'valid'); ny=np.convolve(np.r_[ny[-7:],ny,ny[:7]],k,'valid'); l=np.hypot(nx,ny)+1e-6; nx/=l; ny/=l
    ts=np.arange(-fuera,dentro+1); X=np.clip(c[:,0,None]+nx[:,None]*ts,0,W-1); Y=np.clip(c[:,1,None]+ny[:,None]*ts,0,H-1)
    E=cv2.remap(e,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR)
    fuerte=E.max(1); t=ts[E.argmax(1)].astype(np.float32); t[fuerte<8]=np.nan
    # mediana a lo largo del contorno, rellenando huecos
    w=25; tt=np.r_[t[-w:],t,t[:w]]; med=np.array([np.nanmedian(tt[i:i+2*w+1]) if np.isfinite(tt[i:i+2*w+1]).sum()>8 else 0 for i in range(n)],np.float32)
    med=np.convolve(np.r_[med[-5:],med,med[:5]],np.ones(11)/11,'valid')
    p=np.c_[c[:,0]+nx*med,c[:,1]+ny*med]; o=np.zeros((H,W),np.uint8); cv2.fillPoly(o,[np.round(p).astype(np.int32)],1)
    o=cv2.morphologyEx(o,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))).astype(bool)
    return o if .6*m.sum()<o.sum()<=1.05*m.sum() else m

def fino(src,m):
    a=afina(src,m)
    return cine(src,m) if a is None else a

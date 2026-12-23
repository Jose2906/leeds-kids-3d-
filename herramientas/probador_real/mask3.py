import cv2,numpy as np,json,os,sys
from scipy import ndimage as ndi
from mask2 import carga,borde,K
def mascara(src,thr,close=9):
    h,w=src.shape[:2]; e=borde(src); b=(e>thr).astype(np.uint8)
    b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,K(close)); b[:6]=0;b[-6:]=0;b[:,:6]=0;b[:,-6:]=0
    f=ndi.binary_fill_holes(b).astype(np.uint8); f=cv2.morphologyEx(f,cv2.MORPH_OPEN,K(21))
    n,l,st,_=cv2.connectedComponentsWithStats(f)
    if n<2: return None
    m=(l==(1+np.argmax(st[1:,4]))).astype(np.uint8); m=cv2.erode(m,K(5))
    return m.astype(bool)
def fondo(src,tol):
    """fondo = lo que se alcanza desde las esquinas con color parecido"""
    h,w=src.shape[:2]; lab=cv2.cvtColor(cv2.GaussianBlur(src,(0,0),1),cv2.COLOR_BGR2LAB).astype(np.int16)
    bg=np.median(np.vstack([lab[:20,:20].reshape(-1,3),lab[:20,-20:].reshape(-1,3),lab[-20:,:20].reshape(-1,3),lab[-20:,-20:].reshape(-1,3)]),0)
    d=np.abs(lab-bg).max(2); e=borde(src); cand=((d<=tol)&(e<5)).astype(np.uint8)
    n,l=cv2.connectedComponents(cand); ids=set(l[[2,2,h-3,h-3],[2,w-3,2,w-3]].tolist())-{0}
    bgm=np.isin(l,list(ids)); m=ndi.binary_fill_holes(~bgm).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,K(21))
    n,l,st,_=cv2.connectedComponentsWithStats(m)
    if n<2: return None
    return (l==(1+np.argmax(st[1:,4])))
def mejor(src,ref=None):
    c=[]
    for thr in (22,14,9,6):
        m=mascara(src,thr)
        if m is not None: c.append(('e%d'%thr,m))
    for tol in (2,3,5):
        m=fondo(src,tol)
        if m is not None: c.append(('f%d'%tol,m))
    if ref is None: return c
    best=None
    for n,m in c:
        iou=(m&ref).sum()/(m|ref).sum()
        if best is None or iou>best[0]: best=(iou,n,m)
    return best
if __name__=='__main__':
    F=json.load(open('fam.json')); refs={}
    for f in 'TCB':
        ks=[k for k,v in F.items() if v['f']==f and v['iou']>.88 and v['h']==1250]
        acc=np.zeros((1250,1000),np.float32)
        for k in ks: acc+=mascara(carga(k),22)
        refs[f]=acc/len(ks)>.5; print(f,len(ks),'ref area %.2f'%refs[f].mean())
    np.savez_compressed('refs.npz',**refs); out={}
    for k,v in F.items():
        src=carga(k)
        if src.shape[0]!=1250: print(k,'ALTO',src.shape); continue
        iou,n,m=mejor(src,refs[v['f']]); ys,xs=np.where(m); bb=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())]
        out[k]=dict(f=v['f'],bb=bb,iou=float(iou),met=n)
        if v['iou']<.93 or iou<.9: print('  %-26s %s iou-ref %.3f bb %s %s'%(k,n,iou,bb,'<<<' if iou<.9 else ''))
        cv2.imwrite(f'msk/{k}.png',m.astype(np.uint8)*255)
    json.dump(out,open('fam2.json','w'))

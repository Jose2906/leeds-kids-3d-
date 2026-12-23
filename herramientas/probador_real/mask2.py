import cv2,numpy as np,json,os,sys
from scipy import ndimage as ndi
from auto import prenda
K=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def carga(k):
    s=cv2.imdecode(np.fromfile(f'/tmp/claude-0/s/165325991321/scratchpad/prob/prod/{k}.img',np.uint8),cv2.IMREAD_COLOR)
    h,w=s.shape[:2]
    if (w,h)!=(1000,1250):
        # todo a lienzo 1000 de ancho
        f=1000/w; s=cv2.resize(s,(1000,round(h*f)),interpolation=cv2.INTER_CUBIC if f>1 else cv2.INTER_AREA)
    return s
def borde(src):
    g=cv2.GaussianBlur(src,(0,0),1.2).astype(np.float32); e=np.zeros(g.shape[:2],np.float32)
    for c in range(3): e=np.maximum(e,np.hypot(cv2.Sobel(g[...,c],cv2.CV_32F,1,0),cv2.Sobel(g[...,c],cv2.CV_32F,0,1)))
    return e
def mascara(src):
    """silueta completa de la prenda (sirve con prenda clara sobre fondo claro)"""
    h,w=src.shape[:2]; e=borde(src); b=(e>22).astype(np.uint8)
    b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,K(9)); b[:6]=0;b[-6:]=0;b[:,:6]=0;b[:,-6:]=0
    f=ndi.binary_fill_holes(b).astype(np.uint8); f=cv2.morphologyEx(f,cv2.MORPH_OPEN,K(15))
    n,l,st,_=cv2.connectedComponentsWithStats(f)
    if n<2: return None
    m=(l==(1+np.argmax(st[1:,4]))).astype(np.uint8); m=cv2.erode(m,K(5))
    return m.astype(bool)
if __name__=='__main__':
    r=json.load(open('../perf/urls.json')); fam={'T':[],'C':[],'B':[]}
    for x in r:
        for s in 'fb':
            k=x['id']+'_'+s
            if not os.path.exists(f'prod/{k}.img') or k=='leedsstyle_b': continue
            fam['T' if (x['cat']=='Conjuntos' and s=='f' and x['id']!='leedsstyle') else ('C' if s=='f' else 'B')].append(k)
    out={}
    for f,ks in fam.items():
        N={}
        for k in ks:
            src=carga(k); m=mascara(src)
            if m is None: print(k,'SIN'); continue
            ys,xs=np.where(m); bb=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())]
            N[k]=cv2.resize(m[bb[1]:bb[3]+1,bb[0]:bb[2]+1].astype(np.uint8),(200,250),interpolation=cv2.INTER_AREA)>0; out[k]=dict(f=f,bb=bb,h=src.shape[0],area=float(m.mean()))
        med=np.mean(list(N.values()),0)>.5; cv2.imwrite(f'fam_{f}.png',med.astype(np.uint8)*255)
        print('FAMILIA',f,len(ks))
        for k,n in N.items():
            iou=(n&med).sum()/(n|med).sum(); out[k]['iou']=float(iou); bb=out[k]['bb']
            print('  %-26s iou %.3f bb %4d %4d %4d %4d  w %4d h %4d H %d area %.2f %s'%(k,iou,*bb,bb[2]-bb[0],bb[3]-bb[1],out[k]['h'],out[k]['area'],'<<<' if iou<.93 else ''))
    json.dump(out,open('fam.json','w'))

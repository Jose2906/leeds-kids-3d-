from PIL import Image
import numpy as np, cv2
def core(V):
    c=(V<110).astype(np.uint8); c[:560]=0; c[748:]=0; c[:,:165]=0; c[:,475:]=0
    # quedarse con la componente grande (la pantaloneta)
    n,lab,st,_=cv2.connectedComponentsWithStats(c,8)
    i=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); return (lab==i).astype(np.uint8)
ref=np.asarray(Image.open('ia/crudo/chasers_espalda.png').convert('RGB')).astype(np.float32)
cref=core(ref.max(2))
for k in ['chasers','airjumping','dbzkame']:
    a=np.asarray(Image.open(f'ia/crudo/{k}_espalda.png').convert('RGB')).astype(np.float32)
    f=np.asarray(Image.open(f'ia/crudo/{k}_frente.png').convert('RGB')).astype(np.float32)
    tgt=np.median(f[615:700,225:320].reshape(-1,3),0)
    yy=np.arange(a.shape[0])[:,None]
    if k=='dbzkame':
        top=np.full(cref.shape[1],9999)
        ys,xs=np.nonzero(cref)
        for x in np.unique(xs): top[x]=ys[xs==x].min()
        c=((a.max(2)<110)&(yy>=top[None,:]+1)).astype(np.uint8); c[748:]=0; c[:,:165]=0; c[:,475:]=0
        n,lab,st,_=cv2.connectedComponentsWithStats(c,8); c=(lab==1+np.argmax(st[1:,cv2.CC_STAT_AREA])).astype(np.uint8)
    else:
        c=core(a.max(2))
    dil=cv2.dilate(c,np.ones((3,3),np.uint8))
    L=a.mean(2); med=float(np.median(L[c>0]))
    Lc=np.clip(L,med-28,med+22)*c
    S=cv2.GaussianBlur(Lc,(0,0),1.2)/np.maximum(cv2.GaussianBlur(c.astype(np.float32),(0,0),1.2),1e-3)
    out=np.clip(tgt[None,None,:]+1.1*(S-med)[...,None],0,255)
    al=cv2.GaussianBlur(dil.astype(np.float32),(0,0),0.6)[...,None]
    res=a*(1-al)+out*al
    Image.fromarray(res.astype(np.uint8)).save(f'ia/crudo/{k}_espalda_fix.png')
    print(k,tgt,med)

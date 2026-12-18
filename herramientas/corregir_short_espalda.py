from PIL import Image
import numpy as np, cv2, json
S=832/661
def core(V,y0=int(560*S),y1=int(748*S),x0=int(165*S),x1=int(475*S)):
    c=(V<110).astype(np.uint8); c[:y0]=0; c[y1:]=0; c[:,:x0]=0; c[:,x1:]=0
    n,lab,st,_=cv2.connectedComponentsWithStats(c,8)
    i=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); return (lab==i).astype(np.uint8)
def tgt_from(k):
    f=np.asarray(Image.open(f'ia/hd/{k}_frente.png').convert('RGB')).astype(np.float32)
    return np.median(f[774:881,283:403].reshape(-1,3),0)
def recolor(k,tgt=None,trim=None):
    a=np.asarray(Image.open(f'ia/hd/{k}_espalda.png').convert('RGB')).astype(np.float32)
    if tgt is None: tgt=tgt_from(k)
    V=a.max(2)
    # zona de la pantaloneta: debajo del borde de la camiseta (la camiseta es oscura en dbzkame)
    if k=='dbzkame':
        ref=np.asarray(Image.open('ia/hd/chasers_espalda.png').convert('RGB')).astype(np.float32)
        cref=core(ref.max(2)); yy=np.arange(a.shape[0])[:,None]
        top=np.full(cref.shape[1],99999); ys,xs=np.nonzero(cref)
        for x in np.unique(xs): top[x]=ys[xs==x].min()
        c=((V<110)&(yy>=top[None,:]+1)).astype(np.uint8); c[int(748*S):]=0; c[:,:int(165*S)]=0; c[:,int(475*S):]=0
        n,lab,st,_=cv2.connectedComponentsWithStats(c,8); c=(lab==1+np.argmax(st[1:,cv2.CC_STAT_AREA])).astype(np.uint8)
    else: c=core(V)
    dil=cv2.dilate(c,np.ones((3,3),np.uint8))
    L=a.mean(2); med=float(np.median(L[c>0]))
    Lc=np.clip(L,med-22,med+6)*c
    Sm=cv2.GaussianBlur(Lc,(0,0),1.4)/np.maximum(cv2.GaussianBlur(c.astype(np.float32),(0,0),1.4),1e-3)
    sh=(Sm-med)
    col=np.broadcast_to(tgt,a.shape).copy()
    if trim is not None:
        # ribete del color 'trim' en el borde de abajo de cada pierna
        ys,xs=np.nonzero(c); bot=np.full(c.shape[1],-1)
        for x in np.unique(xs): bot[x]=ys[xs==x].max()
        yy=np.arange(c.shape[0])[:,None]; low=bot>=bot.max()-int(30*S); band=(yy>=bot[None,:]-int(13*S))&(c>0)&low[None,:]
        band=cv2.GaussianBlur(band.astype(np.float32),(0,0),0.7)[...,None]
        col=col*(1-band)+np.array(trim)[None,None,:]*band
    out=np.clip(col*(1+1.6*sh[...,None]/255.0)+0.25*sh[...,None],0,255)
    al=cv2.GaussianBlur(dil.astype(np.float32),(0,0),0.6)[...,None]
    res=a*(1-al)+out*al
    return res.astype(np.uint8)
out={}
for k in ['airjumping','chasers','dbzkame','nyc']:
    Image.fromarray(recolor(k)).save(f'ia/hd/{k}_espalda_fix.png');print(k,tgt_from(k))
Image.fromarray(recolor('nyclassic',trim=(92,58,40))).save('ia/hd/nyclassic_espalda_fix.png');print('nyclassic',tgt_from('nyclassic'))

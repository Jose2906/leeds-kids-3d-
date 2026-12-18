import sys; sys.path.insert(0,'/home/claude/work')
import numpy as np, cv2, os
from PIL import Image
from scipy.spatial import cKDTree
WF=cv2.invertAffineTransform(np.load('W_ia_to_base.npy')); WB=cv2.invertAffineTransform(np.load('W_ia_to_base_b.npy'))
V={nm:np.load(f'bk/vista_{nm}.npz') for nm in 'fb'}
base=np.asarray(Image.open('bk/tex_base.png').convert('RGB')).astype(np.float32)
rm=np.asarray(Image.open('/home/claude/probador/ropa_mapa.png').convert('RGBA'))
reg=np.round(rm[...,2].astype(np.float32)/40).astype(np.uint8); reg[rm[...,3]<128]=0
reg=cv2.resize(reg,(2048,2048),interpolation=cv2.INTER_NEAREST); ropa=(reg>=1)&(reg<=5)
def dcoord(hi,lo): return (np.round(hi)+np.round(lo)/255.0)/255.0
t0=np.asarray(Image.open('bk/tf0.png').convert('RGB')).astype(np.float32);t1=np.asarray(Image.open('bk/tf1.png').convert('RGB')).astype(np.float32)
P=np.stack([dcoord(t0[...,0],t0[...,1])-.5,(dcoord(t0[...,2],t1[...,0])-.5)*1.66,dcoord(t1[...,1],t1[...,2])*9.9],-1)
cov=V['f']['cov']
# ampliar la zona de ropa: dobladillos y bordes que el mapa viejo no marcaba (tela blanca o gris oscura del muñeco base, pegada a la ropa)
_lab=cv2.cvtColor(np.clip(base,0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32)
_chroma=np.hypot(_lab[...,1]-128,_lab[...,2]-128); _L=_lab[...,0]
_cand=cov&~ropa&(_chroma<18)&((_L>165)|(_L<95))
_src=np.argwhere(ropa&cov); _idx=np.random.RandomState(0).choice(len(_src),min(300000,len(_src)),replace=False); _src=_src[_idx]
_tree=cKDTree(P[_src[:,0],_src[:,1]]); _c=np.argwhere(_cand)
_d,_i=_tree.query(P[_c[:,0],_c[:,1]],k=1)
_near=_d<0.035
_cc=_c[_near]; _rr=reg[_src[_i[_near],0],_src[_i[_near],1]]
_grpOK=np.where(_rr<=3,_L[_cc[:,0],_cc[:,1]]>165,_L[_cc[:,0],_cc[:,1]]<95)
_cc=_cc[_grpOK]; reg[_cc[:,0],_cc[:,1]]=_rr[_grpOK]
ropa=(reg>=1)&(reg<=5)
DELIGHT=True
EE={k:np.load(f'bk/E_{k}.npy') for k in 'fb'}
def dec(c): c=np.clip(c/255.,0,1); return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
def enc(l): l=np.clip(l,0,1); return np.where(l<=0.0031308,l*12.92,1.055*l**(1/2.4)-0.055)*255
def _rrt(v): a=v*(v+0.0245786)-0.000090537; b=v*(0.983729*v+0.4329510)+0.238081; return a/b
_xs=np.linspace(0,40,40001); _ys=np.clip(_rrt(_xs*1.05/0.6),0,1)
def ginv(y): return np.interp(y,_ys,_xs)
def mapa(Wi,px,py):
    return ((Wi[0,0]*px+Wi[0,1]*py+Wi[0,2])*0.8125).astype(np.float32),((Wi[1,0]*px+Wi[1,1]*py+Wi[1,2])*0.8125).astype(np.float32)
def garment_mask_screen(nm,Wi):
    v=V[nm];m=v['vis']&ropa
    ax,ay=mapa(Wi,v['px'],v['py'])
    s=np.zeros((1248,832),np.uint8)
    s[np.clip(np.round(ay[m]).astype(int),0,1247),np.clip(np.round(ax[m]).astype(int),0,831)]=1
    return cv2.morphologyEx(s,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
def person_mask(img):
    lab=cv2.cvtColor(img.astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32)
    bgc=np.median(np.concatenate([lab[:30,:30].reshape(-1,3),lab[:30,-30:].reshape(-1,3)]),0)
    near=(np.linalg.norm(lab-bgc,axis=2)<4.5).astype(np.uint8)
    n,labm=cv2.connectedComponents(near,connectivity=4)
    bord=set(np.unique(np.concatenate([labm[0],labm[-1],labm[:,0],labm[:,-1]])))-{0}
    bg=np.isin(labm,list(bord))
    p=(~bg).astype(np.uint8); p=cv2.morphologyEx(p,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    return cv2.erode(p,np.ones((5,5),np.uint8))
def valid_pixels(img,gm):
    """1 donde la imagen IA muestra tela (no piel, ni fondo, ni pelo)"""
    lab=cv2.cvtColor(img.astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32)
    bgc=lab[5:40,5:40].reshape(-1,3).mean(0)
    pers=(np.linalg.norm(lab-bgc,axis=2)>6).astype(np.uint8)
    # piel: zona de la persona fuera de la ropa, debajo de la cabeza (brazos y piernas) y cara
    skinzone=(pers>0)&(cv2.dilate(gm,np.ones((25,25),np.uint8))==0)
    sk=lab[skinzone]; L=sk[:,0]
    sk=sk[(L>120)]  # sin pelo oscuro
    # agrupar piel en 3 tonos
    crit=(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,20,1.)
    _,_,cs=cv2.kmeans(sk.astype(np.float32),3,None,crit,2,cv2.KMEANS_PP_CENTERS)
    gin=lab[cv2.erode(gm,np.ones((21,21),np.uint8))>0]
    _,_,cg=cv2.kmeans(gin.astype(np.float32),6,None,crit,2,cv2.KMEANS_PP_CENTERS)
    def dmin(C): return np.min(np.linalg.norm(lab[...,None,:]-C[None,None],axis=3),axis=2)
    dg=dmin(cg); ds=np.minimum(dmin(cs),np.linalg.norm(lab-bgc,axis=2))
    return ((dg<ds*0.9)|(dg<8)).astype(np.uint8)
def pintar(id_,src='ia/hd'):
    global IMGS; IMGS={}
    acc=np.zeros_like(base); wsum=np.zeros(base.shape[:2],np.float32)
    for nm,s,Wi in (('f','_frente',WF),('b','_espalda',WB)):
        fn=f'{src}/{id_}{s}_fix.png'
        if not os.path.exists(fn): fn=f'{src}/{id_}{s}.png'
        img=np.asarray(Image.open(fn).convert('RGB')).astype(np.float32)
        val=person_mask(img).astype(np.float32); IMGS[nm]=(img,val,Wi)
        v=V[nm]; ax,ay=mapa(Wi,v['px'],v['py'])
        c=cv2.remap(img,ax,ay,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        Em=cv2.remap(EE[nm],v['px'].astype(np.float32),v['py'].astype(np.float32),cv2.INTER_LINEAR)
        Em=np.maximum(Em,0.5)
        if DELIGHT: c=enc(ginv(dec(c))/Em[...,None])
        ok=cv2.remap(val,ax,ay,cv2.INTER_NEAREST,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
        w=(v['vis']*ok*np.clip(v['fac'].astype(np.float32),0,1)**2).astype(np.float32)
        acc+=c*w[...,None]; wsum+=w
    nzf=V['f']['fac'].astype(np.float32); nzb=V['b']['fac'].astype(np.float32)
    sidew=np.clip((0.78-np.maximum(nzf,nzb))/0.25,0,1)
    col=acc/np.maximum(wsum,1e-6)[...,None]
    ok=(wsum>0.03)&ropa
    out=base.copy(); out[ok]=col[ok]
    hole=ropa&~ok&cov
    # costados: mezclar los colores bien vistos de frente y de espalda más cercanos (en 3D, a la misma altura)
    side=(ok|hole)&np.isin(reg,[1,2,4,5])&(sidew>0.05)
    if side.any():
        Q=P*np.array([1,3.0,1],np.float32)
        res=np.zeros((side.sum(),3),np.float32)
        tgt=np.argwhere(side)
        wts=[]
        cols=[]
        for nz in (nzf,nzb):
            good=ok&np.isin(reg,[1,2,4,5])&(nz>0.45)&~side
            gi=np.argwhere(good)
            d,i=cKDTree(Q[gi[:,0],gi[:,1]]).query(Q[tgt[:,0],tgt[:,1]],k=80)
            cs=out[gi[i,0],gi[i,1]]
            q=(cs//24).astype(np.int32); key=q[...,0]*121+q[...,1]*11+q[...,2]
            mode=np.zeros((len(cs),3),np.float32)
            for r in range(len(cs)):
                u,inv,cnt=np.unique(key[r],return_inverse=True,return_counts=True)
                mode[r]=cs[r][inv==np.argmax(cnt)].mean(0)
            cols.append(mode); wts.append(1/np.maximum(d.mean(1),1e-3))
        wf,wb=wts; cf,cb=cols
        blend=(cf*wf[:,None]+cb*wb[:,None])/(wf+wb)[:,None]
        wsd=np.clip(sidew[tgt[:,0],tgt[:,1]],0,1)[:,None]
        prev=out[tgt[:,0],tgt[:,1]]; isok=ok[tgt[:,0],tgt[:,1]][:,None]
        out[tgt[:,0],tgt[:,1]]=np.where(isok,prev*(1-wsd)+blend*wsd,blend)
        ok=ok|side; hole=hole&~side
    for grupo in ({1,2,3},{4,5}):
        g=np.isin(reg,list(grupo)); srcm=ok&g; dst=hole&g
        if not dst.any() or not srcm.any(): continue
        Q=P*np.array([1,2.5,1],np.float32); d,i=cKDTree(Q[srcm]).query(Q[dst],k=6); w=1/np.maximum(d,1e-4)**2; w/=w.sum(1,keepdims=True)
        out[dst]=(out[srcm][i]*w[...,None]).sum(1)
    # relleno de los bordes de las islas (para que no salgan rayas blancas en las costuras)
    M=(ok|hole).astype(np.float32); free=~cov
    acc_c=out*M[...,None]; Mc=M.copy()
    for _ in range(12):
        sc=cv2.blur(acc_c,(3,3)); sm=cv2.blur(Mc,(3,3))
        grow=(sm>0)&(Mc==0)&free
        acc_c[grow]=sc[grow]/sm[grow][:,None]; Mc[grow]=1
    g=(Mc>0)&free; out[g]=acc_c[g]
    return np.clip(out,0,255).astype(np.uint8), ok.mean(), hole.mean()
if __name__=='__main__':
    id_=sys.argv[1]; o,a,b=pintar(id_); print(id_,'pintado',round(a,3),'relleno',round(b,3))
    Image.fromarray(o).save(sys.argv[2] if len(sys.argv)>2 else f'bk/tex_{id_}.png')

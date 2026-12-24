# Pinta una prenda del catálogo sobre la textura del cuerpo del niño nuevo.
import cv2,numpy as np,sys,os
from scipy import ndimage as ndi
sys.path.insert(0,'/tmp/claude-0/s/165325991321/scratchpad/av/py')
import canon as C
from fuente import R
D='/tmp/claude-0/s/165325991321/scratchpad/fal3d/nino/'
MP=np.load(D+'mapas_nino.npz'); S,XC,YC,LA,VAC=MP['S'],MP['X'],MP['Y'],MP['L'],MP['vac']
BASE=cv2.imread('/tmp/claude-0/s/165325991321/scratchpad/fal3d/web/probador360/base.webp')[:,:2048].copy()
NEGRO=np.array([34,31,30.])
TEE=(S==1)|(S==2); PAN=(S==3)|(S==4); ROPA=S>0
Lb=cv2.cvtColor(BASE,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32)
def _sombra():
    sh=np.ones(Lb.shape,np.float32)
    s=np.clip(Lb/np.percentile(Lb[TEE],88),.5,1.05); sh[TEE]=(1-.8*(1-s))[TEE]
    g=cv2.GaussianBlur(Lb,(0,0),14); s=np.clip(g/np.percentile(g[PAN],60),.86,1.06); sh[PAN]=(1-.35*(1-s))[PAN]
    return sh
SOMBRA=_sombra()
_d,(JY,JX)=ndi.distance_transform_edt(~(~VAC|ROPA) if False else VAC,return_indices=True); CERCA=VAC&(_d<28)
def muestra(img,x,y,U,M): return cv2.remap(img,(x*U+M).astype(np.float32),(y*U+M).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def piel(pid):
    o=C.prenda(pid); cf=o.get('cf'); cb=o.get('cb')
    if cf is None: raise SystemExit('sin foto de frente '+pid)
    tela=C.color_tela(cf,o['cf_val'])
    if cb is None:
        cb=cf[:,::-1].copy(); liso=np.zeros(cb.shape[:2],np.float32); cv2.rectangle(liso,(C.M+int(.20*C.U),C.M+int(.06*C.U)),(C.M+int(.80*C.U),C.M+C.U+40),1,-1); liso=cv2.GaussianBlur(liso,(0,0),18)[...,None]
        cb=(cb*(1-liso)+tela*liso).astype(np.uint8)
    telab=C.color_tela(cb,o['cb_val']) if 'cb_val' in o else tela
    if telab is None: telab=tela
    sf=o.get('sf'); cs=C.color_tela(sf,o['sf_val']) if sf is not None else None
    if cs is None: cs=NEGRO
    f=muestra(cf,XC,YC,C.U,C.M).astype(np.float32); b=muestra(cb,XC,YC,C.U,C.M).astype(np.float32); fr=(S==1)[...,None]
    t=np.where(fr,f,b); la=LA[...,None]; t=t*(1-la)+np.where(fr,np.asarray(tela,np.float32),np.asarray(telab,np.float32))*la
    p=np.empty_like(t); p[:]=cs
    if sf is not None:
        sfr=C.rellena(sf,o['sf_val'],sig=10); v=cv2.GaussianBlur(o['sf_val'].astype(np.float32),(0,0),6)
        g=muestra(sfr,XC,YC,C.US,C.MS).astype(np.float32); w=muestra(v,XC,YC,C.US,C.MS); w=(np.clip((w-.5)*2.2,0,1)*(S==3)*(1-LA))[...,None]; p=p*(1-w)+g*w
    A=BASE.astype(np.float32); A[TEE]=(t*SOMBRA[...,None])[TEE]; A[PAN]=(p*SOMBRA[...,None])[PAN]
    A=np.clip(A,0,255).astype(np.uint8); A[CERCA]=A[JY[CERCA],JX[CERCA]]
    return A,o
if __name__=='__main__':
    out=D+'piel/'; os.makedirs(out,exist_ok=True); ids=sys.argv[1:]
    if ids[0]=='todo': ids=[c['id'] for c in C.CAT]; a,b=int(sys.argv[2]),int(sys.argv[3]); ids=ids[a::b]
    for pid in ids:
        if not os.path.exists(R+f'prob/prod/{pid}_f.img'): print(pid,'SIN FOTO'); continue
        A,o=piel(pid); cv2.imwrite(out+f'{pid}.webp',A,[cv2.IMWRITE_WEBP_QUALITY,84]); print(pid,o.get('met_f'),o.get('met_b'),os.path.getsize(out+f'{pid}.webp')//1024,'KB',flush=True)

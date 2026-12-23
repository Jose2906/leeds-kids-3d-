# Pinta la "piel" del niño 3D con una prenda del catálogo.
import cv2,numpy as np,sys,json,os
sys.path.insert(0,'/tmp/claude-0/s/165325991321/scratchpad/av/py')
import canon as C
from fuente import R
MP=np.load(R+'av/mapas.npz'); BASE=cv2.imread(R+'av/web/piel_airjumping.webp')
NEGRO=np.array([34,31,30.])
def _sombras(f=.7):
    """arrugas y sombras de tela, sacadas de la piel base (camiseta blanca, short azul claro) sin sus estampados"""
    S={}; lab=cv2.cvtColor(BASE,cv2.COLOR_BGR2LAB).astype(np.float32)
    for n in ('torso','mL','mR','sL','sR'):
        x0,y0,x1,y1=MP[n+'_bb']; L=lab[y0:y1,x0:x1,0]; a=lab[y0:y1,x0:x1,1]-128; b=lab[y0:y1,x0:x1,2]-128; reg=BASE[y0:y1,x0:x1]
        if n[0]=='s': est=(L>np.percentile(L,97))|(np.hypot(a-np.median(a),b-np.median(b))>9)
        else: est=(np.hypot(a-np.median(a),b-np.median(b))>5)|(L<110)
        est=cv2.dilate(est.astype(np.uint8),np.ones((7,7),np.uint8))
        if n=='torso': est[0:185,495:600]=1; est[0:26,:]=1; est[60:170,0:130]=1; est[60:170,975:]=1
        g=cv2.inpaint(L.astype(np.uint8),est,5,cv2.INPAINT_TELEA).astype(np.float32)
        g=cv2.GaussianBlur(g,(0,0),6 if n=='torso' else 3); s=np.clip(g/np.percentile(g,85),.6,1.04); S[n]=1-f*(1-s)
    return S
SOMBRA=_sombras()
def muestra(img,x,y,U,M): return cv2.remap(img,(x*U+M).astype(np.float32),(y*U+M).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def piel(pid,sombra=SOMBRA):
    o=C.prenda(pid); cf=o.get('cf'); cb=o.get('cb')
    if cf is None: raise SystemExit('sin foto de frente '+pid)
    tela=C.color_tela(cf,o['cf_val'])
    if cb is None:  # sin foto de espalda: misma tela, mangas del frente, cuerpo liso
        cb=cf[:,::-1].copy(); liso=np.zeros(cb.shape[:2],np.float32); cv2.rectangle(liso,(C.M+int(.20*C.U),C.M+int(.06*C.U)),(C.M+int(.80*C.U),C.M+C.U+40),1,-1); liso=cv2.GaussianBlur(liso,(0,0),18)[...,None]
        cb=(cb*(1-liso)+tela*liso).astype(np.uint8)
    telab=C.color_tela(cb,o['cb_val']) if 'cb_val' in o else tela
    if telab is None: telab=tela
    A=BASE.copy()
    sf=o.get('sf'); cs=C.color_tela(sf,o['sf_val']) if sf is not None else None
    if cs is None: cs=NEGRO
    if sf is not None: sfr=C.rellena(sf,o['sf_val'],sig=10); v=cv2.GaussianBlur(o['sf_val'].astype(np.float32),(0,0),6)
    for paso in (0,1):
        for n in ('torso','mL','mR','sL','sR'):
            x0,y0,x1,y1=MP[n+'_bb']; s=MP[n+'_s']; X=MP[n+'_x']; Y=MP[n+'_y']
            if n[0]!='s':
                f=muestra(cf,X,Y,C.U,C.M); b=muestra(cb,X,Y,C.U,C.M); t=np.where((s==1)[...,None],f,b).astype(np.float32)
                la=MP[n+'_lado'][...,None]; t=t*(1-la)+np.where((s==1)[...,None],tela,telab)*la
            else:
                t=np.empty(s.shape+(3,),np.float32); t[:]=cs
                if sf is not None:
                    f=muestra(sfr,X,Y,C.US,C.MS).astype(np.float32); w=muestra(v,X,Y,C.US,C.MS); w=np.clip((w-.5)*2.2,0,1)*(s==3)
                    t=t*(1-w[...,None])+f*w[...,None]
            if sombra is not None and n in sombra: t=t.astype(np.float32)*sombra[n][...,None]
            t=np.clip(t,0,255).astype(np.uint8)
            if paso==0: A[y0:y1,x0:x1]=t
            else: c=MP[n+'_core']; A[y0:y1,x0:x1][c]=t[c]
    return A,o
if __name__=='__main__':
    out=R+'av/t/'; os.makedirs(out,exist_ok=True)
    ids=sys.argv[1:]
    if ids[0]=='todo':
        ids=[c['id'] for c in C.CAT]; a,b=int(ids and sys.argv[2]),int(sys.argv[3]); ids=ids[a::b]
    for pid in ids:
        if not os.path.exists(R+f'prob/prod/{pid}_f.img'): print(pid,'SIN FOTO'); continue
        A,o=piel(pid); cv2.imwrite(out+f'piel_{pid}.webp',A,[cv2.IMWRITE_WEBP_QUALITY,84]); print(pid,o.get('met_f'),o.get('met_b'),os.path.getsize(out+f'piel_{pid}.webp')//1024,'KB')

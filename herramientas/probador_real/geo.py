# Mapas fijos: para cada pixel de la "piel" (atlas) dice de qué punto de la prenda plana (canónica) sale el color.
import numpy as np,cv2,sys
sys.path.insert(0,'/tmp/claude-0/s/165325991321/scratchpad/av/py')
from malla import carga
W,H=1812,1736
G=0.332/0.155; YTOP,YHEM=0.909,0.487; RFX=0.31
m,uv,idx,p=carga('airjumping')
def grid(gi):
    o,r,c=m['g'][gi]; return uv[o:o+r*c].reshape(r,c,2),p[o:o+r*c].reshape(r,c,3).astype(np.float32)
def pix(gi,pad=4):
    U,P=grid(gi); r,c=P.shape[:2]; us=U[0,:,0]*W; vs=U[:,0,1]*H
    x0,x1=int(np.floor(us.min()))-pad,int(np.ceil(us.max()))+pad; y0,y1=int(np.floor(vs.min()))-pad,int(np.ceil(vs.max()))+pad
    x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,W),min(y1,H)
    K,I=np.meshgrid(np.interp(np.arange(x0,x1)+.5,us,np.arange(c)),np.interp(np.arange(y0,y1)+.5,vs,np.arange(r)))
    I=I.astype(np.float32);K=K.astype(np.float32)
    return (x0,y0,x1,y1),I,K,P
samp=lambda A,K,I:cv2.remap(A.astype(np.float32),K,I,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def hombro(xc): # línea del hombro en la prenda plana
    d=np.abs(xc-.5); return np.where(d>.135,.085*(d-.135)/(.31-.135),0.)
def torso():
    bb,I,K,P=pix(2); r,c=P.shape[:2]; cc=c-1
    cum=np.zeros((r,c),np.float32); cum[:,1:]=np.cumsum(np.linalg.norm(np.diff(P[:,:,[0,2]],axis=1),axis=2),1)
    kfc=cc/2; kq1,kq3=cc/4,3*cc/4
    cumF=np.array([np.interp(kfc,np.arange(c),cum[i]) for i in range(r)],np.float32)
    S=samp(cum,K,I); X=samp(P[...,0],K,I); Y=samp(P[...,1],K,I)
    CF=np.interp(I[:,0],np.arange(r),cumF)[:,None]; CE=np.interp(I[:,0],np.arange(r),cum[:,-1])[:,None]
    w=ss((I-28)/12); front=(K>=kq1)&(K<kq3)
    hF=(1-w)*X+w*(CF-S); hB=np.where(K<kq1,(1-w)*X+w*S,(1-w)*X+w*(S-CE))
    xr=np.where(front,.5+hF*G,.5-hB*G); dd=np.abs(xr-.5); lado=ss((dd-(RFX-.02))/.035)
    xc=.5+np.sign(xr-.5)*np.minimum(dd,RFX); yc=np.clip((YTOP-Y)/(YTOP-YHEM),0,.955)
    yc=np.maximum(yc,hombro(xc)+.015)
    # casquete (cuello → hombros)
    I28=np.full_like(I,28.); X28=samp(P[...,0],K,I28); Y28=samp(P[...,1],K,I28)
    x1=np.where(front,.5+X28*G,.5-X28*G); y1=np.clip((YTOP-Y28)/(YTOP-YHEM),0,1); y1=np.maximum(y1,hombro(x1)+.015)
    phF=np.where(K<kfc,(kfc-K)/(kfc-kq1),(kfc-K)/(kq3-kfc))*np.pi/2
    phB=np.where(K<kq1,K/kq1,-(cc-K)/(cc-kq3))*np.pi/2
    x0=np.where(front,.5+.125*np.sin(phF),.5-.125*np.sin(phB)); y0=np.where(front,.014+.074*np.cos(phF),.012+.014*np.cos(phB))
    rho=np.clip(I/28,0,1); cap=I<28
    xc=np.where(cap,x0+(x1-x0)*rho,xc); yc=np.where(cap,y0+(y1-y0)*rho,yc)
    return bb,np.where(front,1,2).astype(np.uint8),xc.astype(np.float32),yc.astype(np.float32),dict(Y=Y,X=X,K=K,I=I,lado=np.where(cap,0,lado).astype(np.float32))
def manga(gi,sg):
    bb,I,K,P=pix(gi); r,c=P.shape[:2]; cc=c-1; t=I/(r-1)
    if sg<0:
        front=(K>=cc/4)&(K<3*cc/4); a=np.where(front,(3*cc/4-K)/(cc/2),np.where(K>=3*cc/4,(K-3*cc/4)/(cc/2),(K+cc-3*cc/4)/(cc/2)))
    else:
        front=(K>=cc/4)&(K<3*cc/4); a=np.where(front,(K-cc/4)/(cc/2),np.where(K<cc/4,(cc/4-K)/(cc/2),(cc/4+cc-K)/(cc/2)))
    a=np.clip(a,0,1); So=np.array([.205,.095]); To=np.array([.018,.47]); A=np.array([.176,.505]); Ti=np.array([.15,.552]); t0=.85
    ox=So[0]+(To[0]-So[0])*t; oy=So[1]+(To[1]-So[1])*t
    u1=np.clip(t/t0,0,1); u2=np.clip((t-t0)/(1-t0),0,1)
    ix=np.where(t<t0,So[0]+(A[0]-So[0])*u1,A[0]+(Ti[0]-A[0])*u2); iy=np.where(t<t0,So[1]+(A[1]-So[1])*u1,A[1]+(Ti[1]-A[1])*u2)
    x=(1-a)*ox+a*ix; y=(1-a)*oy+a*iy
    izq=front==(sg<0)   # frente+brazo x<0 → manga izquierda de la foto; espalda+brazo x>0 → también izquierda
    x=np.where(izq,x,1-x)
    return bb,np.where(front,1,2).astype(np.uint8),x.astype(np.float32),y.astype(np.float32),ss((a-.78)/.15).astype(np.float32)
def short(gi,sg,lam=.62,cub=.75):
    bb,I,K,P=pix(gi); r,c=P.shape[:2]; cc=c-1; t=I/(r-1); front=(K>=cc/4)&(K<3*cc/4)
    a=(3*cc/4-K)/(cc/2) if sg<0 else (K-cc/4)/(cc/2)
    u=(a-.5)/cub+.5; u=np.where(u<0,-u,u); u=np.where(u>1,2-u,u); u=np.clip(u,0,1)
    yc=np.clip(1-(1-t)*lam,0,.99); xo=.03*(1-yc)+.014; xi=np.where(yc<.55,.5,.5-.03*(yc-.55)/.45)-.014
    x=xo+u*(xi-xo); x=x if sg<0 else 1-x
    return bb,np.where(front,3,4).astype(np.uint8),x.astype(np.float32),yc.astype(np.float32),dict(t=t,front=front)
if __name__=='__main__':
    out={}
    for n,gi in (('torso',2),('mL',3),('mR',5),('sL',7),('sR',8)):
        bb,I,K,P=pix(gi); out[n+'_core']=(K>0)&(K<P.shape[1]-1)&(I>0)&(I<P.shape[0]-1)
    bb,s,x,y,ex=torso(); out.update(torso_bb=bb,torso_s=s,torso_x=x,torso_y=y,torso_lado=ex['lado'],torso_Y=ex['Y'],torso_K=ex['K'],torso_I=ex['I'])
    for n,gi,sg in (('mL',3,-1),('mR',5,1)):
        bb,s,x,y,la=manga(gi,sg); out.update({n+'_bb':bb,n+'_s':s,n+'_x':x,n+'_y':y,n+'_lado':la})
    for n,gi,sg in (('sL',7,-1),('sR',8,1)):
        bb,s,x,y,ex=short(gi,sg); out.update({n+'_bb':bb,n+'_s':s,n+'_x':x,n+'_y':y,n+'_t':ex['t']})
    np.savez_compressed('/tmp/claude-0/s/165325991321/scratchpad/av/mapas.npz',**out)
    for k in ('torso','mL','mR','sL','sR'): print(k,out[k+'_bb'],out[k+'_x'].shape,'x %.3f..%.3f y %.3f..%.3f'%(out[k+'_x'].min(),out[k+'_x'].max(),out[k+'_y'].min(),out[k+'_y'].max()))

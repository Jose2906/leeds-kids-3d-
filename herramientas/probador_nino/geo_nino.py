# Mapas del niño nuevo: para cada texel de la ropa dice de qué punto de la prenda plana (canónica) sale el color.
import numpy as np, cv2
from scipy import ndimage as ndi
from scipy.special import ellipeinc
D='/tmp/claude-0/s/165325991321/scratchpad/fal3d/nino/'
d=np.load(D+'texel.npz'); P=d['P']; X,Y,Z=P[...,0],P[...,1],P[...,2]; tor,man,pan,vac=d['tor'],d['man'],d['pan'],d['vacio']
ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
RFX=.31
def hombro(xc): dd=np.abs(xc-.5); return np.where(dd>.135,.085*(dd-.135)/(.31-.135),0.)
def perfil(m,y0,y1,dy=.004,h=.007,ymax=None):
    ys=np.arange(y0,y1,dy); R=[]
    for y in ys:
        k=m&(np.abs(Y-y)<h); 
        if k.sum()<300: R.append([np.nan]*4); continue
        x=X[k]; z=Z[k]; R.append([np.percentile(x,1),np.percentile(x,99),np.percentile(z,1),np.percentile(z,99)])
    R=np.array(R)
    for j in range(4):
        ok=~np.isnan(R[:,j]); R[:,j]=np.interp(ys,ys[ok],R[ok,j]); R[:,j]=ndi.gaussian_filter1d(R[:,j],3,mode='nearest')
    return ys,R
# ---------------- camiseta: tronco
ys,R=perfil(tor,.47,.93)
a=(R[:,1]-R[:,0])/2; cx=(R[:,1]+R[:,0])/2; cz=(R[:,3]+R[:,2])/2; bf=R[:,3]-cz; bb=cz-R[:,2]
i70=np.searchsorted(ys,.70); a[i70:]=a[i70-8:i70].mean(); cx[i70:]=cx[i70-8:i70].mean()
A=np.interp(Y,ys,a); CX=np.interp(Y,ys,cx); CZ=np.interp(Y,ys,cz); BF=np.interp(Y,ys,bf); BB=np.interp(Y,ys,bb)
i60=np.searchsorted(ys,.60); q=a[i60]*ellipeinc(np.pi/2,1-(bf[i60]/a[i60])**2); G=.332/q*.84; GY=1.95; print('cuarto de contorno en y=.60: %.3f  G=%.2f  a=%.3f bf=%.3f bb=%.3f'%(q,G,a[i60],bf[i60],bb[i60]))
# línea del hombro (por donde pasa la costura frente/espalda arriba)
xs=np.linspace(-.17,.17,69); zr=np.full(len(xs),np.nan); arr=(tor|man)&(Y>.80)
for i,x in enumerate(xs):
    k=arr&(np.abs(X-x)<.004)
    if k.sum()>200: yy=Y[k]; top=yy>np.percentile(yy,97); zr[i]=np.median(Z[k][top])
ok=~np.isnan(zr); zr=np.interp(xs,xs[ok],zr[ok]); zr=ndi.gaussian_filter1d(zr,3,mode='nearest'); ZR=np.interp(X,xs,zr)
wt=ss((Y-.80)/.07); ZS=CZ*(1-wt)+ZR*wt
front=Z>=ZS
dz=Z-CZ; b=np.where(dz>=0,BF,BB); phi=np.arctan2((X-CX)/A,np.abs(dz)/np.maximum(b,1e-4)); arc=A*ellipeinc(phi,1-(b/A)**2)
w=1-ss((Y-.79)/.07); h=(1-w)*(X-CX)+w*arc
xr=np.where(front,.5+h*G,.5-h*G); dd=np.abs(xr-.5); lado=ss((dd-(RFX-.02))/.035); xc=.5+np.sign(xr-.5)*np.minimum(dd,RFX)
YTOP=.922; yc=np.clip((YTOP-Y)*GY,0,.955); yc=np.maximum(yc,hombro(xc)+.015)
# cuello: el borde del cuello cae sobre la curva del cuello de la prenda plana
kn=tor&(Y>.915); nx=float(np.median(X[kn])); nz=float(np.median(Z[kn])); r=np.hypot(X-nx,Z-nz); r0=float(np.percentile(r[kn],60)); NY=.905; DEL=.035
print('cuello: eje x=%.3f z=%.3f radio=%.3f'%(nx,nz,r0))
d3=np.hypot(np.maximum(r-r0,0),np.minimum(Y-NY,0)); rho=ss(d3/DEL)
fcap=(Z-nz)>=0; ph=np.arctan2(X-nx,np.abs(Z-nz))
x0=np.where(fcap,.5+.125*np.sin(ph),.5-.125*np.sin(ph)); y0=np.where(fcap,.014+.074*np.cos(ph),.012+.014*np.cos(ph))
cap=rho<1; frontT=np.where(rho<.5,fcap,front)
xcT=np.where(cap,x0+(xc-x0)*rho,xc); ycT=np.where(cap,y0+(yc-y0)*rho,yc); ladoT=np.where(cap,lado*rho,lado)
# ---------------- mangas
def manga(sg):
    k=man&((X>0) if sg>0 else (X<0)); p=P[k&(Y>.67)]; c=p.mean(0); u,s,vt=np.linalg.svd(p[::17]-c,full_matrices=False); dax=vt[0]; dax=dax if dax[1]<0 else -dax   # eje del brazo, hacia el puño
    o=np.array([sg,0,0.]); o=o-dax*(o@dax); o/=np.linalg.norm(o); f=np.array([0,0,1.]); f=f-dax*(f@dax)-o*(f@o); f/=np.linalg.norm(f)
    q=P-c; pr=q@dax; lo,hi=np.percentile(pr[k&(Y>.67)],[1,99]); t=np.clip((pr-lo)/(hi-lo),0,1)
    th=np.arctan2(q@f,q@o); fr=th>=0; aa=np.clip(np.abs(th)/np.pi,0,1)
    So=np.array([.205,.095]); To=np.array([.018,.47]); Ap=np.array([.176,.505]); Ti=np.array([.15,.552]); t0=.85
    ox=So[0]+(To[0]-So[0])*t; oy=So[1]+(To[1]-So[1])*t; u1=np.clip(t/t0,0,1); u2=np.clip((t-t0)/(1-t0),0,1)
    ix=np.where(t<t0,So[0]+(Ap[0]-So[0])*u1,Ap[0]+(Ti[0]-Ap[0])*u2); iy=np.where(t<t0,So[1]+(Ap[1]-So[1])*u1,Ap[1]+(Ti[1]-Ap[1])*u2)
    x=(1-aa)*ox+aa*ix; y=(1-aa)*oy+aa*iy; izq=fr==(sg<0); x=np.where(izq,x,1-x)
    print('manga',sg,'eje',dax.round(2),'largo %.3f'%(hi-lo),'texeles',int(k.sum()))
    return k,fr,x,y,ss((aa-.78)/.15)
S=np.zeros(Y.shape,np.uint8); XC=np.zeros(Y.shape,np.float32); YC=np.zeros(Y.shape,np.float32); LA=np.zeros(Y.shape,np.float32)
S[tor]=np.where(frontT,1,2)[tor]; XC[tor]=xcT[tor]; YC[tor]=ycT[tor]; LA[tor]=ladoT[tor]
for sg in (-1,1):
    k,fr,x,y,la=manga(sg); S[k]=np.where(fr,1,2)[k]; XC[k]=x[k]; YC[k]=y[k]; LA[k]=la[k]
# ---------------- pantaloneta
ysp,Rp=perfil(pan,.28,.55); ap=(Rp[:,1]-Rp[:,0])/2; cxp=(Rp[:,1]+Rp[:,0])/2; czp=(Rp[:,3]+Rp[:,2])/2
AP=np.interp(Y,ysp,ap); CXP=np.interp(Y,ysp,cxp); CZP=np.interp(Y,ysp,czp)
YTS,YBS=.56,float(d['med'][8]); ycs=np.clip((YTS-Y)/(YTS-YBS),0,.99); hw=float(np.median(ap[(ysp>.30)&(ysp<.46)])); xs_=np.clip(.5+(X-CXP)/hw*.47,.02,.98)
fs=Z>=CZP; lados=ss((np.abs(X-CXP)/AP-.80)/.17)
S[pan]=np.where(fs,3,4)[pan]; XC[pan]=xs_[pan]; YC[pan]=ycs[pan]; LA[pan]=lados[pan]
print('pantaloneta medio ancho %.3f  y %.3f..%.3f'%(hw,YBS,YTS))
np.savez_compressed(D+'mapas_nino.npz',S=S,X=XC,Y=YC,L=LA,tor=tor,man=man,pan=pan,vac=vac)
# vista de control: rejilla canónica pintada en el atlas
v=np.zeros(Y.shape+(3,),np.uint8); g=((np.floor(XC*20)+np.floor(YC*20))%2).astype(np.uint8)
v[...,0]=np.where(S>0,80+120*g,0); v[...,1]=np.where((S==1)|(S==3),200,60)*(S>0); v[...,2]=(LA*255).astype(np.uint8)*(S>0)
cv2.imwrite(D+'mapa_ctrl.jpg',v[::3,::3])

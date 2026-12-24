# lisa.json: por cada punto de la figura, cuánto correr la proyección para que los pliegues no ondulen las letras
import json,base64,numpy as np,cv2
from scipy.sparse import csr_matrix,diags
W='/tmp/claude-0/s/165325991321/scratchpad/fal3d/hd/web/probador_nino/'
m=json.load(open(W+'malla.json')); f=json.load(open(W+'forma.json')); n=m['v']; b=lambda s,t:np.frombuffer(base64.b64decode(s),t)
lo,hi=np.array(m['lo']),np.array(m['hi']); P=b(f['p'],'<u2').reshape(n,-1)[:,:3]/65535*(hi-lo)+lo; U=b(m['u'],'<u2').reshape(n,2)/65535; I=b(m['i'],'<u2' if len(base64.b64decode(m['i']))==2*m['n'] else '<u4').reshape(-1,3).astype(int)
z=cv2.imread(W+'zonas.png'); H=z.shape[0]; c=z[np.clip((U[:,1]*H).astype(int),0,H-1),np.clip((U[:,0]*2*H).astype(int),0,H-1)].astype(int); cab=U[:,0]>=.5
q=np.round(P/3e-5).astype(np.int64); _,w=np.unique(q,axis=0,return_inverse=True); w=w.ravel(); N=w.max()+1
def z_v(k): a=np.bincount(w,(k&~cab).astype(float),N)>0; return a
tor=z_v(c[:,1]>100)|z_v(c[:,0]>100)&False; pan=z_v(c[:,2]>100); p=np.stack([np.bincount(w,P[:,i],N)/np.bincount(w,minlength=N) for i in range(3)],1); tor&=p[:,1]>.45
# tronco como cilindro suave: radio promedio por ángulo y altura; los pliegues solo cambian el radio
D=np.zeros((N,3)); t=tor&(p[:,1]<.90); x,y,zz=p[t].T; z0=np.interp(y,[.47,.80,.90],[.004,.004,-.02]); fi=np.arctan2(x,zz-z0); r=np.hypot(x,zz-z0); from scipy.spatial import cKDTree
R=.10; C=np.c_[fi*R,y]; Cw=np.r_[C,C+[2*np.pi*R,0],C-[2*np.pi*R,0]]; di,qq=cKDTree(Cw).query(C,k=400); W_=np.exp(-.5*(di/.026)**2); rr=np.r_[r,r,r][qq]
# regresión local (plano) para no encoger
dx=Cw[qq]-C[:,None]; B=np.concatenate([np.ones(dx.shape[:2]+(1,)),dx,dx**2],2); G=np.einsum('nki,nk,nkj->nij',B,W_,B)+np.eye(5)*1e-9; v=np.einsum('nki,nk,nk->ni',B,W_,rr); rs=np.linalg.solve(G,v[...,None])[:,0,0]
k=np.clip((.885-y)/.05,0,1); k=k*k*(3-2*k); D[t,0]=np.clip(x*(rs/np.maximum(r,.03)-1),-.015,.015)*k*.6
u=lambda v,a,b:np.clip((v-a)/(b-a),0,1); D[t,0]*=1-u(np.abs(x),.070,.092)*u(y,.625,.675)
dn,qn=cKDTree(p[t]).query(p); ce=(~tor)&(dn<.014)&(p[:,1]<.90); D[ce]=D[np.where(t)[0][qn[ce]]]
d=D[w][:,:2]; print('corrimiento p50 p95 max',np.percentile(np.abs(d[:,0][d[:,0]!=0]),[50,95,99.9]).round(4)); o=np.clip(d/.03*127,-127,127).round().astype(np.int8)
json.dump({'d':base64.b64encode(np.c_[o,o*0].tobytes()).decode()},open(W+'lisa.json','w'))

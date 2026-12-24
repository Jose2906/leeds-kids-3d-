# Cuerpo del niño para el visor nuevo: cuerpo.webp (piel + sombra de la ropa), zonas.png y medidas.
import numpy as np,cv2,json,os
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
S='/tmp/claude-0/s/165325991321/scratchpad/fal3d/'; O=S+'hd/web/probador_nino/'; os.makedirs(O+'piel',exist_ok=True)
d=np.load(S+'nino/texel.npz'); P=d['P'].astype(np.float32); X,Y,Z=P[...,0],P[...,1],P[...,2]; tor,man,pan,vac=[d[k].astype(bool) for k in('tor','man','pan','vacio')]
B=cv2.imread(S+'web/probador360/base.webp')[:,:2048].copy(); L=cv2.cvtColor(B,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32)
f=B.astype(np.float32); sat=f.max(-1)-f.min(-1)
suelto=(~tor)&(~man)&(~pan)&(~vac)&(f.mean(-1)>60)&(sat<45)&(Y>.26)&(Y<.52)&(np.abs(X)<.15); suelto=cv2.dilate(suelto.astype(np.uint8),np.ones((5,5)))>0; suelto&=(~tor)&(~man)&(~vac)&(Y>.26)&(Y<.52)&(np.abs(X)<.15)&((sat<60)|pan)
print('sueltos a pantaloneta',int((suelto&~pan).sum())); nuevo=suelto&~pan; pan|=nuevo
ab_=(tor|man)&(Y<.4745)&(Y>.26); tor&=~ab_; man&=~ab_; pan|=ab_; nuevo|=ab_; print('bajo el dobladillo',int(ab_.sum()))
bj=man&(Y<.655); man&=~bj; tor|=bj; print('manga suelta',int(bj.sum()))
hu=(~vac)&(~pan)&(~tor)&(~man)&(Y>.30)&(Y<.4745)&(np.abs(X)<.082); pan|=hu; nuevo|=hu; print('huecos pantaloneta',int(hu.sum()))
tee=tor|man
# bordes de tela parejos (cuello, puños y dobladillo): sin dientes ni manchas grises
val=~vac; bl=lambda m,sg:cv2.GaussianBlur(m.astype(np.float32),(0,0),sg)
def parejo(m,sg=5): return val&(bl(m&val,sg)/np.maximum(bl(val,sg),1e-3)>.5)
ropa0=tee|pan; ropa=parejo(ropa0); arriba=(Y>.60)&(bl(ropa0,9)>.02); ropa=np.where(arriba,ropa,ropa0)
_,(iy,ix)=ndi.distance_transform_edt(~ropa0,return_indices=True); g=ropa&~ropa0; tor[g]=tor[iy[g],ix[g]]; man[g]=man[iy[g],ix[g]]
sk=val&~ropa0; dentro=cv2.erode(ropa0.astype(np.uint8),np.ones((3,3)))>0; _,(iy,ix)=ndi.distance_transform_edt(~cv2.erode(sk.astype(np.uint8),np.ones((9,9))).astype(bool),return_indices=True); q=ropa0&~ropa; B[q]=B[iy[q],ix[q]]; tor&=ropa; man&=ropa; pan&=ropa
borde=cv2.dilate((val&~ropa).astype(np.uint8),np.ones((15,15)))>0; tee=tor|man
malo=tee&(borde|g)&(L<np.percentile(L[tee],85)*.86); nb0=lambda a,m,sig:cv2.GaussianBlur(a*m,(0,0),sig)/np.maximum(cv2.GaussianBlur(m.astype(np.float32),(0,0),sig),1e-4); L=np.where(malo,nb0(L,tee&~malo,9),L); print('bordes corregidos',int(malo.sum()))
# sombra camiseta
sh=np.ones(L.shape,np.float32); s=np.clip(L/np.percentile(L[tee],85),.45,1.06); sh[tee]=(1-.95*(1-s))[tee]
def nb(a,m,sig): w=cv2.GaussianBlur(m.astype(np.float32),(0,0),sig); return cv2.GaussianBlur(a*m,(0,0),sig)/np.maximum(w,1e-3)
# pantaloneta: sombra promediada en 3D (así no se ven los parches del mapa) + pliegues suaves
m=pan&~nuevo&~borde&(L>np.percentile(L[pan&~nuevo],15)); a=P[m][::150]*[1,.6,1]; la=L[m][::150]; pp=P[pan]*[1,.6,1]; di,qq=cKDTree(a).query(pp[::7],k=160,workers=4); w=np.exp(-(di/.030)**2)+1e-9; g7=(la[qq]*w).sum(1)/w.sum(1)
_,q1=cKDTree(pp[::7]).query(pp,k=6,workers=4); gp=g7[q1].mean(1); q=np.ones(L.shape,np.float32); q[pan]=np.clip(1-.26*(1-gp/np.percentile(gp,60)),.92,1.03); print('sombra pantaloneta',np.percentile(q[pan],[1,50,99]))
q*=1-.04*np.exp(-(X/.022)**2)*np.clip((Y-.34)/.06,0,1); th=np.arctan2(Z,np.abs(X)-.06); q*=1+.022*np.sin(5*th+7*Y+1.3)+.014*np.sin(9*th-11*Y+.8)
hem=float(np.percentile(Y[tor],.5)); bajo=float(np.percentile(Y[pan],.5)); print('dobladillo camiseta %.3f pantaloneta %.3f'%(hem,bajo))
q*=1-.38*np.exp(-np.clip(hem-Y,0,1)/.010); q*=1-.16*np.exp(-((Y-bajo-.013)/.0016)**2); sh[pan]=q[pan]
# cuello y dobladillo de la camiseta: tono parejo promediado en 3D
cue=tor&(np.abs(X)<.074)&(Y>.80)&np.where(Z>-.01,(X/.069)**2+(np.minimum(Y-.902,0)/.045)**2<1,(X/.069)**2+(np.minimum(Y-.915,0)/.021)**2<1); cue|=tor&(np.abs(X)<.074)&(Y>.884); cue|=tor&(Y>.86)&(sh<.86)
for zo,p0 in((cue,.985),(tor&(Y<.506),.97)):
    ps=P[zo]; an=sh[zo].copy(); v0=np.clip(sh[zo],p0-.03,1.03)[::9]; di,qq=cKDTree(ps[::9]).query(ps,k=40,workers=4); sh[zo]=np.median(v0[qq],1); a=np.clip((.506-Y[zo])/.008,0,1) if p0<.98 else 1.; sh[zo]=sh[zo]*a+an*(1-a)
sh[tor]*=(1-.07*np.exp(-((Y-.4935)/.0013)**2))[tor];
A=B.astype(np.float32); cl=tee|pan; A[cl]=(np.clip(sh,0,1.1)*.9*255)[cl][:,None]
# cuello: franja junto al borde de la abertura
piel=(~cl)&(~vac)&(Y>.86)&(Y<.96)&(np.hypot(X,Z)<.085); print('piel de cuello',int(piel.sum()))
kn=tor&(Y>.83); t=cKDTree(P[piel][::3]); dd=np.full(L.shape,9,np.float32); dd[kn]=t.query(P[kn],workers=4)[0]
print('dist cuello pct',np.percentile(dd[kn],[1,5,20,50]).round(4))
np.save('dd.npy',dd)
col=tor&(dd<.0165)
z=np.zeros(L.shape+(3,),np.float32)   # B,G,R en cv2 → R pantaloneta, G tronco, B manga
z[...,2]=pan; z[...,1]=tor; z[...,0]=man
dv,(jy,jx)=ndi.distance_transform_edt(vac,return_indices=True); c=vac; A[c]=A[jy[c],jx[c]]; z[c]=z[jy[c],jx[c]]
cv2.imwrite(O+'cuerpo.webp',np.clip(A,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(O+'zonas.png',(cv2.GaussianBlur(z,(0,0),1.1)*255).round().astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9])
np.savez_compressed('zonas.npz',tor=tor,man=man,pan=pan)
print({k:os.path.getsize(O+k)//1024 for k in('cuerpo.webp','zonas.png')})
# medidas: silueta del tronco por altura, línea de hombro y mangas
M={}
for sg in(-1,1):
    k=man&((X>0) if sg>0 else (X<0))&(Y>.67); p=P[k]; ce=p.mean(0); u,s_,vt=np.linalg.svd(p[::17]-ce,full_matrices=False); ax=vt[0] if vt[0][1]<0 else -vt[0]
    o=np.array([sg,0,0.]); o=o-ax*(o@ax); o/=np.linalg.norm(o); fz=np.array([0,0,1.]); fz=fz-ax*(fz@ax)-o*(fz@o); fz/=np.linalg.norm(fz); pr=(p-ce)@ax; lo,hi=np.percentile(pr,[.5,99.5])
    r=np.hypot((p-ce)@o,(p-ce)@fz); M['m%d'%(sg>0)]=dict(c=ce.tolist(),a=ax.tolist(),o=o.tolist(),f=fz.tolist(),lo=float(lo),hi=float(hi),r=float(np.median(r)))
print(json.dumps(M)); ys=np.arange(.47,.935,.01); sil=[[float(y),*np.percentile(X[tor&(np.abs(Y-y)<.005)],[.5,99.5]).round(4).tolist(),*np.percentile(Z[tor&(np.abs(Y-y)<.005)],[1,50,99]).round(3).tolist()] for y in ys if (tor&(np.abs(Y-y)<.005)).sum()>200]
for r in sil[::3]+sil[-6:]: print([round(v,3) for v in r])
xs=np.arange(-.14,.141,.02); print('cresta',[(round(float(x),2),round(float(np.percentile(Y[tee&(np.abs(X-x)<.004)],99.7)),3)) for x in xs])
k=tor&(dd<.02)&(Z>0)&(np.abs(X)<.01); print('cuello frente y',np.percentile(Y[k],[2,50,98])); k=tor&(dd<.02)&(Z<0)&(np.abs(X)<.01); print('cuello atras y',np.percentile(Y[k],[2,50,98]))
M['sil']=sil; M['hem']=hem; M['bajo']=bajo; json.dump(M,open('medidas.json','w'))

"""Viste al muñeco 3D con un conjunto a partir de las imágenes IA (frente y espalda):
1) tela: se reconocen los colores lisos de la prenda (paleta) y se rellena TODO el muñeco por zonas de color,
   propagando cada zona a los costados en 3D (sin manchas);
2) estampados: se copian de las imágenes solo donde se ven de frente o de espalda, fundidos con la tela."""
import sys; sys.path.insert(0,'/home/claude/work')
import numpy as np, cv2, os
from PIL import Image
from scipy.spatial import cKDTree
from pintar3 import V, base, reg, ropa, cov, WF, WB, mapa, person_mask, EE, enc, ginv, dec, P
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lab(c): return cv2.cvtColor(np.clip(c,0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32)
G=ropa&cov
GI=np.argwhere(G); PG=P[GI[:,0],GI[:,1]]*np.array([1,1.0,1],np.float32)
TREE=cKDTree(PG)
SHORT=np.isin(reg,[4,5])[GI[:,0],GI[:,1]]
def proyectar(id_,src):
    proj={}
    for nm,s,Wi in (('f','_frente',WF),('b','_espalda',WB)):
        fn=f'{src}/{id_}{s}_fix.png'
        if not os.path.exists(fn): fn=f'{src}/{id_}{s}.png'
        img=np.asarray(Image.open(fn).convert('RGB')).astype(np.float32)
        val=person_mask(img).astype(np.float32)
        v=V[nm]; ax,ay=mapa(Wi,v['px'],v['py'])
        c=cv2.remap(img,ax,ay,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        Em=np.maximum(cv2.remap(EE[nm],v['px'].astype(np.float32),v['py'].astype(np.float32),cv2.INTER_LINEAR),0.5)
        c=enc(ginv(dec(c))/Em[...,None])
        ok=cv2.remap(val,ax,ay,cv2.INTER_NEAREST,borderMode=cv2.BORDER_CONSTANT,borderValue=0)>0
        proj[nm]=(c,v['vis']&ok,v['fac'].astype(np.float32))
    return proj
def paleta(samples,min_frac=0.025):
    L=lab(samples); q=np.round(L/np.array([22,10,10])).astype(np.int32)
    key=(q[:,0]*64+q[:,1]+32)*64+q[:,2]+32
    u,inv,cnt=np.unique(key,return_inverse=True,return_counts=True)
    order=np.argsort(-cnt); pal=[]
    for k in order:
        if cnt[k]<min_frac*len(samples): break
        m=inv==k; cl=np.median(L[m],0)
        if all(np.linalg.norm(cl-p)>18 for p in pal): pal.append(cl)
    return np.array(pal)
def vestir(id_,src='ia/hd'):
    proj=proyectar(id_,src)
    # muestras confiables por texel de ropa (la vista que mejor lo ve)
    best=np.full(len(GI),-1.0,np.float32); col=np.zeros((len(GI),3),np.float32)
    for nm in 'fb':
        c,vis,fac=proj[nm]; f=np.where(vis[GI[:,0],GI[:,1]],fac[GI[:,0],GI[:,1]],-1)
        better=f>best; best[better]=f[better]; col[better]=c[GI[better,0],GI[better,1]]
    rel=best>0.5
    out=base.copy()
    for part,sel in (('short',SHORT),('camiseta',~SHORT)):
        idx=np.nonzero(sel)[0]; r=idx[rel[idx]]
        pal=paleta(col[r]); Lc=lab(col[r])
        d=np.linalg.norm(Lc[:,None]-pal[None],axis=2); lbl=np.argmin(d,1); fabric=d[np.arange(len(r)),lbl]<20
        # etiqueta de tela para cada texel de la prenda: vecinos confiables más cercanos en 3D (votación)
        src_i=r[fabric]; src_l=lbl[fabric]
        PV=PG*np.array([1,0.35,1],np.float32); tr=cKDTree(PV[src_i]); dd,ii=tr.query(PV[idx],k=40)
        votes=np.zeros((len(idx),len(pal)),np.float32)
        w=1/np.maximum(dd,1e-3)
        for j in range(len(pal)): votes[:,j]=(w*(src_l[ii]==j)).sum(1)
        lab_all=np.argmax(votes,1)
        palrgb=np.array([np.median(col[src_i[src_l==j]],0) for j in range(len(pal))])
        if part=='camiseta':
            # torso: decidir la zona de color en una rejilla (altura x ángulo alrededor del cuerpo) y suavizarla,
            # así las franjas y paneles quedan rectos y limpios
            body=np.isin(reg[GI[idx,0],GI[idx,1]],[1,2])
            Pb=PG[idx[body]]; xc=np.median(Pb[:,0]); zc=np.median(Pb[:,2])
            ys=PG[idx,1]; th=np.arctan2(PG[idx,2]-zc,PG[idx,0]-xc)
            NY,NT=160,180; y0,y1=np.percentile(Pb[:,1],[0.5,99.5])
            iy=np.clip(((ys-y0)/(y1-y0)*NY).astype(int),0,NY-1); it=((th+np.pi)/(2*np.pi)*NT).astype(int)%NT
            grid=np.zeros((len(pal),NY,NT),np.float32)
            rsel=np.isin(idx,src_i)
            pos=np.searchsorted(idx,src_i)
            gb=body[pos]
            np.add.at(grid,(src_l[gb],iy[pos][gb],it[pos][gb]),1)
            for j in range(len(pal)):
                g=np.concatenate([grid[j][:,-20:],grid[j],grid[j][:,:20]],1)
                g=cv2.GaussianBlur(g,(0,0),sigmaX=1.5,sigmaY=1.5)[:,20:-20]
                grid[j]=g
            tot=grid.sum(0); known=tot>0.35
            gl=np.argmax(grid,0)
            # bins sin datos (los costados): copiar la zona conocida más cercana en la misma columna (paneles verticales)
            for t in range(NT):
                kk=np.nonzero(known[:,t])[0]
                if len(kk)==0: continue
                for yy in np.nonzero(~known[:,t])[0]:
                    gl[yy,t]=gl[kk[np.argmin(np.abs(kk-yy))],t]
            # debajo de la axila los paneles son verticales: en los costados (sin datos) usar la mayoría de su columna
            ya=int(NY*0.66)
            maj=np.zeros(NT,np.int64)
            for t in range(NT):
                kk=known[int(NY*0.12):ya,t]; vals=gl[int(NY*0.12):ya,t][kk]
                maj[t]=np.bincount(vals,minlength=len(pal)).argmax() if len(vals) else -1
            mm=maj.copy()
            for t in range(NT):
                w=[maj[(t+d)%NT] for d in range(-4,5) if maj[(t+d)%NT]>=0]
                if w: mm[t]=np.bincount(w).argmax()
            low=np.zeros_like(known); low[:ya]=True
            side=low
            for t in range(NT):
                if mm[t]>=0: gl[side[:,t],t]=mm[t]
            colk=known.any(0)
            okc=np.nonzero(colk)[0]
            for t in np.nonzero(~colk)[0]:
                dd=np.minimum(np.abs(okc-t),NT-np.abs(okc-t)); gl[:,t]=gl[:,okc[np.argmin(dd)]]
            gl=gl.astype(np.uint8)
            for _ in range(3):
                pad=np.concatenate([gl[:,-12:],gl,gl[:,:12]],1); pad=cv2.medianBlur(pad,9); gl=pad[:,12:-12].copy()
            # quitar islas pequeñas (letras del estampado) y dejar solo paneles grandes
            for _ in range(2):
                for j in range(len(pal)):
                    n,lb,st,_c=cv2.connectedComponentsWithStats((gl==j).astype(np.uint8),connectivity=4)
                    for k in range(1,n):
                        if st[k,cv2.CC_STAT_AREA]<NY*NT*0.012:
                            m=lb==k; ring=cv2.dilate(m.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)&~m
                            vals=gl[ring]; vals=vals[vals!=j]
                            if len(vals): gl[m]=np.bincount(vals).argmax()
            if os.environ.get('DBG'):
                pr=np.clip(palrgb,0,255).astype(np.uint8); Image.fromarray(pr[gl]).resize((NT*4,NY*4),Image.NEAREST).save('bk/grid.png')
                cnt=np.zeros((NY,NT),np.uint8); np.add.at(cnt,(iy[pos][gb],it[pos][gb]),1); Image.fromarray((np.minimum(cnt,10)*25).astype(np.uint8)).resize((NT*4,NY*4)).save('bk/grid_cnt.png')
            lab_all[body]=gl[iy[body],it[body]]
        # color de tela por etiqueta (en RGB, mediana de sus muestras)
        img=np.zeros(base.shape,np.float32); 
        oh=np.zeros(base.shape[:2]+(len(pal),),np.float32)
        oh[GI[idx,0],GI[idx,1],lab_all]=1
        for j in range(len(pal)): oh[...,j]=cv2.GaussianBlur(oh[...,j],(0,0),2.5)
        s=oh.sum(2,keepdims=True); m=s[...,0]>0
        flat=(oh@palrgb)/np.maximum(s,1e-6)
        ms=np.zeros(base.shape[:2],bool); ms[GI[idx,0],GI[idx,1]]=True
        out[ms]=flat[ms]
        print(id_,part,'paleta',palrgb.round().astype(int).tolist())
    # pliegues suaves del muñeco base
    Lb=base.mean(2); det=np.clip(Lb/np.maximum(cv2.GaussianBlur(Lb,(0,0),10),1),0.9,1.07)
    out[G]=out[G]*det[G][:,None]
    flatlayer=out.copy()
    # franja de altura donde puede ir estampado (lejos del dobladillo y de la cintura, que se cruzan con la otra prenda)
    Y=P[...,1]; YBAND=np.zeros(Y.shape,np.float32)
    for rs,lo_m,hi_m in (([1,2],0.10,0.04),([3],0.0,0.0),([4,5],0.10,0.10)):
        m=np.isin(reg,rs)&cov; y0,y1=np.percentile(Y[m],[1,99]); h=y1-y0
        YBAND[m]=smooth(y0+h*lo_m,y0+h*(lo_m+0.04),Y[m])*(1-smooth(y1-h*(hi_m+0.04),y1-h*hi_m,Y[m])) if (lo_m or hi_m) else 1
    # estampados y detalles: imagen IA donde se ve bien, fundida con la tela
    for nm in 'fb':
        c,vis,fac=proj[nm]
        dif=np.linalg.norm(lab(c.reshape(-1,3))-lab(flatlayer.reshape(-1,3)),axis=1).reshape(fac.shape)
        dif=cv2.dilate(cv2.GaussianBlur(dif,(0,0),1.0),np.ones((3,3),np.uint8))
        a=(vis&G).astype(np.float32)*smooth(0.70,0.84,fac)*smooth(10,22,dif)*YBAND*(0 if os.environ.get('NODECAL') else 1)
        a=cv2.GaussianBlur(a,(0,0),1.2)*G
        out=out*(1-a[...,None])+c*a[...,None]
    # sangrado de bordes
    M=G.astype(np.float32); free=~cov; acc=out*M[...,None]; Mc=M.copy()
    for _ in range(10):
        sc=cv2.blur(acc,(3,3)); sm=cv2.blur(Mc,(3,3)); grow=(sm>0)&(Mc==0)&free
        acc[grow]=sc[grow]/sm[grow][:,None]; Mc[grow]=1
    g=(Mc>0)&free; out[g]=acc[g]
    return np.clip(out,0,255).astype(np.uint8)
if __name__=='__main__':
    id_=sys.argv[1]; o=vestir(id_)
    Image.fromarray(o).save(sys.argv[2] if len(sys.argv)>2 else f'bk/tex_{id_}.png')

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
# arreglar el mapa de zonas: pedazos marcados como "manga" que en realidad están en el torso (cerca del dobladillo)
_m3=((reg==3)&cov).astype(np.uint8)
_n,_lb,_st,_c=cv2.connectedComponentsWithStats(_m3,connectivity=8)
_bd=np.isin(reg,[1,2])&cov; _zc=np.median(P[_bd][:,2])
for _k in range(1,_n):
    _mk=_lb==_k
    if np.median(P[_mk][:,1])<-0.02:
        reg[_mk&(P[...,2]<_zc)]=1; reg[_mk&(P[...,2]>=_zc)]=2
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
def paleta(samples,min_frac=0.02):
    L=lab(samples); W=np.array([0.3,1,1],np.float32); Lw=L*W
    q=np.round(Lw/np.array([10,8,8])).astype(np.int32)
    key=(q[:,0]*64+q[:,1]+32)*64+q[:,2]+32
    u,inv,cnt=np.unique(key,return_inverse=True,return_counts=True)
    order=np.argsort(-cnt); pal=[]; palw=[]
    for k in order:
        if cnt[k]<min_frac*len(samples): break
        m=inv==k; cl=np.median(L[m],0)
        if all(np.linalg.norm((cl-p)*W)>15 for p in pal): pal.append(cl)
    return np.array(pal)
def vestir(id_,src='ia/hd'):
    global RIM; RIM=np.zeros(base.shape[:2],bool)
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
            # costados (sin datos): en cada fila tomar el color del borde visto más cercano (izquierda o derecha):
            # es lo que se ve en la silueta de las fotos de frente y de espalda a esa altura
            unk=~known
            for yy in range(NY):
                kk=np.nonzero(known[yy])[0]
                if len(kk)==0: continue
                for t in np.nonzero(unk[yy])[0]:
                    dd=np.minimum(np.abs(kk-t),NT-np.abs(kk-t)); gl[yy,t]=gl[yy,kk[np.argmin(dd)]]
            # filas sin nada: copiar la fila conocida más cercana
            rowk=known.any(1); okr=np.nonzero(rowk)[0]
            for yy in np.nonzero(~rowk)[0]: gl[yy]=gl[okr[np.argmin(np.abs(okr-yy))]]
            # en los costados, bordes rectos: mediana vertical solo dentro de la zona sin datos
            g2=gl.copy()
            for t in range(NT):
                col=gl[:,t]; m=unk[:,t]
                if m.sum()<5: continue
                for yy in np.nonzero(m)[0]:
                    lo_,hi_=max(0,yy-12),min(NY,yy+13); v=col[lo_:hi_][m[lo_:hi_]]
                    g2[yy,t]=np.bincount(v,minlength=len(pal)).argmax()
            gl=g2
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
            if os.environ.get('GRID'): lab_all[body]=gl[iy[body],it[body]]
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
    # costados del torso: el color que se ve en el borde de la silueta (de frente y de espalda) a la misma altura
    TB=np.isin(reg,[1,2])&cov
    Pt=P[TB]; xc_,zc_=np.median(Pt[:,0]),np.median(Pt[:,2]); ya_,yb_=np.percentile(Pt[:,1],[0.5,99.5])
    NB=120
    def ybin(y): return np.clip(((y-ya_)/(yb_-ya_)*NB).astype(int),0,NB-1)
    skinc={}
    for nm in 'fb':
        c,vis,fac=proj[nm]
        armz=cov&~ropa&vis&(fac>0.5)&(P[...,1]<np.percentile(Pt[:,1],80))
        skinc[nm]=np.median(c[armz],0) if armz.sum()>500 else np.array([230,190,170],np.float32)
    EDGE={}
    for nm in 'fb':
        c,vis,fac=proj[nm]
        for sgn in (-1,1):
            m=TB&vis&(fac>0.22)&(fac<0.5)&((P[...,0]-xc_)*sgn>0)
            cc=c[m]; yy=ybin(P[m][:,1])
            nsk=np.linalg.norm(lab(cc)-lab(skinc[nm][None])[0],axis=1)>22
            cc,yy=cc[nsk],yy[nsk]
            tab=np.full((NB,3),np.nan,np.float32)
            for b in range(NB):
                v=cc[yy==b]
                if len(v)>=4: tab[b]=np.median(v,0)
            okb=~np.isnan(tab[:,0])
            if okb.sum()==0: continue
            idxs=np.nonzero(okb)[0]
            for b in np.nonzero(~okb)[0]: tab[b]=tab[idxs[np.argmin(np.abs(idxs-b))]]
            sm=tab.copy()
            for b in range(NB):
                lo_,hi_=max(0,b-6),min(NB,b+7); sm[b]=np.median(tab[lo_:hi_],0)
            EDGE[(nm,sgn)]=sm
    if len(EDGE)==4:
        ti=np.argwhere(TB); Pp=P[ti[:,0],ti[:,1]]
        bb=ybin(Pp[:,1]); sg=np.where(Pp[:,0]>xc_,1,-1)
        cf=np.where(sg[:,None]>0,EDGE[('f',1)][bb],EDGE[('f',-1)][bb])
        cb=np.where(sg[:,None]>0,EDGE[('b',1)][bb],EDGE[('b',-1)][bb])
        wb=smooth(-0.025,0.025,Pp[:,2]-zc_)[:,None]
        ce=cf*(1-wb)+cb*wb
        ff=np.maximum(proj['f'][2][ti[:,0],ti[:,1]],proj['b'][2][ti[:,0],ti[:,1]])
        ws=(1-smooth(0.45,0.66,ff))[:,None]
        out[ti[:,0],ti[:,1]]=out[ti[:,0],ti[:,1]]*(1-ws)+ce*ws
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
        # piel (brazos y manos que tapan la ropa en la foto IA): no copiarla como estampado
        armz=cov&~ropa&vis&(fac>0.5)&(P[...,1]<np.percentile(P[np.isin(reg,[1,2])&cov][:,1],80))
        skin=np.median(c[armz],0) if armz.sum()>500 else np.array([230,190,170],np.float32)
        dsk=np.linalg.norm(lab(c.reshape(-1,3))-lab(skin[None])[0],axis=1).reshape(fac.shape)
        dif=np.where(dsk<22,0,dif)
        dif=cv2.dilate(cv2.GaussianBlur(dif,(0,0),1.0),np.ones((3,3),np.uint8))
        a=(vis&G).astype(np.float32)*smooth(0.70,0.84,fac)*smooth(10,22,dif)*YBAND*(0 if os.environ.get('NODECAL') else 1)
        a=cv2.GaussianBlur(a,(0,0),1.2)*G
        out=out*(1-a[...,None])+c*a[...,None]
    # cuello: banda alrededor de todo el cuello con el color del cuello de la camiseta
    Pall=P; body=np.isin(reg,[1,2])&cov
    Pb=Pall[body]; xc,zc=np.median(Pb[:,0]),np.median(Pb[:,2]); ytop=np.percentile(Pb[:,1],99.5)
    nonG=cov&~ropa
    rr=np.hypot(Pall[...,0]-xc,Pall[...,2]-zc)
    neck=nonG&(np.abs(Pall[...,1]-ytop)<0.05)&(rr<0.10)
    blab=lab(base.reshape(-1,3)).reshape(base.shape)
    whiteish=(blab[...,0]>125)&(np.hypot(blab[...,1]-128,blab[...,2]-128)<20)
    rim=cov&~ropa&whiteish&(rr<0.14)&(np.abs(Pall[...,1]-ytop)<0.08)
    shirt=(np.isin(reg,[1,2,3])&cov)|rim
    neck=neck&~rim
    RIM[:]=rim
    if neck.sum()>200:
        ni=np.argwhere(neck); si=np.argwhere(shirt)
        dn,_=cKDTree(Pall[ni[:,0],ni[:,1]]).query(Pall[si[:,0],si[:,1]],k=1)
        W=0.024
        band=dn<W
        cs=[]
        for nm in 'fb':
            c,vis,fac=proj[nm]
            m=band&vis[si[:,0],si[:,1]]&(fac[si[:,0],si[:,1]]>0.45)
            if m.any(): cs.append(c[si[m,0],si[m,1]])
        if cs:
            cs=np.concatenate(cs); L=lab(cs); q=np.round(L/np.array([16,9,9])).astype(np.int32)
            key=(q[:,0]*64+q[:,1]+32)*64+q[:,2]+32; u,inv,cnt=np.unique(key,return_inverse=True,return_counts=True)
            cc=np.median(cs[inv==np.argmax(cnt)],0)
            bodyc=np.median(flatlayer[body],0)
            dif=np.linalg.norm(lab(cc[None])[0]-lab(bodyc[None])[0])
            print(id_,'cuello',cc.round().astype(int).tolist(),'dif',round(float(dif),1))
            if dif>14:
                a=np.clip((W*1.25-dn)/(W*0.5),0,1)
                aa=np.zeros(base.shape[:2],np.float32); aa[si[:,0],si[:,1]]=a
                aa=cv2.GaussianBlur(aa,(0,0),0.8)*shirt
                colc=cc[None,None]*det[...,None]
                out=out*(1-aa[...,None])+colc*aa[...,None]
    # sangrado de bordes
    GG=G|RIM; M=GG.astype(np.float32); free=~cov; acc=out*M[...,None]; Mc=M.copy()
    for _ in range(10):
        sc=cv2.blur(acc,(3,3)); sm=cv2.blur(Mc,(3,3)); grow=(sm>0)&(Mc==0)&free
        acc[grow]=sc[grow]/sm[grow][:,None]; Mc[grow]=1
    g=(Mc>0)&free; out[g]=acc[g]
    return np.clip(out,0,255).astype(np.uint8)
if __name__=='__main__':
    id_=sys.argv[1]; o=vestir(id_)
    Image.fromarray(o).save(sys.argv[2] if len(sys.argv)>2 else f'bk/tex_{id_}.png')

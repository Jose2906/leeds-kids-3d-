"""Viste al muñeco 3D con un conjunto a partir de las fotos IA de frente y de espalda.
Cada prenda (torso, cada manga, cada pierna del short) se pinta así:
 - donde la foto ve bien la tela (de frente o de espalda): la foto tal cual (estampados, paneles, colores);
 - en los costados que ninguna foto ve: el color que la foto muestra en el borde de la silueta a esa misma altura,
   suavizado de arriba a abajo, para que las franjas queden rectas y sin manchas;
 - cuello: banda alrededor de todo el cuello con el color del cuello de la camiseta."""
import sys; sys.path.insert(0,'/home/claude/work')
import numpy as np, cv2, os
from PIL import Image
from scipy.spatial import cKDTree
import pintar_tela as PT
from pintar3 import V, base, reg, ropa, cov, P
from pintar_tela import proyectar, lab, smooth
G=ropa&cov
def partes():
    body=np.isin(reg,[1,2])&cov; xc=np.median(P[body][:,0])
    sl=(reg==3)&cov; sh=np.isin(reg,[4,5])&cov
    X=P[...,0]
    return {'torso':body,'mangaI':sl&(X<xc),'mangaD':sl&(X>=xc),'shortI':sh&(X<xc),'shortD':sh&(X>=xc)}
PARTES=partes()
def vestir(id_,src='ia/hd'):
    proj=proyectar(id_,src)
    out=base.copy()
    torso=PARTES['torso']; yT=np.percentile(P[torso][:,1],80)
    skin={}
    for nm in 'fb':
        c,vis,fac=proj[nm]
        armz=cov&~ropa&vis&(fac>0.5)&(P[...,1]<yT)
        skin[nm]=lab(np.median(c[armz],0)[None])[0] if armz.sum()>500 else lab(np.array([[230,190,170]],np.float32))[0]
    def mode_col(cc):
        L=lab(cc); q=np.round(L/np.array([14,8,8])).astype(np.int32); key=(q[:,0]*64+q[:,1]+32)*64+q[:,2]+32
        u,inv,cnt=np.unique(key,return_inverse=True,return_counts=True); return np.median(cc[inv==np.argmax(cnt)],0)
    def views(M):
        ti=np.argwhere(M); cs=[];fs=[]
        for nm in 'fb':
            c,vis,fac=proj[nm]; cs.append(c[ti[:,0],ti[:,1]]); fs.append(np.where(vis[ti[:,0],ti[:,1]],fac[ti[:,0],ti[:,1]],0))
        return ti,cs,np.array(fs)
    D={}
    for pn,M in PARTES.items():
        ti,cs,fs=views(M); k=np.argmax(fs,0); fb=fs.max(0); cb=np.where(k[:,None]==0,cs[0],cs[1])
        m=fb>0.75
        if pn.startswith('short') or pn=='torso':
            yy=P[ti[:,0],ti[:,1],1]; y0,y1=np.percentile(yy,[1,99]); m&=(yy>y0+0.2*(y1-y0))&(yy<y1-0.2*(y1-y0))
        cc=cb[m]; sk=np.linalg.norm(lab(cc)-skin['f'],axis=1)>20
        D[pn]=mode_col(cc[sk]) if sk.sum()>50 else mode_col(cb[fb>0.5])
    def top_modes(cc,n=3):
        L=lab(cc); q=np.round(L/np.array([14,8,8])).astype(np.int32); key=(q[:,0]*64+q[:,1]+32)*64+q[:,2]+32
        u,inv,cnt=np.unique(key,return_inverse=True,return_counts=True); o=np.argsort(-cnt)[:n]
        return [np.median(cc[inv==j],0) for j in o if cnt[j]>0.08*len(cc)]
    PAL={}
    for pn in ('torso','shortI'):
        ti,cs,fs=views(PARTES[pn]); k=np.argmax(fs,0); fb=fs.max(0); cb=np.where(k[:,None]==0,cs[0],cs[1])
        cc=cb[fb>0.75]; sk=np.linalg.norm(lab(cc)-skin['f'],axis=1)>20; PAL[pn]=top_modes(cc[sk])
    print(id_,'colores',{k:v.round().astype(int).tolist() for k,v in D.items()})
    near=lambda cc,col,t=16: np.linalg.norm(lab(cc)-lab(np.asarray(col,np.float32)[None])[0],axis=1)<t
    same=lambda a_,b_: np.linalg.norm(lab(np.asarray(a_,np.float32)[None])[0]-lab(np.asarray(b_,np.float32)[None])[0])<16
    for pn,M in PARTES.items():
        ti,cs,fs=views(M); Pp=P[ti[:,0],ti[:,1]]
        y0,y1=np.percentile(Pp[:,1],[0.5,99.5]); NB=100; hgt=(Pp[:,1]-y0)/(y1-y0)
        bb=np.clip((hgt*NB).astype(int),0,NB-1)
        # validez de cada muestra de la foto (no piel, no la otra prenda que se cruza por desalineación)
        for k,nm in enumerate('fb'):
            Lk=lab(cs[k]); Ak=Lk[:,1]-128; Bk=Lk[:,2]-128
            bad=(np.linalg.norm(Lk-skin[nm],axis=1)<25)|((Ak>6)&(Ak<34)&(Bk>10)&(Bk<45)&(Lk[:,0]>60)&(Bk>Ak*0.6))
            if pn=='torso':
                nt=np.zeros(len(cs[k]),bool)
                for pc in PAL['shortI']: nt|=near(cs[k],pc)
                keep=near(cs[k],PAL['torso'][0]) if PAL['torso'] else np.zeros(len(cs[k]),bool)
                bad|=(hgt<0.25)&nt&~keep
            elif pn.startswith('short'):
                nt=np.zeros(len(cs[k]),bool)
                for pc in PAL['torso']: nt|=near(cs[k],pc,20)
                bad|=(hgt>0.6)&nt&~near(cs[k],D[pn])
            fs[k]=np.where(bad,0,fs[k])
        xcb=np.zeros(NB);zcb=np.zeros(NB)
        for b in range(NB):
            m=bb==b
            if m.sum()>10: xcb[b]=np.median(Pp[m,0]); zcb[b]=np.median(Pp[m,2])
            else: xcb[b]=np.nan; zcb[b]=np.nan
        ok=~np.isnan(xcb); ii=np.nonzero(ok)[0]
        for b in np.nonzero(~ok)[0]: j=ii[np.argmin(np.abs(ii-b))]; xcb[b]=xcb[j]; zcb[b]=zcb[j]
        sg=np.where(Pp[:,0]>xcb[bb],1,-1)
        w=np.maximum(fs-0.45,0)**2+1e-9
        cimg=(cs[0]*w[0][:,None]+cs[1]*w[1][:,None])/(w[0]+w[1])[:,None]
        fbest=fs.max(0)
        if pn=='torso':
            E={}
            for k,nm in enumerate('fb'):
                for s_ in (-1,1):
                    m=(fs[k]>0.2)&(fs[k]<0.5)&(sg==s_)
                    cc=cs[k][m]; yb=bb[m]
                    tab=np.full((NB,3),np.nan,np.float32)
                    for b in range(NB):
                        v=cc[yb==b]
                        if len(v)>=3: tab[b]=np.median(v,0)
                    okb=~np.isnan(tab[:,0])
                    if okb.sum()<5: continue
                    ii=np.nonzero(okb)[0]
                    for b in np.nonzero(~okb)[0]: tab[b]=tab[ii[np.argmin(np.abs(ii-b))]]
                    sm=tab.copy()
                    for b in range(NB): sm[b]=np.median(tab[max(0,b-5):b+6],0)
                    E[(nm,s_)]=sm
            def get(nm,s_):
                for key in ((nm,s_),('b' if nm=='f' else 'f',s_),(nm,-s_),('b' if nm=='f' else 'f',-s_)):
                    if key in E: return E[key]
                return np.tile(D[pn],(NB,1))
            cf=np.where(sg[:,None]>0,get('f',1)[bb],get('f',-1)[bb]); cb_=np.where(sg[:,None]>0,get('b',1)[bb],get('b',-1)[bb])
            wb=smooth(-0.02,0.02,Pp[:,2]-zcb[bb])[:,None]
            ce=cf*(1-wb)+cb_*wb
            a=smooth(0.50,0.66,fbest)[:,None]
            col=cimg*a+ce*(1-a)
            # dobladillo: copiar hacia abajo el color de justo encima (sin manchas de la pantaloneta)
            hb=hgt<0.12; src_=(hgt>0.13)&(hgt<0.18)
            if hb.any() and src_.sum()>50:
                Q=Pp[:,[0,2]]; d_,i_=cKDTree(Q[src_]).query(Q[hb],k=6)
                col[hb]=np.median(col[src_][i_],1)
                wl=((hgt>=0.12)&(hgt<0.14)); 
            # hombros vistos de lado (desde arriba): tomar el color de la zona bien vista más cercana
            sh_=(hgt>0.80)&(fbest<0.55); gd=(hgt>0.6)&(fbest>0.66)
            if sh_.any() and gd.sum()>50:
                d_,i_=cKDTree(Pp[gd]).query(Pp[sh_],k=8)
                col[sh_]=np.median(col[gd][i_],1)
            out[ti[:,0],ti[:,1]]=col
        else:
            # manga / short: perfil de color a lo largo de la prenda (de arriba a abajo), así salen puños y botas;
            # encima, los estampados donde la foto se ve bien
            k=np.argmax(fs,0); cbest=np.where((k==0)[:,None],cs[0],cs[1])
            NBp=40; pb=np.clip((hgt*NBp).astype(int),0,NBp-1)
            prof=np.full((NBp,3),np.nan,np.float32)
            for b in range(NBp):
                m=(pb==b)&(fbest>0.5)
                if m.sum()>=15: prof[b]=mode_col(cbest[m])
            okb=~np.isnan(prof[:,0])
            if okb.sum()==0: prof[:]=D[pn]
            else:
                ii=np.nonzero(okb)[0]
                for b in np.nonzero(~okb)[0]: prof[b]=prof[ii[np.argmin(np.abs(ii-b))]]
            # suavizar: mediana y luego quitar escalones chicos
            pr2=prof.copy()
            for b in range(NBp): pr2[b]=np.median(prof[max(0,b-2):b+3],0)
            prof=pr2
            fp=hgt*NBp-0.5; i0=np.clip(np.floor(fp).astype(int),0,NBp-1); i1=np.clip(i0+1,0,NBp-1); t=np.clip(fp-i0,0,1)[:,None]
            basec=prof[i0]*(1-t)+prof[i1]*t
            dif=np.linalg.norm(lab(cimg)-lab(basec),axis=1)
            a=(smooth(0.62,0.78,fbest)*smooth(14,26,dif))[:,None]
            out[ti[:,0],ti[:,1]]=basec*(1-a)+cimg*a
    # pliegues suaves del muñeco
    Lb=base.mean(2); det=np.clip(Lb/np.maximum(cv2.GaussianBlur(Lb,(0,0),10),1),0.92,1.06)
    out[G]=out[G]*det[G][:,None]
    # cuello alrededor de todo el cuello
    rim_extra=np.zeros(base.shape[:2],bool)
    body=PARTES['torso']; Pb=P[body]; xc,zc=np.median(Pb[:,0]),np.median(Pb[:,2]); ytop=np.percentile(Pb[:,1],99.5)
    nonG=cov&~ropa; rr=np.hypot(P[...,0]-xc,P[...,2]-zc)
    blab=lab(base.reshape(-1,3)).reshape(base.shape)
    whiteish=(blab[...,0]>125)&(np.hypot(blab[...,1]-128,blab[...,2]-128)<20)
    rim=nonG&whiteish&(rr<0.14)&(np.abs(P[...,1]-ytop)<0.08)
    neck=nonG&~rim&(np.abs(P[...,1]-ytop)<0.05)&(rr<0.10)
    shirt=(np.isin(reg,[1,2,3])&cov)|rim
    if neck.sum()>200:
        ni=np.argwhere(neck); si=np.argwhere(shirt)
        dn,_=cKDTree(P[ni[:,0],ni[:,1]]).query(P[si[:,0],si[:,1]],k=1)
        W=0.024; band=dn<W
        c,vis,fac=proj['f']
        m=band&vis[si[:,0],si[:,1]]&(fac[si[:,0],si[:,1]]>0.45)
        cs=c[si[m,0],si[m,1]]
        if len(cs)>30:
            L=lab(cs); A=L[:,1]-128; B=L[:,2]-128
            skinlike=(A>6)&(A<32)&(B>10)&(B<42)&(L[:,0]>70)
            far=(np.linalg.norm(L-skin['f'],axis=1)>22)&~skinlike; cs=cs[far]; L=L[far]
            q=np.round(L/np.array([16,9,9])).astype(np.int32); key=(q[:,0]*64+q[:,1]+32)*64+q[:,2]+32
            u,inv,cnt=np.unique(key,return_inverse=True,return_counts=True)
            cc=np.median(cs[inv==np.argmax(cnt)],0)
            bodyc=np.median(out[body&(np.maximum(proj['f'][2],proj['b'][2])>0.8)],0)
            dif=float(np.linalg.norm(lab(cc[None])[0]-lab(bodyc[None])[0]))
            print(id_,'cuello',cc.round().astype(int).tolist(),'cuerpo',bodyc.round().astype(int).tolist(),'dif',round(dif,1))
            colc=cc if dif>14 else bodyc
            a=np.clip((W*1.25-dn)/(W*0.5),0,1)
            aa=np.zeros(base.shape[:2],np.float32); aa[si[:,0],si[:,1]]=a
            aa=cv2.GaussianBlur(aa,(0,0),0.8)*shirt
            # borde blanco interno del cuello: siempre del color del cuello
            aa=np.maximum(aa,rim.astype(np.float32))
            out=out*(1-aa[...,None])+(colc[None,None]*det[...,None])*aa[...,None]
    # sangrado de bordes de las islas
    GG=G|rim; M=GG.astype(np.float32); free=~cov; acc=out*M[...,None]; Mc=M.copy()
    for _ in range(10):
        sc=cv2.blur(acc,(3,3)); sm=cv2.blur(Mc,(3,3)); grow=(sm>0)&(Mc==0)&free
        acc[grow]=sc[grow]/sm[grow][:,None]; Mc[grow]=1
    g=(Mc>0)&free; out[g]=acc[g]
    return np.clip(out,0,255).astype(np.uint8)
if __name__=='__main__':
    id_=sys.argv[1]; o=vestir(id_)
    Image.fromarray(o).save(sys.argv[2] if len(sys.argv)>2 else f'bk/tex_{id_}.png')

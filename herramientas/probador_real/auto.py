import cv2,numpy as np,json,os,sys
from scipy import ndimage as ndi
HECHAS={'human','airjumping','dbzkame','yup','magical','colombia'}
K=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def canon(xl,xr,yt,yh,back):
    w,h=xr-xl,yh-yt; f=lambda u,v:[round(xl+u*w,2),round(yt+v*h,2)]
    return [f(.365,0),f(.5,.04 if back else .10),f(.638,0),f(.19,.085),f(.812,.085),f(0,.46),f(.163,.58),f(.17,.534),f(1,.46),f(.837,.58),f(.83,.534),f(.166,1),f(.5,1.01),f(.834,1)]
def prenda(src):
    # máscara de la prenda sin la sombra; devuelve (máscara, confianza)
    h,w=src.shape[:2]; lab=cv2.cvtColor(src,cv2.COLOR_BGR2LAB).astype(np.float32); lab[...,0]*=100/255
    bg=np.median(np.vstack([lab[:30,:30].reshape(-1,3),lab[:30,-30:].reshape(-1,3),lab[-30:,:30].reshape(-1,3),lab[-30:,-30:].reshape(-1,3)]),0)
    dL=np.abs(lab[...,0]-bg[0]); dab=np.linalg.norm(lab[...,1:]-bg[1:],axis=2)
    core=np.zeros((h,w),bool); core[int(h*.5):int(h*.72),int(w*.32):int(w*.68)]=1
    mL,mab=np.median(dL[core]),np.median(dab[core])
    if mab>11: m=(dab>mab*.45)|(dL>max(55,mL*1.5)); conf=mab
    elif mL>50: m=dL>mL*.55; conf=mL
    else: return None,0
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,K(7)); n,l,st,_=cv2.connectedComponentsWithStats(m)
    if n<2: return None,0
    m=ndi.binary_fill_holes(l==(1+np.argmax(st[1:,4]))); return m,float(conf)
def silueta(m,back):
    h,w=m.shape; ys,xs=np.where(m); xl,xr,yt,yb=xs.min(),xs.max(),ys.min(),ys.max(); W,Hh=xr-xl,yb-yt
    rows=range(int(yt+Hh*.72),int(yt+Hh*.93)); le=np.array([np.where(m[r])[0].min() for r in rows]); re=np.array([np.where(m[r])[0].max() for r in rows])
    xbl,xbr=np.median(le),np.median(re)
    def axila(side):
        xb=xbl if side<0 else xbr
        for r in range(int(yt+Hh*.8),int(yt+Hh*.3),-1):
            c=np.where(m[r])[0]; e=c.min() if side<0 else c.max()
            if (xb-e)*(-side)<-W*.035 if side>0 else (xb-e)>W*.035: return r
        return int(yt+Hh*.53)
    yal,yar=axila(-1),axila(1)
    top=lambda x:np.where(m[:,int(x)])[0].min()
    ytl=np.where(m[:,xl+3])[0]; ytr=np.where(m[:,xr-3])[0]
    P=canon(xl,xr,yt,yb,back); px=lambda x:x*100/w; py=lambda y:y*100/h
    cx=(xbl+xbr)/2; cw=W*.135
    P[0]=[px(cx-cw),py(top(cx-cw))]; P[2]=[px(cx+cw),py(top(cx+cw))]; P[1]=[px(cx),py(yt+Hh*(.04 if back else .10))]
    P[3]=[px(xbl+W*.02),py(top(xbl+W*.02))]; P[4]=[px(xbr-W*.02),py(top(xbr-W*.02))]
    P[5]=[px(xl),py(ytl.min())]; P[8]=[px(xr),py(ytr.min())]
    P[7]=[px(xbl+W*.004),py(yal)]; P[10]=[px(xbr-W*.004),py(yar)]
    P[6]=[px(xbl-W*.006),py(yal+Hh*.045)]; P[9]=[px(xbr+W*.006),py(yar+Hh*.045)]
    P[11]=[px(xbl),py(yb)]; P[13]=[px(xbr),py(yb)]; P[12]=[px(cx),py(yb+Hh*.008)]
    return [[round(a,2),round(b,2)] for a,b in P]
if __name__=='__main__':
    r=json.load(open('../perf/urls.json')); L=json.load(open('lm.json')); ok=[]; no=[]
    for x in r:
        if x['id'] in HECHAS: continue
        for s in 'fb':
            k=x['id']+'_'+s; fn=f"prod/{k}.img"
            if not os.path.exists(fn) or k=='leedsstyle_b': continue
            if x['cat']=='Conjuntos' and s=='f' and x['id']!='leedsstyle': no.append(k+'(T)'); continue
            if k in L and not L[k].get('auto'): continue
            src=cv2.imdecode(np.fromfile(fn,np.uint8),cv2.IMREAD_COLOR); m,conf=prenda(src)
            if m is None or not .2<m.mean()<.5: no.append(k); L.pop(k,None); continue
            L[k]={'p':silueta(m,s=='b'),'auto':1}; ok.append(k)
    json.dump(L,open('lm.json','w'),indent=0); print(len(ok),'auto:',' '.join(ok)); print(len(no),'manual:',' '.join(no))

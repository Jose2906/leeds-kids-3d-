import numpy as np, cv2, json, struct, io, sys
from PIL import Image
BK='/home/claude/work/bk/'
def L(f): return np.asarray(Image.open(BK+f).convert('RGB')).astype(np.float32)
def dec(hi,lo): return (np.round(hi)+np.round(lo)/255.0)/255.0
W=np.load('W_ia_to_base.npy'); Winv=cv2.invertAffineTransform(W)
def vista(nm):
    t0,t1,t2=L(f't{nm}0.png'),L(f't{nm}1.png'),L(f't{nm}2.png')
    s0,s1=L(f's{nm}0.png'),L(f's{nm}1.png')
    cov=t2[...,1]>128
    sx=dec(t0[...,0],t0[...,1]); sy=dec(t0[...,2],t1[...,0]); dz=dec(t1[...,1],t1[...,2]); fac=t2[...,0]/255
    scov=(s0.sum(2)>0)|(s1.sum(2)>0)
    Sz=dec(s1[...,1],s1[...,2])
    px=sx*900-0.5; py=(1-sy)*1500-0.5
    # visibilidad: comparar profundidad con el buffer de pantalla
    xi=np.clip(np.round(px).astype(int),0,899); yi=np.clip(np.round(py).astype(int),0,1499)
    zmin=cv2.erode(np.where(scov,Sz,9).astype(np.float32),np.ones((3,3),np.uint8))
    vis=cov&scov[yi,xi]&(dz<=zmin[yi,xi]+0.0015)&(fac>0.05)
    return px,py,vis,fac,cov
if __name__=='__main__':
    for nm in 'fb':
        px,py,vis,fac,cov=vista(nm)
        print(nm,'cubiertos',cov.mean(),'visibles',vis.mean())
        np.savez_compressed(f'bk/vista_{nm}.npz',px=px.astype(np.float32),py=py.astype(np.float32),vis=vis,fac=fac.astype(np.float16),cov=cov)

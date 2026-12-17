import numpy as np
from PIL import Image
d=np.load("maps.npz"); P,N,C=d["P"],d["N"],d["C"]
x,y,z=P[...,0],P[...,1],P[...,2]; ny=N[...,1]
lum=C.mean(-1); sat=C.max(-1)-C.min(-1)
H,W=lum.shape
reg=np.zeros((H,W),np.uint8)
light=(lum>0.45)&(sat<0.18)
dark=(lum<0.22)
shirt=(z>0.46)&(z<0.815)&(np.abs(x)<0.245)&light
short=(z>0.24)&(z<0.51)&(np.abs(x)<0.2)&dark&~shirt
sleeve=shirt&(np.abs(x)>0.128)
torso=shirt&~sleeve
front=ny<0
reg[torso&front]=1; reg[torso&~front]=2; reg[sleeve]=3; reg[short&front]=4; reg[short&~front]=5
# proyecciones (u,v) en el recorte de la foto, fila 0 = arriba
u=np.zeros((H,W)); v=np.zeros((H,W))
X0,X1=-0.128,0.128; ZT,ZB=0.815,0.465
m=reg==1; u[m]=(x[m]-X0)/(X1-X0); v[m]=(ZT-z[m])/(ZT-ZB)
m=reg==2; u[m]=(X1-x[m])/(X1-X0); v[m]=(ZT-z[m])/(ZT-ZB)
SX,ST,SB=0.16,0.50,0.26
m=reg==4; u[m]=(x[m]+SX)/(2*SX); v[m]=(ST-z[m])/(ST-SB)
u=np.clip(u,0,1); v=np.clip(v,0,1)
# sombreado: luminancia relativa a la mediana de cada zona (pliegues de la tela)
sh=np.ones((H,W))
for r in (1,2,3):
    m=reg==r
    if m.any(): sh[m]=lum[m]/np.median(lum[m])
sh=np.clip(sh,0.4,1.25)
out=np.zeros((H,W,4),np.uint8)
out[...,0]=np.round(u*255); out[...,1]=np.round(v*255); out[...,2]=reg*40; out[...,3]=np.round(sh*200)
Image.fromarray(out,"RGBA").save("/home/claude/work/ropa_mapa.png", optimize=True)
for r in range(1,6): print(r, int((reg==r).sum()))
# vista de depuración
cols=np.array([[0,0,0],[255,80,80],[80,80,255],[255,200,0],[0,200,120],[160,0,200]],np.uint8)
dbg=(C*255).astype(np.uint8)//3+cols[reg]//2*1
Image.fromarray(dbg).save("dbg_regiones.png")

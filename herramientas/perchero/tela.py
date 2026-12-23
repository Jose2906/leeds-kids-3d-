# Tela (frente | espalda) para el perchero 3D de camisetas, igual a las del archivo de José:
# la foto recortada a la caja de la prenda, y lo de afuera rellenado estirando la tela del borde.
import sys,cv2,numpy as np,json
sys.path.insert(0,'/tmp/claude-0/s/165325991321/scratchpad/av/py')
from fuente import *
from canon import rellena,color_tela
TW,TH=960,1009
DEB=None
# prendas blancas sobre fondo blanco: la caja de la prenda medida a mano (x0,y0,x1,y1 en la foto de 1000x1250)
CAJAS={'inv-pmxcb98kqwca5_f':(105,198,900,1052)}
K=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def lado(k,f):
    src=carga(k); iou,met,m=silueta_foto(src,f)
    if k in CAJAS: m=ref_en(f,CAJAS[k]); met='caja a mano'
    elif met=='ref': caja,nota,_=ajusta(src,f); m=cine(src,ref_en(f,caja),dentro=25,fuera=20); met='ref %.0f'%nota
    else: m=fino(src,m)
    if DEB is not None: v=src.copy(); cv2.drawContours(v,cv2.findContours(m.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],-1,(0,0,255),3); DEB.append(v)
    ys,xs=np.where(m); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); px=(x1-x0)*.012; py=(y1-y0)*.008
    A=np.float32([[ (x1-x0+2*px)/TW,0,x0-px],[0,(y1-y0+2*py)/TH,y0-py]])
    c=cv2.warpAffine(src,A,(TW,TH),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    v=cv2.warpAffine(cv2.erode(m.astype(np.uint8),K(13)),A,(TW,TH),flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP)>0
    return c,v,met
def tela(pid,espalda=True):
    c,v,met=lado(pid+'_f','C'); t=color_tela(c,v); F=rellena(c,v,sig=10)
    if espalda: cb,vb,mb=lado(pid+'_b','B'); B=rellena(cb,vb,sig=10); met+=' / '+mb
    else:
        # sin foto de espalda: lisa. Se quita el estampado del frente y se deja solo la luz de la tela
        lab=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(np.float32); tl=cv2.cvtColor(np.uint8([[t]]),cv2.COLOR_BGR2LAB)[0,0].astype(np.float32)
        liso=v&(np.linalg.norm(lab-tl,axis=2)<14); liso=cv2.erode(liso.astype(np.uint8),K(9))>0
        g=cv2.cvtColor(rellena(c,liso,sig=20),cv2.COLOR_BGR2GRAY).astype(np.float32); s=cv2.GaussianBlur(g,(0,0),28); s=np.clip(s/np.median(s[v]),.86,1.06)
        B=np.clip(np.asarray(t,np.float32)[None,None,:]*s[...,None],0,255).astype(np.uint8)[:,::-1]; met+=' / lisa'
    return np.hstack([F,B]),'#%02x%02x%02x'%(int(t[2]),int(t[1]),int(t[0])),met
if __name__=='__main__':
    P='/tmp/claude-0/s/165325991321/scratchpad/per/'; import os; os.makedirs(P+'telas',exist_ok=True)
    N=[('inv-pmxcb98kqwca5','camiseta-sonic-celeste',False),('inv-pmxcg8d27vh81','camiseta-furious',True),('inv-pmxcgggk2wowz','camiseta-minecraft-negra',True),('inv-pmxdktdyxztpi','camiseta-pato-lucas-verde',True),('inv-pmxdmr7c2xly3','camiseta-whats-up',True)]
    T=[]; info={}
    for pid,nom,esp in N:
        t,ca,met=tela(pid,esp); cv2.imwrite(P+'telas/'+nom+'.webp',t,[cv2.IMWRITE_WEBP_QUALITY,82]); info[nom]=ca; print(nom,ca,met,os.path.getsize(P+'telas/'+nom+'.webp')//1024,'KB'); T.append(cv2.resize(t,(640,336)))
    json.dump(info,open(P+'nuevas.json','w')); cv2.imwrite(P+'nuevas.jpg',np.vstack(T),[cv2.IMWRITE_JPEG_QUALITY,85])

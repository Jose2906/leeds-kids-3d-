import numpy as np,cv2
from PIL import Image
D='/tmp/claude-0/s/165325991321/scratchpad/fal3d/hd/can/'
I=['usaraiders','championships32','racing','leedsstyle','inv-pmxhyvyindcgo','california95','favoriteseason','passion99','yup','inv-pmxhydgbax6g6']
S=4; n=1160
def pt(x,y): return ((x*1000+80)*S,(y*1000+80)*S)
izq=[(.33,.012),(.27,.045),(.205,.085),(.135,.17),(.075,.30),(.022,.455),(.030,.478),(.155,.545),(.172,.52),(.176,.60),(.172,.80),(.170,.955),(.178,.975)]
P=[pt(*a) for a in izq]+[pt(1-x,y) for x,y in izq[::-1]]+[pt(.5+.17*np.cos(t),.012+.028*np.sin(t)) for t in np.linspace(0,np.pi,20)]
M=np.zeros((n*S,n*S),np.uint8); cv2.fillPoly(M,[np.int32(P)],255); M=cv2.GaussianBlur(M,(0,0),14); M=((M>127)*255).astype(np.uint8); M=cv2.resize(M,(n,n),interpolation=cv2.INTER_AREA)
o=Image.new('RGB',(5*300,600),(120,160,120))
for i,k in enumerate(I):
    z=np.load(D+k+'.npz'); c=z['cr'].astype(np.float32); m=cv2.erode((z['cr_m']>200).astype(np.uint8),np.ones((7,7)))
    from scipy import ndimage as ndi
    _,(iy,ix)=ndi.distance_transform_edt(m==0,return_indices=True); f=c[iy,ix]; e=cv2.erode(m,np.ones((25,25))); Y,X=np.mgrid[0:n,0:n]; w=((e==0)&(Y>650)&(X>480)&(X+Y*1.0>1500)).astype(np.float32); w=cv2.GaussianBlur(w,(0,0),9)[...,None]; f=f*(1-w)+f[:,::-1]*w
    im=np.dstack([f[...,::-1],M]).astype(np.uint8); p=Image.fromarray(im,'RGBA').resize((640,640),Image.LANCZOS); p.save(f'p_{i}.png'); q=p.resize((300,300)); o.paste(q,((i%5)*300,(i//5)*300),q)
o.save('ropa.jpg')

import json,base64,numpy as np,sys
W='/tmp/claude-0/s/165325991321/scratchpad/av/web/'
def carga(forma='airjumping'):
    m=json.load(open(W+'malla.json')); f=json.load(open(W+f'forma_{forma}.json'))
    uv=np.frombuffer(base64.b64decode(m['u']),np.uint16).reshape(-1,2)/65535.
    idx=np.frombuffer(base64.b64decode(m['i']),np.uint16).reshape(-1,3)
    lo,hi=np.array(m['lo']),np.array(m['hi']); p=lo+np.frombuffer(base64.b64decode(f['p']),np.uint16).reshape(-1,3)/65535.*(hi-lo)
    return m,uv,idx,p
if __name__=='__main__':
    m,uv,idx,p=carga(); print({k:(v if not isinstance(v,(str,list)) or len(str(v))<200 else type(v).__name__+str(len(v))) for k,v in m.items()})
    print('verts',len(uv),'tris',len(idx),'p',p.shape,'bounds',p.min(0).round(3),p.max(0).round(3))
    for o,r,c in m['g']:
        s=slice(o,o+r*c); print('grid o=%5d r=%3d c=%3d  uv x %.3f-%.3f y %.3f-%.3f   X %.2f..%.2f Y %.2f..%.2f Z %.2f..%.2f'%(o,r,c,uv[s,0].min(),uv[s,0].max(),uv[s,1].min(),uv[s,1].max(),p[s,0].min(),p[s,0].max(),p[s,1].min(),p[s,1].max(),p[s,2].min(),p[s,2].max()))
    f=json.load(open(W+'forma_airjumping.json')); print({k:(v if len(str(v))<120 else len(str(v))) for k,v in f.items()})

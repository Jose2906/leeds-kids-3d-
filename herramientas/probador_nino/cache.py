import sys,numpy as np,os
sys.path.insert(0,'/tmp/claude-0/s/165325991321/scratchpad/fal3d/hd'); import canon_hd as C
a,b=int(sys.argv[1]),int(sys.argv[2]); os.makedirs(C.R+'fal3d/hd/can',exist_ok=True)
for c in C.CAT[a::b]:
    C.CRUDO.clear(); o=C.prenda(c['id']); [o.update({k:v[0],k+'_m':v[1]}) for k,v in C.CRUDO.items()]; np.savez(C.R+'fal3d/hd/can/'+c['id']+'.npz',**{k:v for k,v in o.items() if isinstance(v,np.ndarray)}); print(c['id'],[k for k in o if k in('cf','cb','sf')],flush=True)

"""Nitidez en celulares: suavizado de bordes siempre activo y resolución mínima más alta."""
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
# 1) antialias siempre (antes se apagaba en celulares con pantalla de alta densidad)
rep("const R=new THREE.WebGLRenderer({canvas:cv,antialias:!TOUCH||devicePixelRatio<2,powerPreference:'high-performance'});\nR.setPixelRatio(Math.min(devicePixelRatio,TOUCH?1.5:2));",
    "const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});\nR.setPixelRatio(Math.min(devicePixelRatio,2));") if "\nR.setPixelRatio(Math.min(devicePixelRatio,TOUCH?1.5:2));" in s else rep(
    "const R=new THREE.WebGLRenderer({canvas:cv,antialias:!TOUCH||devicePixelRatio<2,powerPreference:'high-performance'}); R.setPixelRatio(Math.min(devicePixelRatio,TOUCH?1.5:2));",
    "const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}); R.setPixelRatio(Math.min(devicePixelRatio,2));")
# 2) resolución: arranca nítida (hasta 2x) y si el celular se pone lento baja de a poco, nunca por debajo de 1.25 (antes bajaba hasta 0.75 y se veía pixelado)
rep("pr=Math.min(devicePixelRatio,TOUCH?1.5:2),prMax=pr,ft=0,fn=0;","pr=Math.min(devicePixelRatio,2),prMax=pr,prMin=Math.min(pr,TOUCH?1.25:1),ft=0,fn=0;")
rep("if(a>1/38&&pr>(TOUCH?.75:1)){pr=Math.max(TOUCH?.75:1,pr-.25);R.setPixelRatio(pr);size()}",
    "if(a>1/30&&pr>prMin){pr=Math.max(prMin,pr-.25);R.setPixelRatio(pr);size()}")
open(dst,'w',encoding='utf-8').write(s);print('ok')

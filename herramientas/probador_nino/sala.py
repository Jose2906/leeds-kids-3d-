# Sala del probador: tienda Leeds Kid's (Blender, Cycles). uso: sala.py ancho muestras salida
import bpy,sys,math,random
A,NM,OUT=int(sys.argv[-3]),int(sys.argv[-2]),sys.argv[-1]; D='/tmp/claude-0/s/165325991321/scratchpad/sala/'; random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; C=bpy.context.collection
def lin(h): return tuple((lambda c:c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(1,3,5))+(1,)
def mat(n,h,r=.6,me=0,em=0,co=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=me; b.inputs['Coat Weight'].default_value=co
    if em: b.inputs['Emission Color'].default_value=lin(h); b.inputs['Emission Strength'].default_value=em
    return m
# coordenadas del visor: x derecha, y arriba, z hacia la cámara
v=lambda x,y,z:(x,-z,y)
def caja(x0,x1,y0,y1,z0,z1,m,bis=.004):
    bpy.ops.mesh.primitive_cube_add(size=1,location=v((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o=bpy.context.object; o.scale=(x1-x0,z1-z0,y1-y0); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if bis: q=o.modifiers.new('b','BEVEL'); q.width=bis; q.segments=3; bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object,'shade_auto_smooth') else None
    return o
def tubo(pts,r,m):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*v(*q),1)
    o=bpy.data.objects.new('t',c); C.objects.link(o); c.materials.append(m); c.use_fill_caps=True; return o
def disco(r,y0,y1,m,b=.01,x=0,z=0,n=160):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=y1-y0,vertices=n,location=v(x,(y0+y1)/2,z)); o=bpy.context.object; o.data.materials.append(m); q=o.modifiers.new('b','BEVEL'); q.width=b; q.segments=4; q.limit_method='ANGLE'
    for f in o.data.polygons: f.use_smooth=len(f.vertices)==4
    return o
def texto(s,x,y,z,alto,m,fu='Black',al='CENTER',gr=.02,curva=None,esp=1):
    c=bpy.data.curves.new('x','FONT'); c.body=s; c.font=bpy.data.fonts.load('/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'%fu,check_existing=True); c.size=alto/.727; c.align_x=al; c.extrude=gr/2; c.bevel_depth=0; c.space_character=esp
    o=bpy.data.objects.new('x',c); C.objects.link(o); c.materials.append(m); o.location=v(x,y,z); o.rotation_euler=(math.pi/2,0,0); return o
pared=mat('pared','#e2e2e1',.85); piso=mat('piso','#c4c4c3',.3); negro=mat('negro','#141414',.42); tarima=mat('tarima','#121212',.2,co=.4); metal=mat('metal','#161616',.35,.6); blanco=mat('blanco','#f4f3f0',.5); madera=mat('madera','#c79d6d',.5); luz=mat('luz','#fff6e8',1,0,7); luz2=mat('luz2','#fff3e2',1,0,5); rojo=mat('rojo','#c8102e',.5)
S=-.10; ZW=-1.75
caja(-6,6,S-.1,S,-4,6,piso,0)
# pared: panel central liso, laterales con listones
caja(-6,6,S,3.2,ZW-.3,ZW,pared,0)
for sg in(-1,1):
    for i in range(40):
        x=sg*(.86+i*.062); caja(x-.021,x+.021,S+.10,3.2,ZW,ZW+.028,pared,.006)
caja(-6,6,S,S+.09,ZW,ZW+.02,negro,.003)
# luz detrás del panel central
caja(-.80,.80,S+.09,3.2,ZW+.03,ZW+.07,mat('panel','#d0d1d2',.8),.006)
for sg in(-1,1): caja(sg*.822-.006,sg*.822+.006,S+.10,3.2,ZW+.012,ZW+.028,luz,0)
# tarima negra con el nombre y aro de luz
R=.56; disco(.68,S,0,tarima,.008)
bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=.0055,major_segments=200,minor_segments=10,location=v(0,.0005,0)); bpy.context.object.data.materials.append(mat('aro','#fffaf0',1,0,5))
o=texto("LEEDS KID'S",0,S+.030,0,.044,blanco,'Black',gr=.002,esp=1.04)
bpy.context.view_layer.update(); 
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); bpy.ops.object.transform_apply(location=True,rotation=True); o=bpy.context.object
for p in o.data.vertices: a=p.co.x/.682; r=.682-(p.co.y+0); p.co.x,p.co.y=r*math.sin(a),-r*math.cos(a)
# percheros con prendas de la tienda
def prenda(i,x,y,z,an,g=0):
    n=26; me=bpy.data.meshes.new('p'); V=[];F=[];UV=[]
    for a in range(n+1):
        for b in range(n+1):
            u,w=b/n,a/n; X=(u-.5)*an; q=abs(u-.5)*2; ZZ=.030*(1-q**2.4)*(0.45+.55*min(1,w*3))+.006*math.sin(u*21+i)*(w**1.5); V.append(v(X,-w*an,ZZ)); UV.append((u,1-w))
    for a in range(n):
        for b in range(n): k=a*(n+1)+b; F.append((k,k+n+1,k+n+2,k+1))
    me.from_pydata(V,[],F); l=me.uv_layers.new()
    for q in me.loops: l.data[q.index].uv=UV[q.vertex_index]
    for f in me.polygons: f.use_smooth=True
    m=bpy.data.materials.new('p%d'%i); m.use_nodes=True; t=m.node_tree; bs=t.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value=.9; im=t.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(D+'p_%d.png'%i,check_existing=True); im.interpolation='Cubic'; t.links.new(im.outputs[0],bs.inputs['Base Color']); t.links.new(im.outputs[1],bs.inputs['Alpha'])
    me.materials.append(m); o=bpy.data.objects.new('p',me); C.objects.link(o); o.location=v(x,y,z); o.rotation_euler=(0,0,g); return o
def perchero(x0,x1,Y,z,L,an):
    r=.0095
    tubo([(x0,Y,z),(x1,Y,z)],r,metal)
    for x in(x0,x1): tubo([(x,S,z),(x,Y+.001,z)],r,metal); tubo([(x,S+.012,z-.2),(x,S+.012,z+.2)],r,metal)
    tubo([(x0,S+.10,z),(x1,S+.10,z)],r*.8,metal); n=len(L)
    for j,i in enumerate(L):
        x=x0+.21+(x1-x0-.42)*j/(n-1); zz=z+.02+.02*(j%2); prenda(i,x,Y-.055,zz,an,(.34 if x<0 else -.34)+random.uniform(-.06,.06))
        tubo([(x-.10,Y-.085,zz),(x-.03,Y-.058,zz),(x,Y-.050,zz),(x+.03,Y-.058,zz),(x+.10,Y-.085,zz)],.0065,madera)
        tubo([(x,Y-.05,zz)]+[(x+.012*math.sin(t),Y-.002+.014*-math.cos(t),z) for t in [k*.35 for k in range(0,12)]],.0024,metal)
perchero(-2.30,-.80,1.0,-1.25,[0,3,2,7],.54)
perchero(.80,2.30,1.0,-1.25,[4,1,8,6],.54)
# bancas bajas con ropa doblada
def doblada(x,z,y,cs):
    for k,c in enumerate(cs): caja(x-.115+random.uniform(-.004,.004),x+.115,y+k*.034,y+k*.034+.031,z-.085,z+.085,mat('d%s%d'%(c,k),c,.95),.013)
for sg in(-1,1):
    caja(sg*1.55-.56,sg*1.55+.56,S+.13,S+.165,-1.30,-.94,madera,.004)
    for xx in(-.46,.46): caja(sg*1.55+xx-.012,sg*1.55+xx+.012,S,S+.13,-1.28,-.96,metal,.002)
doblada(-1.72,-1.12,S+.165,['#141414','#c9c5bd','#8fb0d2']); doblada(-1.36,-1.12,S+.165,['#f1efea','#b98f6d']); doblada(1.36,-1.12,S+.165,['#141414','#f1efea']); doblada(1.72,-1.12,S+.165,['#8fb0d2','#c9c5bd','#141414'])
# nombre en la pared
texto("LEEDS KID'S",1.56,1.18,ZW+.05,.16,negro,'Black',gr=.03)
# luces
def area(x,y,z,sx,sy,e,hacia,col=(1,.985,.965)):
    l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); C.objects.link(o); o.location=v(x,y,z); from mathutils import Vector; o.rotation_euler=(Vector(v(*hacia))-o.location).to_track_quat('-Z','Y').to_euler()
area(0,3.1,1.2,4.5,2.2,46,(0,.3,-.6)); area(-2.6,2.3,2.4,1.4,1.4,20,(-.3,.4,-1)); area(1.45,2.6,-.2,2.2,.5,9,(1.45,.6,-1.5)); area(-1.45,2.6,-.2,2.2,.5,9,(-1.45,.6,-1.5)); area(0,2.7,-.4,1.2,.5,7,(0,.6,-1.75))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.99,.97,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); C.objects.link(co); co.location=v(0,.55,5); co.rotation_euler=(math.pi/2,0,0); cam.sensor_fit='VERTICAL'; cam.sensor_height=24; cam.lens=2.57*24; cam.shift_y=-.083; cam.dof.use_dof=True; cam.dof.focus_distance=4.9; cam.dof.aperture_fstop=4.5; sc.camera=co
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=NM; cy.use_denoising=True; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.max_bounces=6; cy.transparent_max_bounces=12; sc.render.threads_mode='AUTO'
sc.render.resolution_x=A; sc.render.resolution_y=A*9//16; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.5; sc.render.image_settings.file_format='PNG'; sc.render.filepath=OUT; bpy.ops.render.render(write_still=True)

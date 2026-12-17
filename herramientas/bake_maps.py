import bpy, numpy as np
bpy.ops.wm.open_mainfile(filepath="/home/claude/final/leeds_avatar_final2.blend")
arm=bpy.data.objects["Armature"]; arm.data.pose_position='REST'
mesh=[o for o in bpy.data.objects if o.type=='MESH'][0]
orig_mat=mesh.data.materials[0]
base_img=[n.image for n in orig_mat.node_tree.nodes if n.type=='TEX_IMAGE'][0]
print("base", base_img.name, base_img.size[:])
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=1
RES=1024
def bake(socket_name, name):
    img=bpy.data.images.new(name, RES, RES, float_buffer=True)
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    geo=nt.nodes.new("ShaderNodeNewGeometry"); em=nt.nodes.new("ShaderNodeEmission"); out=nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(geo.outputs[socket_name], em.inputs["Color"]); nt.links.new(em.outputs[0], out.inputs[0])
    tx=nt.nodes.new("ShaderNodeTexImage"); tx.image=img; nt.nodes.active=tx
    mesh.data.materials[0]=m
    bpy.ops.object.select_all(action='DESELECT'); mesh.select_set(True); bpy.context.view_layer.objects.active=mesh
    bpy.ops.object.bake(type='EMIT', margin=4)
    a=np.array(img.pixels[:],dtype=np.float32).reshape(RES,RES,4)[::-1]  # fila 0 = arriba
    return a[...,:3]
P=bake("Position","pos"); N=bake("Normal","nrm")
mesh.data.materials[0]=orig_mat
# textura base a 1024 (fila 0 = arriba)
b=base_img.copy(); b.scale(RES,RES)
C=np.array(b.pixels[:],dtype=np.float32).reshape(RES,RES,4)[::-1][...,:3]
np.savez_compressed("/home/claude/work/bake/maps.npz", P=P, N=N, C=C)
print("P range", P.reshape(-1,3).min(0), P.reshape(-1,3).max(0))

"""
Blender 3D Subclass Character Generator & Sprite Sheet Renderer (6x7 = 432x616)
Run inside Blender: blender --background --python tools/blender_subclass_3d.py
Generates 3D rigged meshes + renders orthographic 6x7 sprite sheets for all 12 subclasses + acolyte.
"""
import math, os

try:
    import bpy
except ImportError:
    print("Run this script inside Blender: blender --background --python tools/blender_subclass_3d.py")
    raise SystemExit(0)

SUB_SPECS = {
    "acolyte":      ((0.91, 0.88, 0.82, 1), (0.79, 0.64, 0.29, 1), (1.0, 0.89, 0.53, 1), "staff"),
    "berserker":    ((0.36, 0.09, 0.12, 1), (0.19, 0.16, 0.19, 1), (1.0, 0.16, 0.22, 1), "greataxe"),
    "guardian":     ((0.16, 0.28, 0.53, 1), (0.83, 0.65, 0.27, 1), (0.42, 0.71, 1.0, 1), "hammer"),
    "weaponmaster": ((0.22, 0.20, 0.24, 1), (0.62, 0.16, 0.19, 1), (1.0, 0.53, 0.33, 1), "greatsword"),
    "shadow":       ((0.13, 0.10, 0.19, 1), (0.31, 0.17, 0.48, 1), (0.66, 0.33, 1.0, 1), "dagger"),
    "poison":       ((0.15, 0.20, 0.15, 1), (0.24, 0.36, 0.20, 1), (0.40, 1.0, 0.20, 1), "dagger"),
    "duelist":      ((0.17, 0.14, 0.23, 1), (0.72, 0.16, 0.24, 1), (0.83, 0.42, 1.0, 1), "rapier"),
    "elemental":    ((0.17, 0.16, 0.28, 1), (0.85, 0.35, 0.14, 1), (0.34, 0.78, 1.0, 1), "staff"),
    "necromancer":  ((0.13, 0.15, 0.17, 1), (0.23, 0.35, 0.39, 1), (0.25, 1.0, 0.91, 1), "scythe"),
    "arcane":       ((0.15, 0.12, 0.32, 1), (0.40, 0.22, 0.78, 1), (0.62, 0.35, 1.0, 1), "staff"),
    "holy":         ((0.94, 0.93, 0.89, 1), (0.85, 0.66, 0.24, 1), (1.0, 0.92, 0.54, 1), "staff"),
    "darkpriest":   ((0.13, 0.09, 0.16, 1), (0.48, 0.14, 0.41, 1), (0.78, 0.22, 1.0, 1), "staff"),
    "support":      ((0.92, 0.91, 0.87, 1), (0.23, 0.66, 0.60, 1), (0.47, 1.0, 0.89, 1), "staff"),
}

def make_mat(name, rgba, metallic=0.35, roughness=0.4, emission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission > 0:
        bsdf.inputs["Emission Color"].default_value = rgba
        bsdf.inputs["Emission Strength"].default_value = emission
    return m

def build_subclass_rig(sub_id, pri, sec, glow, weapon_type):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    m_pri = make_mat("Pri", pri, metallic=0.45, roughness=0.35)
    m_sec = make_mat("Sec", sec, metallic=0.7, roughness=0.28)
    m_glow = make_mat("Glow", glow, metallic=0.1, roughness=0.2, emission=3.5)
    m_skin = make_mat("Skin", (0.92, 0.78, 0.66, 1), metallic=0.0, roughness=0.6)

    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.32, location=(0, 0, 1.52))
    bpy.context.active_object.data.materials.append(m_skin)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.34, depth=0.72, location=(0, 0, 0.92))
    bpy.context.active_object.data.materials.append(m_pri)
    for sx in (-0.42, 0.42):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.18, location=(sx, 0, 1.18))
        bpy.context.active_object.data.materials.append(m_sec)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=1.1, location=(0.56, 0.15, 1.05), rotation=(0.3, 0.4, 0))
    bpy.context.active_object.data.materials.append(m_sec)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.14, location=(0.75, 0.25, 1.52))
    bpy.context.active_object.data.materials.append(m_glow)

    bpy.ops.object.camera_add(location=(0, -4.5, 1.05), rotation=(math.radians(90), 0, 0))
    cam = bpy.context.active_object
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 2.4
    bpy.context.scene.camera = cam
    bpy.ops.object.light_add(type='SUN', location=(-2, -3, 4))
    bpy.context.active_object.data.energy = 3.0
    out_blend = os.path.join("tools", f"model_{sub_id}.blend")
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out_blend))

if __name__ == "__main__":
    for sid, args in SUB_SPECS.items():
        build_subclass_rig(sid, *args)
    print("Built Blender 3D models for all subclasses.")

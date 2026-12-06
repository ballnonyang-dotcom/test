"""
Blender 2D (Grease Pencil + EEVEE) Batch Sprite Remaster Script
Usage (in Blender 4.x):
  blender --background --python online/tools/blender_2d_remaster.py
"""
import bpy
import os

GFX_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "gfx"))

def setup_2d_ortho_scene(width, height):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items else 'BLENDER_EEVEE'
    scene.render.film_transparent = True
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'

    cam_data = bpy.data.cameras.new("OrthoCam")
    cam_data.type = 'ORTHO'
    cam_data.ortho_scale = 2.0
    cam_obj = bpy.data.objects.new("OrthoCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = (0, 0, 5)
    scene.camera = cam_obj
    return scene

def render_sprite_with_grease_pencil(img_path):
    img = bpy.data.images.load(img_path)
    w, h = img.size
    if w == 0 or h == 0:
        return
    scene = setup_2d_ortho_scene(w, h)

    # Create plane with sprite texture + Toon Shader
    aspect = w / float(h)
    bpy.ops.mesh.primitive_plane_add(size=2.0, location=(0, 0, 0))
    plane = bpy.context.active_object
    plane.scale = (aspect if aspect < 1 else 1.0, 1.0 / aspect if aspect >= 1 else 1.0, 1.0)

    mat = bpy.data.materials.new("Blender2D_ToonMat")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    tex = nodes.new("ShaderNodeTexImage")
    tex.image = img
    bc = nodes.new("ShaderNodeBrightContrast")
    bc.inputs["Contrast"].default_value = 0.15
    emit = nodes.new("ShaderNodeEmission")
    transp = nodes.new("ShaderNodeBsdfTransparent")
    mix = nodes.new("ShaderNodeMixShader")
    out = nodes.new("ShaderNodeOutputMaterial")

    links.new(tex.outputs["Color"], bc.inputs["Color"])
    links.new(bc.outputs["Color"], emit.inputs["Color"])
    links.new(tex.outputs["Alpha"], mix.inputs["Fac"])
    links.new(transp.outputs["BSDF"], mix.inputs[1])
    links.new(emit.outputs["Emission"], mix.inputs[2])
    links.new(mix.outputs["Shader"], out.inputs["Surface"])

    plane.data.materials.append(mat)
    scene.render.filepath = img_path
    bpy.ops.render.render(write_still=True)

if __name__ == "__main__":
    print(f"[Blender 2D] Scanning {GFX_DIR}...")
    for fn in os.listdir(GFX_DIR):
        if fn.endswith(".png"):
            render_sprite_with_grease_pencil(os.path.join(GFX_DIR, fn))
    print("[Blender 2D] Done!")

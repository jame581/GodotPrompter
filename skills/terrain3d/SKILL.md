---
name: terrain3d
description: Use when using the Terrain3D addon — sculpted clipmap terrain, height and texture queries, dynamic collision, code-generated or runtime-edited terrain, foliage instancing, and navigation baking
---

# Terrain3D

> **Related skills:** **3d-essentials** for lighting and environment, **procedural-generation** for noise and seeds, **ai-navigation** for navmesh agents, **physics-system** for bodies and raycasts, **godot-optimization** for profiling.

> **Addon:** Terrain3D · version `v1.1.0-stable` (2026-11-02) · Godot 4.5+ · MIT · source: https://github.com/TokisanGames/Terrain3D · C++ GDExtension with prebuilt binaries, plus C# bindings (`namespace TokisanGames`) shipped as `.cs` files in the addon.

> **Godot 4.8:** v1.1.0 predates 4.8 and its docs do not name it. The examples here were run on 4.8-stable (headless, Linux) with the v1.1.0 binaries (checked 2026-12-26).

---

## 1. When to use Terrain3D

| Approach | Best for |
|---|---|
| **Terrain3D** | Open outdoor worlds: sculpted or generated heightmaps up to 65.5 km a side, painted texture blending, LOD, foliage |
| Imported mesh from Blender | Small, fixed, art-directed areas; caves, overhangs and arches |
| `GridMap` | Modular, tile-based levels |
| `ArrayMesh`/`SurfaceTool` chunks | Fully custom geometry such as voxel worlds, or projects that cannot ship a GDExtension |

Terrain3D is a **heightmap**: each XZ position has one height. Paint a hole and place a mesh there for a cave
entrance. v1.1.0 does not stream regions; every region in the data directory is loaded.

Desktop works with Forward+, Mobile and Compatibility. Android and iOS are experimental, and web is very
experimental. On mobile, lower the material's `Max Regions` and use PNG textures, not DDS.

---

## 2. Install & setup

1. AssetLib (**Asset Store** on 4.7+) → "Terrain3D" (TokisanGames), or copy `addons/terrain_3d` from the release zip.
2. Enable it in **Project → Project Settings → Plugins** (**Project Settings → Addons → Plugins** on 4.8).
3. Add a `Terrain3D` node and set **Data Directory** to an empty folder. Use one folder per terrain map.
4. Save **Material** and **Assets** as `.tres` files so other scenes can share them.
5. Use the region tool to add regions, then sculpt and paint.

**Upgrading:** close Godot, delete `addons/terrain_3d`, then copy in the new folder. Copying over the old one
leaves removed files behind.

**C#:** the bindings compile with your project once the addon folder is present. A node from a scene is a plain
`Node3D` to C#, so `GetNode<Terrain3D>()` throws. Use `Terrain3D.Bind(GetNode(path))` for a scene node and
`Terrain3D.Instantiate()` for a new one. The first `Bind` attaches a script to the node, which **invalidates every
C# reference already held to it**. So export a `NodePath`, not a `Node3D`, and fetch the node when you bind.

---

## 3. Regions and scale

- The world is a grid of up to 32×32 regions. `region_size` is 64–2048 vertices (default 256).
- Only create regions where the player can go. Outside them there is no collision, and queries return `NAN`.
- `vertex_spacing` (default 1.0) stretches the terrain sideways. A larger value covers more world with less detail.
- `material.world_background` (`NONE`, `FLAT`, `NOISE`) draws visual-only ground outside the regions.

---

## 4. Textures

Up to 32 texture sets, each with two channel-packed files:

| File | RGB | Alpha |
|---|---|---|
| Albedo | Albedo | Height |
| Normal | OpenGL normal (+Y) | Roughness |

- Every albedo file must share one size and format, and so must every normal file. A mismatch turns the terrain
  white.
- Pack them with **Terrain3D menu → Pack Textures**, which also bakes in ambient occlusion.
- PNG import settings: `Mode: VRAM Compressed`, `Normal Map: Disabled`, `Mipmaps → Generate: On`.
- `free_editor_textures` is on by default and frees the source textures at runtime. Turn it off if you change
  the texture list in-game.

---

## 5. Query the ground

| Call on `terrain.data` | Returns |
|---|---|
| `get_height(pos)` | Raw height at the vertex. **Ignores holes** and does not interpolate |
| `get_surface_height(pos)` | Interpolated height of the visible surface, which collision also uses. `NAN` in a hole or outside a region |
| `get_normal(pos)` | Surface normal |
| `get_texture_id(pos)` | `Vector3(base_id, overlay_id, blend)`, including the auto shader. `NAN` components in a hole or outside |
| `has_regionp(pos)` | Whether a region covers the position |

Prefer `get_surface_height()` for placing things on the ground, and always handle `NAN`. Assigning it to a
position makes the node's transform invalid. These calls need no physics and work at any distance.

### GDScript

```gdscript
class_name TerrainQuery
extends Node

@export var terrain: Terrain3D
@export var footstep_sounds: Array[AudioStream] = []


## Returns pos moved to the ground, or pos unchanged where there is no surface.
func snap_to_ground(pos: Vector3) -> Vector3:
	var height: float = terrain.data.get_surface_height(pos)
	if not is_nan(height):
		pos.y = height
	return pos


## Picks a footstep sound from the dominant texture under pos.
func get_footstep(pos: Vector3) -> AudioStream:
	var tex: Vector3 = terrain.data.get_texture_id(pos)
	if is_nan(tex.x):
		return null
	var id: int = int(tex.y) if tex.z > 0.5 else int(tex.x)
	return footstep_sounds[id] if id < footstep_sounds.size() else null
```

### C#

```csharp
using Godot;
using TokisanGames;

public partial class TerrainQuery : Node
{
    [Export] public NodePath TerrainPath { get; set; }
    [Export] public Godot.Collections.Array<AudioStream> FootstepSounds { get; set; } = new();

    private Terrain3D _terrain;

    public override void _Ready() => _terrain = Terrain3D.Bind(GetNode(TerrainPath));

    /// <summary>Returns pos moved to the ground, or pos unchanged where there is no surface.</summary>
    public Vector3 SnapToGround(Vector3 pos)
    {
        double height = _terrain.Data.GetSurfaceHeight(pos);
        if (!double.IsNaN(height))
            pos.Y = (float)height;
        return pos;
    }

    /// <summary>Picks a footstep sound from the dominant texture under pos.</summary>
    public AudioStream GetFootstep(Vector3 pos)
    {
        Vector3 tex = _terrain.Data.GetTextureId(pos);
        if (float.IsNaN(tex.X))
            return null;
        int id = tex.Z > 0.5f ? (int)tex.Y : (int)tex.X;
        return id < FootstepSounds.Count ? FootstepSounds[id] : null;
    }
}
```

For a mouse pick without physics, use `terrain.get_intersection(from, direction)`. On a miss its components are
about `3.4e38`, so reject any result with `x > 3.4e38`. It steps 1 m at a time, up to 4000 m, and can land up to
about 2 m under the surface, so set the result's `y` with `get_surface_height()`.

---

## 6. Collision modes

| `terrain.collision.mode` | Collision exists |
|---|---|
| `DISABLED` | Nowhere |
| `DYNAMIC_GAME` (default) | Within `radius` (64) of the camera or `collision_target`, in game only |
| `DYNAMIC_EDITOR` | Same, and in the editor. Use only to debug or for editor tools |
| `FULL_GAME` | In every region. Slow to build and memory-heavy on large maps |
| `FULL_EDITOR` | Same, and in the editor |

**The default surprises people:** an enemy, vehicle or raycast far from the camera has no ground and falls
through. Pick one:

- **Many distant walkers:** skip physics for the ground and set their height with `get_surface_height()`.
- **One important body away from the camera:** set `terrain.collision_target` to it. This moves the collision
  area; it does not add a second one.
- **Small map, or a server that simulates everything:** `FULL_GAME`.

With the `GAME` modes, a raycast's `collider` is the `Terrain3D` node.

### GDScript

```gdscript
extends CharacterBody3D

@export var terrain: Terrain3D
@export var speed: float = 3.0


## Moves an enemy that may be outside the dynamic collision radius.
func _physics_process(delta: float) -> void:
	velocity += get_gravity() * delta
	var forward: Vector3 = -global_basis.z
	velocity.x = forward.x * speed
	velocity.z = forward.z * speed
	move_and_slide()

	var ground: float = terrain.data.get_surface_height(global_position)
	if not is_nan(ground) and global_position.y < ground:
		global_position.y = ground
		velocity.y = 0.0
```

### C#

```csharp
using Godot;
using TokisanGames;

public partial class TerrainEnemy : CharacterBody3D
{
    [Export] public NodePath TerrainPath { get; set; }
    [Export] public float Speed { get; set; } = 3.0f;

    private Terrain3D _terrain;

    public override void _Ready() => _terrain = Terrain3D.Bind(GetNode(TerrainPath));

    /// <summary>Moves an enemy that may be outside the dynamic collision radius.</summary>
    public override void _PhysicsProcess(double delta)
    {
        Vector3 forward = -GlobalBasis.Z;
        Vector3 velocity = Velocity + GetGravity() * (float)delta;
        velocity.X = forward.X * Speed;
        velocity.Z = forward.Z * Speed;
        Velocity = velocity;
        MoveAndSlide();

        double ground = _terrain.Data.GetSurfaceHeight(GlobalPosition);
        if (!double.IsNaN(ground) && GlobalPosition.Y < ground)
        {
            GlobalPosition = GlobalPosition with { Y = (float)ground };
            Velocity = Velocity with { Y = 0.0f };
        }
    }
}
```

This assumes the origin is at the character's feet. Far from the camera `is_on_floor()` stays `false`, so jump and
animation logic needs its own grounded flag there. Characters that go through holes into caves must skip it
while underground.

---

## 7. Camera and targets

Terrain3D centres its LOD and dynamic collision on the active camera. Set it yourself when the camera is created
late, is in a `SubViewport`, or the console says `Cannot find clipmap target or active camera`:

- `terrain.clipmap_target = camera`: LOD and collision follow this node. Use this one **after that error**.
- `terrain.set_camera(camera)`: switches to another camera. After the error it is not enough in v1.1.0, because the
  terrain has stopped its own processing; also call `terrain.set_physics_process(true)`.
- `terrain.collision_target`: collision follows this node, such as the player in a top-down game.

---

## 8. Build terrain in code

Sub-objects (`data`, `collision`, `material`, `assets`) are `null` until the node is in the tree, so configure
them after `add_child()`. `collision_mode` set before that is ignored without a warning. `data_directory` is the
exception: set it **before** `add_child()`.

### GDScript

```gdscript
extends Node3D

var terrain: Terrain3D


func _ready() -> void:
	terrain = Terrain3D.new()
	add_child(terrain)
	terrain.region_size = Terrain3D.SIZE_1024
	terrain.collision.mode = Terrain3DCollision.DYNAMIC_GAME
	terrain.material.world_background = Terrain3DMaterial.NONE

	var noise := FastNoiseLite.new()
	noise.frequency = 0.002
	var heights := Image.create_empty(1024, 1024, false, Image.FORMAT_RF)
	for x: int in heights.get_width():
		for y: int in heights.get_height():
			heights.set_pixel(x, y, Color(noise.get_noise_2d(x, y), 0.0, 0.0))

	# [height, control, color]; metres = pixel * scale + offset
	terrain.data.import_images([heights, null, null], Vector3.ZERO, 0.0, 80.0)
```

### C#

```csharp
using Godot;
using TokisanGames;

public partial class TerrainBuilder : Node3D
{
    private Terrain3D _terrain;

    public override void _Ready()
    {
        _terrain = Terrain3D.Instantiate();
        AddChild(_terrain);
        _terrain.RegionSize = Terrain3D.RegionSizeEnum.Size1024;
        _terrain.Collision.Mode = Terrain3DCollision.CollisionMode.DynamicGame;
        _terrain.Material.WorldBackground = Terrain3DMaterial.WorldBackgroundEnum.None;

        var noise = new FastNoiseLite { Frequency = 0.002f };
        var heights = Image.CreateEmpty(1024, 1024, false, Image.Format.Rf);
        for (int x = 0; x < heights.GetWidth(); x++)
            for (int y = 0; y < heights.GetHeight(); y++)
                heights.SetPixel(x, y, new Color(noise.GetNoise2D(x, y), 0.0f, 0.0f));

        // [height, control, color]; metres = pixel * scale + offset
        var images = new Godot.Collections.Array { heights, new Variant(), new Variant() };
        _terrain.Data.ImportImages(images, Vector3.Zero, 0.0, 80.0);
    }
}
```

`terrain.data.save_directory("user://world1")` writes one `.res` per region into a
folder that must already exist (`DirAccess.make_dir_recursive_absolute()`). To load or switch maps on a node
already in the tree, call `terrain.data.load_directory("user://world1")`. Saving writes only `modified` regions, so
saving a player's edits needs the overlay pattern in `references/importing-and-bulk-edits.md`.

---

## 9. Edit terrain at runtime

`set_height()` changes the data only. Push the change to the GPU **and** rebuild collision, or the player sees a
crater and walks on the old ground. See
[references/importing-and-bulk-edits.md](references/importing-and-bulk-edits.md) for a tested crater in both
languages, editing thousands of vertices, saving player changes, and importing heightmaps.

[references/foliage-and-navigation.md](references/foliage-and-navigation.md) covers placing grass and rocks from
code, and baking navigation in the editor or at runtime.

---

## 10. Common pitfalls

| Symptom | Cause and fix |
|---|---|
| Distant enemies fall through the ground | Default dynamic collision. See section 6 |
| Node disappears or its position is `nan` | An unchecked `NAN` from a height query |
| `No active region found` | Writing outside a region. Call `data.add_region_blankp(pos)` first |
| Crash (signal 8) when assigning `data_directory` | v1.1.0 divides by zero if the node is in the tree, collision is on, and the folder has region files. Set it before `add_child()`, or use `data.load_directory()` |
| No collision or LOD updates after a late camera | See section 7: set `clipmap_target` |
| C# terrain or its exported node is suddenly `null` or disposed | Another script called `Bind()`. Export a `NodePath`, see section 2 |
| Terrain is white after adding a texture | Its size or format differs from the others |
| Enemies path under or around the terrain | The navmesh was baked with `NavigationRegion3D`'s own button, which skips Terrain3D |
| macOS blocks the library | `xattr -dr com.apple.quarantine addons/terrain_3d` |

---

## Implementation checklist

- [ ] Addon v1.1.0+ is installed and enabled, and the project runs Godot 4.5+
- [ ] Each terrain map has its own data directory; material and assets are saved as `.tres`
- [ ] All albedo textures share one size and format, and so do all normal textures
- [ ] Every height, normal and texture query handles `NAN`
- [ ] Bodies outside the collision radius have a ground strategy (`get_surface_height()`, `collision_target` or `FULL_GAME`)
- [ ] The camera is set explicitly when it is created late or in a `SubViewport`
- [ ] Runtime edits call both `update_maps()` and `collision.update()`
- [ ] The navmesh is baked with the Terrain3D menu or `generate_nav_mesh_source_geometry()`
- [ ] C# uses `Terrain3D.Bind(GetNode(path))` / `Terrain3D.Instantiate()`, and exports the terrain as a `NodePath`

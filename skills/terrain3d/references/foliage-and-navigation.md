# Terrain3D: foliage and navigation

Load-on-demand companion to [terrain3d](../SKILL.md). Written for Terrain3D v1.1.0.

## Place foliage from code

The instancer draws `MultiMesh`es grouped in 32×32 m cells.

- Each mesh asset uses **one** mesh. Join a trunk and its leaves in Blender first. Transforms in the asset's scene
  are ignored.
- Name the meshes `...LOD0`, `...LOD1` and so on for automatic LOD.
- **Instances have no collision.** Use normal scenes for trees and rocks the player can touch.
- For dense grass everywhere, prefer the GPU particle example in `addons/terrain_3d/extras/particle_example`.

### GDScript

```gdscript
extends Node3D

@export var terrain: Terrain3D
@export var rock_scene: PackedScene


func scatter_rocks(area: Rect2, count: int, seed_value: int) -> void:
	var asset := Terrain3DMeshAsset.new()
	asset.name = "Rock"
	asset.scene_file = rock_scene
	var mesh_id: int = terrain.assets.get_mesh_count()  # a used id would replace that mesh
	terrain.assets.set_mesh_asset(mesh_id, asset)

	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var transforms: Array[Transform3D] = []
	for i: int in count:
		var pos := Vector3(
			rng.randf_range(area.position.x, area.end.x), 0.0,
			rng.randf_range(area.position.y, area.end.y))
		pos.y = terrain.data.get_surface_height(pos)
		if is_nan(pos.y) or terrain.data.get_normal(pos).y < 0.8:
			continue  # hole, outside a region, or too steep
		transforms.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU), pos))
	terrain.instancer.add_transforms(mesh_id, transforms)
```

### C#

```csharp
using Godot;
using TokisanGames;

public partial class RockScatter : Node3D
{
    [Export] public NodePath TerrainPath { get; set; }
    [Export] public PackedScene RockScene { get; set; }

    private Terrain3D _terrain;

    public override void _Ready() => _terrain = Terrain3D.Bind(GetNode(TerrainPath));

    public void ScatterRocks(Rect2 area, int count, ulong seed)
    {
        Terrain3DMeshAsset asset = Terrain3DMeshAsset.Instantiate();
        asset.Name = "Rock";
        asset.SceneFile = RockScene;
        int meshId = (int)_terrain.Assets.GetMeshCount(); // a used id would replace that mesh
        _terrain.Assets.SetMeshAsset(meshId, asset);

        var rng = new RandomNumberGenerator { Seed = seed };
        var transforms = new Godot.Collections.Array();
        for (int i = 0; i < count; i++)
        {
            var pos = new Vector3(
                rng.RandfRange(area.Position.X, area.End.X), 0.0f,
                rng.RandfRange(area.Position.Y, area.End.Y));
            pos.Y = (float)_terrain.Data.GetSurfaceHeight(pos);
            if (float.IsNaN(pos.Y) || _terrain.Data.GetNormal(pos).Y < 0.8f)
                continue; // hole, outside a region, or too steep
            transforms.Add(new Transform3D(new Basis(Vector3.Up, rng.Randf() * Mathf.Tau), pos));
        }
        _terrain.Instancer.AddTransforms(meshId, transforms);
    }
}
```

Each call registers a new mesh asset, so keep the id if you scatter more than once.
`instancer.clear_by_mesh(mesh_id)` removes every instance of an asset.

## Bake navigation in the editor

1. Paint walkable ground with the **Navigable** tool. Nothing is navigable by default.
2. Select the `Terrain3D` node and use **Terrain3D menu → Set up Navigation**, which adds a
   `NavigationRegion3D`.
3. Bake with **Terrain3D menu → Bake NavMesh**. The `NavigationRegion3D` toolbar button does not include the
   terrain.

Keep baked areas small. A navmesh over a whole large map is slow to bake and to path through.

## Bake navigation at runtime

For generated or edited terrain, collect the faces inside a box and bake them around the player.
`generate_nav_mesh_source_geometry(aabb, require_nav)` returns only painted ground when `require_nav` is `true`
(the default), so pass `false` for terrain nobody painted. An empty result means nothing was painted, or no region
is in the box.

### GDScript

```gdscript
extends NavigationRegion3D

@export var terrain: Terrain3D
@export var bake_size := Vector3(128.0, 512.0, 128.0)


func bake_around(center: Vector3) -> void:
	var nav_mesh := NavigationMesh.new()
	nav_mesh.agent_max_climb = 0.5
	var bounds := AABB(center - bake_size * 0.5, bake_size)
	nav_mesh.filter_baking_aabb = bounds

	var geometry := NavigationMeshSourceGeometryData3D.new()
	geometry.add_faces(
		terrain.generate_nav_mesh_source_geometry(bounds, false), Transform3D.IDENTITY)
	NavigationServer3D.bake_from_source_geometry_data_async(
		nav_mesh, geometry, func() -> void: navigation_mesh = nav_mesh)
```

### C#

```csharp
using Godot;
using TokisanGames;

public partial class TerrainNavBaker : NavigationRegion3D
{
    [Export] public NodePath TerrainPath { get; set; }
    [Export] public Vector3 BakeSize { get; set; } = new(128.0f, 512.0f, 128.0f);

    private Terrain3D _terrain;

    public override void _Ready() => _terrain = Terrain3D.Bind(GetNode(TerrainPath));

    public void BakeAround(Vector3 center)
    {
        var navMesh = new NavigationMesh { AgentMaxClimb = 0.5f };
        var bounds = new Aabb(center - BakeSize * 0.5f, BakeSize);
        navMesh.FilterBakingAabb = bounds;

        var geometry = new NavigationMeshSourceGeometryData3D();
        geometry.AddFaces(
            _terrain.GenerateNavMeshSourceGeometry(bounds, false), Transform3D.Identity);
        NavigationServer3D.BakeFromSourceGeometryDataAsync(
            navMesh, geometry, Callable.From(() => NavigationMesh = navMesh));
    }
}
```

Keep the `NavigationRegion3D` at the world origin, because the faces are in global space. This bakes the terrain
only; to include buildings, run `NavigationServer3D.parse_source_geometry_data()` into the same geometry first.
The addon's `demo/src/RuntimeNavigationBaker.gd` shows a version that follows the player.

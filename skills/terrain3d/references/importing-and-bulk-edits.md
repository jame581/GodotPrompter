# Terrain3D: importing and runtime edits

Load-on-demand companion to [terrain3d](../SKILL.md). Written for Terrain3D v1.1.0.

## Import a heightmap

In the editor, open `addons/terrain_3d/tools/importer.tscn`, choose the files and a data directory, then import.

- Use **EXR** or **R16**. An 8-bit PNG has only 256 height steps and shows terraces.
- EXR can store real heights in metres. If yours is normalized to 0–1, set the import scale to the height range.
- Up to 32 regions fit on each axis, so `region_size` must be at least the image width divided by 32.
- `import_images()` computes `height = pixel * scale + offset`.

## Dig a crater

Writing a height changes the CPU copy only. Four more steps make it real:

1. Recalculate the height range of the region, then of `data`. Culling uses it, so ground raised above the old
   range can disappear from view.
2. Mark the region `edited` and call `update_maps()` with `all_regions = false`, which uploads only edited regions.
3. Call `collision.update(Vector2i.MAX, true)`. The 1.0 form `update(true)` is an error in 1.1, which added the
   region argument. Without `true`, dynamic collision keeps the old shapes until the
   target moves to another grid cell.
4. Call `instancer.update_transforms(aabb)` if foliage grows there, so it follows the new height.

### GDScript

```gdscript
extends Node3D

@export var terrain: Terrain3D


func dig_crater(center: Vector3, radius: float, depth: float) -> void:
	var step: float = terrain.vertex_spacing
	var regions: Dictionary[Terrain3DRegion, bool] = {}
	var x: float = snappedf(center.x - radius, step)
	while x <= center.x + radius:
		var z: float = snappedf(center.z - radius, step)
		while z <= center.z + radius:
			# Aim at the cell middle: a position exactly on a vertex can round to its neighbour.
			var pos := Vector3(x + step * 0.5, 0.0, z + step * 0.5)
			var distance: float = Vector2(x - center.x, z - center.z).length()
			var region: Terrain3DRegion = terrain.data.get_regionp(pos)
			if region and distance < radius:
				var falloff: float = 1.0 - smoothstep(0.0, radius, distance)
				terrain.data.set_height(pos, terrain.data.get_height(pos) - depth * falloff)
				regions[region] = true
			z += step
		x += step

	for region: Terrain3DRegion in regions:
		region.edited = true
		region.calc_height_range()
	terrain.data.calc_height_range()
	terrain.data.update_maps(Terrain3DRegion.TYPE_HEIGHT, false)
	for region: Terrain3DRegion in regions:
		region.edited = false

	terrain.collision.update(Vector2i.MAX, true)
	var size := Vector3(radius * 2.0, 10000.0, radius * 2.0)
	terrain.instancer.update_transforms(AABB(center - size * 0.5, size))
```

### C#

```csharp
using System.Collections.Generic;
using Godot;
using TokisanGames;

public partial class CraterDigger : Node3D
{
    [Export] public NodePath TerrainPath { get; set; }

    private Terrain3D _terrain;

    public override void _Ready() => _terrain = Terrain3D.Bind(GetNode(TerrainPath));

    public void DigCrater(Vector3 center, float radius, float depth)
    {
        float step = (float)_terrain.VertexSpacing;
        var regions = new HashSet<Terrain3DRegion>();
        for (float x = Mathf.Snapped(center.X - radius, step); x <= center.X + radius; x += step)
        {
            for (float z = Mathf.Snapped(center.Z - radius, step); z <= center.Z + radius; z += step)
            {
                // Aim at the cell middle: a position exactly on a vertex can round to its neighbour.
                var pos = new Vector3(x + step * 0.5f, 0.0f, z + step * 0.5f);
                float distance = new Vector2(x - center.X, z - center.Z).Length();
                Terrain3DRegion region = _terrain.Data.GetRegionp(pos);
                if (region is null || distance >= radius)
                    continue;
                float falloff = 1.0f - Mathf.SmoothStep(0.0f, radius, distance);
                _terrain.Data.SetHeight(pos, _terrain.Data.GetHeight(pos) - depth * falloff);
                regions.Add(region);
            }
        }

        foreach (Terrain3DRegion region in regions)
        {
            region.Edited = true;
            region.CalcHeightRange();
        }
        _terrain.Data.CalcHeightRange();
        _terrain.Data.UpdateMaps(Terrain3DRegion.MapType.Height, false);
        foreach (Terrain3DRegion region in regions)
            region.Edited = false;

        _terrain.Collision.Update(Vector2I.MaxValue, true);
        var size = new Vector3(radius * 2.0f, 10000.0f, radius * 2.0f);
        _terrain.Instancer.UpdateTransforms(new Aabb(center - size * 0.5f, size));
    }
}
```

In the `FULL` modes, `collision.update(..., true)` recreates every region's shape, which can stall a large map.
Call `collision.update()` there instead: it refreshes all regions without rebuilding the body. To refresh a single
region, use `collision.update(region_location, false)`, and do the same for its neighbours at -X, -Z and -X-Z when
the edit touches the border, because their shapes share those vertices.

## Edit thousands of vertices

`set_height()` looks up the region on every call. For roads, rivers or a whole-map pass, write to the region's
`Image` directly, then follow the same steps.

### GDScript

```gdscript
extends Node3D

@export var terrain: Terrain3D


func raise_region(pos: Vector3, amount: float) -> void:
	var region: Terrain3DRegion = terrain.data.get_regionp(pos)
	if not region:
		return
	var map: Image = region.get_map(Terrain3DRegion.TYPE_HEIGHT)
	for x: int in map.get_width():
		for y: int in map.get_height():
			map.set_pixel(x, y, Color(map.get_pixel(x, y).r + amount, 0.0, 0.0))

	region.calc_height_range()
	terrain.data.calc_height_range()
	region.modified = true  # include it in the next save
	region.edited = true
	terrain.data.update_maps(Terrain3DRegion.TYPE_HEIGHT, false)
	region.edited = false
	terrain.collision.update(Vector2i.MAX, true)
```

### C#

```csharp
using Godot;
using TokisanGames;

public partial class RegionRaiser : Node3D
{
    [Export] public NodePath TerrainPath { get; set; }

    private Terrain3D _terrain;

    public override void _Ready() => _terrain = Terrain3D.Bind(GetNode(TerrainPath));

    public void RaiseRegion(Vector3 pos, float amount)
    {
        Terrain3DRegion region = _terrain.Data.GetRegionp(pos);
        if (region is null)
            return;
        Image map = region.GetMap(Terrain3DRegion.MapType.Height);
        for (int x = 0; x < map.GetWidth(); x++)
            for (int y = 0; y < map.GetHeight(); y++)
                map.SetPixel(x, y, new Color(map.GetPixel(x, y).R + amount, 0.0f, 0.0f));

        region.CalcHeightRange();
        _terrain.Data.CalcHeightRange();
        region.Modified = true; // include it in the next save
        region.Edited = true;
        _terrain.Data.UpdateMaps(Terrain3DRegion.MapType.Height, false);
        region.Edited = false;
        _terrain.Collision.Update(Vector2I.MaxValue, true);
    }
}
```

`data.world_to_pixelv(pos)` converts a world position to a pixel in its region's map.

## Save player changes

Exported games cannot write to `res://`. Save edited terrain to `user://` with `data.save_directory()`. It writes
**only regions marked `modified`** (`set_height()` marks them), so the save folder is a partial map, and
`load_directory()` would drop every region that is not in it. Load the shipped map first, then each saved region
on top.

### GDScript

```gdscript
extends Node3D

const SAVE_DIR := "user://terrain"

@export var terrain: Terrain3D


func save_changes() -> void:
	DirAccess.make_dir_recursive_absolute(SAVE_DIR)
	terrain.data.save_directory(SAVE_DIR)


## Call after the shipped terrain has loaded from its data_directory.
func load_changes() -> void:
	for location: Vector2i in terrain.data.region_locations:
		if FileAccess.file_exists(SAVE_DIR.path_join(Terrain3DUtil.location_to_filename(location))):
			terrain.data.load_region(location, SAVE_DIR)
```

### C#

```csharp
using Godot;
using TokisanGames;

public partial class TerrainSave : Node3D
{
    private const string SaveDir = "user://terrain";

    [Export] public NodePath TerrainPath { get; set; }

    private Terrain3D _terrain;

    public override void _Ready() => _terrain = Terrain3D.Bind(GetNode(TerrainPath));

    public void SaveChanges()
    {
        DirAccess.MakeDirRecursiveAbsolute(SaveDir);
        _terrain.Data.SaveDirectory(SaveDir);
    }

    /// <summary>Call after the shipped terrain has loaded from its data directory.</summary>
    public void LoadChanges()
    {
        foreach (Vector2I location in _terrain.Data.RegionLocations)
        {
            string file = Terrain3DUtil.LocationToFilename(location);
            if (FileAccess.FileExists(SaveDir.PathJoin(file)))
                _terrain.Data.LoadRegion(location, SaveDir);
        }
    }
}
```

A loaded region is no longer marked `modified`. If you save to a **new** folder after loading, set
`region.modified = true` on the regions you need there, or copy the old files too. `load_changes()` visits only
shipped regions; if the game adds regions with `add_region_blankp()`, list the save folder instead.

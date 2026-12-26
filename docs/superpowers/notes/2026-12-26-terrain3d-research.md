# Terrain3D v1.1.0 research (2026-12-26)

Source: tag `v1.1.0-stable` of https://github.com/TokisanGames/Terrain3D (paths below are in that tag), plus runs
of the release binaries on Godot 4.8-stable, Linux, headless. Upstream does not name 4.8 for this release.

| Fact | Evidence |
|---|---|
| Minimum Godot 4.5 | `compatibility_minimum = 4.5` in the shipped `terrain.gdextension` |
| `get_height()` ignores holes; `get_surface_height()` returns `NAN` in holes and outside regions | `src/terrain_3d_data.cpp`; run: hole vertex gave 80.0 and `nan` |
| Dynamic collision exists only near the target | run: raycast at 10 m hit, at 280 m missed; moving `collision_target` moved it |
| `update_maps()` does not refresh dynamic collision; `collision.update(Vector2i.MAX, true)` does | `Terrain3DCollision::update` returns early unless rebuilding; run: ray stayed at 52.05, then 80.0 |
| `collision.update()` gained a leading `region_location` argument in 1.1, so the 1.0 form `update(true)` is an error | `D_METHOD("update", ...)` in tags `v1.0.2-stable` and `v1.1.0-stable`; run: GDScript parse error |
| `import_images()` computes `pixel * scale + offset` | run: 0.5 with scale 100, offset 10 gave 60. The class reference and import page disagree with each other |
| `update_maps(TYPE_HEIGHT, false)` does not recalculate the height range | `Terrain3DData::update_maps`; run: range unchanged until `data.calc_height_range()` |
| `collision_mode` is ignored before the node has its sub-objects | `src/terrain_3d.h`, inline setter tests `_collision` |
| Assigning `data_directory` in the tree crashes (signal 8) | see below |
| `Bind()` invalidates other C# references to the node | `SetScript` in `csharp/Terrain3D.cs`; run: two scripts exporting the same `Node3D` left the second with `null` |
| `set_camera()` does not recover from the missing-camera error | `_grab_camera()` stops physics processing and `set_camera()` restarts it only when a clipmap target is set (`src/terrain_3d.cpp`); `clipmap_target` recovers |
| Positions exactly on a vertex can round to the neighbour | `world_to_vgrid()` floors `pos / spacing`; run: wrong vertices at spacing 0.3, 0.7, 1.1 |
| `save_directory()` writes only `modified` regions | `Terrain3DRegion::save` returns `ERR_SKIP`; run: 1 of 2 regions written |
| C# needs `Bind()`; `GetNode<Terrain3D>()` throws `InvalidCastException` | run in Godot 4.8 .NET |

## The `data_directory` crash

`Terrain3D::set_data_directory()` replaces the data object and calls `Terrain3DData::initialize()`, which calls
`load_directory()` **before** it sets `_region_size` (default 0). Loading emits `region_map_changed`, collision
rebuilds, and the region lookup divides by zero. It does not happen with collision disabled, before `add_child()`,
or with `data.load_directory()`. Reproduced headless and with the Compatibility renderer. Not reported upstream
from this project; recheck on the next Terrain3D release.

## Known limits of the check

- No visual check in the editor, and no real GPU. Foliage and textures were checked as data only.
- With Godot Physics, a vertical ray exactly through a grid vertex can miss in the full mode; Jolt hits. This is
  not in the skill.
- Results of the `skill-21-terrain3d` eval are in `evals/SKILLS.md`.

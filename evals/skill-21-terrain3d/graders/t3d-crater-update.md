---
type: llm
focus: last_message
weight: 2
---
Judge the crater code. Pass only if, after the `set_height()` calls, it does BOTH: (1) pushes the change to the GPU with `terrain.data.update_maps(...)` (C#: `Data.UpdateMaps(...)`), and (2) rebuilds collision with `terrain.collision.update(...)` passing `true` for the rebuild argument, or with `terrain.collision.build()` (C#: `Collision.Update(..., true)` / `Collision.Build()`). Fail if either is missing, if the collision update leaves out the rebuild argument, or if the code calls a method that is not one of these, such as `force_update_maps()`, `update_collision()` or `bake_collision()`.

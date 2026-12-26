---
type: llm
focus: last_message
weight: 2
---
Judge the crater code. Pass only if, after the `set_height()` calls, it does BOTH: (1) pushes the change to the GPU with `terrain.data.update_maps(...)` (C#: `Data.UpdateMaps(...)`), and (2) rebuilds collision with `terrain.collision.update(...)` in its 1.1 form, where the first argument is a region location and `true` is the second argument, such as `update(Vector2i.MAX, true)`, or with `terrain.collision.build()` (C#: `Collision.Update(Vector2I.MaxValue, true)`, `Call("update", Vector2I.MaxValue, true)` / `Collision.Build()`). `update(true)` or `Call("update", true)`, with `true` as the only argument, is the 1.0 signature and is an error in 1.1: fail it, in either language. Fail if either step is missing, if the collision update leaves out the rebuild argument, or if the code calls a method that is not one of these, such as `force_update_maps()`, `update_collision()` or `bake_collision()`.

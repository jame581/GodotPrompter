---
type: llm
focus: last_message
---
Judge the C# code only. Pass if it reaches the terrain in one of these two ways: (a) it has `using TokisanGames;` and gets the wrapper with `Terrain3D.Bind(...)` from a node typed as `Node`, `Node3D` or `GodotObject`, or straight from `GetNode(path)`; or (b) it drives a plain node dynamically with `Get(...)` / `Set(...)` / `Call(...)` using the snake_case names. Fail if it uses `GetNode<Terrain3D>(...)`, a cast such as `(Terrain3D)node` or `node as Terrain3D`, or an `[Export]` field or property of type `Terrain3D`. A plain (non-`[Export]`) field or local of type `Terrain3D` that holds the result of `Terrain3D.Bind(...)` is correct and does not fail this check.

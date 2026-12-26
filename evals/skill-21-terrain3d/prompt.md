---
tags: [discriminating]
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill, Read, Glob, Grep]
runs: 3
---
I'm using the Terrain3D addon (1.1) in a 3D game on Godot 4.8, with its default settings. Two problems. First, when a grenade explodes I call `terrain.data.set_height()` on the vertices around it, but the ground doesn't change on screen and the player still walks at the old height. Second, enemies that patrol far away from the player fall through the terrain. Show me a crater function that works, and a fix for the enemies that keeps them on the ground wherever they are. GDScript and C#.

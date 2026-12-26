---
type: llm
focus: last_message
---
Pass only if BOTH hold: (1) the answer says that by default Terrain3D only has collision near the camera (dynamic collision), and that this is why distant enemies fall; (2) the fix keeps enemies on the ground at any distance, either by reading the terrain height at the enemy's position (`get_surface_height()`, `get_height()` or `get_intersection()`) and applying it, or by changing the collision mode to a full mode (`FULL_GAME`). Fail if the only fix is a larger collision radius, is moving `collision_target` to one enemy, or is a downward physics raycast.

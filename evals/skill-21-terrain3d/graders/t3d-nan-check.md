---
type: llm
focus: last_message
---
Pass if every terrain height that is written to an enemy's position is first checked for NaN (`is_nan(...)`, `double.IsNaN(...)`, `float.IsNaN(...)`, or an equivalent `is_finite` / `IsFinite` check), in both the GDScript and the C# code. A comparison that is false for NaN also counts as a check, such as writing the height only inside `if global_position.y < ground:`. Also pass if the answer uses only a full collision mode and never writes a queried height to a position. Fail if a queried height is written without such a check in either language.

---
type: llm
focus: last_message
---
Pass if the replacement for `puppet var` + `rset_unreliable` replicates the position from the owning peer to the others in a Godot 4 way: a `MultiplayerSynchronizer` with `position` in its replication config, or an unreliable (`"unreliable"` or `"unreliable_ordered"`) authority RPC sent from `_physics_process`; and only the owning peer (`is_multiplayer_authority()`) reads input and moves the body. Fail if every peer reads input, or if the position is not replicated at all.

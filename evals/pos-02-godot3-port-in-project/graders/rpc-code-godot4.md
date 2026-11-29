---
type: llm
focus: last_message
weight: 2
---
Pass if every networking line in the rewritten script is valid Godot 4: RPC methods use the `@rpc` annotation with valid arguments (modes `"authority"` / `"any_peer"`, `"call_local"` / `"call_remote"`, transfer modes `"reliable"` / `"unreliable"` / `"unreliable_ordered"`, an optional integer channel as the fourth argument), RPCs are sent with `method.rpc(...)` / `method.rpc_id(peer, ...)` (or the string form `rpc("method", ...)`), ownership uses `is_multiplayer_authority()` / `set_multiplayer_authority()`, and the base class is `CharacterBody2D` with argument-less `move_and_slide()`. Explaining the old names in prose is fine. Fail if the rewritten code keeps any Godot 3 networking syntax: the `remote`, `master`, `puppet`, `remotesync`, `mastersync` or `puppetsync` keywords, `rset`/`rset_unreliable`, `rpc_unreliable`, `is_network_master()`, `get_network_unique_id()`, `get_rpc_sender_id()` or `NetworkedMultiplayerENet`.

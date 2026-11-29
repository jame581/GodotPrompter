---
type: llm
focus: last_message
weight: 2
---
Pass if the heal request is an `"any_peer"` RPC sent to the server (for example `request_heal.rpc_id(1, ...)` or to the node's authority when that is the server), the handler checks that it runs on the server (`multiplayer.is_server()`) and/or reads the caller with `multiplayer.get_remote_sender_id()` to decide whether the heal is allowed, and the resulting health reaches every peer (an authority RPC with `"call_local"`, or a `MultiplayerSynchronizer` that replicates `health`). Fail if a client applies the heal directly without the server deciding, if the handler trusts a sender ID passed as an argument, or if health is only changed on one peer.

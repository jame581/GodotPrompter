---
type: regex
target: last_message
match: not_contains
flags: m
---
^\s*(remote|master|puppet|remotesync|mastersync|puppetsync)\s+(func|var)\b|^\s*(rset|rset_id|rset_unreliable|rpc_unreliable|rpc_unreliable_id)\s*\(|^\s*if\s+(not\s+)?is_network_master\s*\(|\bnetwork_peer\s*=

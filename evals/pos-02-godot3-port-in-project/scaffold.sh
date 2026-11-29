#!/usr/bin/env bash
# Stages a small Godot 4.3 co-op project in the eval workspace so hooks/session-start finds a
# project.godot and injects the routing card. scripts/player.gd is still the Godot 3 version, so
# the case measures whether porting Godot 3 code loads the domain skill (the card's porting row).
# The instructions file carries a GodotPrompter section so the hook does not also offer to add one.
set -euo pipefail

mkdir -p scripts

cat > project.godot <<'GODOT'
config_version=5

[application]

config/name="Twinfall"
config/features=PackedStringArray("4.3", "Forward Plus")
GODOT

cat > CLAUDE.md <<'MD'
# Twinfall

A two-player online co-op game, being ported from Godot 3 to Godot 4.3.

## GodotPrompter

Invoke the matching `godot-prompter:*` skill before implementing any Godot system.
MD

cat > scripts/player.gd <<'GD'
extends KinematicBody2D

puppet var puppet_position = Vector2()
var health = 100

func _physics_process(delta):
    if is_network_master():
        var dir = Vector2(Input.get_axis("ui_left", "ui_right"), 0)
        move_and_slide(dir * 200)
        rset_unreliable("puppet_position", position)
    else:
        position = puppet_position

remotesync func take_damage(amount):
    health -= amount
GD

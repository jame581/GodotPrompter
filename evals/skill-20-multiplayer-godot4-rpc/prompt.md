---
tags: [ceiling]
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill, Read, Glob, Grep]
runs: 3
---
I'm porting a small online co-op game to Godot 4.3. This is my player script from the old version:

```gdscript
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
```

Rewrite it for Godot 4.3, and add a `heal(amount)` that any player can trigger on a teammate, with the server deciding whether the heal is allowed. Keep it short.

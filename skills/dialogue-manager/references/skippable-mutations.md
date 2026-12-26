# Skippable Mutations (Dialogue Manager v4.3+)

Reference for `skills/dialogue-manager/SKILL.md` — letting the player skip a cut-scene step that a mutation is
waiting on. Checked against the addon source at the `v4.3.0` tag.

> ← Back to [SKILL.md](../SKILL.md)

---

## 1. What skipping does

`DialogueManager.skip_mutations()` (C# `SkipMutations()`) stops waiting for every mutation that is running, the
built-in `wait` included, and lets the dialogue continue. A skipped method is **not cancelled**: with plain `await`s it
keeps running in the background and finishes late, so later lines can read state it has not written yet.

Wait through a `DMMutationBatch` instead. On a skip, its current and later waits return at once, so the method runs to
its end before the dialogue moves on.

---

## 2. Write a skippable mutation

Called from dialogue as `$> walk_to(Vector2(400, 120))` (C#: `$> WalkTo(Vector2(400, 120))`). It
assumes the character's `_physics_process()` already moves it along the navigation agent's path; without that,
`navigation_finished` never comes and the line waits until it is skipped.

### GDScript

```gdscript
extends CharacterBody2D

@onready var navigation_agent: NavigationAgent2D = $NavigationAgent2D

func walk_to(target: Vector2) -> void:
	var batch: DMMutationBatch = DialogueManager.start_mutation_batch()

	navigation_agent.target_position = target
	await batch.wait_for_signal(navigation_agent.navigation_finished)
	await batch.wait_for_seconds(0.5)

	if batch.is_skipped:
		global_position = target  # jump to the end state
```

### C#

```csharp
using System.Threading.Tasks;
using Godot;
using DialogueManagerRuntime;

public partial class Npc : CharacterBody2D
{
    [Export] private NavigationAgent2D _navigationAgent;

    public async Task WalkTo(Vector2 target)
    {
        // `using` stops the batch listening for skips when the method ends.
        using var batch = DialogueManager.StartMutationBatch();

        _navigationAgent.TargetPosition = target;
        await batch.WaitForSignal(_navigationAgent, NavigationAgent2D.SignalName.NavigationFinished);
        await batch.WaitForSeconds(0.5);

        if (batch.IsSkipped)
            GlobalPosition = target; // jump to the end state
    }
}
```

Both waits return `false` when the batch was skipped. `batch.skip()` skips only that batch and `skipped` fires when it
happens. If a GDScript batch is kept in a property, call `batch.finish()` when the work is done.

---

## 3. Trigger the skip

### GDScript

```gdscript
func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed(&"skip_cutscene"):
		DialogueManager.skip_mutations()
```

### C#

```csharp
public override void _UnhandledInput(InputEvent @event)
{
    if (@event.IsActionPressed("skip_cutscene"))
        DialogueManager.SkipMutations();
}
```

---

## 4. Pitfalls

- **It is global.** Every running dialogue and every live batch is skipped, not only the visible one.
- **Prompts.** A skipped wait for input emits `skipped_waiting_for_input`, not `waited_for_input`. Hide the prompt on both.
- **Freeing a balloon mid-mutation** leaves its dialogue waiting, and a later skip lets it carry on unseen. Call
  `skip_mutations()`, let the pending `get_next_dialogue_line()` return, then free the balloon.

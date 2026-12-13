# Game feel rules for AGENTS.md

Apply these rules when implementing or retuning responsive movement, impacts or UI. They're lab starting points, not a specification for every game. The [generated defaults table](../docs/defaults.md) is the single source for each experiment's numeric defaults, units and rationale. Copy only the rows relevant to your game.

- Preserve one repeatable baseline action for A/B checks. OFF removes only the feel technique; it doesn't remove input, movement, collision or the result of a hit.
- Use monotonic timers. Convert milliseconds to seconds once where the simulation needs it (`seconds = milliseconds / 1000`). Don't use rendered frames as a unit. At 60 Hz, one frame is about 16.7 ms, but a 100 ms window is still 100 ms on a 120 Hz display.
- **Late jumps:** Try around **100 ms** of coyote time first. Start the allowance when walking off valid support. Clear it on jump; it is not an extra jump in the air.
- **Early jumps:** Start with roughly **120 ms** of input buffering. Record the press edge, not the held state. Consume once at landing if the press is still fresh. Don't refresh an old press just because the button remains held.
- **Variable jumps:** Apply release-cut only while rising. If you use screen coordinates, upward velocity is negative: preserve its direction when scaling. Check the shortest jump against collision and level design.
- **Hitstop:** Start with **60–120 ms** for a distinct impact, then shorten for rapid or overlapping hits. Pause the intended simulation, not input capture or an unscaled clock. Don't extend every freeze indefinitely when hits stack.
- **Shake:** Decay a clamped trauma value toward zero on unscaled time; map intensity nonlinearly, and cap pixel/angle displacement. Keep the HUD and hit tests stationary. Disable camera shake under reduced motion.
- **Squash and stretch:** Change draw scale around a stable contact point. Don't resize physics implicitly. Use reciprocal scaling or another deliberate volume rule, and test the landing silhouette.
- **Easing:** Compare curves over an equal duration and distance. Clamp normalized time into `[0, 1]`; make sure controls and gameplay thresholds do not depend on the decorative position.
- **Particles:** Cap bursts and total live count. Measure lifetime in real time and scale pixel speeds to the logical stage. Check dense overlap before adding more effects to a frequent event.
- **Knockback:** Separate launch velocity (px/s), duration (ms) and displacement (px). Resolve collisions during knockback; decide consciously when player input can act again.
- **Damage flash:** Make it a local cue, not a full-screen strobe. Keep contrast and retrigger rates conservative. Honor reduced motion with an alternative that still communicates the hit.
- **Anticipation:** Give a readable pre-action beat proportional to the need for reaction. A longer warning for an enemy can be fair; undisclosed input delay on the player's frequent actions feels broken.
- **UI overshoot:** Animate presentation only. Keep the hit target steady and avoid settling times that slow repeated input. Snap or tone down overshoot for reduced motion.
- When retuning, change one value at a time, replay the same input, and repeat on a narrow touch viewport and with keyboard. Compare before/after feedback, not just whether an effect exists.

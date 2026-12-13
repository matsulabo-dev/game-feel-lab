# Contributing to Game Feel Lab

A useful experiment answers one question with one repeatable action. Please keep the art, explanations and code original; don't bring in borrowed text, assets or workshop layouts.

## Start with a useful comparison

1. Name the input, the visible result and one decision a developer can make after playing. Keep the action and stage the same in both modes. Turn off only the technique under test.
2. Add a registry entry in the matching script under [`js/`](js/). Group new variants with their closest existing experiment where possible. Keep the permanent `id` unique and URL-safe. For an entirely new experiment, update the canonical order in both the app and [`scripts/registry.js`](scripts/registry.js).
3. Supply `name`, `tagline`, `test` (the experiment prompt), `note` (benefit and failure point), control labels and slider rationale as `[English, Japanese]` pairs. Define every slider with its stable key, unit, minimum, maximum, step and default. Prefer testable values in explicit units over opaque multipliers.
4. Implement `create()` so each instance owns its simulation state. It returns `step(dt, input, params, enabled)` and `draw(ctx, 640, 352, params, enabled)`. `dt` is fixed-step seconds, while slider values may be milliseconds. `input.held` is for sustained input and `input.pressed` / `input.released` are for edges. Respect `input.reduced` for effects such as camera shake and flashes. Keep drawn details readable on a portrait phone. Use no external asset or runtime dependency.
5. Include a standalone JavaScript `snippet` (or `snippet(params)` for tuned code). Explain its inputs, units and call order in comments. No dependencies on the lab's Canvas, global state or visuals. Verify the core behavior in the demo and the example independently.
6. Update the index in both READMEs and relevant design rules. Regenerate the numbers table before running verification:

```sh
node scripts/generate-defaults.js
node scripts/verify.js
```

## Before submitting

- Try the same action with the effect off and on. Make sure the technique changes, not the instructions or likelihood of triggering the base action.
- Try the first and last slider values, copy tuned values and an example, and reset. Check that units and names agree across the control, exported data and docs.
- Check a narrow phone-sized viewport and a wide one. On touch, confirm taps and holding/releasing work without scrolling the page by accident. Also test keyboard focus, switching languages and the reduced-motion preference.
- Use the developer console to catch errors. Add a screenshot or short recording if behavior is difficult to describe; update [the README screenshot](docs/screenshot.webp) only if the interface changed materially.
- In the PR, describe what you expected to feel, what you tested and anything the automated checks don't cover. Keep the PR focused on one experiment or one shared fix.

The Node check validates the registry, links, snippet syntax and a lightweight simulation-to-draw smoke run. It is not a substitute for running the real site in a browser.

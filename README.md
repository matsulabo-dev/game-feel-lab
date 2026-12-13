# Game Feel Lab

[Open the lab](https://matsulabo-dev.github.io/game-feel-lab/) · [日本語](README.ja.md) · [Default values](docs/defaults.md)

![The Game Feel Lab interface and a playable experiment](docs/screenshot.webp)

Game Feel Lab is an interactive reference for the little timing and motion choices that make a game respond the way you expect. Each experiment isolates one technique so you can feel what changes, see how far you can push it, and take the result back to your game.

## Try it in one minute

1. Pick an experiment. Use the on-screen controls on a phone; the experiment also works with keyboard input.
2. Perform the same action with **Feel OFF**, then **ON**. Follow the experiment's observation prompt to find the moment that matters.
3. Move a slider, then repeat. The initial values are starting points, not the right answer for every game.
4. Copy the tuned values or the minimal JavaScript snippet. Match the units to your game's time step and coordinate system before integrating.

| # | Experiment | Try changing |
| --- | --- | --- |
| 01 | Coyote time | How late a jump can count after leaving a ledge |
| 02 | Jump input buffer | How early a jump can be pressed before landing |
| 03 | Variable jump height | How releasing jump changes the arc |
| 04 | Hitstop | How long to hold the instant of impact |
| 05 | Trauma-based screen shake | How strong a hit feels and how quickly the camera settles |
| 06 | Squash & stretch | How much a sprite deforms and how fast it recovers |
| 07 | Easing comparison | How different curves move through the same distance |
| 08 | Particle burst | How emission and lifetime affect readability |
| 09 | Knockback | How a hit changes a target's movement |
| 10 | Damage flash | How briefly to highlight a struck target |
| 11 | Anticipation | How much time a wind-up gives the player to read an action |
| 12 | UI pop overshoot | How far an element passes its final size before settling |

## Run locally

There is no install or build step. Open `index.html`, or serve the repository for a normal local origin and browser clipboard behavior:

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000) in your browser. The runtime uses plain HTML, CSS, Canvas and JavaScript, without external libraries.

## Reuse or contribute

- [Starting values and rationale](docs/defaults.md)
- [Rules for coding agents](rules/game-feel.md)
- [How to add or review an experiment](CONTRIBUTING.md)
- [MIT license](LICENSE)

Retain the MIT notice when redistributing this project's code or a substantial portion of it. A technique is not a requirement: validate it in the game, at the scale and frame pacing players will actually see.

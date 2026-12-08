# 02 · Physics and game feel

The runner must feel tight, fair and weighty on a cheap phone at 60 fps and at 30 fps. That needs a **kinematic character controller**: we decide exactly how Kairo moves, and the physics engine only answers "what did I hit?". A rigidbody-driven character (forces, friction, bounces) feels floaty and unpredictable in a runner, so we don't use one.

## Units and simulation

| Rule | Value |
|---|---|
| World unit | **1 unit = 1 metre.** Kairo is 1.5 m tall. |
| Simulation | **Fixed 60 Hz step** (`Time.fixedDeltaTime = 1/60`), the same on every phone |
| Rendering | Interpolated between physics steps, so motion is smooth at 30, 60, 90 or 120 Hz |
| Integration | Semi-implicit Euler: velocity first, then position |
| Input | Read every frame with timestamps, used in the next physics step (never lost between steps) |
| Randomness | Seeded RNG for level generation; the same seed and inputs give the same run |

## The controller

```
each physics step:
  1. read buffered input (jump, slide, flip, chime)
  2. horizontal: approach target speed (run speed × state modifiers)
  3. vertical: apply gravity for the current phase (rise, apex, fall)
  4. apply force volumes (gust, current, whirl)
  5. move with a capsule cast: slide along surfaces, stop at walls
  6. ground check and ground snap; update coyote timer
  7. resolve hazards and pickups (triggers, with forgiving shapes)
  8. raise events for animation, audio and camera (jumped, landed, hit…)
```

In Unity: a `Rigidbody2D` set to **Kinematic**, moved with `Rigidbody2D.Cast` and `MovePosition`. In Godot: `CharacterBody2D.move_and_slide()`.

## Jump: built from heights and times, not raw numbers

Designers set **how high** and **how long**. The code works out gravity and launch speed:

```
gravity_up   = 2 × height / time_to_apex²
launch_speed = 2 × height / time_to_apex
gravity_down = gravity_up × fall_multiplier
```

| Parameter | Kairo | Why |
|---|---|---|
| Full jump height (button held) | **3.0 m** (2 body heights) | Clears a toppled tower |
| Short jump height (quick tap) | **1.2 m** | Hops a gear without flying |
| Time to apex | **0.38 s** | Snappy take-off |
| Fall multiplier | **1.6×** | Fast, weighty landing (≈ 0.30 s fall) |
| Apex hang | Gravity × 0.5 while vertical speed < 2 m/s | A beat of hang time to read what's below |
| Max fall speed | 22 m/s | Falls stay readable |
| → Derived: gravity up / down | 41.6 / 66.5 m/s² | |
| → Derived: launch speed | 15.8 m/s | |
| → Derived: tap cut | On release while rising, vertical speed is capped at **10 m/s** | That cap gives exactly the 1.2 m short jump |
| → Total air time (full jump) | **≈ 0.68 s** | About one beat at 84–100 BPM, so a jump lands on the next beat |

**Lining jumps up with the music:** at the Ward tempos (Drylow 84, Chimewind 92, Marsh 100 BPM) a beat lasts 0.60–0.71 s. A full jump fits one beat. Levels are laid out on that grid: one beat at 10 m/s = 6.5 m, so gaps and hazards sit on beat lines and a jump on the beat clears them.

### Forgiveness

| Assist | Value | What it does |
|---|---|---|
| Coyote time | 0.10 s | Jump still works just after running off a ledge |
| Jump buffer | 0.12 s | A jump pressed just before landing fires on landing |
| Ledge nudge | 0.15 m | Clipping a ledge corner by a hair slides you up onto it |
| Head nudge | 0.2 m | Clipping a ceiling corner slides you round it |
| Fast-fall | Swipe down in the air: fall speed set to 25 m/s, slide on landing | Lets players correct a jump |

## Run, slide and slopes

| Parameter | Value |
|---|---|
| Run speed | Starts at 9 m/s and rises to 15 m/s over a Long Day (by Hour, not by frame) |
| Acceleration back to speed after a hit | 6 m/s² |
| Slide | Capsule height 1.4 m → 0.7 m for 0.6 s; you can jump out of a slide at any time |
| Slopes | Up to 50°; going uphill costs up to 15% speed, downhill gives up to 15% |
| Ground snap | 0.3 m, so Kairo hugs the ground over bumps and down slopes instead of hopping |
| Ramp launch | At a ramp's lip Kairo keeps the ramp's velocity, so ramps throw you into the air |
| One-way platforms | You can jump up through them and land on top |

**Terrain** is real shaped ground: spline terrain (Unity Sprite Shape with an edge collider), with hills, ramps, gaps and platforms. The flat line from the current build goes.

## Collision shapes: fair, not exact

The rule: **the player gets the benefit of the doubt.**

| Shape | Size compared with the art |
|---|---|
| Kairo's hurtbox | A capsule about 65% of his drawn width and 85% of his height; the scarf, Diapason and hair never count |
| Hazard hitboxes | About 80% of the drawn hazard, rounded at corners |
| Pickups | 150% of the drawn size, plus Kairo's magnet |
| Near miss | A hazard passing within 0.5 m of the hurtbox (Resonance +4) |

A debug overlay (key `F1` in the editor, a hidden menu on device) draws every shape and the predicted jump arc.

## Time-state collision (the Flip)

Every collider is on one of three physics layers: **Sand**, **Water** or **Both**.

- The flip swaps which layers Kairo collides with. The swap takes 0.15 s.
- During the swap he passes through anything that exists only in the time he is leaving (GDD §6.5). Things on **Both** still hit.
- **Never flip into a wall.** Before the flip finishes, the controller checks whether Kairo would overlap something solid in the new time. If he would, he is pushed to the nearest free spot within 0.5 m (usually up onto it). If there is none, the flip waits up to 0.1 s, then cancels with a "clunk" sound and a puff. It never traps him inside geometry.
- Glasswater bridges: holes that exist only in Sand-Time get a walkable Water-Time surface (as in build 5).

## Forces and Ward mechanics

All are trigger volumes that the controller reads in step 4:

| Mechanic | Behaviour |
|---|---|
| **Gust** (Chimewind) | Constant acceleration in a direction (e.g. 20 m/s² up); jumping into it gives a long glide |
| **Wind Lane** | Run speed +25% while inside |
| **Spring Coil** (Marsh) | Launches to an authored apex height: the code works out the exact launch speed, so a spring always lands you where the designer intended |
| **Quag** (Marsh, Sand-Time) | Run speed × 0.6, jump height × 0.7 |
| **Current** (Water-Time) | Adds ±3 m/s to run speed |
| **Whirl** | Pulls towards its centre; jumping out of it gives a sling boost |
| **Tidefall** (Drylow) | A moving volume. In Sand-Time: a heavy hit and knockback. In Water-Time: ride it for ×1.3 speed for 2 s |
| **Pendulum** (Pendulum Reach) | Grab on contact, swing with real pendulum maths, release on tap to keep the swing's velocity |

## Hits

| | Light hit | Heavy hit |
|---|---|---|
| Glass lost | 15 | 35 |
| Hit-stop (whole game freezes) | 60 ms | 100 ms |
| Movement | Small hop (6 m/s up); speed drops to 70% and recovers | Knocked back 4 m/s and up 9 m/s; speed drops to 50% |
| Grace after hit | 1.0 s: can't be hit again (Kairo flickers) | 1.2 s |
| Camera | Shake: trauma 0.3 | Shake: trauma 0.6, plus a small zoom-in |
| Feedback | Red flash on the Glass, bell-bead "tink", sand burst | + controller vibration, the music ducks for one beat |

The grace window after a hit is not the flip invulnerability that GDD fix F3 removed. It stops one mistake from turning into three hits in a row, which is standard in runners.

## Camera

Built with Cinemachine (Unity), with a custom extension for runner rules:

| Rule | Value |
|---|---|
| Kairo's position on screen | 28% from the left edge; more space ahead than behind |
| Look-ahead | Grows with speed, so warnings never get less time at high speed |
| Vertical follow | **Platform snap**: the camera only re-centres vertically when Kairo lands, or when he would leave the middle 60% of the screen. Jumps don't drag the camera. |
| Zoom | Orthographic size 5.5 at the start of a run → 6.5 at top speed; set pieces can change it |
| Shake | Trauma-based: trauma 0–1, offset = trauma² × Perlin noise, decays at 1.5 per second. Max 0.25 m and 2°. |
| Reduce motion | Shake off; zoom punches only |

## Secondary motion

Hair, Kairo's scarf, Sable's sash and ponytail, and the Diapason's charm all move with **Spine physics constraints**, driven by the real velocity of the skeleton. Gusts and Water-Time feed wind and drag into them, so the scarf streams harder in a Wind Lane and drifts slowly underwater. This is the single biggest "it feels alive" improvement and costs almost nothing at runtime.

## Juice that comes from physics events

| Event | Response |
|---|---|
| Take-off | Dust puff; stretch frame in the animation; whoosh |
| Landing | Squash in the animation (more for a long fall); dust ring; camera dips 0.1 m |
| Hard landing (fall > 1.2 s) | Roll animation that keeps your speed |
| Perfect flip | Time slows to 30% for 80 ms; zoom punch; ripple; chord in key |
| Near miss | 40 ms slow-down; whoosh; "Close!" |
| Footsteps | A footstep event from the animation spawns sand or water effects and plays a sound pitched to the music key |

## Character presets

| | Kairo | Sable | Brann | Moth |
|---|---|---|---|---|
| Run speed | ×1.0 | ×1.08 | ×0.94 | ×1.0 |
| Full jump height | 3.0 m | 2.8 m | 2.5 m | 3.2 m |
| Time to apex | 0.38 s | 0.34 s | 0.40 s | 0.42 s |
| Fall multiplier | 1.6 | 1.8 | 1.9 | 1.3 (floaty) |
| Hurtbox | Standard | Standard | Wider | Narrower |

## Tuning workflow

- Every value lives in a `MovementTuning` data asset per character. It can be edited live while the game runs in the editor, and overridden by Remote Config after launch.
- On-device tuning menu (hidden gesture) for playtests on real phones.
- **Automated tests:** the chunk validator (GDD §15.3) runs the same controller headless with scripted inputs to prove each level chunk can be cleared, and records the margin. CI fails if a chunk becomes impossible after a tuning change.
- **Feel gate** (end of the prototype): 10 testers on a low-end Android phone and an iPhone, grey boxes only. Pass if at least 8 of 10 say the jump "does what I want" and no one blames a hit on the game.

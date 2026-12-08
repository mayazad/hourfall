# 03 · Animation

## Why the current animation looks broken

The current runner (`src/game/player.ts`) moves about ten rigid pictures (thigh, shin, upper arm, forearm, torso, head) with sine waves:

- **Nothing bends.** Limbs are stiff boards, so knees and elbows show seams and the body never squashes or stretches.
- **No weight.** The body doesn't dip on contact or rise on push-off; the run looks like it floats.
- **No transitions.** Run snaps to jump, jump snaps to fall.
- **No anticipation, follow-through or overlap.** The head, scarf and Diapason move in lockstep with the body.
- **No faces.** The expression never changes in play.

## The pipeline

```
Concept art → layered PSD (each part on its own layer, drawn at 2× in-game size)
           → Spine Professional: bones, meshes, weights, IK, physics constraints
           → animation (by an animator, from a list and reference videos)
           → export (.skel binary + atlas) → engine runtime (spine-unity)
           → review on a phone at real size
```

| Tool | Why |
|---|---|
| **Spine Professional** | Industry standard for 2D game characters. Mesh deformation (cloth and faces bend), weights, IK (feet plant on the ground), **physics constraints** (hair, scarf and sash move by themselves), skins (outfits), events (footsteps). The official Unity runtime is mature. Essential edition lacks meshes and physics, so it isn't enough. |
| **Frame-by-frame effects** (drawn in Photoshop, Krita or Toon Boom Harmony) | Sand bursts, the flip ripple, Chime rings and water splashes look best hand-drawn |
| **Shaders and particles** (Unity VFX) | Glows, dissolves, the Standstill freeze, motes |

### Art preparation rules (for the illustrator)

- Draw each part to be rigged on its own layer, with hidden overlap drawn in (the part of the thigh under the coat, the neck under the scarf) so joints never show gaps.
- Draw limbs straight, at rest, in a neutral 3/4 side view facing right.
- Separate layers: each hand pose (open, grip, fist, point), each eye shape, mouth shapes, eyebrows, the scarf in 3–4 segments, and each prop.
- Work at 2× the largest in-game size (Kairo about 600 px tall at source); export at 1× and 0.5× for phones.
- Name layers with the agreed scheme (`L_arm_upper`, `R_hand_grip`, `face_mouth_open`…).

## Animation layers (tracks)

Animations play on separate tracks so they combine instead of replacing each other:

| Track | Contents | Example |
|---|---|---|
| 0 · Body | Locomotion: run, jump, fall, slide | Running |
| 1 · Action | Additive or upper-body actions | Flip turn of the Glass while running |
| 2 · Face | Expressions and blinks | Determined face during a chase |
| 3 · Props/FX | Prop glows, Glass sand level | The Glass draining |

Physics constraints run on top of everything.

## Kairo: full animation list

Timings are at 30 fps keys, played back smoothly. "Mix" is the blend time into the animation.

### Locomotion
| Animation | Length | Notes |
|---|---|---|
| `run` | 2 steps, 20 frames | Contact, down, passing, up. Body drops on contact, rises on push-off; strong forward lean; arms opposite to legs; head bobs less than the body. Playback speed follows run speed. Footstep events on each contact. |
| `run_fast` | 2 steps, 16 frames | More lean, longer stride, Diapason pulled tighter. Blended with `run` by speed. |
| `run_tired` | 2 steps, 22 frames | Low Glass: heavier, head down. Blended in below 25% Glass. |
| `run_water` | 2 steps, 24 frames | Water-Time: lighter, floatier, arms drift. |
| `jump_takeoff` | 3 frames | Push-off with a stretch. **No wind-up before the jump**: in a runner the jump must leave the ground on the same frame as the tap. |
| `jump_rise` | loop | Knees tucked, scarf trailing |
| `jump_apex` | 6 frames | Brief float; good spot for a look-down |
| `jump_fall` | loop | Arms up, legs reaching for the ground |
| `land_soft` | 5 frames, mixes back into `run` | Squash, then straight into the stride |
| `land_hard` | 10 frames | Squash and a forward roll that keeps the speed |
| `slide_enter` | 4 frames | Drops to the ground, dust spray |
| `slide_loop` | loop | Leaning back, one hand trailing sand |
| `slide_exit` | 4 frames | Springs back up into the run |
| `fastfall` | 4 frames | Dives down from the air |

### Actions (track 1)
| Animation | Notes |
|---|---|
| `flip` | Kairo turns the Glass on his belt with one hand, mid-stride; 8 frames; light pours out of it |
| `flip_perfect` | Bigger: a spin of the Glass, eyes light up |
| `chime_hush` | Strikes the Diapason on the ground, 14 frames, with a 2-frame hold on impact; the ring effect fires on the impact event |
| `wellglass_grab` | Quick catch with the free hand |
| `glimpse` | A hand to the cracked goggle lens |

### Reactions
| Animation | Notes |
|---|---|
| `hit_light` | 8 frames: flinch, recover mid-stride |
| `hit_heavy` | 16 frames: knocked back, stumble, recover |
| `near_miss` | 4 frames, track 1: a startled look back |
| `stilled` | 30 frames: colour drains, then frozen mid-reach like glass (with a shader) |
| `wind_back` | Plays `stilled` in reverse with a rewind effect |

### Non-run
| Animation | Use |
|---|---|
| `idle`, `idle_hum`, `idle_look` | Wayhouse, menus |
| `victory`, `quest_fail` | Results screen |
| `warden_ride` | Riding a Warden: crouched, scarf streaming |
| `talk_*` | Dialogue portraits: 6 expressions × mouth flaps |
| `cutscene_*` | Built per scene for authored moments |

### Face (track 2)
Blinks every 2–5 s at random; expressions **curious, determined, joyful, scared, hurt, humming**; pupils glance at incoming hazards (driven by code).

**Total for Kairo: about 35 animations.** Sable, Brann and Moth have the same core set with their own personalities (about 30 each). Sable's `surf` Chime, Brann's `wrench` and Moth's `drift` each add 3–4 more.

## Personality in motion

| Character | How they move |
|---|---|
| **Kairo** | Eager and a little clumsy: big arm swings, leans too far forward, scarf everywhere. Lands a bit off-balance and catches himself. |
| **Sable** | Efficient and sharp: low, aerodynamic posture, small arm movements, precise landings. Smirks at near misses. |
| **Brann** | Heavy and solid: shorter stride, the body rocks side to side, the brass arm swings with weight. The ground shakes a little when he lands. |
| **Moth** | Never quite touches the ground: drifts, trails afterimages, limbs lag like cloth. |
| **Vesper** | Never hurries. Walks while everything else runs. Frozen moments part around her. |

## Wardens and set pieces

Wardens are huge (they fill 2–6 screens). They are built as **several Spine skeletons**: one per body part that's on screen, with the walk cycles slowed down to feel massive. Rules for scale: slow timing, large overlap (the head moves a beat after the body), dust and debris on every footfall, the camera shaking on steps. Each Warden needs `sleepwalk`, `stir`, `wake`, `ride` and `kneel` animations.

## Effects list (frame-by-frame or particles)

Sand burst (take-off, landing, slide), water splash and ripple, the flip ripple (screen-space shader plus a drawn ring), Chime rings per character, Glimpse circle, hit spark, Timesand mote sparkle, Wellglass shatter, Standstill freeze and thaw, perfect-flip flash, Harmony aura, Stillkeeper freeze sweep.

## Review checklist (every animation, on a phone)

1. Readable at real size on a 6" phone, with the sound off.
2. Silhouette clear in every key pose (fill the character black; can you still tell what's happening?).
3. Arcs: hands, head and props move in curves, not straight lines.
4. Weight: the body drops on contact and recovers; heavy things move later and settle longer.
5. Overlap: hair, scarf and clothing follow, and settle after the body stops.
6. Timing matches the controller: the jump leaves the ground the frame you tap; landing happens when the capsule lands.
7. Blends: no pops between animations at the planned mix times.
8. Personality: could you tell which character it is from their movement alone?

## Performance budget

| Item | Budget |
|---|---|
| Bones per character | ≤ 70 |
| Mesh vertices per character | ≤ 1,500 |
| Atlas per character | One 2048 × 2048 page (ASTC compressed), 1024 for low-end phones |
| Characters with full physics on screen | 1–3 (the Wardens use cheaper rigs) |

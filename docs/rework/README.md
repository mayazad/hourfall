# Hourfall Rework Plan

December 2026 · replaces the build 5 roadmap

The current build (Phaser + Capacitor, builds 1–5) shows that the design works. It is not production quality and can't be brought there by polishing it. This folder is the plan for rebuilding the game properly for Android and iOS.

| Doc | What it covers |
|---|---|
| [00 · Diagnosis and decisions](00-diagnosis-and-decisions.md) | What is actually wrong, why, and the decisions that follow from it |
| [01 · Story bible](01-story-bible.md) | Reworked world, cast, antagonist, three-act structure, chapter beats, endings, how story is delivered |
| [02 · Physics and game feel](02-physics-and-game-feel.md) | Character controller spec, jump maths, collisions, camera, hit feel, tuning values |
| [03 · Animation](03-animation.md) | Skeletal animation pipeline, full animation list per character, layering, review checklist |
| [04 · Character design](04-character-design.md) | Why the current characters read as childish, the redesign rules, and briefs for the whole cast |
| [05 · Art direction](05-art-direction.md) | Environment pipeline, readability rules, lighting, time-state grading, UI |
| [06 · Tech stack and architecture](06-tech-stack.md) | Engine choice (Unity 6 LTS), tools, services, project structure, CI for Android and iOS |
| [07 · Production plan](07-production-plan.md) | Phases, gates, team, the asset list to get quotes for, and the decisions still open |

## The short version

1. **The art looks childish because no artist drew it.** Every character, building and hazard in the current build is made of SVG shapes written in TypeScript and Python (`src/art/*.ts`, `tools/sprites/*.py`). Code-drawn art always looks like this. No engine choice fixes it: the rework needs a real illustrator and a real animator.
2. **TypeScript is not the main problem, but the stack is wrong for this game.** A rhythm game in an Android WebView has audio latency you can't control, no level editor and no good path to iOS. The rework moves to **Unity 6 LTS (C#)** with **Spine** for animation and **FMOD** for adaptive music.
3. **The physics feels cheap because there are no real physics.** The ground is a flat line at y = 600, movement uses a variable frame time, and hitboxes match the art. The rework uses a fixed-timestep kinematic controller built from designer values (jump height, time to apex) with forgiving hitboxes and real terrain.
4. **The story needed a face.** The reworked story adds a sympathetic antagonist, the Stillwright, who wants to finish the failed pause, and gives every chapter a chase, a reveal and a character beat.
5. **Feel comes first, then art, then content.** Grey-box prototype in Unity (feel gate) → one finished Ward as a vertical slice (quality gate) → the other Wards.

<div align="center">

<img src="docs/title.jpg" alt="Hourfall title screen" width="820">

# Hourfall

**Run the sand. Turn the glass.**

A storybook rhythm runner for Android and the web. Race through a broken clockwork world,
flip between golden Sand-Time and teal Water-Time on the beat, and wake the giant Wardens
to set the Great Dial of Orrerra ticking again.

[![Android APK](https://github.com/mayazad/hourfall/actions/workflows/android.yml/badge.svg)](https://github.com/mayazad/hourfall/actions/workflows/android.yml)
[![Latest release](https://img.shields.io/github/v/release/mayazad/hourfall?label=release&color=3FD6C9)](https://github.com/mayazad/hourfall/releases/latest)
![Phaser](https://img.shields.io/badge/Phaser-3.90-8E44AD)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-8-119EFF?logo=capacitor&logoColor=white)

[**Download the APK**](https://github.com/mayazad/hourfall/releases/latest/download/Hourfall.apk) ·
[**Play in the browser**](https://mayazad.github.io/hourfall/) ·
[Releases](https://github.com/mayazad/hourfall/releases)

</div>

---

> **Rework under way.** This build is the design prototype. The plan for the production version (Unity, painted art, Spine animation, reworked story) is in [docs/rework](docs/rework/README.md).

## Install on Android

1. On your phone, open **[Hourfall.apk](https://github.com/mayazad/hourfall/releases/latest/download/Hourfall.apk)**.
2. When Android asks, allow your browser to install unknown apps.
3. Open **Hourfall** and turn the phone sideways.

Each push to `main` builds a fresh APK, and new builds install over old ones without losing progress.

## Screenshots

| Chimewind Dunes | Mainspring Marsh | Drylow Seabed |
|:---:|:---:|:---:|
| <img src="docs/screenshots/chimewind.jpg" width="280" alt="Chimewind Dunes in Sand-Time"> | <img src="docs/screenshots/marsh.jpg" width="280" alt="Mainspring Marsh in Water-Time"> | <img src="docs/screenshots/drylow.jpg" width="280" alt="Drylow Seabed in Water-Time"> |

Every Ward has two states. Flip the glass and the same stretch of land changes around you:

| Sand-Time | Water-Time |
|:---:|:---:|
| <img src="docs/screenshots/marsh-sand-time.jpg" width="420" alt="Marsh in Sand-Time"> | <img src="docs/screenshots/chimewind-water-time.jpg" width="420" alt="Chimewind in Water-Time"> |

## The game

**The run**
- Jump, slide and **Flip** between Sand-Time and Water-Time, timed to a score that follows the 12-bar Hour.
- Perfect Flips, a Resonance multiplier and lines of Timesand motes to chain.
- Your tuning-fork **Chime** clears hazards; each character's Chime works differently.
- Hour Gates with boons, Warden crossings and, from Day 2, the Standstill.

**The world**
- A pannable, zoomable map of Orrerra: seven Wards around the cracked Great Dial (three playable today).
- A chapter map for each Ward with 12 quests, three Marks each, and a Wake against its Warden.
- Chapter maps heal as you collect Hour-Stones: water returns, then life, then people.
- Modes: Quests, The Long Day (endless), Wander (relaxed) and a Daily Alignment shared by everyone.

**The Wayhouse**
- Hearth: pick a runner and unlock their 12-node Dial.
- Pocket Orrery, Shell Rack & Almanac, a Workbench for Relics and Tunings, and accessibility settings.

## Characters

| Kairo | Sable |
|:---:|:---:|
| <img src="docs/kairo-run.gif" width="150" alt="Kairo running"> | <img src="docs/sable-run.gif" width="150" alt="Sable running"> |
| **All-rounder.** Chime *Hush* slows time to half speed for 3 s. Wide pickup magnet. | **Speed and score.** Chime *Surf* rides her Dunecutter board for 4 s, faster and untouchable. |

The in-game sprites are rendered from the same drawings as the character model sheets (see [Art pipeline](#art-pipeline)).

## Controls

| Action | Touch | Keyboard |
|---|---|---|
| Jump (hold to go higher) | Tap the left half | `Space` `↑` `W` |
| Slide | Swipe down on the left half | `↓` `S` |
| Flip Sand ⇄ Water | Hourglass button | `F` `Shift` `X` |
| Chime | Fork button, or swipe up on the right half | `C` `E` `Z` |
| Pause | Pause button, or the Android back button | `P` `Esc` |

## Getting started

**Requirements:** Node.js 22+ and npm.

```bash
git clone https://github.com/mayazad/hourfall.git
cd hourfall
npm install
npm run dev
```

Then open http://localhost:5173.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build a self-contained web build into `dist/` |
| `npm run build:cdn` | Smaller web build into `dist-cdn/` that loads Phaser and the fonts from public CDNs |
| `npm run preview` | Serve `dist/` locally |
| `npm run typecheck` | Run the TypeScript compiler only |
| `npm run android:sync` | Build the web game and copy it into the Android project |
| `npm run android:open` | Open the Android project in Android Studio |

## Building for Android

The Capacitor project lives in [`android/`](android) (app id `com.hourfall.game`, landscape, full screen).

**With GitHub Actions (no setup):** push to `main`. The [Android APK workflow](.github/workflows/android.yml) builds the APK and publishes it as the latest release.

**Locally:** you need Android Studio with the Android SDK and JDK 21.

```bash
npm install
npm run android:sync
npm run android:open      # then Run ▶, or Build › Generate Signed Bundle / APK
```

## Project structure

```
src/
├── art/        Procedural SVG art: Wards, props, maps, Wardens, scenery
├── audio/      Procedural music (stems per Hour, bell bar, Water-Time harmony) and sound effects
├── data/       Wards, quests, characters, boons and level chunks
├── game/       Player, world entities, terrain, chunk Director, HUD
├── scenes/     Boot, Title, World map, Ward map, Wayhouse, Run
├── systems/    Save data, seeded RNG, daily moons
└── ui/         Buttons, panels and transitions
public/chars/   Character sprite atlases and portraits
tools/sprites/  Scripts that render the sprite atlases from the model sheets
android/        Capacitor Android project
```

## Art pipeline

Almost everything on screen is generated in code. Backgrounds, props and maps are SVG drawn
at load time and turned into textures, in an ink-and-watercolour style. The music is synthesised
with the Web Audio API and follows the game's beat clock.

The characters are the exception. Their model-sheet drawings are split into jointed parts, posed
frame by frame, and rendered into sprite atlases:

```bash
pip install playwright pillow && python -m playwright install chromium
python tools/sprites/render.py          # writes public/chars/*.webp, *.json and portraits
```

## Debug URLs

<details>
<summary>Jump straight to a scene while developing</summary>

| URL | Opens |
|---|---|
| `/?map` | World map |
| `/?scene=WardMap&ward=marsh` | A Ward's chapter map |
| `/?scene=Wayhouse&room=Workbench` | A Wayhouse room |
| `/?run=drylow` | The Long Day in a Ward |
| `/?quest=chimewind_12` | A quest (this one is the Wake) |
| `/?gallery` | Every generated texture |
| `&auto` | Autopilot |
| `&richsave` | Load a mid-game save (replaces yours) |
| `&setpiece` | Bring the Ward's set piece in after a few seconds |
| `&safe=40` | Pretend the screen has a 40-unit camera cutout (checks HUD margins) |

</details>

## Roadmap

- [x] Three playable Wards with Sand-Time and Water-Time levels
- [x] World map, chapter maps and the Wayhouse hub
- [x] Sheet-accurate animated Kairo and Sable
- [x] Android build on every push
- [ ] Model sheets and animation for Brann and Moth
- [ ] Wards 4–7: Pendulum Reach, Stillfrost, Lantern Deep and Hollow Noon
- [ ] Cloud saves and a shared Daily Alignment leaderboard
- [ ] Signed release build for Google Play

## License

© 2026 mayazad. All rights reserved.

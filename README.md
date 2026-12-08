# Hourfall — v0.4 early access build

*Run the sand. Turn the glass.*

A storybook side-scrolling rhythm runner built from the Hourfall GDD (v0.2). You run on the beat through hand-inked clockwork Wards, jump, slide and **Flip** between golden **Sand-Time** and teal **Water-Time**, ring your tuning-fork **Chime**, collect Hour-Stones and wake the sleeping Wardens to mend the cracked Great Dial of Orrerra.

Everything you see and hear is generated in code: the art is procedural SVG (ink + wash) turned into textures at load, and the music is a procedural WebAudio score that follows the 12-bar Hour.

## What's in this build

**Maps**
- **World map of Orrerra**: the whole continent around the Great Dial, with all seven Wards, rivers of Glasswater, biome scenery between Wards, sea and coast. Drag to pan; pinch, scroll or the +/− buttons to zoom; ◎ shows the whole map. Tap a Ward and the walking Wayhouse travels there.
- **A chapter map per Ward** (Chimewind Dunes, Mainspring Marsh, Drylow Seabed): the whole chapter on one screen, 12 quest stops along a winding path through named landmarks, the Wayhouse at the trailhead and the Warden's rest at the end.
- **The chart heals as you play**: every 3 Hour-Stones redraws the chapter map: water trickles back (3), flowers and birds return (6), people come home (9), the Ward is mended with bunting and a bright Warden glow (12).
- Wards 4 to 7 are on the world map as "coming in a later season", per the GDD roadmap.

**Play**
- 3 playable Wards, each with its own Sand-Time and Water-Time level art, hazards, tempo and music.
- 36 quests (12 per Ward) with three Marks each (Complete, Craft, Mastery), gating, Hour-Stone rewards and character unlocks.
- The Wake: a three-phase Warden encounter (Stampede → Inside the Chime, held in Water-Time → Retune, answering the heart-bell on the beat).
- The Long Day (endless, Hour Gates with boons, Warden crossings, the Standstill from Day 2), Wander (relaxed) and the Daily Alignment (same seed for everyone each day, moon modifiers).
- Wind Back, Perfect Flips, Resonance multiplier, Glimpse lens, collectibles (Echo Shells, Stills, Pearls).

**The Wayhouse (hub)**
- Hearth: character select and each character's 12-node Dial (Mastery rank + Timesand).
- Pocket Orrery: each Ward's restoration at a glance.
- Shell Rack & Almanac: Echo Shells per Ward, Shell Song playback, run stats.
- Workbench: equip 2 Relics, equip and craft Tunings with Cogs.
- Settings: music, effects, assist mode, beat ring, reduce motion, haptics, fullscreen, reset.

Progress saves in the browser (localStorage) or in the app's WebView storage.

## Controls

| Action | Touch | Keyboard |
|---|---|---|
| Jump (hold for higher) | tap the left side | Space / ↑ / W |
| Slide | swipe down on the left side | ↓ / S |
| Flip Sand ⇄ Water | hourglass button | F / Shift / X |
| Chime | tuning-fork button or swipe up on the right side | C / E / Z |
| Pause | ⏸ | P / Esc |

## Run it

Requires Node 22 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
```

## Build

```bash
npm run build            # dist/  — fully self-contained (Phaser + fonts bundled). Upload to itch.io or any static host.
npm run build:artifact   # dist-artifact/ — small build that loads Phaser and the fonts from public CDNs
npm run preview          # serve dist/ locally
```

`dist/` is also an installable web app (manifest, icons, offline service worker) when served over https.

## Android (Capacitor)

The Android project is already generated in `android/` (app id `com.hourfall.game`, landscape, full-screen, Hourfall icon and splash).

```bash
npm install              # once: the Android project uses the Capacitor library from node_modules
npm run android:sync     # rebuild the web game and copy it into android/
npm run android:open     # open in Android Studio, then Run ▶ or Build > Generate Signed Bundle
```

You need Android Studio (with an SDK and JDK 21) on your computer. To start from scratch instead: delete `android/` and run `npm run android:add`.

Note: `npm audit` reports a `tar` advisory inside the Capacitor CLI. It is a build-time tool only and is not part of the game or the app.

## Test URLs (dev server)

| URL | Opens |
|---|---|
| `/?map` | world map |
| `/?scene=WardMap&ward=marsh` | a Ward's chapter map |
| `/?scene=Wayhouse&room=Workbench` | a Wayhouse room |
| `/?run=drylow` | The Long Day in a Ward (`&auto` = autopilot) |
| `/?quest=chimewind_12&auto` | a quest, here the Wake, on autopilot |
| `/?gallery` | art gallery of every generated texture |
| add `&richsave` | loads a mid-game save so locked screens can be checked (replaces your save) |
| add `&steps=3` | fixed-step test mode for slow headless browsers |

## Project layout

```
src/
  config.ts            tuning constants (GDD numbers), palette, fonts
  main.ts              Phaser game setup
  art/                 procedural SVG art: wards, objects, characters, Wardens, world + chapter maps
  audio/music.ts       procedural music (stems per Hour, bell bar, Water-Time harmony) and sound effects
  data/                wards, quests, characters, boons, level chunks
  game/                player rig, world/entities, Director (chunk selection), HUD
  scenes/              Boot, Title (+ prologue), WorldMap, WardMap, Wayhouse, Run, Gallery
  systems/             save, seeded RNG, moons (daily modifiers)
  ui/ui.ts             buttons, panels, top bar, transitions
public/                icons, web manifest, service worker
android/               Capacitor Android project
```

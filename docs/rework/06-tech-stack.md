# 06 · Tech stack and architecture

## Recommendation: Unity 6 LTS

| Need | Unity 6 LTS | Godot 4.6 | Stay on Phaser + Capacitor |
|---|---|---|---|
| Tight audio timing for a rhythm game | **Yes**: `AudioSettings.dspTime`, FMOD | Yes, with more custom work | **Weak**: WebView audio latency varies by phone |
| Skeletal animation with physics (Spine 4.2) | **Official runtime, physics supported** | Official runtime; physics support was less proven (check the current changelog) | Runtime exists; WebView performance limits |
| Visual level editor | **Yes** (scenes, prefabs, Sprite Shape terrain) | Yes | No |
| 2D lighting, shaders, colour grading | **URP 2D renderer** | Good | Limited |
| Ads, purchases, analytics, crash reports | **The most mature SDKs** | Community plugins, varying quality | Capacitor plugins |
| iOS | Mature | Good, improving | WebView limits |
| Hiring freelancers who know it | **Easiest** | Harder | Not a game-industry standard |
| Cost | Free under $200K revenue and funding in the last 12 months (Unity Personal) | Free (MIT licence) | Free |
| Build size | Larger (~30–40 MB empty) | Smaller | Small |

**Choose Unity 6 LTS** (the newest LTS release when you start), in C#. **Choose Godot 4.6** instead if you strongly prefer open source or Unity's licence terms are a problem; every plan in this folder works in both.

Check the current Unity Personal terms before starting: the $200K threshold counts revenue *and* funding raised, across the whole business.

## The full stack

| Area | Choice |
|---|---|
| Engine | Unity 6 LTS, URP with the 2D renderer |
| Language | C# |
| Character animation | Spine Professional 4.2 + spine-unity runtime |
| Terrain | Unity 2D Sprite Shape (spline ground with edge colliders) |
| Camera | Cinemachine 3 + a custom runner extension |
| Input | Unity Input System (touch, gamepad, keyboard) |
| Audio | **FMOD Studio** for adaptive stems, beat callbacks and the Standstill silence (free for indie projects under its revenue limit; check current terms) |
| Haptics | Platform haptics through a small wrapper (Android vibration effects, iOS Core Haptics) |
| Data | ScriptableObjects for tuning, hazards, chunks, boons, relics, quests, Wards and dialogue |
| Localisation | Unity Localization package; text in string tables from day one |
| Asset delivery | Addressables; Play Asset Delivery on Android and On-Demand Resources on iOS, one bundle per Ward |
| Saves | Local versioned JSON with migrations, plus cloud save (Unity Cloud Save, or Play Games Services and iCloud) |
| Leaderboards and achievements | Google Play Games Services and Apple Game Center |
| Analytics, crashes, remote tuning | Firebase Analytics, Crashlytics and Remote Config |
| Ads | Rewarded only: AdMob or Unity LevelPlay (decide with the monetisation question) |
| Purchases | Unity IAP (Google Play Billing, StoreKit 2) |
| Privacy | Consent with Google UMP for ads, App Tracking Transparency prompt on iOS, Play Data Safety form, an App Store privacy label, and a privacy policy page |
| Version control | Git + **Git LFS** for art, audio and Spine files (or Unity Version Control) |
| CI | GitHub Actions + **GameCI** (unity-builder) for Android builds; **a macOS runner** for iOS; **fastlane** to upload to Google Play internal testing and TestFlight |
| Testing | Unity Test Framework (edit-mode and play-mode tests), the chunk validator, performance tests on a reference low-end phone |

### iOS requirements
- An **Apple Developer Program** account (paid yearly).
- A **Mac** with Xcode for signing and submitting (or a hosted macOS CI runner).
- Test devices: one older iPhone (e.g. an iPhone SE, 2nd or 3rd gen) and one current one.

### Android requirements
- A **Google Play Console** developer account (one-time fee) and an upload key (keep it in GitHub Secrets).
- Target the API level Google Play currently requires.
- Test devices: one 2–3 GB RAM phone (the low-end baseline), one mid-range, one current flagship.

## Architecture

The module list follows GDD §15.2, re-shaped for Unity. Each folder is its own assembly, so dependencies stay one-way.

```
Assets/_Project/
  Core/           Bootstrap, service locator, events, save system, seeded RNG, config
  Audio/          BeatClock (FMOD-driven), music state, SFX, haptics
  Runner/         Character controller, tuning assets, abilities (Chimes), hurtbox
  TimeState/      Flip, layers and masks, Glimpse, grading, Standstill volumes
  Level/          Chunk definitions, Director, set-piece timelines, Ward mechanics
  Hazards/        Hazard behaviours (each a small component, beat-driven)
  Meta/           Quests, Marks, boons, relics, tunings, the Dial, economy, collectibles
  Narrative/      Dialogue, barks, Lantern Slides, Echo Shells
  UI/             HUD, menus, Wayhouse rooms
  Camera/         Runner camera extension, shake, zoom punches
  Platform/       Ads, purchases, leaderboards, cloud save, analytics wrappers
  Art/ Audio/ Spine/   Assets
  Tests/
```

### Key systems

**BeatClock.** Driven by FMOD's timeline callbacks (or `AudioSettings.dspTime`), never by frame time. It publishes beat, bar and Hour events and a continuous `songTime` that everything reads: hazards, the HUD clock, haptics, perfect-flip timing. A calibration screen measures each player's audio latency with a tap test, and the result offsets every timing judgement. This is mandatory for a rhythm game on Android, where speaker and Bluetooth delay differ between devices.

**Runner.** The fixed-step kinematic controller from [02](02-physics-and-game-feel.md). It has no knowledge of art: it raises events (`Jumped`, `Landed`, `Hit`, `Flipped`) that the Spine animator, the audio, the camera and the effects listen to.

**Levels.** Chunks are prefabs built in the editor from the Ward's kit, each with metadata (difficulty 1–10, time states needed, length in bars, entry and exit heights). The **Director** (GDD §7.7) picks chunks from a seeded RNG within a difficulty band. **Set pieces** (Bell Collapse, Flood Gate, Tide Run, Warden Wakes) are authored with Unity Timeline, synced to the BeatClock, so they hit on the music.

**Data, not code.** Hazards, boons, quests, dialogue and tuning are data assets that designers edit in the editor and Remote Config can adjust after release.

## Performance budgets (from GDD §15.4)

| Item | Budget |
|---|---|
| Frame rate | 60 fps on the low-end baseline phone; a 30 fps mode in settings |
| Draw calls | < 100 (sprite atlases per Ward, SRP batcher) |
| Memory | < 700 MB peak on a 3 GB phone |
| Base install | < 150 MB; extra Wards downloaded on demand |
| Load to first run | < 8 s cold start; < 3 s restart |

## Migrating from the current repo

| Keep | How |
|---|---|
| Quests, boons, relics, tunings, Ward data (`src/data/*.ts`) | A one-off script converts them to JSON, then imports them as ScriptableObjects |
| Tuning numbers (`src/config.ts`) | Starting values for the new tuning assets |
| Music logic (`src/audio/music.ts`) | Reference for the FMOD project's structure |
| Everything in `src/art`, `tools/sprites` and `src/game/player.ts` | Retired; replaced by painted art and Spine |

The current repository stays as the **design prototype**: the web build stays online, and the new Unity project starts in a new repository (or a `unity/` folder) so the two don't interfere.

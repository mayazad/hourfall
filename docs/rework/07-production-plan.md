# 07 · Production plan

## Phases and gates

Each phase ends with a gate checked **on real phones** (a low-end Android, a mid-range Android, an iPhone). Nothing moves on until the gate passes. Durations are estimates for a small team (1–2 programmers plus freelance art and audio) and will be re-sized at each gate.

| Phase | Length | Goal | Gate |
|---|---|---|---|
| **0 · Pre-production** | 4–6 weeks | Final title; concept artist hired; art bible; Kairo and Vesper redesigned; Chimewind mood paintings; story bible locked; Unity project and CI building to both stores' test tracks | Title cleared; art bible approved; the new Kairo passes the silhouette and phone-size tests |
| **1 · Feel prototype** (runs alongside phase 0's art) | 6–8 weeks | Grey boxes only: controller, camera, flip, Glimpse, Tide and Glass, BeatClock on FMOD with latency calibration, 5 hazards, 10 chunks, the Director | 8 of 10 testers say the jump does what they want; flips understood within 60 s; 60 fps on the low-end phone; beat judgements within ±20 ms after calibration |
| **2 · Vertical slice** | 12–16 weeks | One Ward at final quality: Kairo fully rigged in Spine; Chimewind art and kit; 20 chunks; Bell Collapse set piece; Bellhorn Wake; prologue and quests 1–4; final HUD; Chimewind music with stems; the first Lantern Slides | 10 new players: at least 7 want "one more run"; a capture good enough for a trailer; performance budgets met. **This is the moment to show publishers or start marketing.** |
| **3 · Production** | 6–9 months | Marsh and Drylow; Sable, Brann, Moth; Vesper and the Stillkeepers; Mother Heron and the Nautilus Clock; all 36 quests; the Long Day with boons; the Wayhouse; collectibles; saves and cloud saves; monetisation; localisation | Content complete; balance pass; crash-free above 99% in internal tests |
| **4 · Beta and soft launch** | 2–3 months | Google Play closed testing (new personal developer accounts must run a closed test with a minimum number of testers before going live; check the current rule), TestFlight, then a soft launch in a few countries | Retention and crash numbers near the GDD §18 targets |
| **5 · Launch** | 2 weeks | Global release on Google Play and the App Store | Crash-free ≥ 99.5% |
| **Post-launch** | Every 8–10 weeks | Act II Wards, one at a time, with a new character or story chapter each | |

## Team

| Role | Phase 0–1 | Phase 2–3 | Notes |
|---|---|---|---|
| Producer and game designer | ✔ | ✔ | You: owns the vision, the backlog and the gates |
| Unity gameplay programmer | ✔ | ✔ (+1 later) | Controller, BeatClock, Director, tools |
| Concept artist | ✔ | part-time | Characters, Wards, Wardens, key art |
| Illustrator / environment artist | | ✔ | Kits, backgrounds, Lantern Slides (could be the concept artist) |
| Spine animator | test rig | ✔ | Characters, Wardens; ideally also does frame-by-frame effects |
| UI artist | | part-time | HUD, menus, icons |
| Composer and sound designer | sketches | ✔ | Ward themes with Sand and Water stems in FMOD, SFX |
| Writer | bible | part-time | Barks, dialogue, Lantern Slide captions (or you, using the bible) |
| Voice actors | | 2 roles | Meris and Vesper |
| QA and playtesters | ✔ | ✔ | Friends and family, then closed testing |

## Asset list for quotes

Send this list to freelancers or studios for quotes. Ask for **3 quotes per package**, a portfolio with game work in a similar style, and a contract that **assigns copyright** to you.

### Package A · Characters (concept + rig-ready art)
| Item | Count |
|---|---|
| Playable characters: full design process + turnaround + expressions + layered PSD | 4 (Kairo, Sable, Brann, Moth) |
| Story characters: design + rig-ready art | 3 (Vesper, Meris, Stillkeeper) |
| Dialogue portraits | 7 characters × 6 expressions |
| Wardens: design + rig-ready art | 3 (Bellhorn, Mother Heron, Nautilus Clock) |

### Package B · Animation (Spine)
| Item | Count |
|---|---|
| Playable character rigs + animations | 4 × about 30–35 animations |
| Story character rigs + animations | 3 × about 10 animations |
| Warden rigs + animations | 3 × 5–8 animations |
| Frame-by-frame effects | About 15 |

### Package C · Environments
| Item | Count |
|---|---|
| Ward mood paintings | 3 Wards × 3 |
| Modular kits (terrain, about 40 props, platforms, Sand/Water swap pieces) | 3 |
| Parallax backgrounds | 3 Wards × 3–4 layers |
| Hazards with tell animations | 19 (10 shared, 9 Ward-specific) |
| Wayhouse rooms | 6 |
| World map and 3 chapter maps | 4 |

### Package D · UI and story art
| Item | Count |
|---|---|
| HUD, about 15 menu screens, about 150 icons | 1 set |
| Lantern Slide scenes, 3–5 panels each | About 18 (prologue + 5–6 per chapter) |
| Store icon, feature graphic, screenshots | 1 set per store |

### Package E · Audio
| Item | Count |
|---|---|
| Ward music with Sand-Time and Water-Time stems, 12-bar structure | 3 |
| Warden motifs, menu theme, Standstill, set pieces | About 8 |
| Sound effects | About 200 |
| Voiced Echo Shells (Meris) and Vesper lines | About 40 short lines |

**Budget:** freelance rates vary hugely between countries and experience levels, so get real quotes before committing to a scope. Quote the **vertical slice** first (Kairo, Chimewind, Bellhorn, one music track). That fixes the style and gives you a real price per character and per Ward to plan the rest.

## Ways to cut scope without hurting quality

If the budget is tight, cut **quantity**, never the quality bar:

1. Launch with **2 playable characters** (Kairo, Sable); Brann and Moth arrive in updates.
2. Launch with **2 Wards** and the Long Day; Drylow becomes the first update.
3. Lantern Slides become **single illustrations** with captions.
4. Wardens use fewer animations: they stay in the background, and the Wake is a set piece on their body.
5. VO only for Meris's Echo Shells.

## Open decisions (your call)

| # | Decision | My recommendation |
|---|---|---|
| 1 | Engine | Unity 6 LTS (Godot 4.6 if you prefer open source) |
| 2 | Team and budget | Get quotes on the vertical slice first, then decide the launch scope |
| 3 | Final title | Pick from the shortlist in [01](01-story-bible.md#title) and clear it |
| 4 | Money | Free with optional rewarded ads, one Supporter Pack and cosmetics (GDD §16) |
| 5 | Story depth | Lantern Slides + in-run barks + short dialogue + voiced Echo Shells ([01](01-story-bible.md#how-the-story-is-told)) |
| 6 | Quest order | Chapter order with free replay; the story needs an order now |
| 7 | Next Ward after launch | Pendulum Reach (Act II starts there) |
| 8 | Lowest supported phones | 3 GB RAM Android from about 2021; iPhone SE (2nd gen) |
| 9 | Age rating | 10+ general audience, which keeps ad and privacy rules simpler |

## The next two weeks

1. Decide engine, title shortlist and budget range.
2. Post the Package A brief (Kairo + Vesper only to start) and collect portfolios and quotes.
3. Set up the Unity project, Git LFS and CI that builds an Android test build and an iOS TestFlight build of an empty scene.
4. Build the grey-box controller from [02](02-physics-and-game-feel.md) and put it on a phone.
5. Write the art bible's first page (bands, contrast, palette values) so the concept artist starts with it.

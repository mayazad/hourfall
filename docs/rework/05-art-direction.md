# 05 · Art direction

## The target look

**A painted storybook that moves**: hand-painted environments with soft light and atmosphere, clean inked characters, and strong colour shifts between Sand-Time and Water-Time. Keep the GDD's taste (clockwork swallowed by nature, dusk violet with gold and teal, tiny heroes against giant machines), but draw it to a professional standard.

**Games to study** (for craft, not to copy): *Alto's Odyssey* (skies and atmosphere), *Ori and the Will of the Wisps* (painted light, layering), *Rayman Legends* (readable animated characters, runner music levels), *Hollow Knight* (silhouette and contrast), *Gris* (colour as story), *Child of Light* (watercolour mood), *Sky: Children of the Light* (scale and wonder).

## The three rules

### 1. The gameplay layer always wins
The screen is split into depth bands, and **contrast decreases with distance**:

| Band | Content | Contrast and detail |
|---|---|---|
| **Foreground** (in front of the player) | Occasional grass, reeds, chains passing fast | Dark, blurred, never covers a hazard |
| **Gameplay** | Ground, platforms, hazards, pickups, characters | **Highest contrast, inked outlines, full saturation** |
| **Near background** | Ruins, towers, trees | Lower contrast, no outlines, tinted towards the sky |
| **Far background** | Mountains, giant machines, Wardens asleep in the distance | Very low contrast, atmospheric |
| **Sky** | Gradient, moons, clouds, sun rays | Lightest, simplest |

In the phone screenshot, towers in the gameplay layer and hills in the background had the same contrast; that is why it reads as a mess.

### 2. Hazards are designed, not decorated
- Every hazard has a **danger colour accent** and a **shape cue** (spikes, teeth, a red-orange glow) that no scenery uses.
- Anything that hurts has an inked outline. Scenery doesn't.
- Every hazard has a **tell animation** at least 0.6 s before it matters (GDD §6.9).
- Hazards in the other time show as faint ghost outlines with a glyph.

### 3. Light tells you where to look
One key light per scene (low sun, moons, Wellglass glow), with rim light on characters and hazards. Use the light to lead the eye along the path.

## Environment pipeline

| Step | Who | Output |
|---|---|---|
| 1. Ward mood paintings | Concept artist | 2–3 key paintings per Ward: Sand-Time, Water-Time, and its set piece |
| 2. Colour scripts | Concept artist | A strip of small thumbnails showing the colour through the Long Day and through the chapter |
| 3. Modular kit | Environment artist | Ground textures and edges for spline terrain, ~40 props per Ward (towers, gears, reeds, arches), platform pieces, hazard art |
| 4. Background layers | Environment artist | Painted parallax layers that tile seamlessly, 3–4 per Ward |
| 5. Assembly | Level designer | Chunks built in the Unity editor from the kit |
| 6. Lighting and grading | Tech artist | 2D lights, colour grading per time state and hour |

Painting tools are up to the artist: Photoshop, Procreate, Krita (free), Clip Studio.

### Time states and time of day: grading, not repainting

Painting every layer for two time states and twelve hours would cost 24× the art. Instead:

- **Base art is painted once**, in neutral light.
- **Sand-Time and Water-Time** each have a set of swap-in pieces (water channels, restored towers, plants) plus a colour grade (a LUT).
- **The Long Day sky** blends between 12 hour grades and gradient skies.
- **The Standstill** is a desaturation shader that leaves the characters in colour.
- **The flip** is a shader wipe: a ripple of the other time spreading out from Kairo.

This is how the GDD planned it (§15.4), and it's the only affordable way.

### Lighting
Unity URP's 2D renderer: global light per hour, point lights for Wellglass, lanterns and the Chime, normal maps on key props and characters, so the low sun actually lights the side of a tower. Soft bloom on Wellglass and Timesand; light shafts through gears.

## UI

The current HUD sits on the art at low contrast, and text overlaps the character. Redesign:

- **Style:** brass and glass, parchment for menus, all hand-drawn by the UI artist, not CSS or code shapes.
- **HUD layout:** Glass hourglass top-centre; Resonance and multiplier under it; Tide vial on the Flip button (bottom right); Chime ring on the Chime button; tiny clock face top-left. All within the safe area.
- **Popups** ("Perfect!", "Close!", streaks) appear **above and ahead** of the character, never on top, with a dark outline and a short pop animation.
- **Readability:** every HUD element has a dark backing plate so it reads over any sky.
- **Menus:** the Wayhouse rooms, painted, with characters animating in them.
- **Fonts:** keep Fraunces (headings) and replace Caveat in gameplay with a cleaner rounded face for numbers; Caveat only for handwritten notes.
- **Buttons:** at least 9 mm on screen; Flip and Chime as large thumb buttons with clear press states and haptics.

## Who owns the art

The GDD's warning still applies: AI-generated images have limited copyright protection in many countries, and tool terms vary. For the rework:

- AI images are allowed **only for internal mood boards**, never shipped.
- All final art is made by the team or commissioned, with a contract that **assigns copyright** to you (or your company).
- Keep source files (PSDs, Spine projects) in the repository with Git LFS.

## Art bible (first deliverable of pre-production)

A short document the whole art team follows: the band and contrast rules, the palette with values, line weights per band, the brush set, the light direction, hazard design rules, a do/don't page with examples, and character sizes on screen. Every art task links back to it.

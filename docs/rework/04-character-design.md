# 04 · Character design

## What's wrong with the current designs

The ideas in the model sheets are good: the scarf with bell-beads, the cracked goggles, the oversized tuning fork, Sable's minute-hand board, the rings in her hair. The **drawing** is the problem, because it was produced by code:

| Issue | What you see | The fix |
|---|---|---|
| **Stiff, symmetrical poses** | Standing straight, arms at sides, like a paper doll | Every view and pose has a gesture line: a lean, a weight shift, an attitude |
| **Tube limbs** | Arms and legs are even-width tubes with no joints, muscle or taper | Tapered limbs, clear wrists, knees and ankles, big readable hands and feet |
| **No shape language** | Kairo and Sable are built from the same shapes | Each character gets a family of shapes that says who they are |
| **Flat colour, no value design** | Every area is a flat fill at about the same brightness | Plan values first (light, mid, dark), then colour; shading that shows form and light direction |
| **Generic faces** | Dot eyes, a line mouth, identical faces apart from hair | Distinct face shapes, eyes that carry emotion, eyebrows that act |
| **Props read as sticks** | The Diapason is a thin line at game size | Props are chunkier and simplified for small sizes |
| **Not designed for game size** | Lots of detail that turns to noise at 150 px | Design at the size it will be seen and add detail only where it reads |
| **Kairo blends into the scenery** | In the phone screenshot he is almost the same colour and value as the dunes | The character is always the highest-contrast thing in the gameplay layer |

## Design rules for every character

### 1. Proportions
About **4 heads tall** for the kids (Kairo, Sable, Moth), **5** for adults (Brann, Vesper, Meris). A big head carries emotion at small sizes; legs long enough that the run cycle reads. Hands and feet slightly oversized for readability.

### 2. Shape language
| Character | Main shapes | Feeling |
|---|---|---|
| **Kairo** | Circles (hair, goggles) with forward-leaning triangles (the coat flaring back, the scarf) | Friendly, curious, always moving forward |
| **Sable** | Sharp triangles and arrows (ponytail, sash tails, the board) | Fast, competitive, sharp |
| **Brann** | Squares and blocks (shoulders, brass arm, boots) | Solid, stubborn, reliable |
| **Moth** | Broken, wispy curves with gaps in the outline | Fragile, half there |
| **Vesper** | Long vertical lines and a perfect circle (halo-like collar) | Calm, tall, unmoving, beautiful and cold |
| **Meris** | Soft spirals, like a clock spring | Warm, clever, secretive |
| **Stillkeepers** | Smooth ovals, no visible edges, glass masks | Calm and wrong |

### 3. Silhouette test
Fill each design solid black at **64 px tall**. The character must be recognisable, and different from every other character, from the silhouette alone. Kairo: the round hair plus the fork taller than him plus the scarf streaming back. Sable: the high ponytail plus the board.

### 4. Value and contrast in play
- The character sits in the **gameplay layer**, which has the strongest contrast in the scene.
- Every character has a **dark ink outline with a coloured rim light** on the side facing the light.
- A test for every Ward: put the character in front of the Ward's background at both times of day (Sand-Time and Water-Time, dawn and dusk). Blur the screenshot; the character must still pop. If not, the background gets darker or less saturated, not the character.

### 5. Colour
Keep the GDD palette (Dusk Violet, Timesand Gold, Wellglass Teal, Verdigris, Parchment, Ink, Standstill Pearl), but give each character a **dominant colour that contrasts with the Wards**:
- Kairo: rust-orange scarf (complement to the teal of Water-Time) plus a dark teal coat
- Sable: violet and gold
- Brann: brass and soot
- Moth: pale gold, see-through
- Vesper: pearl and white, the only "clean" colours in the game

### 6. Growth you can see
Kairo's scarf gets longer and gains bell-beads, his satchel fills, the Diapason gains charms. Sable gains brass rings in her ponytail. These are **Spine skins and attachments**, so they cost nothing at runtime.

## Briefs

### Kairo
- **Age, build:** 13, small and wiry, all elbows and knees.
- **Keep:** the warm brown skin, the thick dark curls dusted with sand, the copper goggles with one cracked lens, the rust scarf with brass bell-beads, the patched verdigris coat, the wrapped hands and feet, the Glass hourglass on his belt, the Diapason.
- **Change:** a big expressive face with large eyes (the goggles frame them); the coat shortened and cut so it flares back when he runs; the Diapason thicker and simpler, with a glowing Wellglass charm that reads as a dot of teal at game size; the scarf longer so it's the main speed read.
- **Expressions:** curious, determined, joyful, scared, hurt, humming (eyes closed, little music notes).
- **Pose sheet:** running hard, mid-jump, striking the Diapason, looking up at a Warden, frozen in the Standstill.

### Sable
- **Age, build:** 14, taller than Kairo, athletic, compact.
- **Keep:** the freckles and gold clan stripes, the violet ponytail with brass rings, the gold sash, the violet racing vest, the Dunecutter with its Wellglass hub.
- **Change:** a sharper face (narrow eyes, a confident smirk as default); the ponytail higher and more dramatic so it streams back like Kairo's scarf; goggles for racing; the board larger and more readable (a brass rim, a clock-hand point).
- **Expressions:** smirk, focused, annoyed, laughing, worried (rare, so it matters).

### Brann
- **Age, build:** 60s, short, barrel-chested, broad shoulders.
- **Look:** soot-streaked leather apron over a quilted shirt, a heavy brass prosthetic arm with clock-gear joints that tick, a great beard with a gear tied in it, small round glasses. Carries a huge wrench.
- **Expressions:** grumpy (default), guilty, proud, a rare warm smile.

### Moth
- **Age, build:** looks about 11; small and thin.
- **Look:** made of spent time: pale gold, see-through at the edges, slowly trickling sand from her fingertips. A Stillkeeper's cracked glass mask pushed up on her head, which she can't remember wearing. Her outline breaks into drifting grains.
- **Rendering:** a shader that makes her edges dissolve and shows the background through her; she gets more solid as players find her memories.
- **Expressions:** blank, confused, delighted, scared, "remembering" (her eyes light up gold).

### Vesper Ault, the Stillwright
- **Age, build:** looks 40, has been 40 for generations. Very tall, upright, still.
- **Look:** a long pearl-white Hourmaker's coat that doesn't move in the wind (the Standstill around her), a high collar shaped like a clock face with no hands, silver-grey hair pinned perfectly, gloves of frosted glass. Where she walks, colour drains out of the ground for a moment.
- **Key rule:** she is the only character who never has motion lines, wind or particles. Everything else in the game moves; she doesn't.
- **Expressions:** calm, gentle smile, sorrow, cold certainty, and at the very end, surprise.

### Meris
- **Age, build:** 50s, lean, quick.
- **Look:** a Tuner's coat covered in pockets and tools, a hearing-trumpet necklace, wild grey-streaked hair tied up with a pencil, mismatched gloves. In the Long Day she is worn thin and her coat has gone half to sand.

### Stillkeepers
Tall, slim figures in pearl robes with smooth glass masks that reflect the viewer. They don't attack; they reach out and the world freezes where they touch. Unsettling, not violent. Rig once, reuse with mask variations.

### Pebble (later)
A hatchling Warden the size of a large dog. Round stone body, moss on its back, tiny bell-horn nubs, oversized feet. Clumsy, loyal, comic.

## The design process (for each character)

| Step | Output | Review |
|---|---|---|
| 1. Thumbnails | 20–30 black silhouettes | Pick 3 |
| 2. Rough designs | The 3 picks, rough colour | Pick 1, list changes |
| 3. Colour comps | 3–4 colour versions | Test them on each Ward's background |
| 4. Turnaround | Front, 3/4, side, back | Check proportions in all views |
| 5. Expression sheet | 6 expressions + mouth shapes | |
| 6. Action poses | 4–5 key gameplay poses | Check at 150 px on a phone |
| 7. Rig-ready file | Layered PSD to the rules in [03](03-animation.md) | Animator signs off |

Steps 1–6 are the concept artist's job; step 7 is the illustrator's, or the same person. Don't rig anything until step 6 has been approved on a phone screen.

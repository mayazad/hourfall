// All 24 boons from GDD Appendix G, with ranks (1-3) and set bonuses.
export type Family = 'sand' | 'water' | 'chime' | 'stride';
export type Rarity = 'common' | 'rare' | 'epic';

export interface Mods {
  speedMul: number; resGainMul: number; tideCapMul: number; waterHealMul: number; chimeRateMul: number; chimeAreaMul: number;
  chimeMaxBonus: number; chimeDurMul: number; coyote: number; buffer: number; glideAfterFlip: number; sureFooting: boolean;
  undertow: boolean; hourGrace: boolean; moteMul: number; perfectTideRefund: number; riptide: number; rainOnGlass: number;
  overtone: boolean; chord: boolean; longShadow: number; glintHunter: number; goldenHour: number; gustStep: boolean; shakeItOff: boolean;
  duneRider: boolean; perfectPitch: number; glassMaxAdd: number; hitMul: number; flipCdMul: number; magnet: number; wellBonus: number;
  softLanding: boolean; glimpseLead: number; nearMissMul: number; chimeHeal: number; reverb: boolean; sharp: boolean;
  firstHitBounce: boolean; tidefallFree: boolean; keystone: boolean; startCharge: number; moteGlassBonus: number;
  dunerush: boolean; wellspring: boolean; choir: boolean; featherstep: boolean;
}

export function baseMods(): Mods {
  return {
    speedMul: 1, resGainMul: 1, tideCapMul: 1, waterHealMul: 1, chimeRateMul: 1, chimeAreaMul: 1, chimeMaxBonus: 0, chimeDurMul: 1,
    coyote: 0.1, buffer: 0.12, glideAfterFlip: 0, sureFooting: false, undertow: false, hourGrace: false, moteMul: 1, perfectTideRefund: 0,
    riptide: 0, rainOnGlass: 0, overtone: false, chord: false, longShadow: 0, glintHunter: 0, goldenHour: 0, gustStep: false, shakeItOff: false,
    duneRider: false, perfectPitch: 0, glassMaxAdd: 0, hitMul: 1, flipCdMul: 1, magnet: 70, wellBonus: 0, softLanding: false, glimpseLead: 0,
    nearMissMul: 1, chimeHeal: 0, reverb: false, sharp: false, firstHitBounce: false, tidefallFree: false, keystone: false, startCharge: 0,
    moteGlassBonus: 0, dunerush: false, wellspring: false, choir: false, featherstep: false,
  };
}

export interface Boon { id: string; name: string; family: Family; rarity: Rarity; source: 0 | 1 | 2 | 3; text: string; apply: (m: Mods, rank: number) => void }
const k = (rank: number) => 1 + 0.5 * (rank - 1);

export const BOONS: Boon[] = [
  { id: 'gilded_grain', name: 'Gilded Grain', family: 'sand', rarity: 'common', source: 0, text: 'Timesand motes +50%', apply: (m, r) => { m.moteMul *= 1 + 0.5 * k(r); } },
  { id: 'tailwind', name: 'Tailwind', family: 'sand', rarity: 'common', source: 0, text: '+6% speed, +10% Resonance gain', apply: (m, r) => { m.speedMul *= 1 + 0.06 * k(r); m.resGainMul *= 1 + 0.1 * k(r); } },
  { id: 'dune_rider', name: 'Dune Rider', family: 'sand', rarity: 'rare', source: 0, text: 'Landing from a jump gives a short speed burst', apply: m => { m.duneRider = true; } },
  { id: 'long_shadow', name: 'Long Shadow', family: 'sand', rarity: 'epic', source: 1, text: 'Each clean Hour adds +0.2 multiplier (max +1.0)', apply: (m, r) => { m.longShadow = 0.2 * k(r); } },
  { id: 'glint_hunter', name: 'Glint Hunter', family: 'sand', rarity: 'rare', source: 2, text: 'Perfect Flips into Sand-Time scatter Timesand', apply: (m, r) => { m.glintHunter = Math.round(3 * k(r)); } },
  { id: 'golden_hour', name: 'Golden Hour', family: 'sand', rarity: 'epic', source: 3, text: 'Hours 7–9: every multiplier tier +0.5', apply: (m, r) => { m.goldenHour = 0.5 * k(r); } },
  { id: 'deep_breath', name: 'Deep Breath', family: 'water', rarity: 'common', source: 0, text: 'Tide capacity +25%', apply: (m, r) => { m.tideCapMul *= 1 + 0.25 * k(r); } },
  { id: 'cool_spring', name: 'Cool Spring', family: 'water', rarity: 'common', source: 0, text: 'Water-Time healing +50%', apply: (m, r) => { m.waterHealMul *= 1 + 0.5 * k(r); } },
  { id: 'undertow', name: 'Undertow', family: 'water', rarity: 'rare', source: 0, text: 'First hit each Hour in Water-Time is ignored', apply: m => { m.undertow = true; } },
  { id: 'mirror_pool', name: 'Mirror Pool', family: 'water', rarity: 'epic', source: 1, text: 'Perfect Flips refund 30% Tide', apply: (m, r) => { m.perfectTideRefund = 30 * k(r); } },
  { id: 'riptide', name: 'Riptide', family: 'water', rarity: 'rare', source: 2, text: 'Leaving Water-Time: 1 s of +15% speed', apply: (m, r) => { m.riptide = 0.15 * k(r); } },
  { id: 'rain_on_glass', name: 'Rain on Glass', family: 'water', rarity: 'epic', source: 3, text: 'Every 30 Resonance earned restores 5 Glass', apply: (m, r) => { m.rainOnGlass = 5 * k(r); } },
  { id: 'resonant_fork', name: 'Resonant Fork', family: 'chime', rarity: 'common', source: 0, text: 'Chime charges 20% faster', apply: (m, r) => { m.chimeRateMul *= 1 + 0.2 * k(r); } },
  { id: 'wide_hum', name: 'Wide Hum', family: 'chime', rarity: 'common', source: 0, text: 'Chime area +40%', apply: (m, r) => { m.chimeAreaMul *= 1 + 0.4 * k(r); } },
  { id: 'perfect_pitch', name: 'Perfect Pitch', family: 'chime', rarity: 'rare', source: 0, text: 'An on-beat Chime heals 10 Glass', apply: (m, r) => { m.perfectPitch = 10 * k(r); } },
  { id: 'second_strike', name: 'Second Strike', family: 'chime', rarity: 'epic', source: 1, text: '+1 max Chime charge', apply: (m, r) => { m.chimeMaxBonus += r; } },
  { id: 'overtone', name: 'Overtone', family: 'chime', rarity: 'rare', source: 2, text: 'Chime dissolves nearby Sandfall', apply: m => { m.overtone = true; } },
  { id: 'chord', name: 'Chord', family: 'chime', rarity: 'epic', source: 3, text: 'Chimes are free during Harmony', apply: m => { m.chord = true; } },
  { id: 'light_feet', name: 'Light Feet', family: 'stride', rarity: 'common', source: 0, text: 'Coyote time and input buffer +40 ms', apply: (m, r) => { m.coyote += 0.04 * k(r); m.buffer += 0.04 * k(r); } },
  { id: 'scarf_trick', name: 'Scarf Trick', family: 'stride', rarity: 'common', source: 0, text: '1 s glide after a Flip', apply: (m, r) => { m.glideAfterFlip = 1 * k(r); } },
  { id: 'sure_footing', name: 'Sure Footing', family: 'stride', rarity: 'rare', source: 0, text: 'Slide through Sandfall unharmed', apply: m => { m.sureFooting = true; } },
  { id: 'hours_grace', name: "Hour's Grace", family: 'stride', rarity: 'epic', source: 1, text: "Once per Hour, Glass can't drop below 1", apply: m => { m.hourGrace = true; } },
  { id: 'gust_step', name: 'Gust Step', family: 'stride', rarity: 'rare', source: 2, text: 'Wind and currents never slow you; +Resonance', apply: m => { m.gustStep = true; } },
  { id: 'shake_it_off', name: 'Shake It Off', family: 'stride', rarity: 'epic', source: 3, text: 'After a hit: 1.5 s of +20% speed', apply: m => { m.shakeItOff = true; } },
];

export const SET_BONUS: Record<Family, { name: string; text: string; apply: (m: Mods) => void }> = {
  sand: { name: 'Dune-Rush', text: 'A mini-Harmony every 20 s', apply: m => { m.dunerush = true; } },
  water: { name: 'Wellspring', text: 'Tide never ebbs below 10', apply: m => { m.wellspring = true; } },
  chime: { name: 'Choir', text: 'Every Chime casts twice', apply: m => { m.choir = true; } },
  stride: { name: 'Featherstep', text: 'Small hits ignored once per Hour', apply: m => { m.featherstep = true; } },
};

export const FAMILY_COLOR: Record<Family, number> = { sand: 0xe8b85a, water: 0x3fd6c9, chime: 0xc4552b, stride: 0x7f77dd };
export const boonById = (id: string) => BOONS.find(b => b.id === id)!;
export function poolFor(chaptersDone: number): Boon[] { return BOONS.filter(b => b.source <= Math.max(0, chaptersDone)); }

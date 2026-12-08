// Playable characters, their Chimes and 12-node Dials (GDD §10, Appendix C).
import type { Mods } from './boons';

export interface DialNode { name: string; type: 'Glass & Tide' | 'Chime' | 'Stride' | 'Keystone'; text: string; apply: (m: Mods) => void }
export interface CharDef {
  id: string; name: string; role: string; chime: string; chimeText: string; passive: string; weakness: string;
  glassMax: number; speedMul: number; jumpMul: number; hitMul: number; flipCdMul: number; resGainMul: number; magnet: number;
  unlockQuest: string | null; color: number; nodes: DialNode[];
}
export const NODE_COST = [150, 250, 400, 600, 900, 1300, 1800, 2500, 3400, 4500, 6000, 8000];
export const MASTERY_XP = (rank: number) => 300 + rank * 260; // xp needed to reach next rank

const generic = (chimeName: string, keystone: DialNode): DialNode[] => [
  { name: 'Steady Hands', type: 'Stride', text: 'Coyote time +40 ms', apply: m => { m.coyote += 0.04; } },
  { name: 'Warm Glass', type: 'Glass & Tide', text: '+10 max Glass', apply: m => { m.glassMaxAdd += 10; } },
  { name: 'Clear Note', type: 'Chime', text: `${chimeName} area +15%`, apply: m => { m.chimeAreaMul *= 1.15; } },
  { name: 'Full Tide', type: 'Glass & Tide', text: 'Tide capacity +15%', apply: m => { m.tideCapMul *= 1.15; } },
  { name: 'Bell-Beads', type: 'Stride', text: 'Near-miss Resonance +25%', apply: m => { m.nearMissMul *= 1.25; } },
  { name: 'Soft Landing', type: 'Glass & Tide', text: 'First hit each Hour costs 50% less', apply: m => { m.softLanding = true; } },
  { name: 'Quick Tune', type: 'Chime', text: 'Chime charges 20% faster', apply: m => { m.chimeRateMul *= 1.2; } },
  { name: 'Crack Sight', type: 'Stride', text: 'Glimpse opens 0.4 s sooner', apply: m => { m.glimpseLead += 0.4; } },
  { name: 'Long Hum', type: 'Chime', text: `${chimeName} lasts +1 s`, apply: m => { m.chimeDurMul *= 1.33; } },
  { name: 'Fresh Grain', type: 'Glass & Tide', text: 'Each Wellglass restores +1', apply: m => { m.wellBonus += 1; } },
  { name: 'Resonant Strike', type: 'Chime', text: 'On-beat Chime refunds a third of a charge', apply: m => { m.chimeRateMul *= 1.1; } },
  keystone,
];

export const CHARS: CharDef[] = [
  {
    id: 'kairo', name: 'Kairo', role: 'All-rounder', chime: 'Hush', chimeText: 'Slows time to 50% for 3 s', passive: 'Wide pickup magnet', weakness: 'None (balanced)',
    glassMax: 100, speedMul: 1, jumpMul: 1, hitMul: 1, flipCdMul: 1, resGainMul: 1, magnet: 110, unlockQuest: null, color: 0xc4552b,
    nodes: generic('Hush', { name: 'The Twelfth Note', type: 'Keystone', text: 'Hush also freezes nearby hazards for 2 s and refreshes your Flip', apply: m => { m.keystone = true; } }),
  },
  {
    id: 'sable', name: 'Sable', role: 'Speed / score', chime: 'Surf', chimeText: 'Rides the Dunecutter for 4 s: +30% speed, hazards bounce off, points ×1.5', passive: '+Resonance gain', weakness: 'Lowest Glass',
    glassMax: 85, speedMul: 1.04, jumpMul: 1.03, hitMul: 1, flipCdMul: 1, resGainMul: 1.2, magnet: 70, unlockQuest: 'chimewind_07', color: 0xe3ae48,
    nodes: generic('Surf', { name: 'Clock-Hand Carve', type: 'Keystone', text: 'Surf leaves a trail of Timesand and lasts until you take a hit or Flip', apply: m => { m.keystone = true; } }),
  },
  {
    id: 'brann', name: 'Brann', role: 'Tank / control', chime: 'Wrench', chimeText: 'Jams the next hazards for 4 s', passive: '+20 Glass', weakness: 'Slower, lower jump',
    glassMax: 120, speedMul: 0.95, jumpMul: 0.92, hitMul: 0.85, flipCdMul: 1, resGainMul: 1, magnet: 70, unlockQuest: 'marsh_07', color: 0x4f8f7e,
    nodes: generic('Wrench', { name: 'Master Hourwright', type: 'Keystone', text: 'Jammed hazards drop Cogs and Wellglass', apply: m => { m.keystone = true; } }),
  },
  {
    id: 'moth', name: 'Moth', role: 'Skill ceiling', chime: 'Drift', chimeText: 'Exists in both times for 2.5 s', passive: 'Flip cooldown −25%', weakness: 'Fragile (hits cost more)',
    glassMax: 100, speedMul: 1.02, jumpMul: 1.05, hitMul: 1.35, flipCdMul: 0.75, resGainMul: 1.05, magnet: 80, unlockQuest: 'drylow_07', color: 0xe8b85a,
    nodes: generic('Drift', { name: 'Spent Hour', type: 'Keystone', text: 'Perfect Flips during Drift restore 10 Glass', apply: m => { m.keystone = true; } }),
  },
];
export const charById = (id: string) => CHARS.find(c => c.id === id)!;

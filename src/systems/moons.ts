// Two-moon Alignments (GDD §13.1): Iri 9-day cycle (3 phases × 3 days), Vell 4-day cycle. 36-day super-cycle.
export const IRI = ['Waxing', 'Full', 'Waning'];
export const VELL = ['Dark', 'Crescent', 'Half', 'Bright'];
export const IRI_FX = ['Wellglass +25%', 'Lunar Pearls appear · Resonance +15%', 'Timesand ×1.5 · Glass drains +10%'];
export const VELL_FX = ['Low light · Timesand +20%', '+1 starting Chime charge', 'Flip cooldown −0.2 s', 'Ghost outlines linger · Tide regen +20%'];

export function dayIndex(d = new Date()): number {
  return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 86400000);
}
export function dayKey(d = new Date()): string { return `d${dayIndex(d)}`; }
export function moonsToday(d = new Date()): { iri: number; vell: number; grand: boolean } {
  const i = dayIndex(d);
  const iri = Math.floor((i % 9) / 3);
  const vell = i % 4;
  return { iri, vell, grand: iri === 1 && vell === 3 };
}

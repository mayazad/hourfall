// Chooses the next chunk (GDD §7.7): target difficulty on the 1–10 scale, a difficulty band,
// fairness filters, no recent repeats, seeded weighted pick, and a breather fallback.
import { CHUNKS, type Chunk } from '../data/chunks';
import { RNG } from '../systems/rng';

const SEG = [0.8, 1.0, 0.55]; // tick, tock, toll

export interface DirectorState {
  ward: string; hour: number; day: number; segment: number; hitsRecent: number; cleanStreak: number;
  tide: number; canFlip: boolean; maxDiff?: number; minDiff?: number; tags?: string[]; noFlips?: boolean;
}

export class Director {
  rng: RNG; recent: string[] = [];
  constructor(seed: number) { this.rng = new RNG(seed); }
  target(s: DirectorState): number {
    let t = Math.min(10, Math.max(1, 2.6 + 0.5 * s.hour + 1.5 * (s.day - 1))) * SEG[s.segment];
    if (s.hitsRecent >= 2) t *= 0.8;
    if (s.cleanStreak >= 3) t *= 1.1;
    if (s.maxDiff) t = Math.min(t, s.maxDiff);
    return Math.max(s.minDiff ?? 1, Math.min(10, t));
  }
  next(s: DirectorState): Chunk {
    const t = this.target(s);
    let pool = CHUNKS.filter(c => (!c.wards || c.wards.includes(s.ward)) && !this.recent.includes(c.id));
    if (s.tags && s.tags.length) { const tagged = pool.filter(c => c.tags?.some(x => s.tags!.includes(x)) || s.tags!.includes(c.id)); if (tagged.length) pool = tagged; }
    pool = pool.filter(c => (!s.noFlips || c.flips === 0) && (s.canFlip || c.flips === 0) && c.tide <= s.tide + 40);
    let band = pool.filter(c => c.diff >= t - 2 && c.diff <= t + 0.5 && !c.breather);
    if (!band.length) band = pool.filter(c => c.diff <= t + 0.5);
    if (!band.length) band = CHUNKS.filter(c => c.breather);
    const pick = this.rng.weighted(band, c => 1 / (1 + Math.abs(c.diff - t)));
    this.recent.push(pick.id);
    if (this.recent.length > 6) this.recent.shift();
    return pick;
  }
}

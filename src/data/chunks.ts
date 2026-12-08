// Hand-authored level chunks, measured in beats so hazards line up with the music.
// y levels for pickups/platforms: 0 = waist, 1 = jump height, 2 = high, 3 = very high.
export type M = 'sand' | 'water' | 'both';
export interface El { b: number; t: string; w?: number; y?: number; n?: number; m?: M; p?: number }
export interface Chunk { id: string; beats: number; diff: number; flips: number; tide: number; wards?: string[]; els: El[]; breather?: boolean; tags?: string[] }

export const CHUNKS: Chunk[] = [
  // ---- breathers ----
  { id: 'b_motes', beats: 4, diff: 1, flips: 0, tide: 0, breather: true, els: [{ b: 0.5, t: 'motes', n: 7, y: 0 }, { b: 3, t: 'wellS', y: 1 }] },
  { id: 'b_arc', beats: 4, diff: 1, flips: 0, tide: 0, breather: true, els: [{ b: 1, t: 'motesArc', n: 6, y: 1 }, { b: 3.2, t: 'wellS', y: 0, m: 'water' }] },
  { id: 'b_wells', beats: 4, diff: 1, flips: 0, tide: 0, breather: true, els: [{ b: 1, t: 'wellS', y: 0 }, { b: 2, t: 'wellS', y: 1, m: 'water' }, { b: 3, t: 'wellS', y: 0 }] },
  // ---- easy ----
  { id: 'gear1', beats: 4, diff: 2, flips: 0, tide: 0, els: [{ b: 2, t: 'gear' }, { b: 1.4, t: 'motesArc', n: 5, y: 1 }] },
  { id: 'gear2', beats: 4, diff: 3, flips: 0, tide: 0, els: [{ b: 1, t: 'gear' }, { b: 3, t: 'gear' }, { b: 2, t: 'mote', y: 1 }] },
  { id: 'crate', beats: 4, diff: 2, flips: 0, tide: 0, els: [{ b: 2, t: 'crate' }, { b: 0.6, t: 'motes', n: 4, y: 0 }] },
  { id: 'toll', beats: 4, diff: 3, flips: 0, tide: 0, els: [{ b: 3.5, t: 'tollbell' }, { b: 1, t: 'motes', n: 4, y: 0 }] },
  { id: 'sandfall1', beats: 4, diff: 3, flips: 0, tide: 0, els: [{ b: 2.2, t: 'sandfall', p: 0 }, { b: 2.2, t: 'wellS', y: 0, m: 'water' }] },
  { id: 'gap1', beats: 4, diff: 2, flips: 0, tide: 0, els: [{ b: 1.6, t: 'gap', w: 0.9 }, { b: 1.4, t: 'motesArc', n: 5, y: 1 }] },
  { id: 'debris', beats: 4, diff: 2, flips: 0, tide: 0, els: [{ b: 2, t: 'debris', m: 'water' }, { b: 2, t: 'wellL', y: 2, m: 'water' }, { b: 1, t: 'motes', n: 4, y: 0, m: 'sand' }] },
  { id: 'ledge', beats: 8, diff: 3, flips: 0, tide: 0, els: [{ b: 1, t: 'ledge', w: 3, y: 1 }, { b: 2.4, t: 'gear' }, { b: 1.3, t: 'motes', n: 6, y: 2 }] },
  // ---- medium ----
  { id: 'wall', beats: 4, diff: 4, flips: 1, tide: 15, els: [{ b: 3, t: 'sandwall' }, { b: 1.5, t: 'wellS', y: 0, m: 'water' }, { b: 3, t: 'shell', y: 0, m: 'water', p: 0.06 }] },
  { id: 'sluice', beats: 4, diff: 4, flips: 0, tide: 0, els: [{ b: 3, t: 'sluice' }, { b: 1.5, t: 'motes', n: 3, y: 0, m: 'sand' }] },
  { id: 'lilygap', beats: 4, diff: 5, flips: 1, tide: 25, els: [{ b: 1, t: 'gap', w: 2.6 }, { b: 1.45, t: 'lily' }, { b: 2.3, t: 'lily' }, { b: 3.15, t: 'lily' }, { b: 2.3, t: 'wellS', y: 1, m: 'water' }] },
  { id: 'wall_sluice', beats: 8, diff: 6, flips: 2, tide: 20, els: [{ b: 2, t: 'sandwall' }, { b: 5.5, t: 'sluice' }, { b: 3.4, t: 'wellS', y: 0, m: 'water' }, { b: 7, t: 'motes', n: 3, y: 0, m: 'sand' }] },
  { id: 'gear_fall', beats: 4, diff: 5, flips: 0, tide: 0, els: [{ b: 1, t: 'gear' }, { b: 3, t: 'sandfall', p: 1 }] },
  { id: 'double_gap', beats: 4, diff: 5, flips: 0, tide: 0, els: [{ b: 1, t: 'gap', w: 0.9 }, { b: 2.8, t: 'gap', w: 0.9 }, { b: 2.2, t: 'mote', y: 0 }] },
  { id: 'shell_route', beats: 8, diff: 5, flips: 1, tide: 20, els: [{ b: 1, t: 'ledge', w: 4, y: 2, m: 'water' }, { b: 1.2, t: 'spring', m: 'water' }, { b: 3, t: 'shell', y: 3, m: 'water' }, { b: 2.2, t: 'gear', m: 'sand' }, { b: 4.2, t: 'gear', m: 'sand' }, { b: 2, t: 'motes', n: 6, y: 3, m: 'water' }] },
  { id: 'crate_gap', beats: 4, diff: 5, flips: 0, tide: 0, els: [{ b: 1, t: 'crate' }, { b: 2.6, t: 'gap', w: 1 }, { b: 2.5, t: 'motesArc', n: 4, y: 1 }] },
  // ---- hard ----
  { id: 'fall_trio', beats: 8, diff: 7, flips: 0, tide: 0, els: [{ b: 1.5, t: 'sandfall', p: 0 }, { b: 3.5, t: 'sandfall', p: 1 }, { b: 5.5, t: 'sandfall', p: 2 }, { b: 3.5, t: 'wellS', y: 0, m: 'water' }] },
  { id: 'gauntlet', beats: 8, diff: 8, flips: 0, tide: 0, els: [{ b: 1, t: 'gear' }, { b: 2.6, t: 'crate' }, { b: 4, t: 'gap', w: 1 }, { b: 5.8, t: 'gear' }, { b: 6.8, t: 'tollbell' }] },
  { id: 'wall_lily', beats: 8, diff: 8, flips: 1, tide: 35, els: [{ b: 1.5, t: 'sandwall' }, { b: 3, t: 'gap', w: 2.4 }, { b: 3.4, t: 'lily' }, { b: 4.2, t: 'lily' }, { b: 5, t: 'lily' }, { b: 6.5, t: 'debris', m: 'water' }] },
  { id: 'sluice_wall', beats: 8, diff: 8, flips: 2, tide: 20, els: [{ b: 1.5, t: 'sluice' }, { b: 4, t: 'sandwall' }, { b: 5.5, t: 'jelly', m: 'water' }, { b: 6.6, t: 'wellL', y: 1 }] },
  // ---- flip routes: floor that exists in only one time, so you have to flip to cross ----
  { id: 'flip_route', beats: 8, diff: 4, flips: 2, tide: 30, els: [{ b: 1, t: 'gap', w: 2.2, m: 'sand' }, { b: 4.6, t: 'gap', w: 2.2, m: 'water' }, { b: 1.3, t: 'motes', n: 5, y: 0, m: 'water' }, { b: 4.9, t: 'motes', n: 5, y: 0, m: 'sand' }] },
  { id: 'flip_route_long', beats: 12, diff: 6, flips: 3, tide: 40, els: [{ b: 1, t: 'gap', w: 2, m: 'sand' }, { b: 4.3, t: 'gap', w: 2, m: 'water' }, { b: 7.6, t: 'gap', w: 2, m: 'sand' }, { b: 1.3, t: 'motes', n: 4, y: 0, m: 'water' }, { b: 4.6, t: 'motes', n: 4, y: 0, m: 'sand' }, { b: 7.9, t: 'motes', n: 4, y: 0, m: 'water' }, { b: 10.4, t: 'wellS', y: 1 }] },
  { id: 'flip_route_hazard', beats: 8, diff: 7, flips: 2, tide: 30, els: [{ b: 1, t: 'gap', w: 2.6, m: 'sand' }, { b: 2.2, t: 'debris', m: 'water' }, { b: 5, t: 'gap', w: 1.8, m: 'water' }, { b: 7.2, t: 'gear' }, { b: 5.3, t: 'motes', n: 3, y: 0, m: 'sand' }] },
  // ---- Chimewind ----
  { id: 'cw_wind', beats: 8, diff: 3, flips: 0, tide: 0, wards: ['chimewind'], els: [{ b: 0.5, t: 'windlane', w: 6 }, { b: 2, t: 'motesArc', n: 8, y: 2 }, { b: 4, t: 'gear' }] },
  { id: 'cw_reed', beats: 4, diff: 4, flips: 0, tide: 0, wards: ['chimewind'], els: [{ b: 2.5, t: 'reed' }, { b: 1.2, t: 'motes', n: 3, y: 0 }] },
  { id: 'cw_tower', beats: 4, diff: 5, flips: 0, tide: 0, wards: ['chimewind'], els: [{ b: 3, t: 'tower' }, { b: 3.4, t: 'wellS', y: 0, m: 'water' }] },
  { id: 'cw_reed_gear', beats: 8, diff: 7, flips: 0, tide: 0, wards: ['chimewind'], els: [{ b: 1.5, t: 'reed' }, { b: 3.5, t: 'gear' }, { b: 5.5, t: 'reed' }, { b: 7, t: 'tollbell' }] },
  // ---- Marsh ----
  { id: 'ms_spring', beats: 8, diff: 3, flips: 0, tide: 0, wards: ['marsh'], els: [{ b: 1.5, t: 'spring' }, { b: 2.2, t: 'gap', w: 2.2 }, { b: 2.2, t: 'motesArc', n: 7, y: 3 }] },
  { id: 'ms_quag', beats: 8, diff: 4, flips: 0, tide: 0, wards: ['marsh'], els: [{ b: 1, t: 'quag', w: 3, m: 'sand' }, { b: 2.5, t: 'wellS', y: 0, m: 'water' }, { b: 5.5, t: 'gear' }] },
  { id: 'ms_vine', beats: 4, diff: 5, flips: 0, tide: 0, wards: ['marsh'], els: [{ b: 2.5, t: 'snapvine', m: 'water' }, { b: 1.4, t: 'motes', n: 3, y: 0, m: 'sand' }] },
  { id: 'ms_vine_wall', beats: 8, diff: 7, flips: 1, tide: 20, wards: ['marsh'], els: [{ b: 1.5, t: 'sandwall' }, { b: 4, t: 'snapvine', m: 'water' }, { b: 6, t: 'spring' }, { b: 6.8, t: 'motesArc', n: 5, y: 3 }] },
  // ---- Drylow ----
  { id: 'dl_tide', beats: 8, diff: 5, flips: 1, tide: 20, wards: ['drylow'], els: [{ b: 4, t: 'tidefall' }, { b: 2, t: 'motes', n: 5, y: 0, m: 'sand' }] },
  { id: 'dl_crust', beats: 8, diff: 4, flips: 0, tide: 0, wards: ['drylow'], els: [{ b: 1, t: 'crust', w: 4, m: 'sand' }, { b: 2.5, t: 'motesArc', n: 5, y: 1 }] },
  { id: 'dl_jelly', beats: 4, diff: 4, flips: 0, tide: 0, wards: ['drylow'], els: [{ b: 1.5, t: 'jelly', m: 'water' }, { b: 3, t: 'jelly', m: 'water' }, { b: 2.2, t: 'wellS', y: 1, m: 'water' }] },
  { id: 'dl_crust_tide', beats: 8, diff: 8, flips: 1, tide: 25, wards: ['drylow'], els: [{ b: 0.5, t: 'crust', w: 3, m: 'sand' }, { b: 5, t: 'tidefall' }, { b: 6, t: 'jelly', m: 'water' }] },
];

export const chunkById = (id: string) => CHUNKS.find(c => c.id === id)!;

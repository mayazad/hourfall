// Set pieces: short, hand-built moments (about 12 s) that break up a run. Each Ward has its own.
// Positions are in beats, like chunks, so the action lands on the music.
import type { El } from './chunks';

export interface SetPiece {
  id: string; ward: string; name: string; warn: string; beats: number; reward: number;
  els: El[];
  freeTide?: boolean;   // Water-Time costs no Tide while it lasts
  needsFlips?: boolean; // can't be cleared without flipping (skipped in no-flip quests)
}

export const SET_PIECES: SetPiece[] = [
  {
    id: 'bell_collapse', ward: 'chimewind', name: 'Bell Collapse', warn: 'The bell towers are falling!', beats: 18, reward: 600,
    els: [
      { b: 1.5, t: 'tower' }, { b: 4, t: 'tower' }, { b: 6.5, t: 'tollbell' }, { b: 8.6, t: 'tower' },
      { b: 11, t: 'tower' }, { b: 12.8, t: 'gear' }, { b: 15.2, t: 'tower' },
      { b: 2.6, t: 'wellS', y: 0, m: 'water' }, { b: 9.7, t: 'wellS', y: 0, m: 'water' }, { b: 13.6, t: 'motesArc', n: 6, y: 1 },
    ],
  },
  {
    id: 'flood_gate', ward: 'marsh', name: 'Flood Gate', warn: 'The sluices burst! Stay in Water-Time', beats: 18, reward: 600, freeTide: true, needsFlips: true,
    els: [
      { b: 1.5, t: 'gap', w: 12, m: 'sand' },
      { b: 4.2, t: 'jelly', m: 'water' }, { b: 7, t: 'debris', m: 'water' }, { b: 9.6, t: 'jelly', m: 'water' }, { b: 12, t: 'debris', m: 'water' },
      { b: 2.2, t: 'motes', n: 6, y: 0, m: 'water' }, { b: 10.4, t: 'motesArc', n: 6, y: 1, m: 'water' }, { b: 15.6, t: 'spring' }, { b: 16.2, t: 'motesArc', n: 7, y: 3 },
    ],
  },
  {
    id: 'tide_run', ward: 'drylow', name: 'Tide Run', warn: 'The sea is rushing back!', beats: 18, reward: 600, needsFlips: true,
    els: [
      { b: 1, t: 'gap', w: 2, m: 'sand' }, { b: 4.2, t: 'gap', w: 2, m: 'water' }, { b: 7.4, t: 'gap', w: 2, m: 'sand' }, { b: 10.6, t: 'gap', w: 2, m: 'water' },
      { b: 14, t: 'tidefall' },
      { b: 1.3, t: 'motes', n: 4, y: 0, m: 'water' }, { b: 4.5, t: 'motes', n: 4, y: 0, m: 'sand' }, { b: 7.7, t: 'motes', n: 4, y: 0, m: 'water' }, { b: 10.9, t: 'motes', n: 4, y: 0, m: 'sand' },
    ],
  },
];

export const setPieceFor = (ward: string) => SET_PIECES.find(p => p.ward === ward);

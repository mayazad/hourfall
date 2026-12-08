import type { WardId } from '../data/wards';

export interface QuestProgress { done: boolean; marks: [boolean, boolean, boolean]; best?: number }
export interface WardSave {
  quests: Record<string, QuestProgress>;
  questStones: string[];          // quest ids that granted stones (each id may be listed twice for Wake)
  endlessStones: number[];        // hours reached (3,6,9,12)
  shells: string[];
  stills: string[];
  pearls: string[];
  woken: boolean;
  bestScore: number;
  bestHour: number;
}
export interface CharSave { unlocked: boolean; xp: number; nodes: number }
export interface Settings { music: number; sfx: number; reduceMotion: boolean; assist: boolean; beatRing: boolean; haptics: boolean; glyphs: boolean }
export interface SaveData {
  v: number;
  timesand: number; cogs: number;
  wards: Record<WardId, WardSave>;
  chars: Record<string, CharSave>;
  selectedChar: string;
  relics: string[]; equippedRelics: string[];
  tunings: string[]; equippedTuning: string | null;
  settings: Settings;
  prologueSeen: boolean;
  daily: Record<string, number>;  // day key -> best score
  stats: { runs: number; perfectFlips: number; silentClears: number; distance: number };
  lastWard: WardId;
  cosmetics: { trail: string; owned: string[] };
  bests: { nearMisses: number; perfectChain: number; setPieces: number };
}

const KEY = 'hourfall.save.v1';

function emptyWard(): WardSave {
  return { quests: {}, questStones: [], endlessStones: [], shells: [], stills: [], pearls: [], woken: false, bestScore: 0, bestHour: 0 };
}

export function freshSave(): SaveData {
  return {
    v: 1, timesand: 0, cogs: 0,
    wards: { chimewind: emptyWard(), marsh: emptyWard(), drylow: emptyWard(), pendulum: emptyWard(), stillfrost: emptyWard(), lantern: emptyWard(), noon: emptyWard() },
    chars: { kairo: { unlocked: true, xp: 0, nodes: 0 }, sable: { unlocked: false, xp: 0, nodes: 0 }, brann: { unlocked: false, xp: 0, nodes: 0 }, moth: { unlocked: false, xp: 0, nodes: 0 } },
    selectedChar: 'kairo', relics: [], equippedRelics: [], tunings: [], equippedTuning: null,
    settings: { music: 0.8, sfx: 0.9, reduceMotion: false, assist: false, beatRing: true, haptics: true, glyphs: true },
    prologueSeen: false, daily: {}, stats: { runs: 0, perfectFlips: 0, silentClears: 0, distance: 0 }, lastWard: 'chimewind',
    cosmetics: { trail: 'none', owned: ['none'] },
    bests: { nearMisses: 0, perfectChain: 0, setPieces: 0 },
  };
}

let data: SaveData = freshSave();

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      const base = freshSave();
      data = { ...base, ...parsed, settings: { ...base.settings, ...(parsed.settings || {}) }, stats: { ...base.stats, ...(parsed.stats || {}) }, cosmetics: { ...base.cosmetics, ...(parsed.cosmetics || {}) }, bests: { ...base.bests, ...(parsed.bests || {}) } } as SaveData;
      for (const k of Object.keys(base.wards) as WardId[]) data.wards[k] = { ...emptyWard(), ...(data.wards?.[k] || {}) };
      for (const k of Object.keys(base.chars)) data.chars[k] = { ...base.chars[k], ...(data.chars?.[k] || {}) };
    }
  } catch { data = freshSave(); }
  return data;
}

export function save(): void {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage unavailable: progress stays in memory */ }
}

export function S(): SaveData { return data; }
export function resetSave(): void { data = freshSave(); save(); }

export function wardStones(id: WardId): number {
  const w = data.wards[id];
  return w.questStones.length + w.endlessStones.length;
}
export function totalMarks(): number {
  let n = 0;
  for (const w of Object.values(data.wards)) for (const q of Object.values(w.quests)) n += q.marks.filter(Boolean).length;
  return n;
}

/** Test helper (?richsave): a mid-game save so locked screens can be checked. Never runs in normal play. */
export function devRichSave(): void {
  data = freshSave();
  data.timesand = 4200; data.cogs = 130; data.prologueSeen = true;
  const done = (ward: WardId, n: number) => {
    for (let i = 1; i <= n; i++) data.wards[ward].quests[`${ward}_${String(i).padStart(2, '0')}`] = { done: true, marks: [true, i % 2 === 0, i % 3 === 0] };
  };
  done('chimewind', 12); done('marsh', 5);
  data.wards.chimewind.questStones = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'g']; data.wards.chimewind.endlessStones = [3, 6]; data.wards.chimewind.woken = true;
  data.wards.chimewind.shells = ['1', '2', '3', '4', '5', '6', '7', '8']; data.wards.chimewind.stills = ['1', '2']; data.wards.chimewind.bestHour = 7; data.wards.chimewind.bestScore = 48200;
  data.wards.marsh.questStones = ['a', 'b']; data.wards.marsh.shells = ['1', '2', '3'];
  data.chars.sable.unlocked = true; data.chars.kairo.xp = 2600; data.chars.kairo.nodes = 3;
  data.relics = ['bell_fragment']; data.equippedRelics = ['bell_fragment']; data.tunings = ['reverb']; data.equippedTuning = 'reverb';
  data.stats = { runs: 41, perfectFlips: 212, silentClears: 9, distance: 38400 };
}

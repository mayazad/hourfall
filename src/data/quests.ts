// 36 quests: 12 per launch Ward (GDD §8.5, §8.7). Stones on Q4, Q5, Q6, Q7, Q9, Q10 and 2 on the Wake.
import type { WardId } from './wards';

export type Goal =
  | { kind: 'distance'; m: number } | { kind: 'collect'; n: number; time?: number } | { kind: 'gates'; n: number }
  | { kind: 'hour'; n: number } | { kind: 'race'; m: number } | { kind: 'still'; m: number } | { kind: 'wake'; practice?: boolean }
  | { kind: 'silent'; m: number } | { kind: 'springs'; n: number } | { kind: 'tides'; n: number };
export type Cond = { k: 'nohit' } | { k: 'nochime' } | { k: 'shells'; n: number } | { k: 'perfect'; n: number } | { k: 'motes'; n: number } | { k: 'wells'; n: number };

export interface QuestDef {
  id: string; ward: WardId; n: number; name: string; type: string; required: boolean; goal: Goal;
  marks: [string, string, string]; craft: Cond; mastery: Cond; stones: number; timesand: number;
  noFlips?: boolean; maxDiff?: number; tags?: string[]; hints?: { m: number; text: string }[]; unlockChar?: string;
  shells?: number; standstill?: boolean; teaches: string;
}

const nohit: Cond = { k: 'nohit' }, nochime: Cond = { k: 'nochime' };
const condText = (c: Cond): string => ({ nohit: 'Take no hits', nochime: 'Never use your Chime', shells: `Find ${(c as any).n} Echo Shell${(c as any).n > 1 ? 's' : ''}`, perfect: `Make ${(c as any).n} Perfect Flips`, motes: `Collect ${(c as any).n} Timesand motes`, wells: `Collect ${(c as any).n} Wellglass` } as any)[c.k];

function q(ward: WardId, n: number, name: string, type: string, goal: Goal, goalText: string, craft: Cond, mastery: Cond, extra: Partial<QuestDef> = {}): QuestDef {
  const stones = n === 12 ? 2 : [4, 5, 6, 7, 9, 10].includes(n) ? 1 : 0;
  return {
    id: `${ward}_${String(n).padStart(2, '0')}`, ward, n, name, type, required: !(n === 9 || n === 11), goal,
    marks: [goalText, condText(craft), condText(mastery)], craft, mastery, stones, timesand: 80 + n * 25, teaches: '', ...extra,
  };
}

export const QUESTS: QuestDef[] = [
  // ---------------- Chimewind Dunes ----------------
  q('chimewind', 1, 'First Grain', 'Errand', { kind: 'distance', m: 220 }, 'Reach the Bell Road', { k: 'motes', n: 15 }, nohit, { noFlips: true, maxDiff: 2, teaches: 'Run, jump, slide', hints: [{ m: 5, text: 'Tap the left side to jump (hold to jump higher)' }, { m: 70, text: 'Swipe down to slide' }] }),
  q('chimewind', 2, 'Mind the Toll', 'Errand', { kind: 'collect', n: 10 }, 'Collect 10 Wellglass', nohit, { k: 'motes', n: 25 }, { noFlips: true, maxDiff: 3, teaches: 'Glass meter, Toll Bell', tags: ['toll', 'b_wells', 'gear1', 'crate', 'b_arc'], hints: [{ m: 5, text: 'Your Glass drains in Sand-Time. Wellglass refills it' }, { m: 90, text: 'Jump the Toll Bell shockwave on the bar line' }] }),
  q('chimewind', 3, 'Turn the Glass', 'Errand', { kind: 'distance', m: 420 }, 'Reach 420 m', { k: 'perfect', n: 2 }, nohit, { maxDiff: 4, tags: ['wall', 'lilygap', 'debris', 'b_motes'], teaches: 'The Flip', hints: [{ m: 5, text: 'Tap the hourglass button to Flip into Water-Time' }, { m: 60, text: 'Sand Walls are doorways in Water-Time' }] }),
  q('chimewind', 4, 'Tide Lesson', 'Trial of Tempo', { kind: 'gates', n: 3 }, 'Pass 3 Sand Walls through Water-Time', nohit, nochime, { maxDiff: 5, tags: ['wall', 'wall_sluice', 'b_wells'], teaches: 'Tide meter', hints: [{ m: 5, text: 'Water-Time uses Tide. Flip back to refill it' }] }),
  q('chimewind', 5, 'Reed Whisper', 'Restoration', { kind: 'collect', n: 20, time: 90 }, 'Feed the reed grove: 20 Wellglass in 90 s', { k: 'shells', n: 1 }, nohit, { maxDiff: 5, tags: ['cw_wind', 'b_wells', 'debris', 'lilygap', 'wall', 'cw_reed'], shells: 1, teaches: 'Wind Lanes' }),
  q('chimewind', 6, 'A Still in the Sand', 'Errand', { kind: 'still', m: 520 }, 'Find the Still at 520 m', { k: 'motes', n: 40 }, nohit, { maxDiff: 5, teaches: 'Collectibles' }),
  q('chimewind', 7, "Sable's Wager", 'Rival race', { kind: 'race', m: 650 }, 'Beat Sable to the dune crest', { k: 'perfect', n: 3 }, nohit, { maxDiff: 5, unlockChar: 'sable', teaches: 'Chime', hints: [{ m: 5, text: 'Fill Resonance to charge your Chime, then tap the fork button' }] }),
  q('chimewind', 8, 'The Long Stride', 'Long-Stride', { kind: 'hour', n: 3 }, 'Reach Hour 3 in the Long Day', { k: 'shells', n: 1 }, { k: 'perfect', n: 5 }, { teaches: 'Endless loop' }),
  q('chimewind', 9, 'Silent Bells', 'Mastery', { kind: 'silent', m: 520 }, 'Cross the silent Bell Road', nohit, nochime, { maxDiff: 6, standstill: true, teaches: 'Keeping the beat in silence', hints: [{ m: 30, text: 'In the Standstill the music stops. Kairo’s bell-beads keep the beat' }] }),
  q('chimewind', 10, 'Eve of the Bellhorn', 'Errand', { kind: 'distance', m: 700 }, 'Reach the Bellhorn’s path', { k: 'shells', n: 3 }, nohit, { maxDiff: 6, shells: 3, teaches: 'Story' }),
  q('chimewind', 11, 'Practice Wake', 'Optional', { kind: 'wake', practice: true }, 'Rehearse the Wake', nohit, nochime, { teaches: 'Boss prep' }),
  q('chimewind', 12, 'WAKE: The Bellhorn', 'Colossus Wake', { kind: 'wake' }, 'Retune the Bellhorn', nohit, nochime, { teaches: 'Boss' }),
  // ---------------- Mainspring Marsh ----------------
  q('marsh', 1, 'Reed Ferry', 'Errand', { kind: 'distance', m: 380 }, 'Cross the reed ferry', { k: 'motes', n: 25 }, nohit, { maxDiff: 4, teaches: 'Marsh hazards' }),
  q('marsh', 2, 'Frog Clock', 'Errand', { kind: 'collect', n: 12 }, 'Collect 12 Wellglass', nohit, { k: 'perfect', n: 2 }, { maxDiff: 4, teaches: 'Quag' }),
  q('marsh', 3, 'Spring Steps', 'Errand', { kind: 'springs', n: 3 }, 'Bounce on 3 coiled springs', { k: 'motes', n: 30 }, nohit, { maxDiff: 5, tags: ['ms_spring', 'shell_route', 'b_arc'], teaches: 'Spring Bounce' }),
  q('marsh', 4, 'Lily Gears', 'Trial of Tempo', { kind: 'gates', n: 3 }, 'Pass 3 Sand Walls through Water-Time', nohit, nochime, { maxDiff: 6, tags: ['wall', 'ms_vine_wall', 'lilygap', 'wall_lily'], teaches: 'Snap-Vines' }),
  q('marsh', 5, 'Lantern Row', 'Restoration', { kind: 'collect', n: 22, time: 90 }, 'Light the lanterns: 22 Wellglass in 90 s', { k: 'shells', n: 1 }, nohit, { maxDiff: 6, shells: 1, teaches: 'Restoration' }),
  q('marsh', 6, 'Sunken Market', 'Errand', { kind: 'still', m: 560 }, 'Find the Still at 560 m', { k: 'motes', n: 40 }, nohit, { maxDiff: 6, teaches: 'Collectibles' }),
  q('marsh', 7, 'Rusted Mill', 'Companion', { kind: 'distance', m: 650 }, 'Get Brann to the Rusted Mill', { k: 'perfect', n: 3 }, nohit, { maxDiff: 6, unlockChar: 'brann', teaches: 'Brann joins' }),
  q('marsh', 8, 'Heron Pools', 'Long-Stride', { kind: 'hour', n: 3 }, 'Reach Hour 3 in the Long Day', { k: 'shells', n: 1 }, { k: 'perfect', n: 5 }, { teaches: 'Endless loop' }),
  q('marsh', 9, 'Still Water', 'Mastery', { kind: 'silent', m: 560 }, 'Cross the silent marsh', nohit, nochime, { maxDiff: 7, standstill: true, teaches: 'Silence' }),
  q('marsh', 10, 'Eve of the Heron', 'Errand', { kind: 'distance', m: 750 }, 'Reach the heron pools', { k: 'shells', n: 3 }, nohit, { maxDiff: 7, shells: 3, teaches: 'Story' }),
  q('marsh', 11, 'Practice Wake', 'Optional', { kind: 'wake', practice: true }, 'Rehearse the Wake', nohit, nochime, { teaches: 'Boss prep' }),
  q('marsh', 12, 'WAKE: Mother Heron', 'Colossus Wake', { kind: 'wake' }, 'Retune Mother Heron', nohit, nochime, { teaches: 'Boss' }),
  // ---------------- Drylow Seabed ----------------
  q('drylow', 1, 'Salt Gate', 'Errand', { kind: 'distance', m: 400 }, 'Pass the salt gate', { k: 'motes', n: 25 }, nohit, { maxDiff: 5, teaches: 'Salt Crust' }),
  q('drylow', 2, 'Whale Ribs', 'Errand', { kind: 'collect', n: 12 }, 'Collect 12 Wellglass', nohit, { k: 'perfect', n: 2 }, { maxDiff: 5, teaches: 'Drift Jellies' }),
  q('drylow', 3, 'Shell Towers', 'Errand', { kind: 'distance', m: 520 }, 'Reach the shell towers', { k: 'shells', n: 1 }, nohit, { maxDiff: 6, shells: 1, teaches: 'Hidden routes' }),
  q('drylow', 4, 'Tide Marks', 'Trial of Tempo', { kind: 'tides', n: 3 }, 'Survive 3 Tidefalls', nohit, nochime, { maxDiff: 6, tags: ['dl_tide', 'dl_crust_tide', 'b_wells', 'dl_jelly'], teaches: 'Tidefall', hints: [{ m: 10, text: 'Be in Water-Time when the Tidefall arrives and ride it' }] }),
  q('drylow', 5, 'Coral Field', 'Restoration', { kind: 'collect', n: 24, time: 90 }, 'Wake the coral: 24 Wellglass in 90 s', { k: 'shells', n: 1 }, nohit, { maxDiff: 7, shells: 1, teaches: 'Restoration' }),
  q('drylow', 6, 'Stranded Ship', 'Errand', { kind: 'still', m: 600 }, 'Find the Still at 600 m', { k: 'motes', n: 45 }, nohit, { maxDiff: 7, teaches: 'Collectibles' }),
  q('drylow', 7, 'Half-Heard Cove', 'Companion', { kind: 'distance', m: 700 }, 'Follow Moth through the cove', { k: 'perfect', n: 4 }, nohit, { maxDiff: 7, unlockChar: 'moth', teaches: 'Moth joins' }),
  q('drylow', 8, 'Lighthouse Steps', 'Long-Stride', { kind: 'hour', n: 3 }, 'Reach Hour 3 in the Long Day', { k: 'shells', n: 1 }, { k: 'perfect', n: 6 }, { teaches: 'Endless loop' }),
  q('drylow', 9, 'Deep Trench', 'Mastery', { kind: 'silent', m: 600 }, 'Cross the silent trench', nohit, nochime, { maxDiff: 8, standstill: true, teaches: 'Silence' }),
  q('drylow', 10, 'Eve of the Nautilus', 'Errand', { kind: 'distance', m: 800 }, 'Reach the Nautilus', { k: 'shells', n: 3 }, nohit, { maxDiff: 8, shells: 3, teaches: 'Story' }),
  q('drylow', 11, 'Practice Wake', 'Optional', { kind: 'wake', practice: true }, 'Rehearse the Wake', nohit, nochime, { teaches: 'Boss prep' }),
  q('drylow', 12, 'WAKE: The Nautilus Clock', 'Colossus Wake', { kind: 'wake' }, 'Retune the Nautilus Clock', nohit, nochime, { teaches: 'Boss' }),
];

export const questById = (id: string) => QUESTS.find(x => x.id === id)!;
export const questsFor = (w: WardId) => QUESTS.filter(x => x.ward === w);
/** Stones needed to start each Wake (GDD §8.6): 6 / 7 / 8. */
export const WAKE_STONES: Record<string, number> = { chimewind: 6, marsh: 7, drylow: 8 };

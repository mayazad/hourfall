// Tuning values from the GDD v0.2 (§6.4, §6.5, §7.3, §7.8). Starting values for playtesting.
export const W = 1280;
export const H = 720;
export const GROUND_Y = 600;          // baseline ground line (screen/world y)
export const PLAYER_X = 368;          // player x in pre-zoom screen space (≈300 px on screen at the run camera's zoom)
export const PX_PER_M = 40;           // 1 metre = 40 px
export const BASE_SPEED = 10 * PX_PER_M; // 10 m/s
export const SPEED_CAP = 1.6;

export const GRAVITY = 2700;
export const JUMP_V = -966;          // with FALL_GRAV the air time still covers a one-beat gap
export const FALL_GRAV = 1.4;         // heavier on the way down: snappier, less floaty jumps
export const JUMP_HOLD_BOOST = -1900; // extra upward accel while held (max JUMP_HOLD_T)
export const JUMP_HOLD_T = 0.2;
export const SLIDE_T = 0.62;
export const COYOTE = 0.1;
export const BUFFER = 0.12;

export const GLASS_MAX = 100;
export const GLASS_DRAIN = 1.6;        // per second in Sand-Time (GDD 2.0, softened after playtest)
export const GLASS_DRAIN_PER_DAY = 0.2;
export const HIT = 15;
export const HEAVY_HIT = 35;
export const WELL_SMALL = 6;
export const WELL_LARGE = 20;
export const WATER_HEAL = 1.5;

export const TIDE_MAX = 100;
export const TIDE_REGEN = 10;
export const TIDE_COST = 15;

export const FLIP_T = 0.15;
export const FLIP_COOLDOWN = 0.8;
export const PERFECT_WINDOW = 0.2;
export const GLIMPSE_LEAD = 1.2;

export const RES_MAX = 100;
export const CHIME_PER_RES = 30;
export const CHIME_MAX = 3;

export const WATER_SPEED = 0.85;
export const WATER_GRAV = 0.75;

export const PTS_SAND = 5;
export const PTS_WATER = 2;

export const BARS_PER_HOUR = 12;

export type TimeState = 'sand' | 'water';
export const MASK = { sand: 1, water: 2, both: 3 } as const;

export const PAL = {
  violet: 0x4a4585, gold: 0xe8b85a, teal: 0x3fd6c9, verdigris: 0x4f8f7e,
  parchment: 0xf2e6cc, ink: 0x2a2a3a, rust: 0xc4552b, pearl: 0xe9e6ee, brass: 0xd4a23f,
};
export const CSS = {
  violet: '#4A4585', gold: '#E8B85A', teal: '#3FD6C9', verdigris: '#4F8F7E',
  parchment: '#F2E6CC', ink: '#2A2A3A', rust: '#C4552B', pearl: '#E9E6EE', brass: '#D4A23F', muted: '#5E5446',
};
export const FONT = 'Fraunces, Georgia, serif';
export const HAND = 'Caveat, cursive';

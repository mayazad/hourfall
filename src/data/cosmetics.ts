// Run trails: bought with Timesand in the Wayhouse Wardrobe and worn in every run.
export interface Trail { id: string; name: string; price: number; tex: string; tints: number[]; add?: boolean; rise?: boolean }

export const TRAILS: Trail[] = [
  { id: 'none', name: 'No trail', price: 0, tex: 'dot', tints: [0xffffff] },
  { id: 'sparks', name: 'Timesand Sparks', price: 300, tex: 'grain', tints: [0xffe7a0, 0xe8b85a, 0xfff4dc], add: true },
  { id: 'embers', name: 'Bell Embers', price: 400, tex: 'dot', tints: [0xc4552b, 0xe8803a, 0xe8b85a], add: true, rise: true },
  { id: 'bubbles', name: 'Tide Bubbles', price: 500, tex: 'bubble', tints: [0xe2fffa, 0x3fd6c9], rise: true },
  { id: 'petals', name: 'Marsh Petals', price: 600, tex: 'petal', tints: [0xf4b6c8, 0xffffff, 0xf0d0e0] },
  { id: 'fireflies', name: 'Fireflies', price: 800, tex: 'glow', tints: [0xd8f07a, 0xf4e07a], add: true, rise: true },
  { id: 'starlight', name: 'Starlight', price: 1000, tex: 'dot', tints: [0xffffff, 0xc8c0e8, 0xa9f5ec], add: true },
];

export const trailById = (id: string) => TRAILS.find(t => t.id === id) || TRAILS[0];

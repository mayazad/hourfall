export type WardId = 'chimewind' | 'marsh' | 'drylow' | 'pendulum' | 'stillfrost' | 'lantern' | 'noon';

export interface WardPalette {
  skyTop: string; skyBot: string; far: string; farHi: string; mid: string; midHi: string;
  near: string; nearHi: string; ground: string; groundHi: string; groundSh: string; accent: string; glow: string;
}

export interface Ward {
  id: WardId; name: string; mood: string; released: boolean; order: number;
  bpm: number; root: number; scale: number[]; mapRule: string; warden: string; wardenId: string;
  shellSong: string; hazards: string[]; sand: WardPalette; water: WardPalette;
  map: { x: number; y: number };
}

export const WARDS: Ward[] = [
  {
    id: 'chimewind', name: 'Chimewind Dunes', mood: 'Dusky, windy, bell-haunted', released: true, order: 1,
    bpm: 92, root: 60, scale: [0, 2, 4, 7, 9], mapRule: 'Wind Lanes: ride the gusts', warden: 'Bellhorn', wardenId: 'bellhorn',
    shellSong: "The Bell-Ringer's Round", hazards: ['gear', 'sandfall', 'sandwall', 'tollbell', 'windlane', 'reed', 'tower', 'lily', 'sluice', 'debris', 'crate'],
    sand: { skyTop: '#4A4585', skyBot: '#E9A86A', far: '#8D6E9E', farHi: '#B48FA8', mid: '#B9845A', midHi: '#D9A766', near: '#9C6B3E', nearHi: '#C99456', ground: '#E3B263', groundHi: '#F2CF86', groundSh: '#B78544', accent: '#E8B85A', glow: '#FFD98A' },
    water: { skyTop: '#3E5F96', skyBot: '#9FD8D0', far: '#5E8FA6', farHi: '#86B9C2', mid: '#4F8F7E', midHi: '#77B49C', near: '#3F7A68', nearHi: '#5FA48A', ground: '#C9C08A', groundHi: '#E2DAA6', groundSh: '#8E9A6A', accent: '#3FD6C9', glow: '#A9F5EC' },
    map: { x: 560, y: 1040 },
  },
  {
    id: 'marsh', name: 'Mainspring Marsh', mood: 'Misty green, firefly lanterns', released: true, order: 2,
    bpm: 100, root: 62, scale: [0, 2, 3, 5, 7, 9, 10], mapRule: 'Spring Bounce: coiled vines launch you', warden: 'Mother Heron', wardenId: 'heron',
    shellSong: 'Frogs Keep Time', hazards: ['gear', 'sandfall', 'sandwall', 'tollbell', 'spring', 'quag', 'snapvine', 'lily', 'sluice', 'debris', 'crate'],
    sand: { skyTop: '#3F4A5E', skyBot: '#B9A27A', far: '#6E7266', farHi: '#8C8E7A', mid: '#7A6E4E', midHi: '#9C8C5E', near: '#5E5638', nearHi: '#857A4C', ground: '#8C7A4E', groundHi: '#A99662', groundSh: '#5E5030', accent: '#C9A24A', glow: '#F2D27A' },
    water: { skyTop: '#2E5A5A', skyBot: '#B8E6C2', far: '#5C9C86', farHi: '#82BFA2', mid: '#3F8A5E', midHi: '#66B27E', near: '#2F6E4A', nearHi: '#4F9A66', ground: '#6E9A5A', groundHi: '#8EBE72', groundSh: '#40683A', accent: '#7CF2B0', glow: '#D6FFB0' },
    map: { x: 260, y: 640 },
  },
  {
    id: 'drylow', name: 'Drylow Seabed', mood: 'Salt-white, whale-rib arches, shell towers', released: true, order: 3,
    bpm: 84, root: 57, scale: [0, 2, 3, 5, 7, 8, 10], mapRule: 'Tidefall: the ocean sweeps back through', warden: 'The Nautilus Clock', wardenId: 'nautilus',
    shellSong: 'Lighthouse Lullaby', hazards: ['gear', 'sandfall', 'sandwall', 'tollbell', 'tidefall', 'crust', 'jelly', 'lily', 'sluice', 'debris', 'crate'],
    sand: { skyTop: '#5A4E7A', skyBot: '#F0D9B8', far: '#B8AEB8', farHi: '#D8CEC8', mid: '#D9CBB0', midHi: '#F0E6D0', near: '#BFAE90', nearHi: '#E2D4B6', ground: '#EDE3CF', groundHi: '#FFF8EA', groundSh: '#BFB096', accent: '#E8B85A', glow: '#FFE7B0' },
    water: { skyTop: '#1E3E6E', skyBot: '#5FB8D6', far: '#2E6E96', farHi: '#4C94B8', mid: '#2A7A8E', midHi: '#48A2B0', near: '#1E5E70', nearHi: '#3A8A98', ground: '#3E8E8A', groundHi: '#62B6A8', groundSh: '#1E5A5A', accent: '#7FE8FF', glow: '#C8F6FF' },
    map: { x: 1000, y: 1180 },
  },
  { id: 'pendulum', name: 'Pendulum Reach', mood: 'Vertigo canyon, swinging weights', released: false, order: 4, bpm: 96, root: 59, scale: [0, 2, 4, 7, 9], mapRule: 'Counterweight', warden: 'Counterweight Roc', wardenId: 'roc', shellSong: '', hazards: [], sand: null as unknown as WardPalette, water: null as unknown as WardPalette, map: { x: 1440, y: 1080 } },
  { id: 'stillfrost', name: 'Stillfrost', mood: 'A frozen hour, hovering snow', released: false, order: 5, bpm: 88, root: 64, scale: [0, 2, 4, 7, 9], mapRule: 'Thaw', warden: 'Hoarfrost Stag', wardenId: 'stag', shellSong: '', hazards: [], sand: null as unknown as WardPalette, water: null as unknown as WardPalette, map: { x: 1720, y: 660 } },
  { id: 'lantern', name: 'Lantern Deep', mood: 'Bioluminescent caverns', released: false, order: 6, bpm: 80, root: 55, scale: [0, 3, 5, 7, 10], mapRule: 'Light Radius', warden: 'The Deepwarden', wardenId: 'deep', shellSong: '', hazards: [], sand: null as unknown as WardPalette, water: null as unknown as WardPalette, map: { x: 1460, y: 280 } },
  { id: 'noon', name: 'Hollow Noon', mood: 'Mirror-salt flats, permanent noon', released: false, order: 7, bpm: 72, root: 60, scale: [0, 2, 4, 7, 9], mapRule: 'Both-Time', warden: 'The Twelfth', wardenId: 'twelfth', shellSong: '', hazards: [], sand: null as unknown as WardPalette, water: null as unknown as WardPalette, map: { x: 980, y: 200 } },
];

export const wardById = (id: string) => WARDS.find(w => w.id === id)!;
export const PLAYABLE: WardId[] = ['chimewind', 'marsh', 'drylow'];

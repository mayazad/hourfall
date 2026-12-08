// World map of Orrerra, the three Ward chapter maps, and the Wardens.
import { doc, P, Sh, L, Ci, El, R, G, f, INK, ridge, ridgePath, ridgeLine } from './svg';
import * as A from './parts';
import { RNG, hashStr } from '../systems/rng';
import { WARDS, wardById, type WardId } from '../data/wards';
import type { Tex } from './objects';
import { shade } from './wardArt';

export const MAP_W = 2000, MAP_H = 1400;
export const DIAL = { x: 1000, y: 690, r: 250 };

const tn = (fill: string, hi: string, sh: string, acc = '#D4A23F'): A.Tone => ({ fill, hi, sh, acc });

function region(id: WardId, x: number, y: number, rng: RNG): string {
  let s = '';
  switch (id) {
    case 'chimewind': {
      s += El(x, y + 40, 250, 120, '#E9C88A', null, 0, 0.9);
      for (let i = 0; i < 5; i++) s += P(`M${x - 230 + i * 100},${y + 90} q50,-70 100,0 Z`, '#E3B263', INK, 1.6);
      s += A.astrolabe(x - 110, y - 10, 60, tn('#B48FA8', '#D9B8C8', '#8D6E9E'));
      s += A.bellTower(x + 20, y + 70, 120, tn('#C8A27A', '#E2C08E', '#8E6E4E'), -6, true) + A.bellTower(x + 110, y + 80, 100, tn('#C8A27A', '#E2C08E', '#8E6E4E'), 8, true);
      s += A.reeds(x - 180, y + 100, 5, 50, tn('#B08A4E', '#D9B070', '#7A5A2E'), rng);
      break;
    }
    case 'marsh': {
      s += El(x, y + 30, 240, 130, '#9CB88A', null, 0, 0.9);
      s += El(x + 30, y + 60, 160, 50, '#5FBFA0', INK, 1.6, 0.8);
      s += A.springCoil(x - 150, y + 60, 110, tn('#D4A23F', '#F4D58E', '#9C7228'), false);
      s += A.tree(x - 70, y + 50, 120, tn('#3F8A5E', '#7CC08A', '#2F5E3E'), true, rng);
      s += A.stiltHouse(x + 60, y + 70, 1.1, tn('#9C7228', '#C4552B', '#6E5A40'), true, false) + A.stiltHouse(x + 150, y + 50, 0.8, tn('#9C7228', '#C4552B', '#6E5A40'), true, false);
      for (let i = 0; i < 4; i++) s += A.lilyGear(x - 20 + i * 40, y + 70 + (i % 2) * 14, 16, tn('#4FA46A', '#8EE08A', '#2F5E3E'), i % 2 === 0);
      break;
    }
    case 'drylow': {
      s += El(x, y + 20, 260, 120, '#F0E6D4', null, 0, 0.95);
      s += P(`M${x - 260},${y + 30} Q${x - 120},${y - 40} ${x + 40},${y + 10} T${x + 260},${y}`, 'none', '#BFAE90', 3, 0.8);
      s += A.whaleRibs(x - 80, y + 70, 160, 110, tn('#D9CBB0', '#F6EEDC', '#8E8470'));
      s += A.shellTower(x + 90, y + 70, 120, tn('#D9CBB0', '#F0E0D0', '#9E8A80'));
      s += A.lighthouseClock(x + 180, y + 60, 130, tn('#E2D4B6', '#F0E6D0', '#9E8A80'), true);
      break;
    }
    case 'pendulum': {
      s += El(x, y + 30, 230, 120, '#C8A88A', null, 0, 0.9);
      s += P(`M${x - 200},${y + 100} L${x - 120},${y - 60} L${x - 60},${y + 100} Z M${x + 40},${y + 100} L${x + 120},${y - 80} L${x + 200},${y + 100} Z`, '#A8846A', INK, 2);
      s += L(`M${x - 40},${y - 70} L${x - 10},${y + 30}`, INK, 2) + Ci(x - 10, y + 40, 16, '#8E8AA6', INK, 2) + L(`M${x + 40},${y - 70} L${x + 70},${y + 20}`, INK, 2) + Ci(x + 72, y + 30, 13, '#8E8AA6', INK, 2);
      break;
    }
    case 'stillfrost': {
      s += El(x, y + 30, 230, 120, '#DDE6F0', null, 0, 0.95);
      s += P(`M${x - 200},${y + 100} L${x - 110},${y - 70} L${x - 20},${y + 100} Z M${x - 40},${y + 100} L${x + 60},${y - 100} L${x + 170},${y + 100} Z`, '#C8D6E6', INK, 2);
      s += P(`M${x - 130},${y - 30} L${x - 110},${y - 70} L${x - 90},${y - 30} Z M${x + 35},${y - 50} L${x + 60},${y - 100} L${x + 85},${y - 50} Z`, '#FFFFFF', INK, 1.4);
      s += Ci(x + 140, y - 10, 28, '#F4F8FF', INK, 2) + L(`M${x + 140},${y - 10} L${x + 140},${y - 30} M${x + 140},${y - 10} L${x + 155},${y - 4}`, INK, 1.6);
      break;
    }
    case 'lantern': {
      s += El(x, y + 30, 220, 110, '#7E7898', null, 0, 0.9);
      s += P(`M${x - 120},${y + 90} Q${x - 120},${y - 70} ${x},${y - 80} Q${x + 120},${y - 70} ${x + 120},${y + 90} Z`, '#3E3A5A', INK, 2.2);
      for (let i = 0; i < 6; i++) s += P(`M${x - 80 + i * 30},${y + 80} l8,-26 l8,26 Z`, '#3FD6C9', INK, 1.2);
      s += Ci(x, y + 10, 50, '#3FD6C9', null, 0, 0.2);
      break;
    }
    case 'noon': {
      s += El(x, y + 30, 260, 110, '#F4F0F8', INK, 1.6, 0.95);
      s += El(x, y + 34, 200, 70, '#E9E6EE', null, 0);
      s += Ci(x, y - 60, 40, '#FFF0C0', INK, 1.6) + L(`M${x - 160},${y + 40} L${x + 160},${y + 40}`, '#BFB2CC', 1.6);
      s += P(`M${x - 30},${y + 30} L${x},${y - 30} L${x + 30},${y + 30} Z`, '#C8C0D8', INK, 1.6);
      break;
    }
  }
  return s;
}


// ---- world-map terrain: rivers, biome stamps between the Wards, sea decor ----
const inLand = (x: number, y: number) => ((x - 1000) / 820) ** 2 + ((y - 720) / 560) ** 2 < 0.9;
function nearestWard(x: number, y: number): WardId {
  let best: WardId = 'chimewind', bd = 1e9;
  for (const w of WARDS) { const d = (w.map.x - x) ** 2 + (w.map.y - y) ** 2; if (d < bd) { bd = d; best = w.id; } }
  return best;
}
function stamp(kind: string, x: number, y: number, k: number, rng: RNG): string {
  const ink = 1.5;
  switch (kind) {
    case 'hill': return P(`M${f(x - 34 * k)},${f(y)} Q${f(x)},${f(y - 36 * k)} ${f(x + 34 * k)},${f(y)}`, '#DCCB9E', INK, ink) + L(`M${f(x + 4 * k)},${f(y - 16 * k)} q10,6 16,16`, '#B8A274', 1.4);
    case 'tree': return L(`M${f(x)},${f(y)} L${f(x)},${f(y - 14 * k)}`, INK, ink) + Ci(x, y - 22 * k, 11 * k, rng.chance(0.5) ? '#7CB07A' : '#5F9A6A', INK, ink);
    case 'pine': return P(`M${f(x)},${f(y - 34 * k)} L${f(x + 13 * k)},${f(y)} L${f(x - 13 * k)},${f(y)} Z`, '#6F9C8A', INK, ink) + P(`M${f(x)},${f(y - 34 * k)} L${f(x + 5 * k)},${f(y - 22 * k)} L${f(x - 5 * k)},${f(y - 22 * k)} Z`, '#FFFFFF', null, 0);
    case 'dune': return L(`M${f(x - 26 * k)},${f(y)} q13,-12 26,0 t26,0`, '#B8925A', 2, 0.9) + L(`M${f(x - 12 * k)},${f(y + 10 * k)} q10,-8 20,0`, '#C9A56C', 1.6, 0.8);
    case 'rock': return El(x, y - 6 * k, 14 * k, 9 * k, '#CDBFA4', INK, ink);
    case 'peak': return P(`M${f(x - 40 * k)},${f(y)} L${f(x)},${f(y - 60 * k)} L${f(x + 40 * k)},${f(y)} Z`, '#BFA88E', INK, ink) + P(`M${f(x - 12 * k)},${f(y - 42 * k)} L${f(x)},${f(y - 60 * k)} L${f(x + 12 * k)},${f(y - 42 * k)} Z`, '#F4F0E8', INK, 1.1) + L(`M${f(x)},${f(y - 60 * k)} L${f(x + 10 * k)},${f(y)}`, '#9E866C', 1.2);
    case 'mushroom': return L(`M${f(x)},${f(y)} L${f(x)},${f(y - 12 * k)}`, INK, ink) + P(`M${f(x - 10 * k)},${f(y - 12 * k)} Q${f(x)},${f(y - 26 * k)} ${f(x + 10 * k)},${f(y - 12 * k)} Z`, '#3FD6C9', INK, ink) + Ci(x, y - 16 * k, 16 * k, '#3FD6C9', null, 0, 0.15);
    case 'reed': return L(`M${f(x)},${f(y)} q-3,-14 0,-26 M${f(x + 6)},${f(y)} q3,-12 1,-20`, '#6E8A5A', 1.6) + El(x, y - 27 * k, 2.6, 6, '#8A6A4A', null, 0);
    case 'village': {
      let o = '';
      for (let i = 0; i < 3; i++) { const hx = x + (i - 1) * 18 * k, hy = y + (i % 2) * 6 * k; o += R(hx - 7 * k, hy - 12 * k, 14 * k, 12 * k, '#EFE4C8', INK, 1.3) + P(`M${f(hx - 9 * k)},${f(hy - 12 * k)} L${f(hx)},${f(hy - 21 * k)} L${f(hx + 9 * k)},${f(hy - 12 * k)} Z`, '#C4552B', INK, 1.3); }
      return o;
    }
  }
  return '';
}
function terrain(rng: RNG): string {
  let s = '';
  // rivers of Glasswater running from the Dial to the sea
  const rivers = [
    'M760,700 C640,640 560,760 450,700 S330,610 250,640 S150,600 90,560',
    'M1170,880 C1220,960 1180,1040 1240,1110 S1260,1260 1230,1360',
    'M1240,580 C1340,520 1420,600 1520,560 S1700,520 1760,440 S1880,380 1960,330',
  ];
  for (const r of rivers) s += P(r, 'none', '#6FA3B0', 13, 0.9) + P(r, 'none', '#A9D3D8', 5, 0.95);
  s += `<path id="gwpath" d="M450,682 C560,742 640,622 760,682" fill="none" stroke="none"/>`;
  s += `<text font-family="Georgia,serif" font-size="24" font-style="italic" fill="#3F6E7A" opacity="0.85"><textPath href="#gwpath" startOffset="18%">Glasswater</textPath></text>`;
  const biome: Record<WardId, string[]> = {
    chimewind: ['dune', 'dune', 'rock', 'hill'], marsh: ['tree', 'tree', 'reed', 'tree'], drylow: ['dune', 'rock', 'rock', 'hill'],
    pendulum: ['peak', 'peak', 'rock', 'hill'], stillfrost: ['pine', 'pine', 'peak', 'pine'], lantern: ['mushroom', 'hill', 'hill', 'mushroom'], noon: ['dune', 'hill', 'rock', 'dune'],
  };
  const items: { y: number; svg: string }[] = [];
  let villages = 0;
  for (let i = 0; i < 520 && items.length < 230; i++) {
    const x = rng.range(160, 1860), y = rng.range(160, 1300);
    if (!inLand(x, y)) continue;
    if (Math.hypot(x - DIAL.x, y - DIAL.y) < DIAL.r + 90) continue;
    if (x < 520 && y < 210) continue;
    let blocked = false;
    for (const w of WARDS) if (((x - w.map.x) / 290) ** 2 + ((y - w.map.y - 20) / 190) ** 2 < 1) { blocked = true; break; }
    if (blocked) continue;
    const kinds = biome[nearestWard(x, y)];
    let kind = kinds[Math.floor(rng.range(0, kinds.length))];
    if (villages < 5 && rng.chance(0.04)) { kind = 'village'; villages++; }
    const k = rng.range(0.8, 1.25);
    // trees and pines come in little clumps
    const n = kind === 'tree' || kind === 'pine' ? 3 : 1;
    for (let j = 0; j < n; j++) items.push({ y: y + j * 6, svg: stamp(kind, x + j * 16 * k - (n - 1) * 8 * k, y + (j % 2) * 7, k, rng) });
  }
  items.sort((a, b) => a.y - b.y).forEach(it => { s += it.svg; });
  return s;
}
function seaDecor(): string {
  let s = '';
  const boat = (x: number, y: number, k: number) => P(`M${x - 26 * k},${y} L${x + 26 * k},${y} L${x + 16 * k},${y + 12 * k} L${x - 16 * k},${y + 12 * k} Z`, '#8E6E4E', INK, 1.6) + L(`M${x},${y} L${x},${y - 40 * k}`, INK, 1.6) + P(`M${x + 2 * k},${y - 38 * k} Q${x + 24 * k},${y - 22 * k} ${x + 2 * k},${y - 6 * k} Z`, '#F2E6CC', INK, 1.4) + L(`M${x - 34 * k},${y + 16 * k} q8,-5 16,0 t16,0 t16,0 t16,0`, '#7E9C90', 1.4);
  s += boat(70, 320, 1) + boat(1950, 300, 0.85) + boat(1650, 1360, 0.9);
  // a curious sea serpent of the Still Sea
  const sx = 110, sy = 1300;
  for (let i = 0; i < 3; i++) s += P(`M${sx + i * 46},${sy} q23,-40 46,0`, 'none', '#4F8F7E', 9) + P(`M${sx + i * 46},${sy} q23,-40 46,0`, 'none', INK, 1.4);
  s += Ci(sx - 4, sy - 12, 12, '#4F8F7E', INK, 1.6) + Ci(sx - 8, sy - 15, 2.4, INK, null, 0) + L(`M${sx + 138},${sy} q14,-4 20,-16`, INK, 1.6);
  s += L(`M${sx - 20},${sy + 14} q10,-6 20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0`, '#7E9C90', 1.4);
  s += `<text x="300" y="1378" font-family="Georgia,serif" font-size="30" font-style="italic" fill="#3F6E7A" opacity="0.8" letter-spacing="3">the Still Sea</text>`;
  s += `<text x="1860" y="80" font-family="Georgia,serif" font-size="26" font-style="italic" fill="#3F6E7A" opacity="0.8" text-anchor="middle" letter-spacing="2">Tideless Gulf</text>`;
  return s;
}

export function worldMap(): Tex {
  const rng = new RNG(42);
  let s = R(0, 0, MAP_W, MAP_H, '#E9DDBF', null, 0);
  // sea & coastline
  s += R(0, 0, MAP_W, MAP_H, '#B9D2C8', null, 0, 0, 0.55);
  const land = 'M140,420 Q120,200 380,140 Q640,60 900,110 Q1200,40 1500,120 Q1840,170 1880,440 Q1960,700 1860,980 Q1780,1260 1480,1300 Q1180,1360 900,1320 Q560,1340 320,1220 Q100,1080 120,800 Q60,620 140,420 Z';
  // coastal shallows: soft rings outside the shoreline
  s += P(land, 'none', '#A9C6BE', 90, 0.35) + P(land, 'none', '#9DBDB4', 46, 0.45);
  s += `<path d="${land}" fill="none" stroke="#7E9C90" stroke-width="64" stroke-dasharray="3 26" stroke-linecap="round" opacity="0.5"/>`;
  s += P(land, '#EADFC4', INK, 3);
  s += P(land, 'none', '#C9B48C', 14, 0.35);
  s += terrain(new RNG(7));
  for (let i = 0; i < 40; i++) {
    const x = rng.range(40, MAP_W - 40), y = rng.range(40, MAP_H - 40);
    if (x > 200 && x < 1800 && y > 160 && y < 1260) continue;
    s += L(`M${f(x)},${f(y)} q8,-6 16,0 t16,0`, '#7E9C90', 1.4, 0.7);
  }
  // Great Dial
  const { x, y, r } = DIAL;
  s += Ci(x, y, r + 40, '#E3D2AA', INK, 2.4);
  s += Ci(x, y, r, '#EFE4C8', INK, 2);
  s += Ci(x, y, r - 30, 'none', INK, 1.2);
  const num = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const r0 = i % 5 === 0 ? r - 26 : r - 12;
    s += L(`M${f(x + Math.cos(a) * r0)},${f(y + Math.sin(a) * r0)} L${f(x + Math.cos(a) * r)},${f(y + Math.sin(a) * r)}`, INK, i % 5 === 0 ? 2.4 : 1);
  }
  num.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    s += `<text x="${f(x + Math.cos(a) * (r - 58))}" y="${f(y + Math.sin(a) * (r - 58) + 10)}" font-family="Georgia,serif" font-size="30" text-anchor="middle" fill="${INK}">${n}</text>`;
  });
  s += A.gearWheel(x, y, 70, 16, tn('#D4A23F', '#F4D58E', '#9C7228'));
  s += P(`M${x},${y} L${x - 8},${y - 150} L${x},${y - 176} L${x + 8},${y - 150} Z`, '#2A2A3A', INK, 1.6);
  s += P(`M${x},${y} L${x + 100},${y + 40} L${x + 120},${y + 46} L${x + 96},${y + 30} Z`, '#2A2A3A', INK, 1.6);
  // the crack in the Twelfth
  s += L(`M${x - 6},${y - r - 40} L${x + 10},${y - r + 10} L${x - 4},${y - r + 40} L${x + 14},${y - r + 80}`, INK, 3);
  s += A.sandfallStream(x + 10, y - r + 40, y - r + 160, 16, '#E8B85A', '#FFE2A0');
  // paths around the Dial
  const order = WARDS.slice().sort((a, b) => a.order - b.order);
  for (let i = 0; i < order.length; i++) {
    const a = order[i].map, b = order[(i + 1) % order.length].map;
    const mx = (a.x + b.x) / 2 + (x - (a.x + b.x) / 2) * 0.25, my = (a.y + b.y) / 2 + (y - (a.y + b.y) / 2) * 0.25;
    s += P(`M${a.x},${a.y} Q${f(mx)},${f(my)} ${b.x},${b.y}`, 'none', '#8A6A4A', 5, 0.45);
    s += `<path d="M${a.x},${a.y} Q${f(mx)},${f(my)} ${b.x},${b.y}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  }
  for (const w of WARDS) s += region(w.id, w.map.x, w.map.y - 30, new RNG(hashStr(w.id)));
  // sea life, boats and names
  s += seaDecor();
  // compass + cartouche
  s += G(Ci(0, 0, 60, '#EFE4C8', INK, 2) + P('M0,-70 L12,0 L0,70 L-12,0 Z', '#C4552B', INK, 1.6) + P('M-70,0 L0,-12 L70,0 L0,12 Z', '#4F8F7E', INK, 1.6) + Ci(0, 0, 8, '#D4A23F', INK, 1.4), 'translate(1780,1240)');
  s += R(70, 60, 420, 110, '#F2E6CC', INK, 2.4, 12) + R(82, 72, 396, 86, 'none', INK, 1, 8);
  s += `<text x="280" y="128" font-family="Georgia,serif" font-size="46" text-anchor="middle" fill="${INK}" font-style="italic">Orrerra</text>`;
  return { w: MAP_W, h: MAP_H, svg: doc(MAP_W, MAP_H, s) };
}

export interface WardMapData { tex: Tex; nodes: [number, number][]; landmarks: { x: number; y: number; label: string }[]; start: [number, number] }
export const WMAP_W = 1800, WMAP_H = 1000;

const LANDMARKS: Record<string, string[]> = {
  chimewind: ['Edge of the dunes', 'Bell Road', 'The Toll Post', 'Glass Gate', 'Sand Wall Pass', 'Reed Grove', 'Buried Plaza', 'Dune Crest', 'The Long Stride', 'Silent Bells', 'Lantern Camp', 'Ring of Bells', "Bellhorn's Rest"],
  marsh: ['Reed Ferry', 'Frog Clock', 'Spring Steps', 'Lily Gears', 'Rusted Mill', 'Lantern Row', 'Sunken Market', 'Heron Pools', 'Firefly Wood', 'Still Water', 'Cog Ferry Camp', 'Spring Ring', "Heron's Nest"],
  drylow: ['Salt Gate', 'Whale Ribs', 'Shell Towers', 'Tide Marks', 'Coral Field', 'Stranded Ship', 'Half-Heard Cove', 'Lighthouse Steps', 'Pearl Beds', 'Deep Trench', 'Tidepool Camp', 'Ring of Shells', 'The Nautilus'],
};

/** Blend two #rrggbb colours. */
function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
}

/**
 * A Ward's chapter map. `tier` (0–4 = Hour-Stones / 3) restores the land as the player mends it:
 * 1 water trickles back, 2 life returns, 3 people come home, 4 the Ward is mended and celebrating.
 */
export function wardMap(id: WardId, tier = 0, mw = WMAP_W): WardMapData {
  // On screens wider than the chart, the land carries on to the sides and the route stays centred.
  mw = Math.max(WMAP_W, Math.round(mw));
  const dx = (mw - WMAP_W) / 2;
  const w = wardById(id);
  const p = w.sand, q = w.water;
  const rng = new RNG(hashStr('wm' + id));
  const heal = Math.min(1, tier / 4) * 0.35;   // gentle tint toward Water-Time colours
  const col = (k: keyof typeof p) => mix(p[k], q[k], heal);
  let s = R(0, 0, mw, WMAP_H, mix(shade(p.skyBot, 0.35), shade(q.skyBot, 0.35), heal), null, 0);
  // sky dressing per Ward
  if (id === 'chimewind') { for (let i = 0; i < 7; i++) s += L(`M${f(rng.range(0, mw - 200))},${f(rng.range(40, 170))} q60,-14 120,0 t120,0`, '#FFFFFF', 3, 0.55); }
  if (id === 'marsh') { s += A.cloud(300 + dx, 90, 220, '#F2EEE0', 0.8) + A.cloud(1250 + dx, 70, 260, '#F2EEE0', 0.8); }
  if (id === 'drylow') { for (let i = 0; i < 5; i++) s += L(`M0,${60 + i * 26} ${Array.from({ length: Math.ceil(mw / 100) }, (_, k) => `q50,${k % 2 ? 8 : -8} 100,0`).join(' ')}`, '#BFD8D8', 2, 0.5 - i * 0.07); }
  if (tier >= 2) s += A.birds(1500 + dx, 120, 5, rng) + A.birds(420 + dx, 90, 3, rng);
  // rolling terrain bands (more contrast front to back)
  const bandY: number[] = [];
  for (let i = 0; i < 4; i++) {
    const pts = ridge(mw, 220 + i * 210, 90, rng, [2, 3, 5], 24);
    bandY.push(220 + i * 210);
    const base = shade(i % 2 ? col('mid') : col('ground'), -0.06 * i - (id === 'drylow' ? 0.05 : 0));
    const y0 = 220 + i * 210;
    s += `<linearGradient id="band${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0 - 90}" x2="0" y2="${y0 + 230}"><stop offset="0" stop-color="${shade(base, 0.16)}"/><stop offset="0.55" stop-color="${base}"/><stop offset="1" stop-color="${shade(base, -0.2)}"/></linearGradient>`;
    s += P(ridgePath(pts, WMAP_H), `url(#band${i})`, INK, 2);
    s += L(ridgeLine(pts), i % 2 ? col('midHi') : col('groundHi'), 3, 0.6);
  }
  // hill shading: soft shadow under each ridge crest and hatch strokes on the slopes
  for (let i = 0; i < 4; i++) {
    const y0 = 220 + i * 210;
    for (let k = 0; k < 26; k++) {
      const x = rng.range(0, mw), y = y0 + rng.range(40, 170);
      s += L(`M${f(x)},${f(y)} l18,-10 M${f(x + 9)},${f(y + 6)} l18,-10 M${f(x + 18)},${f(y + 12)} l18,-10`, shade(p.ground, -0.35), 1.8, 0.5);
    }
  }
  // the Ward's own scenery scattered between the stops (kept off the path)
  const propAt: [number, number][] = [];
  for (let i = 0, n = Math.round(110 * mw / WMAP_W); i < n; i++) propAt.push([rng.range(30, mw - 30), rng.range(290, WMAP_H - 20)]);
  const propT = tn(shade(p.mid, -0.05), p.midHi, shade(p.mid, -0.3), p.accent);
  const props: string[] = [];
  propAt.forEach(([x, y], i) => {
    const sc = 0.45 + rng.range(0, 0.35);
    const k = i % 4;
    let o = '';
    if (id === 'chimewind') o = k === 0 ? A.reeds(0, 0, 4, 60, tn('#B08A4E', '#D9B070', '#7A5A2E'), rng, false) : k === 1 ? A.rock(0, 0, 70, 40, propT) : k === 2 ? A.bellTower(0, 0, 90, propT, rng.range(-8, 8), tier < 3) : A.brokenArch(0, 0, 90, 70, propT);
    else if (id === 'marsh') o = k === 0 ? A.tree(0, 0, 110, tn('#3F8A5E', '#7CC08A', '#2F5E3E'), tier >= 2, rng) : k === 1 ? A.reeds(0, 0, 5, 70, tn(tier >= 2 ? '#4F9A66' : '#857A4C', '#A99662', '#5E5030'), rng, false) : k === 2 ? El(0, -6, 50, 12, tier >= 1 ? q.ground : shade(p.ground, -0.15), INK, 1.6) : A.rock(0, 0, 60, 34, propT);
    else o = k === 0 ? A.coral(0, 0, 70, tier >= 2 ? '#F08A7A' : '#F4EEE2', rng) : k === 1 ? A.rock(0, 0, 70, 34, propT) : k === 2 ? A.whaleRibs(0, 0, 90, 60, tn(p.mid, '#F6EEDC', '#8E8470')) : A.shellTower(0, 0, 70, tn(p.mid, '#F0E0D0', '#9E8A80'));
    props.push(`<g data-x="${f(x)}" data-y="${f(y)}" transform="translate(${f(x)},${f(y)}) scale(${sc.toFixed(2)})">${o}</g>`);
  });
  // ward texture scattered over the land
  for (let i = 0, n = Math.round(70 * mw / WMAP_W); i < n; i++) {
    const x = rng.range(20, mw - 20), y = rng.range(260, WMAP_H - 20);
    if (id === 'chimewind') s += L(`M${f(x)},${f(y)} q14,-8 28,0 t28,0`, shade(p.ground, -0.25), 2, 0.45);
    else if (id === 'marsh') s += L(`M${f(x)},${f(y)} q-2,-12 0,-22 M${f(x + 5)},${f(y)} q3,-10 1,-16`, tier >= 2 ? '#4F8A5A' : '#7A6A4A', 1.6, 0.6);
    else { if (i % 3 === 0) s += P(`M${f(x)},${f(y - 8)} l3,6 7,1 -5,4 2,7 -7,-4 -7,4 2,-7 -5,-4 7,-1 Z`, '#E8A88A', INK, 1, 0.7); else s += El(x, y, 6, 3.5, '#E8DCC4', INK, 1, 0.6); }
  }
  // winding path through 13 points (start + 12 quests)
  const pts: [number, number][] = [];
  const dirs: number[] = [];
  for (let i = 0; i < 13; i++) {
    const row = Math.floor(i / 5), c = i % 5;
    const dir = row % 2 === 0 ? 1 : -1;
    const x = dir > 0 ? 200 + c * 340 : 1560 - c * 340;
    const yy = 230 + row * 290 + Math.sin(i * 1.7) * 40;
    pts.push([x + dx + rng.range(-30, 30), yy]); dirs.push(dir);
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    d += ` C${f(x0 + (x1 - x0) * 0.5)},${f(y0 - 60)} ${f(x1 - (x1 - x0) * 0.5)},${f(y1 + 60)} ${x1},${y1}`;
  }
  // place the scenery props that sit clear of the path and its stops
  for (const pr of props) {
    const m = /data-x="([0-9.-]+)" data-y="([0-9.-]+)"/.exec(pr)!; const x = +m[1], y = +m[2];
    let ok = true;
    for (let i = 0; i < pts.length && ok; i++) {
      const [px, py] = pts[i]; if (Math.hypot(px - x, py - y) < 150) ok = false;
      if (i > 0) { const [ax, ay] = pts[i - 1]; for (let u = 0.25; u < 1; u += 0.25) if (Math.hypot(ax + (px - ax) * u - x, ay + (py - ay) * u - y) < 90) ok = false; }
    }
    if (ok) s += pr;
  }
  // tier 1+: Glasswater trickles back along the low ground
  if (tier >= 1) {
    for (const by of [bandY[1] + 150, bandY[3] + 120]) {
      const rv = `M-20,${by} ${Array.from({ length: Math.ceil((mw + 40) / 210) }, (_, k) => `q100,${k % 2 ? 30 : -30} 210,0`).join(' ')}`;
      s += P(rv, 'none', q.ground, tier >= 3 ? 22 : 12, 0.85) + P(rv, 'none', shade(q.ground, 0.4), tier >= 3 ? 8 : 4, 0.9);
    }
  }
  s += P(d, 'none', shade(p.ground, -0.3), 26, 0.55);
  s += P(d, 'none', '#F2E6CC', 14);
  s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="3 10" stroke-linecap="round"/>`;
  // landmarks: always just ahead of each stop along the direction of travel
  const t = tn(col('mid'), col('midHi'), shade(col('mid'), -0.25), p.accent);
  const lmX = (i: number) => pts[i][0] + 95 * dirs[i];
  pts.forEach(([, y], i) => {
    const lx = lmX(i), ly = y - 30;
    if (id === 'chimewind') {
      if (i === 12) s += G(A.astrolabe(0, 0, 70, tn('#B48FA8', '#D9B8C8', '#8D6E9E')), `translate(${lx + 40},${ly - 40})`);
      else if (i % 3 === 0) s += A.bellTower(lx, ly + 60, 120, t, i % 2 ? 6 : -6, tier < 3, tier >= 3 ? '#C4552B' : undefined);
      else if (i % 3 === 1) s += A.reeds(lx, ly + 60, 6, 80, tn('#B08A4E', '#D9B070', '#7A5A2E'), rng);
      else s += A.rock(lx, ly + 60, 80, 50, tn(col('near'), col('nearHi'), shade(col('near'), -0.3)));
    } else if (id === 'marsh') {
      if (i % 3 === 0) s += A.stiltHouse(lx, ly + 60, 1.1, tn('#9C7A50', '#C4552B', '#6E5A40'), tier >= 3, tier < 2);
      else if (i % 3 === 1) s += A.tree(lx, ly + 60, 130, tn('#3F8A5E', '#7CC08A', '#2F5E3E'), tier >= 2, rng);
      else s += A.springCoil(lx, ly + 60, 90, tn('#D4A23F', '#F4D58E', '#9C7228'), tier < 2) + El(lx + 60, ly + 64, 60, 16, q.ground, INK, 1.6, 0.8);
    } else {
      if (i % 3 === 0) s += A.whaleRibs(lx, ly + 60, 110, 80, tn(col('mid'), '#F6EEDC', '#8E8470'));
      else if (i % 3 === 1) s += A.shellTower(lx, ly + 60, 100, tn(col('mid'), '#F0E0D0', '#9E8A80'));
      else s += A.coral(lx, ly + 60, 90, tier >= 2 ? '#F08A7A' : '#F4EEE2', rng);
    }
    // tier 2+: flowers and green tufts beside the path; tier 3+: people at home
    if (tier >= 2 && i > 0) for (let k = 0; k < 3; k++) { const fx = pts[i][0] + rng.range(-120, 120), fy = y + rng.range(40, 70); s += L(`M${f(fx)},${f(fy)} l0,-12`, '#3F7A4E', 1.6) + Ci(fx, fy - 14, 5, ['#E8B85A', '#F08A7A', '#C8C0E8'][k], INK, 1); }
    if (tier >= 3 && i > 0 && i % 2 === 0) s += A.person(lx + 40 * dirs[i], ly + 60, 0.9, ['#7A5A2E', '#4F5E8E', '#8E3E2E'][i % 3], i % 3);
  });
  // tier 4: the Ward is mended: bunting along the first stretch of the path, and the Warden's glow brightens
  if (tier >= 4) {
    for (let i = 0; i < 12; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 70;
      s += L(`M${x0},${y0 - 60} Q${mx},${my + 30} ${x1},${y1 - 60}`, INK, 1.2, 0.7);
      for (let k = 1; k < 6; k++) { const tt = k / 6; const bx = (1 - tt) ** 2 * x0 + 2 * (1 - tt) * tt * mx + tt * tt * x1, byy = (1 - tt) ** 2 * (y0 - 60) + 2 * (1 - tt) * tt * (my + 30) + tt * tt * (y1 - 60); s += P(`M${f(bx - 7)},${f(byy)} L${f(bx + 7)},${f(byy)} L${f(bx)},${f(byy + 14)} Z`, ['#C4552B', '#E8B85A', '#3FD6C9', '#7F77DD'][k % 4], INK, 1); }
    }
  }
  // Warden resting place glow
  const [ex, ey] = pts[12];
  s += Ci(ex, ey, 90, q.glow, null, 0, tier >= 4 ? 0.45 : 0.25);
  const nodes = pts.slice(1) as [number, number][];
  // labels sit a little further ahead than the landmark, just below the path
  const landmarks = pts.map(([x, y], i) => ({ x: x + 150 * dirs[i], y: y + 22, label: LANDMARKS[id][i] }));
  return { tex: { w: mw, h: WMAP_H, svg: doc(mw, WMAP_H, s) }, nodes, landmarks, start: pts[0] };
}

// ---------------- Wardens (facing right) ----------------
export const WARDEN_BACK: Record<string, [number, number][]> = {
  // walkable back profile in texture coords (texture bottom = ground)
  bellhorn: [[40, 330], [120, 230], [220, 150], [360, 104], [500, 112], [640, 160], [720, 214], [770, 260]],
  nautilus: [[60, 470], [120, 330], [220, 220], [340, 180], [460, 200], [560, 280], [620, 380]],
  heron: [],
};
export function wardenArt(): Record<string, Tex> {
  const o: Record<string, Tex> = {};
  const moss = '#6E9A5A';
  // Bellhorn: 900x460
  let s = '';
  const back = WARDEN_BACK.bellhorn;
  let d = `M${back[0][0]},${back[0][1]}`;
  for (let i = 1; i < back.length; i++) d += ` L${back[i][0]},${back[i][1]}`;
  d += ' Q820,250 840,300 Q860,350 800,350 L700,330 L200,330 Q120,340 40,330 Z';
  s += P(d, '#8E8478', INK, 3);
  s += Sh('M200,330 L700,330 L720,280 Q460,300 220,270 Z', '#5E564C', 0.6);
  for (let i = 0; i < 8; i++) s += El(140 + i * 80, 140 + Math.sin(i) * 30 + (i > 4 ? 60 : 0), 34, 12, moss, INK, 1.4, 0.9);
  s += A.bellTower(430, 120, 150, tn('#B9A68A', '#DCCCAE', '#7E6E58'), -4, true);
  // head + horns with bells
  s += P('M720,214 Q790,190 840,240 Q880,280 870,330 Q850,360 810,350 Q770,330 760,290 Z', '#7E7468', INK, 3);
  s += Ci(830, 262, 7, '#F4D58E', INK, 2);
  s += P('M800,212 Q760,140 800,110 Q840,90 860,130', 'none', INK, 12) + P('M800,212 Q760,140 800,110 Q840,90 860,130', 'none', '#D9CBB0', 8);
  s += P('M840,226 Q900,180 880,130', 'none', INK, 12) + P('M840,226 Q900,180 880,130', 'none', '#D9CBB0', 8);
  for (const [bx, by] of [[790, 150], [858, 136], [886, 160]]) s += P(`M${bx - 10},${by + 22} Q${bx - 10},${by} ${bx},${by - 2} Q${bx + 10},${by} ${bx + 10},${by + 22} Z`, '#D4A23F', INK, 1.8);
  o.bellhorn = { w: 900, h: 460, svg: doc(900, 460, s) };
  o.bellhorn_leg = { w: 90, h: 160, svg: doc(90, 160, P('M14,0 L76,0 L70,140 Q72,156 50,158 L22,158 Q10,156 18,140 Z', '#7E7468', INK, 3) + Sh('M50,0 L76,0 L70,140 L50,150 Z', '#5E564C', 0.5)) };
  // Mother Heron: 640x760
  s = '';
  s += P('M200,330 Q160,250 230,200 Q330,150 450,190 Q540,230 520,300 Q470,350 330,350 Q240,350 200,330 Z', '#B9C8B0', INK, 3);
  s += Sh('M330,350 Q470,350 520,300 Q500,260 450,250 Q400,320 330,350 Z', '#7E9078', 0.6);
  for (let i = 0; i < 6; i++) s += L(`M${250 + i * 40},${220 + (i % 2) * 20} q30,20 60,10`, INK, 1.6, 0.6);
  s += A.lilyGear(300, 260, 30, tn('#4FA46A', '#8EE08A', '#2F5E3E'), true);
  s += P('M470,200 Q540,120 520,60 Q510,30 540,20', 'none', INK, 16) + P('M470,200 Q540,120 520,60 Q510,30 540,20', 'none', '#B9C8B0', 11);
  s += P('M530,20 Q560,8 580,20 L640,40 L578,34 Q560,42 534,34 Z', '#D4A23F', INK, 2);
  s += Ci(552, 22, 4, INK, null, 0);
  for (let i = 0; i < 3; i++) s += Ci(590 + i * 14, 34, 3.5, '#F4D58E', INK, 1.2);
  o.heron = { w: 640, h: 380, svg: doc(640, 380, s) };
  o.heron_leg = { w: 50, h: 420, svg: doc(50, 420, A.springCoil(25, 400, 380, tn('#D4A23F', '#F4D58E', '#9C7228'), false) + P('M4,404 L46,404 L40,418 L10,418 Z', '#9C7228', INK, 2)) };
  // Nautilus Clock: 700x520 (shell only; tentacles separate)
  s = '';
  const nb = WARDEN_BACK.nautilus;
  d = `M${nb[0][0]},${nb[0][1]}`;
  for (let i = 1; i < nb.length; i++) d += ` L${nb[i][0]},${nb[i][1]}`;
  d += ' Q680,470 600,500 L80,500 Z';
  s += P(d, '#F0D6C0', INK, 3);
  for (let i = 0; i < 6; i++) s += P(`M${f(120 + i * 80)},500 Q${f(160 + i * 70)},${f(260 + i * 10)} ${f(300 + i * 40)},${f(190 + i * 12)}`, 'none', '#C99A80', 3, 0.8);
  s += Ci(360, 340, 110, '#F6EEDC', INK, 3) + Ci(360, 340, 96, 'none', INK, 1.4);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += L(`M${f(360 + Math.cos(a) * 84)},${f(340 + Math.sin(a) * 84)} L${f(360 + Math.cos(a) * 96)},${f(340 + Math.sin(a) * 96)}`, INK, 2.4); }
  s += P('M360,340 L354,260 L360,248 L366,260 Z', INK, null) + P('M360,340 L420,360 L430,366 L416,350 Z', INK, null) + Ci(360, 340, 8, '#D4A23F', INK, 1.6);
  o.nautilus = { w: 700, h: 520, svg: doc(700, 520, s) };
  o.nautilus_leg = { w: 60, h: 140, svg: doc(60, 140, P('M20,0 Q0,60 18,100 Q30,130 52,134 Q40,110 38,80 Q36,40 44,0 Z', '#E2A6B6', INK, 2.4) + Ci(30, 60, 4, '#F6D6E0', INK, 1) + Ci(32, 90, 4, '#F6D6E0', INK, 1)) };
  void rng0;
  return o;
}
const rng0 = 0;

/** The walking Wayhouse (hub) — small house on stilts. */
export function wayhouseArt(): Tex {
  let s = '';
  for (const [x0, x1] of [[52, 40], [88, 92], [128, 140]]) s += L(`M${x0},140 L${x1},196`, INK, 7) + L(`M${x0},140 L${x1},196`, '#8A6A4A', 4) + El(x1, 196, 9, 4, '#6B4630', INK, 1.6);
  s += R(36, 70, 120, 74, '#C9A27A', INK, 2.6, 6);
  s += Sh('M110,70 L156,70 L156,144 L110,144 Z', '#8E6E4E', 0.45);
  s += P('M26,74 L96,20 L166,74 Z', '#C4552B', INK, 2.6);
  s += R(120, 22, 16, 30, '#8A6A4A', INK, 2) + Ci(128, 12, 6, '#E9E6EE', null, 0, 0.7) + Ci(136, 2, 8, '#E9E6EE', null, 0, 0.5);
  s += R(52, 88, 26, 24, '#FFD98A', INK, 2, 3) + L('M65,88 L65,112 M52,100 L78,100', INK, 1.4);
  s += R(96, 96, 22, 48, '#6B4630', INK, 2, 3);
  s += A.gearWheel(150, 112, 14, 9, tn('#D4A23F', '#F4D58E', '#9C7228'));
  s += P('M96,44 m-8,0 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0', '#EFE4C8', INK, 1.6) + L('M96,44 L96,38 M96,44 L101,46', INK, 1.2);
  return { w: 190, h: 206, svg: doc(190, 206, s) };
}
export { Sh };

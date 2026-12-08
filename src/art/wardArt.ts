// Parallax layers for each Ward, in Sand-Time (ruined) and Water-Time (restored) versions.
import { doc, P, Sh, L, Ci, El, R, G, f, ridge, ridgePath, ridgeLine, yAt, wrap, INK, lin } from './svg';
import * as A from './parts';
import { RNG, hashStr } from '../systems/rng';
import { wardById, type WardId, type WardPalette } from '../data/wards';
import type { TimeState } from '../config';

export const LW = 1600;
export const LAYER_H = { far: 460, mid: 400, near: 230, ground: 210, life: 400 } as const;
export type LayerName = keyof typeof LAYER_H;

const tone = (p: WardPalette, k: 'far' | 'mid' | 'near' | 'ground'): A.Tone => ({
  fill: (p as any)[k], hi: (p as any)[k + 'Hi'] || p.groundHi, sh: k === 'ground' ? p.groundSh : shade((p as any)[k], -0.25), acc: p.accent, glow: p.glow,
});
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

export function wardLayer(id: WardId, st: TimeState, layer: LayerName): string {
  const w = wardById(id);
  const p = st === 'sand' ? w.sand : w.water;
  const rng = new RNG(hashStr(id + st + layer));
  const H = LAYER_H[layer];
  const fn = ({ chimewind: chime, marsh, drylow } as any)[id] as (l: LayerName, st: TimeState, p: WardPalette, rng: RNG, H: number) => string;
  if (layer === 'ground') return doc(800, H, ground(id, st, p, rng, H));
  return doc(LW, H, fn(layer, st, p, rng, H));
}

// ---------------- ground strips (tile 800 wide; walking line at y=40) ----------------
function ground(id: WardId, st: TimeState, p: WardPalette, rng: RNG, H: number): string {
  const top = 40;
  let s = R(0, top, 800, H - top, p.ground, null, 0);
  s += R(0, top + 70, 800, H - top - 70, shade(p.ground, -0.12), null, 0);
  s += R(0, top + 130, 800, H - 130, shade(p.ground, -0.22), null, 0);
  if (id === 'chimewind') {
    for (let i = 0; i < 26; i++) {
      const x = rng.range(0, 800), y = rng.range(top + 18, H - 10), ww = rng.range(30, 90);
      s += wrap(800, x, ww, xx => L(`M${f(xx - ww / 2)},${f(y)} q${f(ww / 4)},-5 ${f(ww / 2)},0 t${f(ww / 2)},0`, p.groundHi, 1.6, 0.8));
    }
    if (st === 'water') s += R(0, top + 96, 800, 24, '#3FD6C9', null, 0, 0, 0.55) + L(`M0,${top + 100} L800,${top + 100}`, '#A9F5EC', 2, 0.8);
  } else if (id === 'marsh') {
    for (let i = 0; i < 20; i++) {
      const x = rng.range(0, 800), y = rng.range(top + 20, H - 10);
      s += wrap(800, x, 20, xx => El(xx, y, rng.range(8, 18), 3, shade(p.ground, -0.3), null, 0, 0.6));
    }
    for (let i = 0; i < 30; i++) {
      const x = rng.range(0, 800);
      s += wrap(800, x, 6, xx => L(`M${f(xx)},${top + 2} l${f(rng.range(-3, 3))},${f(-rng.range(6, 14))}`, st === 'water' ? '#8EE08A' : '#6E6A44', 2));
    }
  } else {
    if (st === 'sand') {
      for (let i = 0; i < 16; i++) {
        const x = rng.range(0, 800), y = rng.range(top + 16, H - 20);
        s += wrap(800, x, 60, xx => L(`M${f(xx)},${f(y)} l${f(rng.range(10, 30))},${f(rng.range(-8, 8))} l${f(rng.range(10, 30))},${f(rng.range(-8, 8))} M${f(xx + 18)},${f(y)} l${f(rng.range(-6, 6))},${f(rng.range(10, 20))}`, shade(p.ground, -0.3), 1.4, 0.8));
      }
    } else {
      for (let i = 0; i < 22; i++) {
        const x = rng.range(0, 800), y = rng.range(top + 18, H - 10), ww = rng.range(30, 70);
        s += wrap(800, x, ww, xx => L(`M${f(xx - ww / 2)},${f(y)} q${f(ww / 4)},-4 ${f(ww / 2)},0 t${f(ww / 2)},0`, p.groundHi, 1.6, 0.7));
      }
    }
    for (let i = 0; i < 8; i++) {
      const x = rng.range(0, 800), y = rng.range(top + 30, H - 20);
      s += wrap(800, x, 10, xx => P(`M${f(xx)},${f(y)} q6,-8 12,0 q-6,4 -12,0 Z`, '#F3E2D8', INK, 1));
    }
  }
  s += P(`M0,${top} L800,${top} L800,${top + 10} L0,${top + 10} Z`, p.groundHi, null, 0);
  s += L(`M0,${top} L800,${top}`, INK, 3);
  return s;
}

// ---------------- Chimewind Dunes ----------------
function chime(layer: LayerName, st: TimeState, p: WardPalette, rng: RNG, H: number): string {
  let s = '';
  const t = tone(p, layer === 'life' ? 'mid' : (layer as any));
  if (layer === 'far') {
    const back = ridge(LW, H - 60, 120, rng, [2, 3, 5]);
    s += P(ridgePath(back, H), shade(p.far, 0.15), null, 0, 0.9);
    // giant machinery half-swallowed
    s += A.astrolabe(330, H - 150, 150, { ...t, fill: p.farHi });
    s += A.hourglassMonument(1060, H - 70, 300, { ...t, fill: p.far, hi: p.farHi }, st === 'sand' ? p.accent : '#3FD6C9');
    s += A.gearWheel(1420, H - 110, 90, 14, { ...t, fill: p.far, hi: p.farHi }, 0.3);
    if (st === 'water') s += A.cloud(250, 90, 260, '#E8F4F4', 0.55) + A.cloud(1250, 60, 300, '#E8F4F4', 0.5);
    else s += A.cloud(420, 110, 240, shade(p.skyBot, 0.2), 0.35) + A.cloud(1300, 80, 280, shade(p.skyBot, 0.2), 0.3);
    const front = ridge(LW, H - 10, 90, rng, [3, 4, 7]);
    s += P(ridgePath(front, H), p.far, INK, 2);
    s += L(ridgeLine(front), p.farHi, 3, 0.7);
  } else if (layer === 'mid') {
    const dune = ridge(LW, H - 20, 110, rng, [2, 4, 5]);
    const towers = [[130, 250, -6], [430, 170, 8], [1010, 300, -3], [1300, 200, 11]] as const;
    towers.forEach(([x, h, lean]) => {
      const y = yAt(dune, x) + 30;
      s += st === 'sand' ? A.bellTower(x, y, h, t, lean, true) : A.bellTower(x, y - 10, h + 20, t, lean * 0.3, false, '#C4552B');
    });
    s += A.brokenArch(720, yAt(dune, 720) + 40, 210, 210, t);
    s += A.rock(560, yAt(dune, 560) + 34, 90, 46, { fill: p.mid, hi: p.midHi, sh: shade(p.mid, -0.3) });
    if (st === 'water') s += A.birds(400, 70, 5, rng) + A.birds(1100, 110, 4, rng);
    s += P(ridgePath(dune, H), p.mid, INK, 2.4);
    s += L(ridgeLine(dune), p.midHi, 4, 0.8);
    for (let i = 0; i < 14; i++) {
      const x = rng.range(0, LW);
      s += wrap(LW, x, 40, xx => L(`M${f(xx - 30)},${f(yAt(dune, xx) + 30)} q15,-6 30,0 t30,0`, p.midHi, 1.4, 0.7));
    }
    if (st === 'water') s += P(`M0,${H - 26} L${LW},${H - 26} L${LW},${H} L0,${H} Z`, '#3FD6C9', null, 0, 0.6) + L(`M0,${H - 26} L${LW},${H - 26}`, '#A9F5EC', 2.4, 0.9);
  } else if (layer === 'near') {
    for (let i = 0; i < 9; i++) {
      const x = (i + 0.5) * (LW / 9) + rng.range(-40, 40);
      s += wrap(LW, x, 60, xx => A.reeds(xx, H, 7, rng.range(110, 170), { ...t, fill: st === 'sand' ? '#B08A4E' : '#5FA48A', hi: st === 'sand' ? '#D9B070' : '#9BD8B0' }, rng));
    }
    for (let i = 0; i < 4; i++) {
      const x = rng.range(0, LW);
      s += wrap(LW, x, 70, xx => A.rock(xx, H, rng.range(70, 120), rng.range(40, 70), { fill: p.near, hi: p.nearHi, sh: shade(p.near, -0.3) }));
    }
    const x = rng.range(200, 1400);
    s += L(`M${f(x)},${H} L${f(x)},${H - 150}`, INK, 4) + P(`M${f(x)},${H - 148} q40,8 70,-4 l-6,22 q-30,10 -64,2 Z`, st === 'sand' ? '#B9845A' : '#C4552B', INK, 1.6);
  } else if (layer === 'life') {
    for (let i = 0; i < 6; i++) s += A.reeds(rng.range(60, LW - 60), H - 10, 5, 70, { fill: '#6FAE7E', hi: '#A6DCA8', sh: '#3F6E4E', acc: '#F2D27A' }, rng, false);
    s += A.birds(500, 90, 6, rng) + A.birds(1200, 60, 5, rng);
    s += L(`M0,${H - 8} Q400,${H - 14} 800,${H - 8} T${LW},${H - 8}`, '#3FD6C9', 6, 0.55);
    s += A.person(560, H - 160, 1.2, INK, 1) + A.person(1250, H - 200, 1.1, INK, 2) + A.person(1290, H - 200, 0.9, INK, 0);
  }
  return s;
}

// ---------------- Mainspring Marsh ----------------
function marsh(layer: LayerName, st: TimeState, p: WardPalette, rng: RNG, H: number): string {
  let s = '';
  const t = tone(p, layer === 'life' ? 'mid' : (layer as any));
  const lush = st === 'water';
  if (layer === 'far') {
    s += A.cloud(300, 120, 520, shade(p.skyBot, 0.25), 0.45) + A.cloud(1200, 150, 600, shade(p.skyBot, 0.25), 0.4);
    const back = ridge(LW, H - 80, 150, rng, [2, 3, 4]);
    s += P(ridgePath(back, H), shade(p.far, 0.2), null, 0, 0.85);
    s += A.springCoil(300, H - 60, 260, t, !lush) + A.springCoil(1300, H - 70, 300, t, !lush);
    s += P(`M760,${H - 60} L760,${H - 320} L800,${H - 360} L840,${H - 320} L840,${H - 60} Z`, p.farHi, INK, 2.2) + Ci(800, H - 290, 24, '#EDE3CF', INK, 2) + L(`M800,${H - 290} L800,${H - 306} M800,${H - 290} L812,${H - 284}`, INK, 1.6);
    const front = ridge(LW, H - 20, 70, rng, [3, 5, 6]);
    s += P(ridgePath(front, H), p.far, INK, 2);
    s += R(0, H - 50, LW, 50, shade(p.skyBot, 0.3), null, 0, 0, 0.35);
  } else if (layer === 'mid') {
    const bank = ridge(LW, H - 40, 50, rng, [3, 4, 6]);
    [120, 470, 980, 1380].forEach((x, i) => { s += A.tree(x, yAt(bank, x) + 20, 220 + i * 20, { ...t, fill: lush ? '#3F8A5E' : '#6E6A44', hi: lush ? '#7CC08A' : '#8C8460' }, lush, rng); });
    [300, 760, 1180].forEach((x, i) => { s += A.stiltHouse(x, yAt(bank, x) + 30, 1.3 + (i % 2) * 0.3, { ...t, fill: lush ? '#9C7A50' : '#7A6A50', hi: lush ? '#C4552B' : '#6E5A40' }, lush, !lush); });
    s += P(ridgePath(bank, H), p.mid, INK, 2.4);
    s += L(ridgeLine(bank), p.midHi, 3.4, 0.8);
    s += R(0, H - 36, LW, 36, lush ? '#5FBFA0' : '#5E5638', null, 0, 0, lush ? 0.7 : 0.8);
    for (let i = 0; i < 6; i++) {
      const x = rng.range(0, LW);
      s += wrap(LW, x, 40, xx => A.lilyGear(xx, H - 22, rng.range(20, 34), { fill: lush ? '#4FA46A' : '#6E6A44', hi: lush ? '#8EE08A' : '#8C8460', sh: '#2F5E3E' }, lush));
    }
    if (lush) for (let i = 0; i < 24; i++) s += Ci(rng.range(0, LW), rng.range(40, H - 60), rng.range(2, 3.5), '#FFF2A0', null, 0, 0.9);
  } else if (layer === 'near') {
    for (let i = 0; i < 10; i++) {
      const x = (i + 0.5) * (LW / 10) + rng.range(-30, 30);
      s += wrap(LW, x, 50, xx => A.reeds(xx, H, 6, rng.range(120, 180), { fill: lush ? '#4F9A66' : '#7A7048', hi: lush ? '#9BD8B0' : '#A09060', sh: '#2F5E3E', acc: lush ? '#C4552B' : '#5E5030' }, rng, false));
    }
    for (let i = 0; i < 5; i++) {
      const x = rng.range(0, LW);
      s += wrap(LW, x, 30, xx => P(`M${f(xx - 14)},${H} L${f(xx - 4)},${H - 34} L${f(xx + 4)},${H - 34} L${f(xx + 12)},${H} Z`, '#E8DCC2', INK, 1.6) + El(xx, H - 38, 24, 12, lush ? '#C4552B' : '#8A6A4A', INK, 1.8));
    }
  } else if (layer === 'life') {
    for (let i = 0; i < 30; i++) s += Ci(rng.range(0, LW), rng.range(60, H - 80), rng.range(2, 3), '#FFF2A0', null, 0, 0.9);
    for (let i = 0; i < 5; i++) s += A.lilyGear(rng.range(60, LW - 60), H - 16, 22, { fill: '#4FA46A', hi: '#8EE08A', sh: '#2F5E3E' }, true);
    s += A.person(320, H - 120, 1.1, INK, 1) + A.person(1190, H - 130, 1, INK, 2) + A.person(1220, H - 130, 0.7, INK, 0);
  }
  return s;
}

// ---------------- Drylow Seabed ----------------
function drylow(layer: LayerName, st: TimeState, p: WardPalette, rng: RNG, H: number): string {
  let s = '';
  const t = tone(p, layer === 'life' ? 'mid' : (layer as any));
  const sea = st === 'water';
  if (layer === 'far') {
    if (sea) for (let i = 0; i < 7; i++) {
      const x = 120 + i * 230;
      s += P(`M${x},0 L${x + 60},0 L${x + 180},${H} L${x + 80},${H} Z`, '#C8F6FF', null, 0, 0.08);
    }
    const cliffs = ridge(LW, H - 90, 170, rng, [2, 3, 5]);
    s += P(ridgePath(cliffs, H), sea ? '#2A6A8E' : shade(p.far, 0.1), INK, 2);
    for (let i = 0; i < 10; i++) {
      const x = rng.range(0, LW);
      s += wrap(LW, x, 30, xx => L(`M${f(xx)},${f(yAt(cliffs, xx) + 10)} l${f(rng.range(-8, 8))},${f(rng.range(30, 80))}`, INK, 1.2, 0.5));
    }
    s += A.lighthouseClock(1180, yAt(cliffs, 1180) + 20, 230, { ...t, fill: p.farHi, hi: '#F0E6D0' }, true);
    s += L(`M0,${H - 60} L${LW},${H - 60}`, sea ? '#7FE8FF' : '#E2D4B6', 2, 0.5);
  } else if (layer === 'mid') {
    const floor = ridge(LW, H - 20, 40, rng, [2, 3, 5]);
    s += A.whaleRibs(420, yAt(floor, 420) + 20, 330, 230, { ...t, fill: p.mid, hi: sea ? '#CFE6E2' : '#F6EEDC', sh: '#8E8470' });
    s += A.shellTower(960, yAt(floor, 960) + 20, 250, { ...t, fill: p.mid, hi: sea ? '#F2C6D2' : '#F0E0D0', sh: '#9E8A80' });
    s += A.shellTower(1340, yAt(floor, 1340) + 20, 180, { ...t, fill: p.mid, hi: sea ? '#F6D6B6' : '#E8D8C0', sh: '#9E8A80' });
    // stranded ship-clock
    s += P(`M120,${H - 40} Q140,${H - 110} 260,${H - 120} L280,${H - 60} Z`, '#8A6A4A', INK, 2.2) + L(`M200,${H - 118} L190,${H - 230}`, INK, 4) + P(`M192,${H - 226} q40,30 6,80 Z`, sea ? '#E8F4F4' : '#D8C8B0', INK, 1.6);
    if (sea) {
      for (let i = 0; i < 7; i++) s += A.jellyfish(rng.range(60, LW - 60), rng.range(50, H - 160), rng.range(10, 18), '#F2B6E6', '#C8F6FF');
      for (let i = 0; i < 30; i++) s += Ci(rng.range(0, LW), rng.range(0, H - 40), rng.range(1.5, 4), 'none', '#C8F6FF', 1.2, 0.6);
    }
    s += P(ridgePath(floor, H), p.mid, INK, 2.4);
    s += L(ridgeLine(floor), p.midHi, 3, 0.8);
  } else if (layer === 'near') {
    for (let i = 0; i < 9; i++) {
      const x = (i + 0.5) * (LW / 9) + rng.range(-40, 40);
      const col = sea ? rng.pick(['#FF8A7A', '#F2B6E6', '#FFC86A', '#7FE8C8']) : rng.pick(['#F4EEE2', '#E2D8C8', '#D8CCBA']);
      s += wrap(LW, x, 70, xx => A.coral(xx, H, rng.range(110, 170), col, rng));
    }
    for (let i = 0; i < 8; i++) {
      const x = rng.range(0, LW);
      s += wrap(LW, x, 20, xx => P(`M${f(xx)},${H - 6} l6,-14 l6,14 l-6,-4 Z`, sea ? '#FFB46A' : '#E8D0B8', INK, 1.4));
    }
  } else if (layer === 'life') {
    for (let i = 0; i < 5; i++) s += A.coral(rng.range(80, LW - 80), H, 90, rng.pick(['#FF8A7A', '#FFC86A']), rng);
    s += A.birds(700, 80, 7, rng);
    s += A.person(860, H - 70, 1.2, INK, 1) + A.person(900, H - 70, 1, INK, 0);
    s += L(`M0,${H - 6} Q400,${H - 12} 800,${H - 6} T${LW},${H - 6}`, '#5FB8D6', 6, 0.5);
  }
  return s;
}

/** Simple sky ornaments: sun, two moons, stars. */
export function skyArt(): Record<string, { svg: string; w: number; h: number }> {
  const out: Record<string, { svg: string; w: number; h: number }> = {};
  out.sun = { w: 220, h: 220, svg: doc(220, 220, Ci(110, 110, 100, 'url(#sg)', null, 0) + Ci(110, 110, 46, '#FFF4D6', null, 0), `<radialGradient id="sg"><stop offset="0.35" stop-color="#FFF0C0" stop-opacity="0.9"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>`) };
  out.iri = { w: 140, h: 140, svg: doc(140, 140, Ci(70, 70, 66, '#F4F0F8', null, 0, 0.18) + Ci(70, 70, 46, '#F4F0F8', INK, 2) + Ci(58, 62, 9, '#DCD6E6', null, 0) + Ci(84, 82, 6, '#DCD6E6', null, 0) + Ci(80, 54, 4, '#DCD6E6', null, 0)) };
  out.vell = { w: 80, h: 80, svg: doc(80, 80, Ci(40, 40, 38, '#A9F5EC', null, 0, 0.2) + Ci(40, 40, 22, '#BFF2EC', INK, 1.8) + Ci(34, 36, 4, '#8ADAD0', null, 0)) };
  let st = '';
  const rng = new RNG(7);
  for (let i = 0; i < 90; i++) st += Ci(rng.range(0, 1280), rng.range(0, 360), rng.range(0.8, 2.2), '#FFFFFF', null, 0, rng.range(0.4, 1));
  out.stars = { w: 1280, h: 360, svg: doc(1280, 360, st) };
  out.cloud = { w: 400, h: 140, svg: doc(400, 140, A.cloud(200, 100, 360, '#FFFFFF', 1)) };
  return out;
}
export { lin, G, Sh, El };

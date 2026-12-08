// Scenery props that stand on the terrain behind the runner, in a dry (Sand-Time) and a living (Water-Time) version.
import { doc, P, L, Ci, El } from './svg';
import * as A from './parts';
import { RNG } from '../systems/rng';
import type { Tex } from './objects';
import type { WardId } from '../data/wards';

const T = (w: number, h: number, body: string): Tex => ({ w, h, svg: doc(w, h, body) });
/** A marsh lantern post: dark and cracked in Sand-Time, glowing in Water-Time. */
function lanternPost(lit: boolean): string {
  let s = P('M40,168 L48,168 L47,30 L41,30 Z', '#6E5A40', '#2A2A3A', 2) + P('M44,32 Q60,26 70,36', 'none', '#2A2A3A', 3);
  if (lit) s += Ci(68, 62, 26, '#F2D27A', null, 0, 0.35);
  s += P('M60,40 L76,40 L80,52 L78,78 L58,78 L56,52 Z', lit ? '#F4D58E' : '#8E7E5E', '#2A2A3A', 2) + P('M58,38 L78,38 L74,32 L62,32 Z', '#5E4A34', '#2A2A3A', 1.6);
  if (!lit) s += L('M62,50 L70,62 L66,72', '#2A2A3A', 1.2, 0.8);
  s += P('M32,168 L56,168 L54,160 L34,160 Z', '#5E4A34', '#2A2A3A', 1.6);
  return s;
}
const tn = (fill: string, hi: string, sh: string, acc = '#D4A23F'): A.Tone => ({ fill, hi, sh, acc });

/** Each entry: [width, height, sand svg body, water svg body]; ground line is the bottom edge. */
function defs(ward: WardId): [number, number, string, string][] {
  const r = () => new RNG(7);
  if (ward === 'chimewind') {
    const stone = tn('#C8A27A', '#E2C08E', '#8E6E4E');
    return [
      [140, 230, A.bellTower(70, 228, 200, stone, -7, true), A.bellTower(70, 228, 200, stone, -3, false, '#3FD6C9')],
      [200, 170, A.brokenArch(100, 168, 170, 150, stone), A.brokenArch(100, 168, 170, 150, tn('#B8A27A', '#D8C29A', '#7E6E4E')) + A.reeds(30, 168, 4, 60, tn('#4F8F6E', '#7FBF8E', '#2F5E4E'), r(), false)],
      [120, 70, A.rock(60, 68, 100, 54, tn('#B98A5A', '#D9AA6E', '#8E6438')), A.rock(60, 68, 100, 54, tn('#A89A6A', '#C8BA8A', '#7A6E48')) + A.reeds(90, 68, 3, 44, tn('#4F9A5A', '#7FCA7A', '#2F6E3E'), r(), false)],
      [110, 130, A.reeds(55, 128, 7, 110, tn('#B08A4E', '#D9B070', '#7A5A2E'), r(), true), A.reeds(55, 128, 7, 110, tn('#4F9A5A', '#8ED08A', '#2F6E3E'), r(), true)],
      [90, 170, P('M42,168 L50,168 L50,24 L42,24 Z', '#8E6E4E', '#2A2A3A', 2) + P('M50,30 C70,34 80,30 88,40 C78,48 66,46 50,52 Z', '#B9845A', '#2A2A3A', 1.8) + L('M46,60 L64,76', '#2A2A3A', 1.4) + Ci(66, 82, 7, '#D4A23F', '#2A2A3A', 1.6),
        P('M42,168 L50,168 L50,24 L42,24 Z', '#8E6E4E', '#2A2A3A', 2) + P('M50,30 C70,34 80,30 88,40 C78,48 66,46 50,52 Z', '#3FD6C9', '#2A2A3A', 1.8) + L('M46,60 L64,76', '#2A2A3A', 1.4) + Ci(66, 82, 7, '#F4D58E', '#2A2A3A', 1.6)],
    ];
  }
  if (ward === 'marsh') {
    return [
      [200, 230, A.tree(100, 228, 210, tn('#6E5A40', '#8E7A5A', '#4E3E2A'), false, r()), A.tree(100, 228, 210, tn('#3F8A5E', '#7CC08A', '#2F5E3E'), true, r())],
      [170, 190, A.stiltHouse(85, 188, 0.85, tn('#8C7A5A', '#9E6E4A', '#5E4E38'), false, true), A.stiltHouse(85, 188, 0.85, tn('#9C7228', '#C4552B', '#6E5A40'), true, false)],
      [90, 170, lanternPost(false), lanternPost(true)],
      [120, 120, A.reeds(60, 118, 8, 100, tn('#857A4C', '#A99662', '#5E5030'), r(), false), A.reeds(60, 118, 8, 100, tn('#4F9A66', '#8EC27A', '#2F6E4A'), r(), false)],
      [140, 60, El(70, 50, 66, 12, '#6E5A40', '#2A2A3A', 2) + A.rock(40, 52, 50, 26, tn('#857A4C', '#A99662', '#5E5030')), El(70, 50, 66, 12, '#5FBFA0', '#2A2A3A', 2) + A.lilyGear(50, 46, 16, tn('#4FA46A', '#8EE08A', '#2F5E3E'), true) + A.lilyGear(96, 50, 13, tn('#4FA46A', '#8EE08A', '#2F5E3E'), false)],
    ];
  }
  // drylow
  const bone = tn('#D9CBB0', '#F6EEDC', '#8E8470');
  return [
    [170, 130, A.whaleRibs(85, 128, 150, 110, bone), A.whaleRibs(85, 128, 150, 110, tn('#C8D8D0', '#E8F4EE', '#7E9890')) + A.coral(20, 128, 60, '#F08A7A', r())],
    [90, 170, A.shellTower(45, 168, 150, tn('#D9CBB0', '#F0E0D0', '#9E8A80')), A.shellTower(45, 168, 150, tn('#E8B8C8', '#F8D8E0', '#A87888'))],
    [120, 130, A.coral(60, 128, 110, '#F4EEE2', r()), A.coral(60, 128, 110, '#F08A7A', r())],
    [120, 60, A.rock(60, 58, 100, 44, tn('#CDBFA4', '#EDE3CF', '#9E9078')), A.rock(60, 58, 100, 44, tn('#3E7E7A', '#62A6A0', '#1E5A5A')) + A.coral(96, 58, 40, '#F2C46A', r())],
    [80, 50, P('M10,48 Q40,0 70,48 Z', '#F2E6D4', '#2A2A3A', 2) + L('M40,46 L40,14 M28,46 L34,18 M52,46 L46,18', '#2A2A3A', 1.2), P('M10,48 Q40,0 70,48 Z', '#F6C8C0', '#2A2A3A', 2) + L('M40,46 L40,14 M28,46 L34,18 M52,46 L46,18', '#2A2A3A', 1.2) + Ci(62, 20, 4, '#A9F5EC', null, 0, 0.8)],
  ];
}

export const DECOR_N = 5;
export function decorSet(ward: WardId): Record<string, Tex> {
  if (ward !== 'chimewind' && ward !== 'marsh' && ward !== 'drylow') return {};
  const out: Record<string, Tex> = {};
  defs(ward).forEach(([w, h, s, wa], i) => { out[`dec_${ward}_${i}_sand`] = T(w, h, s); out[`dec_${ward}_${i}_water`] = T(w, h, wa); });
  // sun rays (additive) and wind streaks for the sense of speed
  if (!out.rays) {
    let wedges = '';
    const rr = new RNG(11);
    for (let i = 0; i < 14; i++) {
      const a0 = (i / 14) * Math.PI * 2 + rr.range(-0.1, 0.1), w = rr.range(0.05, 0.14);
      const p = (a: number, r: number) => `${(450 + Math.cos(a) * r).toFixed(1)},${(450 + Math.sin(a) * r).toFixed(1)}`;
      wedges += `<path d="M450,450 L${p(a0 - w, 450)} L${p(a0 + w, 450)} Z" fill="url(#rg)" opacity="${rr.range(0.45, 1).toFixed(2)}"/>`;
    }
    out.rays = { w: 900, h: 900, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900"><defs><radialGradient id="rg" cx="450" cy="450" r="450" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0.9"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>${wedges}</svg>` };
    out.halo = { w: 512, h: 512, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs><radialGradient id="hg"><stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="0.25" stop-color="#fff" stop-opacity="0.5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="256" cy="256" r="256" fill="url(#hg)"/></svg>` };
    out.streak = { w: 160, h: 8, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="8" viewBox="0 0 160 8"><defs><linearGradient id="sg"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.7" stop-color="#fff" stop-opacity="0.9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect x="0" y="2.5" width="160" height="3" rx="1.5" fill="url(#sg)"/></svg>` };
  }
  // a small bird for flocks crossing the sky
  out.bird = T(30, 16, P('M2,10 Q8,2 15,9 Q22,2 28,10 Q22,6 15,13 Q8,6 2,10 Z', '#2A2A3A', null, 0));
  return out;
}

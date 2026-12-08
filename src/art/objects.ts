// Hazards, pickups, gates and UI icons.
import { doc, P, Sh, L, Ci, El, R, G, f, INK, lin, rad } from './svg';
import * as A from './parts';
import { RNG } from '../systems/rng';

export type Tex = { svg: string; w: number; h: number };
const T = (w: number, h: number, body: string, defs = ''): Tex => ({ w, h, svg: doc(w, h, body, defs) });

const brass = { fill: '#D4A23F', hi: '#F4D58E', sh: '#9C7228', acc: '#D4A23F' };
const stone = { fill: '#B9A68A', hi: '#DCCCAE', sh: '#7E6E58' };

export function objectArt(): Record<string, Tex> {
  const o: Record<string, Tex> = {};
  // --- Sand hazards ---
  o.gear = T(80, 80, A.gearWheel(40, 40, 30, 12, { fill: '#B5683A', hi: '#E0A06A', sh: '#7E4428' }));
  o.sandfall = T(90, 512, (() => {
    let b = P('M33,0 L57,0 Q60,250 66,500 L24,500 Q30,250 33,0 Z', 'url(#sfg)', null, 0);
    for (let i = 0; i < 5; i++) b += L(`M${36 + i * 4.5},0 Q${34 + i * 5.5},260 ${30 + i * 7},500`, '#FFF1C8', 1.6, 0.75);
    b += El(45, 500, 40, 11, '#E3B263', INK, 2, 0.9) + El(45, 497, 26, 6, '#FFE2A0', null, 0, 0.9);
    for (let i = 0; i < 6; i++) b += Ci(14 + i * 13, 486 - (i % 2) * 10, 3 + (i % 3), '#F2C77A', INK, 1);
    return b;
  })(), lin('sfg', [[0, '#E3B263', 0], [0.12, '#E3B263', 0.9], [1, '#D9A24E', 1]]));
  o.sandSource = T(150, 96, P('M8,40 Q20,8 70,6 Q128,6 144,34 Q150,56 126,70 L96,76 L84,94 L74,76 L60,90 L52,72 L22,68 Q2,60 8,40 Z', '#C8945C', INK, 2.6)
    + P('M14,38 Q30,14 72,12 Q122,12 136,34', 'none', '#E8B87C', 4, 0.9) + L('M70,14 L62,34 L76,46 L68,62 M100,20 L106,40 M36,30 L46,44', INK, 1.6, 0.7)
    + P('M60,72 L84,72 L74,92 Z', '#3A2A22', INK, 1.6));
  o.sandfallWarn = T(70, 40, Ci(20, 20, 5, '#F2C77A', INK, 1.4) + Ci(36, 28, 4, '#F2C77A', INK, 1.4) + Ci(50, 16, 4.5, '#F2C77A', INK, 1.4));
  o.sandwall = T(110, 330, (() => {
    let s = P('M8,330 L14,40 Q55,6 96,40 L102,330 Z', stone.fill, INK, 3);
    s += Sh('M58,330 L60,30 Q80,26 96,40 L102,330 Z', stone.sh, 0.45);
    for (let y = 70; y < 330; y += 44) s += L(`M14,${y} L100,${y - 4}`, INK, 1.4, 0.7);
    for (let y = 92; y < 330; y += 88) s += L(`M50,${y - 22} L52,${y + 22}`, INK, 1.2, 0.6);
    s += Ci(55, 120, 16, 'none', '#E8B85A', 3) + L('M55,108 L55,120 L64,126', '#E8B85A', 2.4);
    s += A.sandfallStream(55, 0, 60, 18, '#E3B263', '#FFE2A0');
    return s;
  })());
  o.crate = T(64, 64, R(4, 6, 56, 54, '#9A6E44', INK, 2.4, 4) + L('M4,6 L60,60 M60,6 L4,60', '#6E4A2E', 3) + A.gearWheel(32, 33, 12, 8, brass) + R(4, 6, 56, 10, '#B5844E', INK, 2, 3));
  o.tower = T(110, 360, A.bellTower(55, 356, 340, { fill: '#C8A27A', hi: '#E2C08E', sh: '#8E6E4E', acc: '#D4A23F' }, 0, true));
  o.reedBase = T(40, 200, A.reeds(20, 200, 3, 190, { fill: '#B08A4E', hi: '#D9B070', sh: '#7A5A2E', acc: '#D4A23F' }, new RNG(5)));
  o.reedWhip = T(200, 40, L('M6,20 Q90,4 194,18', INK, 7) + L('M6,20 Q90,4 194,18', '#C9A062', 4) + Ci(188, 18, 7, '#D4A23F', INK, 1.6) + Ci(150, 13, 5, '#D4A23F', INK, 1.4) + Ci(110, 11, 5, '#D4A23F', INK, 1.4));
  o.windlane = T(320, 130, (() => {
    let s = '';
    for (let i = 0; i < 5; i++) s += L(`M${10 + i * 18},${20 + i * 22} q60,-18 120,0 t120,0 q30,-10 50,4`, '#FFF6DE', 3, 0.75);
    return s;
  })());
  o.tollPost = T(60, 200, R(24, 30, 12, 170, '#6B4630', INK, 2.4, 2) + P('M6,30 L54,30 L50,40 L10,40 Z', '#8A5A34', INK, 2) + L('M30,40 L30,58', INK, 2));
  o.bell = T(60, 62, P('M8,52 Q8,12 30,8 Q52,12 52,52 Q30,58 8,52 Z', '#D4A23F', INK, 2.4) + Sh('M30,8 Q52,12 52,52 Q42,55 34,55 Q44,30 30,8 Z', '#9C7228', 0.5) + Ci(30, 56, 5, '#9C7228', INK, 1.6) + L('M14,30 Q30,24 46,30', INK, 1.2, 0.7) + Ci(22, 22, 3, '#F4D58E', null, 0));
  o.wave = T(90, 60, P('M4,58 Q20,10 45,6 Q70,10 86,58', 'none', '#FFE2A0', 6, 0.9) + P('M4,58 Q20,10 45,6 Q70,10 86,58', 'none', INK, 2));
  // --- Water hazards ---
  o.sluice = T(100, 330, R(4, 0, 16, 330, '#9C7228', INK, 2.4, 3) + R(80, 0, 16, 330, '#9C7228', INK, 2.4, 3) + R(0, 0, 100, 22, '#D4A23F', INK, 2.4, 3) + A.gearWheel(50, 11, 9, 8, brass));
  o.sluiceGate = T(64, 300, R(2, 0, 60, 300, '#4F8F7E', INK, 2.4, 3) + (() => { let s = ''; for (let y = 20; y < 300; y += 36) s += L(`M2,${y} L62,${y}`, '#2F5E52', 2); return s; })() + R(24, 270, 16, 20, '#D4A23F', INK, 1.6, 3));
  o.lily = T(130, 44, A.lilyGear(65, 22, 56, { fill: '#4FA46A', hi: '#8EE08A', sh: '#2F5E3E' }, true));
  o.debris = T(110, 50, P('M6,30 Q8,10 30,10 L96,12 Q108,22 98,40 L28,42 Q6,42 6,30 Z', '#8A6A4A', INK, 2.4) + El(96, 26, 9, 14, '#C49A6A', INK, 1.6) + L('M30,20 L80,22 M26,32 L70,33', '#5E4A34', 1.6) + L('M50,10 q4,-10 14,-12', '#4FA46A', 2.4));
  o.snapJaw = T(90, 70, P('M4,66 Q8,12 46,6 Q84,12 86,66 L70,58 L60,66 L48,56 L36,66 L24,56 L14,66 Z', '#3F8A5E', INK, 2.4) + Ci(46, 22, 5, '#F2D27A', INK, 1.4));
  // one lobe of the flytrap, hinge at the bottom centre; teeth on the inner (right) edge
  o.snapLobe = T(70, 150, P('M30,148 Q4,120 6,70 Q8,20 34,6 Q50,40 52,90 Q52,128 40,148 Z', '#3F8A5E', INK, 2.6)
    + P('M30,140 Q14,110 16,70 Q18,34 34,16', 'none', '#7CC08A', 4, 0.8) + P('M34,8 Q50,40 52,90 Q52,128 40,148 L36,140 Q44,110 44,86 Q42,50 30,22 Z', '#C4552B', null, 0, 0.85)
    + L('M36,14 l12,-6 M44,34 l14,-4 M50,58 l14,0 M52,84 l14,3 M50,110 l13,6 M45,132 l11,8', INK, 2.2) + L('M36,14 l12,-6 M44,34 l14,-4 M50,58 l14,0 M52,84 l14,3 M50,110 l13,6 M45,132 l11,8', '#F6EEDC', 1.2));
  o.snapRoot = T(110, 40, P('M10,38 Q30,10 55,8 Q80,10 100,38 Z', '#2F6E4A', INK, 2.2) + L('M20,36 q-10,-14 -16,-10 M90,36 q10,-14 16,-10', '#3F8A5E', 3) + El(55, 36, 50, 5, '#5E5030', null, 0, 0.6));
  o.spring = T(80, 64, A.springCoil(40, 62, 48, brass, false) + El(40, 14, 30, 7, '#C4552B', INK, 2));
  o.quag = T(280, 40, El(140, 22, 136, 16, '#5E5030', INK, 2.4) + El(110, 20, 14, 4, '#7A6A40', null, 0) + El(190, 24, 18, 5, '#7A6A40', null, 0) + Ci(70, 18, 3, '#8C7A4E', INK, 1) + Ci(220, 16, 4, '#8C7A4E', INK, 1));
  o.tidefall = T(440, 560, (() => {
    let s = P('M440,560 L440,120 Q380,10 260,40 Q160,70 120,180 Q90,280 30,330 Q10,350 0,560 Z', 'url(#tdg)', INK, 3);
    s += P('M440,180 Q380,90 280,110 Q190,140 160,240 Q140,320 80,380 L80,560 L440,560 Z', '#3FA6C6', null, 0, 0.8);
    s += P('M260,40 Q160,70 120,180 Q105,230 80,265 Q130,200 150,130 Q190,70 260,40 Z', '#E8FBFF', INK, 2);
    for (let i = 0; i < 9; i++) s += Ci(120 + i * 30, 46 + (i % 3) * 14, 6 + (i % 2) * 4, '#E8FBFF', INK, 1.2);
    s += L('M300,200 q40,-20 80,0 M260,300 q40,-20 80,0 M300,400 q40,-20 80,0', '#C8F6FF', 2.4, 0.7);
    for (let i = 0; i < 7; i++) s += Ci(40 + i * 22, 340 + (i % 3) * 18, 4 + (i % 2) * 3, '#E8FBFF', INK, 1);
    s += P('M0,560 Q60,520 120,540 Q200,500 280,530 Q360,505 440,530 L440,560 Z', '#E8FBFF', INK, 2, 0.95);
    return s;
  })(), lin('tdg', [[0, '#5FC6E0'], [0.5, '#2E86A8'], [1, '#1E5A7A']]));
  // floating ledges: a tileable middle and an end cap per Ward (sandstone, mossy boardwalk, coral shelf)
  const ledge = (id: string, top: string, body: string, dark: string, extra: (x0: number) => string) => {
    let m = R(0, 8, 128, 26, body, null, 0) + R(0, 8, 128, 7, top, null, 0) + L('M0,8 L128,8', INK, 2.6) + L('M0,34 L128,34', INK, 2.4);
    m += P('M0,34 L10,44 L22,36 L36,46 L50,36 L66,44 L80,36 L96,46 L110,36 L128,42 L128,34 Z', dark, INK, 1.8);
    m += extra(0);
    out[`ledgeMid_${id}`] = T(128, 52, m);
    let c = P('M32,8 Q4,8 4,20 Q4,34 22,38 L32,44 L32,8 Z', body, INK, 2.4) + P('M32,8 Q6,8 5,15 L32,15 Z', top, null, 0) + L('M32,8 Q4,8 4,20', INK, 2.6);
    out[`ledgeCap_${id}`] = T(34, 52, c);
  };
  const out = o;
  ledge('chimewind', '#F0C98A', '#D9A86A', '#A87A44', () => L('M42,15 L42,34 M96,15 L96,34', '#A87A44', 2) + L('M12,22 q8,-3 16,0 M60,26 q8,-3 16,0 M104,22 q8,-3 16,0', '#F6DCA8', 1.6, 0.8));
  ledge('marsh', '#B08E66', '#8E6E4E', '#5E4A34', () => L('M0,21 L128,21', '#5E4A34', 1.6) + L('M32,8 L32,34 M80,8 L80,34', '#5E4A34', 1.6) + P('M8,8 q6,-8 12,0 M56,8 q5,-7 10,0 M100,8 q7,-9 14,0', '#6FAE5E', INK, 1.4) + L('M20,34 l0,10 M70,34 l-2,12 M112,34 l1,9', '#6FAE5E', 2));
  ledge('drylow', '#FFF6E8', '#EADFCB', '#C9B79A', () => Ci(20, 22, 3, '#F08A7A', INK, 1) + Ci(64, 26, 2.4, '#F2C46A', INK, 1) + Ci(104, 20, 3.2, '#F08A7A', INK, 1) + L('M38,14 l6,12 M86,14 l-5,13', '#C9B79A', 1.6));
  o.crust = T(160, 34, P('M2,8 Q40,3 80,6 Q120,3 158,8 L156,24 Q120,30 80,27 Q40,30 4,24 Z', '#EEE4CE', INK, 2.2)
    + P('M6,9 Q44,5 80,8 Q118,5 154,9', 'none', '#FFFFFF', 3, 0.9)
    + L('M26,8 L34,17 L28,26 M34,17 L52,15 M78,7 L72,18 L86,26 M72,18 L60,20 M112,7 L118,16 L110,26 M118,16 L136,18', '#9E8A6A', 1.5, 0.9)
    + P('M34,17 L52,15 L46,24 L30,25 Z', '#D9CCB0', null, 0, 0.8) + P('M118,16 L136,18 L132,26 L112,26 Z', '#D9CCB0', null, 0, 0.8)
    + Ci(14, 15, 2, '#FFFFFF', null, 0) + Ci(96, 13, 2.4, '#FFFFFF', null, 0) + Ci(146, 15, 1.8, '#FFFFFF', null, 0));
  o.jelly = T(64, 90, A.jellyfish(32, 30, 20, '#F2B6E6', '#C8F6FF'));
  // --- Gaps (pit in Sand-Time, canal in Water-Time) ---
  o.pit = T(64, 240, R(0, 0, 64, 240, '#3A2A22', null, 0) + R(0, 0, 64, 18, '#5E4430', null, 0) + L('M8,30 L6,240 M26,24 L28,240 M46,34 L44,240', '#E3B263', 1.4, 0.5) + R(0, 0, 64, 4, '#2A2A3A', null, 0));
  o.canal = T(64, 240, R(0, 0, 64, 240, '#2E86A8', null, 0) + R(0, 0, 64, 10, '#7FE3DA', null, 0, 0, 0.9) + L('M4,40 q14,-6 28,0 t28,0 M10,90 q14,-6 28,0 t28,0 M2,150 q14,-6 28,0 t28,0', '#A9F5EC', 2, 0.7));
  // --- Pickups ---
  const shard = (cx: number, cy: number, k: number, c: string, hi: string) => {
    const pts = [[0, -14], [6, -4], [4, 10], [0, 14], [-5, 8], [-6, -5]].map(([x, y]) => `${f(cx + x * k)},${f(cy + y * k)}`);
    return Ci(cx, cy, 15 * k, c, null, 0, 0.25) + P('M' + pts.join(' L') + ' Z', c, INK, 1.6) + Sh(`M${f(cx)},${f(cy - 14 * k)} L${f(cx + 6 * k)},${f(cy - 4 * k)} L${f(cx + 4 * k)},${f(cy + 10 * k)} L${f(cx)},${f(cy + 14 * k)} Z`, '#1E8F88', 0.45) + L(`M${f(cx - 3 * k)},${f(cy - 7 * k)} L${f(cx - 3.5 * k)},${f(cy + 4 * k)}`, hi, 1.6);
  };
  o.wellS = T(40, 52, shard(20, 26, 1.25, '#3FD6C9', '#E2FFFA'));
  o.wellL = T(60, 78, shard(30, 39, 1.9, '#3FD6C9', '#E2FFFA'));
  o.mote = T(24, 24, Ci(12, 12, 10, '#FFE7A0', null, 0, 0.35) + P('M12,3 L15,10 L21,12 L15,14 L12,21 L9,14 L3,12 L9,10 Z', '#E8B85A', INK, 1.2));
  o.shell = T(44, 40, P('M4,34 Q2,8 22,4 Q40,6 40,24 Q38,36 22,36 Q10,36 12,22 Q14,14 22,14 Q30,16 28,24', '#F3E2D8', INK, 2) + P('M4,34 L22,36', 'none', INK, 2) + Ci(22, 20, 22, '#A9F5EC', null, 0, 0.18));
  o.still = T(48, 54, El(24, 48, 16, 5, '#8A6A4A', INK, 1.8) + Ci(24, 26, 19, 'rgba(233,230,238,0.85)', INK, 2) + P('M14,34 L18,24 L22,30 L28,18 L34,34 Z', '#C4552B', INK, 1.2) + Ci(18, 18, 3, '#FFFFFF', null, 0));
  o.pearl = T(28, 28, Ci(14, 14, 12, '#F4F0F8', null, 0, 0.3) + Ci(14, 14, 8, '#F4F0F8', INK, 1.6) + Ci(11, 11, 2.5, '#FFFFFF', null, 0));
  o.cog = T(28, 28, A.gearWheel(14, 14, 9, 8, brass));
  o.stone = T(40, 48, P('M8,44 L6,14 Q20,2 34,14 L32,44 Z', '#8E8AA6', INK, 2) + Ci(20, 26, 8, 'none', '#E8B85A', 2) + L('M20,20 L20,26 L25,29', '#E8B85A', 1.8));
  // --- Gates, lens, rings ---
  o.gate = T(240, 380, (() => {
    let s = P('M20,380 L20,150 Q20,30 120,24 Q220,30 220,150 L220,380 L196,380 L196,156 Q196,58 120,52 Q44,58 44,156 L44,380 Z', '#D4A23F', INK, 3);
    for (let i = 0; i < 12; i++) {
      const a = Math.PI + (i / 11) * Math.PI;
      s += L(`M${f(120 + Math.cos(a) * 82)},${f(150 + Math.sin(a) * 82)} L${f(120 + Math.cos(a) * 96)},${f(150 + Math.sin(a) * 96)}`, INK, 2.4);
    }
    s += Ci(120, 40, 14, '#F4D58E', INK, 2);
    return s;
  })());
  o.lens = T(320, 320, Ci(160, 160, 150, 'none', '#E2FFFA', 8, 0.85) + Ci(160, 160, 150, 'none', INK, 2) + Ci(160, 160, 141, 'none', '#D4A23F', 3, 0.9)
    + (() => { let t = ''; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; t += L(`M${f(160 + Math.cos(a) * 141)},${f(160 + Math.sin(a) * 141)} L${f(160 + Math.cos(a) * 130)},${f(160 + Math.sin(a) * 130)}`, '#D4A23F', 3); } return t; })()
    + P('M70,80 Q110,40 170,36', 'none', '#FFFFFF', 6, 0.5));
  o.ring = T(200, 200, Ci(100, 100, 92, 'none', '#FFFFFF', 6, 0.9));
  o.glow = T(128, 128, Ci(64, 64, 62, 'url(#gl)', null, 0), rad('gl', [[0, '#FFFFFF', 0.9], [1, '#FFFFFF', 0]]));
  o.dot = T(16, 16, Ci(8, 8, 7, '#FFFFFF', null, 0));
  o.grain = T(8, 8, Ci(4, 4, 3, '#E3B263', null, 0));
  o.bubble = T(16, 16, Ci(8, 8, 6, 'none', '#E2FFFA', 1.6));
  o.petal = T(20, 12, El(10, 6, 9, 5, '#F4B6C8', INK, 1));
  // --- UI icons ---
  o.icoFlip = T(96, 96, Ci(48, 48, 44, '#2A2A3A', null, 0, 0.55) + G(A.hourglassMonument(48, 76, 56, { fill: '#D4A23F', hi: '#F4D58E', sh: '#9C7228' }, '#3FD6C9'), 'rotate(-18 48 48)'));
  o.icoChime = T(96, 96, Ci(48, 48, 44, '#2A2A3A', null, 0, 0.55) + L('M40,20 L40,50 Q40,62 48,62 Q56,62 56,50 L56,20', '#D4A23F', 6) + L('M40,20 L40,50 Q40,62 48,62 Q56,62 56,50 L56,20', INK, 1.6) + L('M48,62 L48,84', '#D4A23F', 5) + Ci(48, 66, 5, '#F4D58E', INK, 1.4) + L('M26,34 q-6,10 0,20 M70,34 q6,10 0,20', '#E2FFFA', 2.4));
  o.icoPause = T(64, 64, Ci(32, 32, 28, '#2A2A3A', null, 0, 0.5) + R(22, 18, 7, 28, '#F2E6CC', null, 0, 2) + R(35, 18, 7, 28, '#F2E6CC', null, 0, 2));
  o.hudGlass = T(70, 100, R(8, 4, 54, 10, '#D4A23F', INK, 2, 3) + R(8, 86, 54, 10, '#D4A23F', INK, 2, 3) + L('M12,14 L12,86 M58,14 L58,86', '#9C7228', 3) + P('M14,14 Q14,40 33,50 Q14,60 14,86 L56,86 Q56,60 37,50 Q56,40 56,14 Z', 'rgba(234,246,242,0.25)', INK, 2));
  o.lock = T(48, 56, P('M12,26 L12,16 Q12,4 24,4 Q36,4 36,16 L36,26', 'none', INK, 4) + R(6, 24, 36, 28, '#D4A23F', INK, 2.4, 5) + Ci(24, 36, 4, INK, null, 0));
  o.markOn = T(30, 30, P('M15,2 L19,11 L29,12 L21,18 L24,28 L15,22 L6,28 L9,18 L1,12 L11,11 Z', '#F2B53A', INK, 1.8) + P('M15,8 L17,13 L22,13.5 L18,16.5 L19.5,21 L15,18.5 L10.5,21 L12,16.5 L8,13.5 L13,13 Z', '#FFE08A', null, 0));
  o.markOff = T(30, 30, P('M15,2 L19,11 L29,12 L21,18 L24,28 L15,22 L6,28 L9,18 L1,12 L11,11 Z', '#F6EEDA', '#5A5468', 1.4, 0.9));
  o.btnTeal = T(8, 8, R(0, 0, 8, 8, '#3FD6C9', null, 0));
  void lin;
  return o;
}

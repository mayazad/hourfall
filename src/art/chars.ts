// Character rig parts (side view, facing right). Drawn at 2x for crispness; used at 0.5 scale.
import { P, Sh, L, Ci, El, R, f, INK } from './svg';
import * as A from './parts';
import type { Tex } from './objects';

const T2 = (w: number, h: number, body: string): Tex => ({ w: w * 2, h: h * 2, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">${body}</svg>` });

export interface RigSpec {
  id: string; skin: string; skinSh: string; hair: string; top: string; topSh: string; topHi: string; leg: string; legSh: string; foot: string; wrap: string;
  sleeve: boolean; streamer: string; streamer2?: string; eye: string;
}
export const RIGS: Record<string, RigSpec> = {
  kairo: { id: 'kairo', skin: '#8E5B3E', skinSh: '#6A4130', hair: '#2A1E22', top: '#4F7F74', topSh: '#365A51', topHi: '#6E9D91', leg: '#B79868', legSh: '#8C7049', foot: '#6B4630', wrap: '#EADFC6', sleeve: true, streamer: '#C4552B', eye: '#5A3418' },
  sable: { id: 'sable', skin: '#C68E60', skinSh: '#9C6B44', hair: '#2E2440', top: '#4A4585', topSh: '#332F62', topHi: '#6560A6', leg: '#EEE0C0', legSh: '#C9B48C', foot: '#6B4630', wrap: '#C9A062', sleeve: false, streamer: '#E3AE48', streamer2: '#2E2440', eye: '#5C7A34' },
  brann: { id: 'brann', skin: '#B07A5A', skinSh: '#8A5A40', hair: '#A8A8B4', top: '#4F8F7E', topSh: '#356657', topHi: '#6EAE9A', leg: '#5E5446', legSh: '#3E362C', foot: '#3E2A1E', wrap: '#6B4630', sleeve: true, streamer: '#6B4630', eye: '#3A2A20' },
  moth: { id: 'moth', skin: '#F2E2C8', skinSh: '#D8C4A6', hair: '#F2D88A', top: '#F6EED8', topSh: '#D8CCAE', topHi: '#FFFFFF', leg: '#F6EED8', legSh: '#D8CCAE', foot: '#F2E2C8', wrap: '#E8B85A', sleeve: true, streamer: '#F6EED8', streamer2: '#E8B85A', eye: '#E8B85A' },
};

/** Origins (in 1x units) for each part texture: [ox, oy]. */
export const ORIGIN = {
  torso: [26, 60], head: [28, 58], arm: [8, 4], fore: [8, 4], thigh: [9, 4], shin: [9, 4],
};

function head(r: RigSpec): string {
  let s = '';
  const face = 'M20,22 C22,12 34,8 42,14 C46,18 46,24 46,28 L50,36 Q51,38 47,39 L47,43 Q46,48 40,50 L34,52 Q26,54 22,48 Z';
  if (r.id === 'kairo') {
    s += P(A_cloud(26, 26, 20, 18), r.hair, INK, 1.4);
    s += P(face, r.skin, INK, 1.6);
    s += P('M18,18 Q24,8 36,8 Q46,10 46,18 Q40,14 34,16 Q28,14 24,20 Z', r.hair, INK, 1.2);
    for (const [x, y] of [[18, 26], [22, 16], [30, 10], [14, 34]]) s += Ci(x, y, 1, '#E8B85A', null, 0);
    s += P('M24,15 Q34,9 44,13 L44,17 Q34,13 25,19 Z', '#6B4630', INK, 1);
    s += El(40, 13, 4, 6.5, '#B5683A', INK, 1.2, 1, -12) + El(42, 13, 1.8, 4.6, '#A8E3DA', INK, 0.8, 1, -12);
  } else if (r.id === 'sable') {
    s += P('M16,30 Q12,14 26,8 Q40,4 46,16 L44,22 Q36,14 26,18 Q20,24 22,40 Z', r.hair, INK, 1.4);
    s += P(face, r.skin, INK, 1.6);
    s += P('M20,22 Q22,8 36,8 Q46,10 47,20 Q42,16 34,18 Q30,24 26,24 Q24,28 20,30 Z', r.hair, INK, 1.2);
    s += P('M19,20 Q32,10 47,16 L46,19 Q32,14 20,23 Z', '#E3AE48', INK, 1);
    s += Ci(43, 16, 2.4, '#EFE8F2', INK, 0.8);
    s += L('M36,40 L40,39.5 M36.5,43 L40.5,42.5', '#E3AE48', 1.4);
    for (const [x, y] of [[42, 37], [44, 39], [41, 40]]) s += Ci(x, y, 0.5, '#8E5A38', null, 0);
  } else if (r.id === 'brann') {
    s += P(face, r.skin, INK, 1.6);
    s += P('M20,22 Q24,8 38,9 Q46,12 44,18 Q36,14 28,16 Q22,20 20,26 Z', r.hair, INK, 1.2);
    s += P('M30,40 Q38,40 47,43 Q48,54 40,60 Q32,62 26,56 Q24,48 30,40 Z', r.hair, INK, 1.2);
    s += L('M36,44 L44,46', INK, 1.4);
    s += L('M34,30 L42,31', INK, 2.2);
  } else {
    s += P('M18,40 Q8,22 22,10 Q34,2 46,12 L44,20 Q36,12 26,18 Q20,26 24,44 Z', r.hair, INK, 1.2, 0.95);
    s += P(face, r.skin, INK, 1.4, 0.92);
    s += P('M22,20 Q28,8 40,10 Q46,12 46,18 Q38,14 30,18 Z', r.hair, INK, 1, 0.95);
    for (const [x, y] of [[14, 30], [12, 40], [18, 50]]) s += Ci(x, y, 1.4, '#E8B85A', null, 0);
  }
  if (r.id !== 'moth') s += Sh('M22,30 Q26,46 34,52 Q26,54 22,48 Z', r.skinSh, 0.6);
  // eye, brow, mouth, ear
  s += El(39, 31, 3, 3.6, '#FBF6EA', null, 0) + Ci(40, 31, 2.3, r.eye, null, 0) + Ci(40.5, 31, 1.1, '#141414', null, 0) + Ci(41, 30, 0.7, '#FFFFFF', null, 0);
  s += L('M35,27.5 Q39,25.5 43,27', r.id === 'brann' ? r.hair : INK, 1.4);
  if (r.id !== 'brann') s += L('M42,44 Q44.5,45 46,43.5', INK, 1.2);
  s += El(26, 34, 3.4, 4.8, r.skin, INK, 1.2);
  s += El(42, 37, 3, 1.8, '#D9776A', null, 0, 0.35);
  return s;
}
function A_cloud(cx: number, cy: number, rx: number, ry: number): string {
  let d = '';
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * 0.55 + (i / n) * Math.PI * 1.55;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (i === 0) d += `M${f(x)},${f(y)}`;
    else {
      const am = Math.PI * 0.55 + ((i - 0.5) / n) * Math.PI * 1.55;
      d += ` Q${f(cx + Math.cos(am) * rx * 1.25)},${f(cy + Math.sin(am) * ry * 1.25)} ${f(x)},${f(y)}`;
    }
  }
  return d + ' Q30,44 22,46 Z';
}

function torso(r: RigSpec): string {
  let s = '';
  if (r.id === 'kairo') {
    s += P('M12,46 L8,64 L46,64 L42,46 Z', r.top, INK, 1.6);
    s += P('M12,60 L13,20 Q16,11 27,10 Q38,11 41,20 L42,60 Z', r.top, INK, 1.8);
    s += Sh('M32,11 Q38,12 41,20 L42,60 L34,60 Q36,30 32,11 Z', r.topSh, 0.6);
    s += R(6, 46, 14, 14, '#C9A062', INK, 1.2, 3);
    s += P('M12,49 L42,49 L42,54 L12,54 Z', '#6B4630', INK, 1);
    s += R(37, 54, 7, 10, '#EAF6F2', INK, 1) + R(36, 53, 9, 2, '#D4A23F', INK, 0.8) + R(36, 63, 9, 2, '#D4A23F', INK, 0.8) + P('M38,62 Q40.5,58 43,62 Z', '#E8B85A', null, 0);
    s += L('M38,18 L20,48', '#6B4630', 2.4);
    for (const y of [26, 34, 42]) s += Ci(40, y, 1.2, '#D4A23F', INK, 0.6);
    s += R(14, 30, 8, 8, '#DCC89C', INK, 0.9, 1);
  } else if (r.id === 'sable') {
    s += P('M14,60 L15,24 Q18,13 27,12 Q37,13 40,24 L41,60 Z', r.top, INK, 1.8);
    s += Sh('M32,13 Q37,14 40,24 L41,60 L34,60 Q36,30 32,13 Z', r.topSh, 0.6);
    s += L('M36,14 Q31,36 26,52', '#E3AE48', 1.6) + L('M15,24 Q18,16 22,14 M40,24 Q37,16 33,14', '#E3AE48', 1.4);
    s += P('M13,50 Q27,54 42,50 L43,60 Q27,64 12,60 Z', '#E3AE48', INK, 1.4);
    s += P('M20,14 Q27,8 34,14 Q30,22 27,22 Q24,22 20,14 Z', '#4F8F7E', INK, 1.2);
    s += Ci(24, 28, 3, 'none', '#E3AE48', 1.2);
  } else if (r.id === 'brann') {
    s += P('M8,60 L9,22 Q13,10 27,9 Q41,10 45,22 L46,60 Z', r.top, INK, 1.8);
    s += P('M22,18 L34,18 L44,60 L18,60 Z', '#6B4630', INK, 1.6);
    s += Sh('M34,18 L44,60 L36,60 Z', '#4A2F20', 0.6);
    s += L('M16,16 L38,40', '#5E4A34', 3) + R(14, 30, 6, 12, '#9A9AA6', INK, 0.9, 1);
  } else {
    s += P('M10,64 Q8,30 18,16 Q27,8 36,16 Q46,30 44,64 Z', r.top, INK, 1.4, 0.92);
    s += L('M10,64 Q27,58 44,64', '#E8B85A', 2.2);
    s += L('M16,30 Q22,40 18,58 M36,30 Q32,42 36,58', '#D8CCAE', 1.2);
  }
  return s;
}

function limb(r: RigSpec, kind: 'arm' | 'fore' | 'thigh' | 'shin'): string {
  if (kind === 'arm') {
    const c = r.sleeve ? r.top : r.skin;
    return P('M3,2 Q8,0 13,2 L12,26 Q8,28 4,26 Z', c, INK, 1.5) + (r.id === 'brann' ? '' : '');
  }
  if (kind === 'fore') {
    const c = r.id === 'brann' ? '#D4A23F' : r.sleeve ? r.top : r.skin;
    let s = P('M4,2 Q8,0 12,2 L11.5,22 Q8,24 4.5,22 Z', c, INK, 1.5);
    if (r.sleeve && r.id !== 'brann') s += R(3.5, 18, 9, 5, r.topHi, INK, 1, 1);
    if (r.id === 'sable') s += R(3.5, 12, 9, 8, r.wrap, INK, 1, 1);
    s += Ci(8, 26, 4.6, r.id === 'brann' ? '#D4A23F' : r.id === 'sable' ? '#6B4630' : r.id === 'kairo' ? r.wrap : r.skin, INK, 1.4);
    return s;
  }
  if (kind === 'thigh') return P('M2,2 Q9,-1 16,2 L15,28 Q9,30 3,28 Z', r.leg, INK, 1.5);
  let s = P('M3,2 Q9,0 15,2 L14,24 Q9,26 4,24 Z', r.id === 'kairo' ? r.wrap : r.id === 'sable' ? r.foot : r.leg, INK, 1.5);
  if (r.id === 'kairo') s += L('M4,8 L14,5 M4,14 L14,11 M4,20 L14,17', INK, 0.9, 0.7);
  if (r.id === 'sable') s += R(5, 4, 8, 12, '#D4A23F', INK, 1, 2);
  s += P('M4,24 L14,24 Q24,25 31,30 Q32,34 28,34 L4,34 Z', r.foot, INK, 1.5);
  return s;
}

export function rigArt(): Record<string, Tex> {
  const o: Record<string, Tex> = {};
  for (const r of Object.values(RIGS)) {
    o[`${r.id}_head`] = T2(64, 64, head(r));
    o[`${r.id}_torso`] = T2(52, 66, torso(r));
    o[`${r.id}_arm`] = T2(16, 30, limb(r, 'arm'));
    o[`${r.id}_fore`] = T2(16, 32, limb(r, 'fore'));
    o[`${r.id}_thigh`] = T2(18, 32, limb(r, 'thigh'));
    o[`${r.id}_shin`] = T2(34, 36, limb(r, 'shin'));
  }
  // props
  let d = '';
  for (const dx of [-7, 7]) d += P(`M${12 + dx - 2},52 L${12 + dx - 2},6 Q${12 + dx},2 ${12 + dx + 2},6 L${12 + dx + 2},52 Z`, '#D4A23F', INK, 1.2);
  d += P('M3,50 Q3,64 12,65 Q21,64 21,50 L17,50 Q17,59 12,59 Q7,59 7,50 Z', '#D4A23F', INK, 1.2);
  d += P('M10,64 L10,172 L12,180 L14,172 L14,64 Z', '#D4A23F', INK, 1.2) + R(9, 112, 6, 22, '#6B4630', INK, 1, 1) + Ci(12, 66, 4, '#F4D58E', INK, 1);
  d += L('M15,70 Q19,76 19,82', INK, 0.8) + P('M19,82 L22,88 L19,96 L16,88 Z', '#3FD6C9', INK, 0.9);
  o.prop_diapason = T2(24, 184, d);
  let b = P('M22,2 L36,30 L30,34 Q38,80 38,118 Q38,140 32,150 L12,150 Q6,140 6,118 Q6,80 14,34 L8,30 Z', '#D4A23F', INK, 1.4);
  b += P('M22,10 L31,30 L26,34 Q33,80 33,118 Q33,138 28,146 L16,146 Q11,138 11,118 Q11,80 18,34 L13,30 Z', '#8E5C36', INK, 0.9);
  b += R(20.5, 40, 3, 100, '#3FD6C9', null, 0) + R(7, 84, 30, 6, '#6B4630', INK, 0.9, 2) + R(7, 116, 30, 6, '#6B4630', INK, 0.9, 2);
  b += Ci(22, 156, 14, '#D4A23F', INK, 1.4) + Ci(22, 156, 5, '#3FD6C9', INK, 1);
  o.prop_board = T2(44, 172, b);
  o.prop_wrench = T2(30, 70, P('M12,68 L12,20 L6,14 L6,4 L11,4 L11,12 L19,12 L19,4 L24,4 L24,14 L18,20 L18,68 Z', '#9A9AA6', INK, 1.4));
  o.bead = T2(8, 8, Ci(4, 4, 3, '#D4A23F', INK, 0.9));
  void A;
  return o;
}

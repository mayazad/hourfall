// Reusable scenery pieces: clockwork swallowed by nature.
import { P, Sh, L, Ci, El, R, G, f, INK } from './svg';
import { RNG } from '../systems/rng';

export interface Tone { fill: string; hi: string; sh: string; acc?: string; glow?: string }

export function bellTower(x: number, base: number, h: number, t: Tone, lean = 0, ruined = false, bannerCol?: string): string {
  const w = h * 0.22;
  let s = '';
  const top = base - h;
  s += P(`M${f(x - w / 2)},${base} L${f(x - w / 2 + 3)},${f(top + w * 0.6)} L${f(x + w / 2 - 3)},${f(top + w * 0.6)} L${f(x + w / 2)},${base} Z`, t.fill, INK, 2.4);
  s += Sh(`M${f(x + w * 0.1)},${base} L${f(x + w * 0.12)},${f(top + w * 0.6)} L${f(x + w / 2 - 3)},${f(top + w * 0.6)} L${f(x + w / 2)},${base} Z`, t.sh, 0.5);
  for (let i = 0; i < 3; i++) {
    const wy = top + w * 0.9 + i * (h * 0.22);
    if (wy > base - 20) break;
    s += P(`M${f(x - w * 0.14)},${f(wy + w * 0.36)} L${f(x - w * 0.14)},${f(wy + w * 0.1)} Q${f(x)},${f(wy - w * 0.08)} ${f(x + w * 0.14)},${f(wy + w * 0.1)} L${f(x + w * 0.14)},${f(wy + w * 0.36)} Z`, INK, null, 0, 0.75);
  }
  // belfry + bell
  const by = top + w * 0.15;
  s += P(`M${f(x - w * 0.62)},${f(top + w * 0.62)} L${f(x - w * 0.5)},${f(by)} Q${f(x)},${f(top - w * 0.55)} ${f(x + w * 0.5)},${f(by)} L${f(x + w * 0.62)},${f(top + w * 0.62)} Z`, t.hi, INK, 2.2);
  s += P(`M${f(x - w * 0.22)},${f(by + w * 0.4)} Q${f(x - w * 0.2)},${f(by - w * 0.05)} ${f(x)},${f(by - w * 0.07)} Q${f(x + w * 0.2)},${f(by - w * 0.05)} ${f(x + w * 0.22)},${f(by + w * 0.4)} Z`, t.acc || '#D4A23F', INK, 1.8);
  s += L(`M${f(x)},${f(top - w * 0.55)} L${f(x)},${f(top - w * 0.95)}`, INK, 2);
  if (bannerCol) {
    s += P(`M${f(x + w * 0.5)},${f(top + w)} q${f(w * 0.9)},${f(w * 0.25)} ${f(w * 1.6)},${f(w * 0.05)} l${f(-w * 0.2)},${f(w * 0.5)} q${f(-w * 0.7)},${f(w * 0.2)} ${f(-w * 1.4)},${f(-w * 0.05)} Z`, bannerCol, INK, 1.6);
  }
  if (ruined) s += P(`M${f(x - w * 0.62)},${f(top + w * 0.62)} l${f(w * 0.3)},${f(-w * 0.25)} l${f(w * 0.25)},${f(w * 0.2)} l${f(w * 0.3)},${f(-w * 0.3)}`, 'none', INK, 2);
  return lean ? G(s, `rotate(${lean} ${f(x)} ${base})`) : s;
}

export function astrolabe(x: number, y: number, r: number, t: Tone): string {
  let s = '';
  s += Ci(x, y, r, 'none', t.sh, r * 0.09);
  s += Ci(x, y, r, 'none', INK, 2.2);
  s += Ci(x, y, r * 0.86, 'none', INK, 1.4);
  s += El(x, y, r, r * 0.34, 'none', t.hi, r * 0.05, 1, -22);
  s += El(x, y, r, r * 0.34, 'none', INK, 1.6, 1, -22);
  s += El(x, y, r * 0.34, r, 'none', t.fill, r * 0.045, 1, 18);
  s += El(x, y, r * 0.34, r, 'none', INK, 1.4, 1, 18);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r0 = r * (i % 2 ? 0.9 : 0.86);
    s += L(`M${f(x + Math.cos(a) * r0)},${f(y + Math.sin(a) * r0)} L${f(x + Math.cos(a) * r)},${f(y + Math.sin(a) * r)}`, INK, 1.2, 0.8);
  }
  s += Ci(x, y, r * 0.08, t.acc || '#D4A23F', INK, 1.6);
  return s;
}

export function hourglassMonument(x: number, base: number, h: number, t: Tone, sandCol: string): string {
  // A great standing sandglass: carved caps, two sturdy turned posts, tinted glass with a highlight, sand pouring through.
  const w = h * 0.42, top = base - h, capH = Math.max(4, h * 0.075), post = Math.max(2.5, h * 0.045);
  const sw = Math.max(1.4, h * 0.008);
  const id = `hg${Math.round(x)}_${Math.round(h)}`;
  const gTop = top + capH, gBot = base - capH, mid = top + h * 0.5;
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="0.35" stop-color="#DFF4F0" stop-opacity="0.32"/><stop offset="1" stop-color="#9FC8C4" stop-opacity="0.45"/></linearGradient>`;
  const glass = `M${f(x - w * 0.46)},${f(gTop)} Q${f(x - w * 0.48)},${f(top + h * 0.36)} ${f(x - w * 0.07)},${f(mid)} Q${f(x - w * 0.48)},${f(top + h * 0.64)} ${f(x - w * 0.46)},${f(gBot)} L${f(x + w * 0.46)},${f(gBot)} Q${f(x + w * 0.48)},${f(top + h * 0.64)} ${f(x + w * 0.07)},${f(mid)} Q${f(x + w * 0.48)},${f(top + h * 0.36)} ${f(x + w * 0.46)},${f(gTop)} Z`;
  s += P(glass, `url(#${id})`, null);
  // sand: what is left in the top bulb, the stream, and the heap below
  s += P(`M${f(x - w * 0.3)},${f(top + h * 0.33)} Q${f(x)},${f(top + h * 0.37)} ${f(x + w * 0.3)},${f(top + h * 0.33)} Q${f(x + w * 0.2)},${f(top + h * 0.44)} ${f(x + w * 0.05)},${f(mid - h * 0.01)} L${f(x - w * 0.05)},${f(mid - h * 0.01)} Q${f(x - w * 0.2)},${f(top + h * 0.44)} ${f(x - w * 0.3)},${f(top + h * 0.33)} Z`, sandCol, null);
  s += L(`M${f(x)},${f(mid)} L${f(x)},${f(gBot - h * 0.16)}`, sandCol, Math.max(1.5, h * 0.012));
  s += P(`M${f(x - w * 0.44)},${f(gBot)} Q${f(x - w * 0.2)},${f(gBot - h * 0.06)} ${f(x)},${f(gBot - h * 0.17)} Q${f(x + w * 0.2)},${f(gBot - h * 0.06)} ${f(x + w * 0.44)},${f(gBot)} Z`, sandCol, null);
  s += P(glass, 'none', INK, sw * 1.4);
  s += P(`M${f(x - w * 0.36)},${f(gTop + h * 0.04)} Q${f(x - w * 0.36)},${f(top + h * 0.3)} ${f(x - w * 0.14)},${f(top + h * 0.42)}`, 'none', '#FFFFFF', Math.max(1.5, h * 0.014), 0.7);
  // posts: thick turned wood/brass with a lit edge and a bead in the middle
  for (const dx of [-0.6, 0.6]) {
    const px = x + w * dx;
    s += R(px - post / 2, gTop, post, gBot - gTop, t.fill, INK, sw);
    s += L(`M${f(px - post * 0.18)},${f(gTop + 2)} L${f(px - post * 0.18)},${f(gBot - 2)}`, t.hi, Math.max(1, post * 0.28), 0.8);
    s += El(px, mid, post * 0.9, post * 0.55, t.hi, INK, sw);
  }
  // caps with a moulding line and a small finial on top
  for (const [cy, up] of [[top, true], [base - capH, false]] as [number, boolean][]) {
    s += R(x - w * 0.72, cy, w * 1.44, capH, t.hi, INK, sw * 1.2, capH * 0.3);
    s += L(`M${f(x - w * 0.68)},${f(cy + (up ? capH * 0.68 : capH * 0.32))} L${f(x + w * 0.68)},${f(cy + (up ? capH * 0.68 : capH * 0.32))}`, t.sh, Math.max(1, sw * 0.8), 0.8);
  }
  s += P(`M${f(x - w * 0.12)},${f(top)} Q${f(x)},${f(top - h * 0.07)} ${f(x + w * 0.12)},${f(top)} Z`, t.hi, INK, sw);
  s += Ci(x, top - h * 0.075, Math.max(2, h * 0.018), t.fill, INK, sw);
  return s;
}

export function gearWheel(x: number, y: number, r: number, teeth: number, t: Tone, rot = 0): string {
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a0 = ((i - 0.25) / teeth) * Math.PI * 2 + rot, a1 = ((i + 0.25) / teeth) * Math.PI * 2 + rot;
    const a2 = ((i + 0.5) / teeth) * Math.PI * 2 + rot;
    const ro = r * 1.16;
    d += `${i === 0 ? 'M' : 'L'}${f(x + Math.cos(a0) * ro)},${f(y + Math.sin(a0) * ro)} L${f(x + Math.cos(a1) * ro)},${f(y + Math.sin(a1) * ro)} L${f(x + Math.cos(a1) * r)},${f(y + Math.sin(a1) * r)} L${f(x + Math.cos(a2) * r)},${f(y + Math.sin(a2) * r)} `;
  }
  let s = P(d + 'Z', t.fill, INK, 2.2);
  s += Sh(`M${f(x + r * 0.2)},${f(y - r)} A${f(r)},${f(r)} 0 0 1 ${f(x + r * 0.3)},${f(y + r * 0.95)} A${f(r * 0.8)},${f(r * 0.8)} 0 0 0 ${f(x + r * 0.2)},${f(y - r)} Z`, t.sh, 0.5);
  s += Ci(x, y, r * 0.55, 'none', INK, 1.6);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + rot;
    s += L(`M${f(x + Math.cos(a) * r * 0.18)},${f(y + Math.sin(a) * r * 0.18)} L${f(x + Math.cos(a) * r * 0.55)},${f(y + Math.sin(a) * r * 0.55)}`, INK, 2);
  }
  s += Ci(x, y, r * 0.18, t.hi, INK, 1.6);
  return s;
}

export function reeds(x: number, base: number, n: number, h: number, t: Tone, rng: RNG, bells = true): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    const dx = (i - n / 2) * (h * 0.09) + rng.range(-3, 3);
    const hh = h * rng.range(0.7, 1.05);
    const bend = rng.range(-h * 0.12, h * 0.18);
    s += L(`M${f(x + dx)},${base} Q${f(x + dx + bend * 0.3)},${f(base - hh * 0.6)} ${f(x + dx + bend)},${f(base - hh)}`, INK, 3.2);
    s += L(`M${f(x + dx)},${base} Q${f(x + dx + bend * 0.3)},${f(base - hh * 0.6)} ${f(x + dx + bend)},${f(base - hh)}`, t.fill, 1.8);
    if (bells && i % 2 === 0) s += Ci(x + dx + bend, base - hh + 4, 3, t.acc || '#D4A23F', INK, 1.2);
    else s += El(x + dx + bend, base - hh, 2.5, 7, t.hi, INK, 1.2);
  }
  return s;
}

export function rock(x: number, base: number, w: number, h: number, t: Tone): string {
  let s = P(`M${f(x - w / 2)},${base} Q${f(x - w * 0.45)},${f(base - h * 0.8)} ${f(x - w * 0.1)},${f(base - h)} Q${f(x + w * 0.3)},${f(base - h * 1.05)} ${f(x + w * 0.48)},${f(base - h * 0.4)} L${f(x + w / 2)},${base} Z`, t.fill, INK, 2.2);
  s += Sh(`M${f(x + w * 0.05)},${base} Q${f(x + w * 0.2)},${f(base - h * 0.7)} ${f(x + w * 0.48)},${f(base - h * 0.4)} L${f(x + w / 2)},${base} Z`, t.sh, 0.5);
  s += L(`M${f(x - w * 0.3)},${f(base - h * 0.7)} Q${f(x - w * 0.1)},${f(base - h * 0.92)} ${f(x + w * 0.15)},${f(base - h * 0.9)}`, t.hi, 2, 0.9);
  return s;
}

export function stiltHouse(x: number, base: number, s0: number, t: Tone, lit: boolean, ruined: boolean): string {
  const w = 70 * s0, h = 54 * s0, legs = 46 * s0;
  const y0 = base - legs;
  let s = '';
  for (const dx of [-0.38, -0.05, 0.32]) s += L(`M${f(x + w * dx)},${f(y0)} L${f(x + w * dx + 2)},${base}`, INK, 3.2);
  s += L(`M${f(x - w * 0.38)},${f(base - legs * 0.4)} L${f(x + w * 0.32)},${f(base - legs * 0.7)}`, INK, 1.6);
  s += R(x - w / 2, y0 - h, w, h, t.fill, INK, 2.2, 2);
  s += Sh(`M${f(x + w * 0.15)},${f(y0 - h)} L${f(x + w / 2)},${f(y0 - h)} L${f(x + w / 2)},${f(y0)} L${f(x + w * 0.15)},${f(y0)} Z`, t.sh, 0.5);
  s += P(`M${f(x - w * 0.62)},${f(y0 - h + 2)} L${f(x)},${f(y0 - h - h * 0.62)} L${f(x + w * 0.62)},${f(y0 - h + 2)} Z`, t.hi, INK, 2.2);
  if (ruined) s += P(`M${f(x - w * 0.1)},${f(y0 - h - h * 0.45)} l${f(w * 0.18)},${f(h * 0.2)} l${f(-w * 0.05)},${f(h * 0.2)}`, 'none', INK, 1.6);
  s += R(x - w * 0.22, y0 - h * 0.7, w * 0.2, h * 0.26, lit ? '#FFD98A' : INK, INK, 1.4, 1, lit ? 1 : 0.7);
  s += R(x + w * 0.1, y0 - h * 0.62, w * 0.16, h * 0.62, lit ? '#8a5a34' : INK, INK, 1.4, 1, lit ? 1 : 0.6);
  if (lit) s += Ci(x + w * 0.5 + 8, y0 - h * 0.4, 5, '#FFD98A', INK, 1.4) + L(`M${f(x + w * 0.5)},${f(y0 - h * 0.6)} L${f(x + w * 0.5 + 8)},${f(y0 - h * 0.48)}`, INK, 1.2);
  return s;
}

export function springCoil(x: number, base: number, h: number, t: Tone, rusty: boolean): string {
  // a proper coil spring seen from the side: back half of each turn darker, front half bright, caps top and bottom
  const n = Math.max(5, Math.round(h / 26)), w = Math.max(14, h * 0.16), pitch = (h - 16) / n;
  const metal = rusty ? '#9A5A34' : t.acc || '#D4A23F', dark = rusty ? '#6E3E24' : '#9C7228', lite = rusty ? '#C08058' : '#F4D58E';
  let back = '', front = '';
  for (let i = 0; i < n; i++) {
    const y0 = base - 8 - i * pitch, y1 = y0 - pitch / 2, y2 = y0 - pitch;
    back += `M${f(x + w)},${f(y1)} Q${f(x)},${f(y1 - pitch * 0.45)} ${f(x - w)},${f(y2)} `;
    front += `M${f(x - w)},${f(y0)} Q${f(x)},${f(y0 + pitch * 0.45)} ${f(x + w)},${f(y1)} `;
  }
  let s = L(back, INK, 7) + L(back, dark, 4);
  s += L(front, INK, 8) + L(front, metal, 5) + L(front, lite, 1.6, 0.8);
  s += P(`M${f(x - w - 6)},${base} L${f(x + w + 6)},${base} L${f(x + w + 3)},${f(base - 9)} L${f(x - w - 3)},${f(base - 9)} Z`, t.sh, INK, 1.8);
  const top = base - 8 - n * pitch;
  s += P(`M${f(x - w - 4)},${f(top)} L${f(x + w + 4)},${f(top)} L${f(x + w + 1)},${f(top - 8)} L${f(x - w - 1)},${f(top - 8)} Z`, metal, INK, 1.8);
  return s;
}

export function lilyGear(x: number, y: number, r: number, t: Tone, bloom: boolean): string {
  let s = El(x, y, r, r * 0.32, t.fill, INK, 2);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    s += L(`M${f(x + Math.cos(a) * r * 0.9)},${f(y + Math.sin(a) * r * 0.29)} L${f(x + Math.cos(a) * r * 1.08)},${f(y + Math.sin(a) * r * 0.35)}`, INK, 2);
  }
  s += El(x, y - 2, r * 0.5, r * 0.15, t.hi, INK, 1.2);
  if (bloom) s += Ci(x + r * 0.2, y - r * 0.18, r * 0.16, '#F4B6C8', INK, 1.2);
  return s;
}

export function tree(x: number, base: number, h: number, t: Tone, lush: boolean, rng: RNG): string {
  let s = P(`M${f(x - h * 0.05)},${base} Q${f(x - h * 0.02)},${f(base - h * 0.5)} ${f(x - h * 0.08)},${f(base - h * 0.75)} L${f(x + h * 0.04)},${f(base - h * 0.78)} Q${f(x + h * 0.04)},${f(base - h * 0.45)} ${f(x + h * 0.07)},${base} Z`, '#5E4A34', INK, 2);
  if (lush) {
    for (let i = 0; i < 6; i++) {
      const cx = x + rng.range(-h * 0.28, h * 0.28), cy = base - h * rng.range(0.7, 1.0);
      s += Ci(cx, cy, h * rng.range(0.13, 0.2), i % 2 ? t.fill : t.hi, INK, 1.8);
    }
    for (let i = 0; i < 7; i++) {
      const sx = x + rng.range(-h * 0.3, h * 0.3);
      s += L(`M${f(sx)},${f(base - h * 0.75)} Q${f(sx + 4)},${f(base - h * 0.45)} ${f(sx + 2)},${f(base - h * 0.3)}`, t.hi, 1.6, 0.9);
    }
  } else {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + rng.range(-1.1, 1.1);
      const len = h * rng.range(0.2, 0.35);
      s += L(`M${f(x)},${f(base - h * 0.7)} q${f(Math.cos(a) * len * 0.5)},${f(Math.sin(a) * len * 0.3)} ${f(Math.cos(a) * len)},${f(Math.sin(a) * len)}`, INK, 2.2);
    }
  }
  return s;
}

export function whaleRibs(x: number, base: number, w: number, h: number, t: Tone): string {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const rx = x - w / 2 + (i * w) / 4;
    const hh = h * (1 - Math.abs(i - 2) * 0.13);
    s += P(`M${f(rx - 8)},${base} Q${f(rx - 10)},${f(base - hh * 0.9)} ${f(rx + w * 0.16)},${f(base - hh)} Q${f(rx + 2)},${f(base - hh * 0.8)} ${f(rx + 6)},${base} Z`, t.hi, INK, 2.2);
    s += Sh(`M${f(rx - 2)},${base} Q${f(rx - 2)},${f(base - hh * 0.75)} ${f(rx + w * 0.12)},${f(base - hh * 0.95)} Q${f(rx + 3)},${f(base - hh * 0.7)} ${f(rx + 6)},${base} Z`, t.sh, 0.45);
  }
  s += P(`M${f(x - w / 2 - 20)},${f(base - 8)} Q${f(x)},${f(base - 30)} ${f(x + w / 2 + 40)},${f(base - 6)} L${f(x + w / 2 + 40)},${base} L${f(x - w / 2 - 20)},${base} Z`, t.fill, INK, 2);
  return s;
}

export function shellTower(x: number, base: number, h: number, t: Tone): string {
  const w = h * 0.38;
  let s = P(`M${f(x - w / 2)},${base} Q${f(x - w * 0.45)},${f(base - h * 0.6)} ${f(x)},${f(base - h)} Q${f(x + w * 0.45)},${f(base - h * 0.6)} ${f(x + w / 2)},${base} Z`, t.hi, INK, 2.4);
  for (let i = 1; i < 6; i++) {
    const y = base - (h * i) / 6;
    const ww = w * 0.5 * (1 - i / 6.5);
    s += L(`M${f(x - ww)},${f(y + 6)} Q${f(x)},${f(y - 6)} ${f(x + ww)},${f(y + 6)}`, INK, 1.6);
  }
  s += Sh(`M${f(x + w * 0.05)},${base} Q${f(x + w * 0.2)},${f(base - h * 0.6)} ${f(x)},${f(base - h)} Q${f(x + w * 0.45)},${f(base - h * 0.6)} ${f(x + w / 2)},${base} Z`, t.sh, 0.4);
  s += R(x - w * 0.1, base - h * 0.32, w * 0.2, h * 0.14, INK, null, 0, 3, 0.7);
  return s;
}

export function lighthouseClock(x: number, base: number, h: number, t: Tone, lit: boolean): string {
  const w = h * 0.2;
  let s = P(`M${f(x - w * 0.6)},${base} L${f(x - w * 0.36)},${f(base - h * 0.78)} L${f(x + w * 0.36)},${f(base - h * 0.78)} L${f(x + w * 0.6)},${base} Z`, t.hi, INK, 2.4);
  for (let i = 1; i < 4; i++) s += P(`M${f(x - w * 0.6 + i * 2.6)},${f(base - (h * 0.78 * i) / 4 + 10)} L${f(x + w * 0.6 - i * 2.6)},${f(base - (h * 0.78 * i) / 4 + 10)} L${f(x + w * 0.58 - i * 2.6)},${f(base - (h * 0.78 * i) / 4 - 6)} L${f(x - w * 0.58 + i * 2.6)},${f(base - (h * 0.78 * i) / 4 - 6)} Z`, '#C4552B', null, 0, 0.85);
  s += R(x - w * 0.5, base - h * 0.92, w, h * 0.14, '#2A2A3A', INK, 2, 2);
  s += Ci(x, base - h * 0.85, w * 0.32, lit ? '#FFE7A0' : '#EDE3CF', INK, 1.6);
  s += L(`M${f(x)},${f(base - h * 0.85)} L${f(x)},${f(base - h * 0.85 - w * 0.22)} M${f(x)},${f(base - h * 0.85)} L${f(x + w * 0.16)},${f(base - h * 0.85)}`, INK, 1.4);
  s += P(`M${f(x - w * 0.6)},${f(base - h * 0.92)} L${f(x)},${f(base - h * 1.04)} L${f(x + w * 0.6)},${f(base - h * 0.92)} Z`, t.fill, INK, 2);
  if (lit) s += P(`M${f(x + w * 0.4)},${f(base - h * 0.88)} L${f(x + h * 0.9)},${f(base - h * 1.02)} L${f(x + h * 0.9)},${f(base - h * 0.7)} Z`, '#FFE7A0', null, 0, 0.25);
  return s;
}

export function coral(x: number, base: number, h: number, col: string, rng: RNG): string {
  let s = '';
  const branches = (x0: number, y0: number, a: number, len: number, d: number) => {
    const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
    s += L(`M${f(x0)},${f(y0)} L${f(x1)},${f(y1)}`, INK, 6.4 - d * 1.2);
    s += L(`M${f(x0)},${f(y0)} L${f(x1)},${f(y1)}`, col, 4.2 - d * 1.0);
    if (d < 3) { branches(x1, y1, a - rng.range(0.3, 0.6), len * 0.7, d + 1); branches(x1, y1, a + rng.range(0.3, 0.6), len * 0.7, d + 1); }
    else s += Ci(x1, y1, 2.6, col, INK, 1);
  };
  branches(x, base, -Math.PI / 2, h * 0.38, 0);
  return s;
}

export function jellyfish(x: number, y: number, r: number, col: string, glow: string): string {
  let s = Ci(x, y, r * 1.6, glow, null, 0, 0.18);
  s += P(`M${f(x - r)},${f(y)} Q${f(x - r)},${f(y - r * 1.1)} ${f(x)},${f(y - r * 1.1)} Q${f(x + r)},${f(y - r * 1.1)} ${f(x + r)},${f(y)} Q${f(x)},${f(y + r * 0.3)} ${f(x - r)},${f(y)} Z`, col, INK, 1.8);
  for (let i = -2; i <= 2; i++) s += L(`M${f(x + i * r * 0.35)},${f(y + 2)} q${f(r * 0.2)},${f(r * 0.6)} 0,${f(r * 1.2)} t0,${f(r * 0.8)}`, INK, 1.2, 0.8);
  return s;
}

export function cloud(x: number, y: number, w: number, fill: string, op = 0.85): string {
  let s = '';
  const n = 5;
  for (let i = 0; i < n; i++) {
    const cx = x - w / 2 + (w * (i + 0.5)) / n;
    const r = w * (0.12 + 0.08 * Math.sin(i * 1.7 + 1));
    s += Ci(cx, y - r * 0.4, r, fill, null, 0);
  }
  s += R(x - w / 2, y - w * 0.04, w, w * 0.1, fill, null, 0, w * 0.05);
  return G(s, '', op);
}

export function birds(x: number, y: number, n: number, rng: RNG, col = INK): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    const bx = x + rng.range(-60, 60), by = y + rng.range(-25, 25), sz = rng.range(5, 9);
    s += L(`M${f(bx - sz)},${f(by)} q${f(sz * 0.5)},${f(-sz * 0.6)} ${f(sz)},0 q${f(sz * 0.5)},${f(-sz * 0.6)} ${f(sz)},0`, col, 1.6);
  }
  return s;
}

export function person(x: number, base: number, s0: number, col: string, pose = 0): string {
  const h = 34 * s0;
  let s = Ci(x, base - h + 5 * s0, 5 * s0, col, null, 0);
  s += P(`M${f(x - 6 * s0)},${base} L${f(x - 4 * s0)},${f(base - h + 11 * s0)} Q${f(x)},${f(base - h + 8 * s0)} ${f(x + 4 * s0)},${f(base - h + 11 * s0)} L${f(x + 6 * s0)},${base} Z`, col, null, 0);
  if (pose === 1) s += L(`M${f(x + 3 * s0)},${f(base - h + 14 * s0)} L${f(x + 13 * s0)},${f(base - h + 2 * s0)}`, col, 2.4 * s0);
  if (pose === 2) s += L(`M${f(x - 3 * s0)},${f(base - h + 14 * s0)} L${f(x - 12 * s0)},${f(base - h + 22 * s0)}`, col, 2.4 * s0);
  return s;
}

export function sandfallStream(x: number, top: number, bot: number, w: number, col: string, hi: string): string {
  let s = P(`M${f(x - w / 2)},${top} L${f(x + w / 2)},${top} L${f(x + w * 0.7)},${bot} L${f(x - w * 0.7)},${bot} Z`, col, null, 0, 0.85);
  for (let i = 0; i < 4; i++) s += L(`M${f(x - w * 0.3 + i * w * 0.2)},${top} L${f(x - w * 0.42 + i * w * 0.28)},${bot}`, hi, 1.4, 0.8);
  return s;
}

export function brokenArch(x: number, base: number, w: number, h: number, t: Tone): string {
  // a ruined arch: two pillars, the span broken off past its crown, a fallen block at its foot
  const pw = w * 0.2, band = pw * 0.9;
  const lx0 = x - w / 2, lx1 = lx0 + pw, rx1 = x + w / 2, rx0 = rx1 - pw;
  const spring = base - h * 0.6, crown = base - h;
  const q = (p0: number, p1: number, p2: number, u: number) => (1 - u) * (1 - u) * p0 + 2 * (1 - u) * u * p1 + u * u * p2;
  const outer = (u: number): [number, number] => [q(lx0, x, rx1, u), q(spring, 2 * crown - spring, spring, u)];
  const inner = (u: number): [number, number] => [q(lx1, x, rx0, u), q(spring, 2 * (crown + band) - spring, spring, u)];
  const ub = 0.64, pts: [number, number][] = [];
  for (let i = 0; i <= 12; i++) pts.push(outer((i / 12) * ub));
  const [ex, ey] = outer(ub), [ix, iy] = inner(ub);
  pts.push([ex + 4, ey + band * 0.35], [ex - 6, ey + band * 0.6], [ix + 2, iy]);
  for (let i = 12; i >= 0; i--) pts.push(inner((i / 12) * ub));
  let s = P(`M${f(lx0)},${base} L${f(lx0)},${f(spring)} L${f(lx1)},${f(spring)} L${f(lx1)},${base} Z`, t.fill, INK, 2.2);
  const rTop = base - h * 0.4;
  s += P(`M${f(rx0)},${base} L${f(rx0)},${f(rTop + 8)} L${f(rx0 + pw * 0.3)},${f(rTop)} L${f(rx0 + pw * 0.6)},${f(rTop + 10)} L${f(rx1)},${f(rTop - 6)} L${f(rx1)},${base} Z`, t.fill, INK, 2.2);
  s += P('M' + pts.map(([a, b]) => `${f(a)},${f(b)}`).join(' L') + ' Z', t.fill, INK, 2.2);
  for (let i = 1; i < 6; i++) { const u = (i / 6) * ub; const [ax, ay] = outer(u), [bx, by] = inner(u); s += L(`M${f(ax)},${f(ay)} L${f(bx)},${f(by)}`, t.sh, 1.4, 0.8); }
  s += P(`M${f(lx0 - 5)},${f(spring)} L${f(lx1 + 5)},${f(spring)} L${f(lx1 + 5)},${f(spring + 9)} L${f(lx0 - 5)},${f(spring + 9)} Z`, t.hi, INK, 1.8);
  s += Sh(`M${f(lx1 - pw * 0.35)},${base} L${f(lx1 - pw * 0.35)},${f(spring + 9)} L${f(lx1)},${f(spring + 9)} L${f(lx1)},${base} Z`, t.sh, 0.5);
  s += Sh(`M${f(rx1 - pw * 0.35)},${base} L${f(rx1 - pw * 0.35)},${f(rTop)} L${f(rx1)},${f(rTop - 6)} L${f(rx1)},${base} Z`, t.sh, 0.5);
  for (let yy = base - 22; yy > spring + 14; yy -= 24) s += L(`M${f(lx0)},${f(yy)} L${f(lx1)},${f(yy)}`, t.sh, 1.2, 0.7);
  s += P(`M${f(rx1 + 6)},${base} L${f(rx1 + 10)},${f(base - pw * 0.7)} L${f(rx1 + pw * 1.1)},${f(base - pw * 0.8)} L${f(rx1 + pw * 1.2)},${base} Z`, t.fill, INK, 2);
  return s;
}

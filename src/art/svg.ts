// Tiny SVG authoring helpers for the storybook ink + wash look.
import { RNG } from '../systems/rng';

export const INK = '#2A2A3A';

export function doc(w: number, h: number, body: string, defs = ''): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
}
export function P(d: string, fill = 'none', stroke: string | null = INK, sw = 2.4, op = 1): string {
  return `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${op < 1 ? ` opacity="${op}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
}
export function Sh(d: string, fill: string, op = 0.45): string { return P(d, fill, null, 0, op); }
export function L(d: string, stroke = INK, sw = 1.6, op = 1): string { return P(d, 'none', stroke, sw, op); }
export function Ci(x: number, y: number, r: number, fill = 'none', stroke: string | null = INK, sw = 2, op = 1): string {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${op < 1 ? ` opacity="${op}"` : ''}/>`;
}
export function El(x: number, y: number, rx: number, ry: number, fill = 'none', stroke: string | null = INK, sw = 2, op = 1, rot = 0): string {
  return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${op < 1 ? ` opacity="${op}"` : ''}${rot ? ` transform="rotate(${rot} ${f(x)} ${f(y)})"` : ''}/>`;
}
export function R(x: number, y: number, w: number, h: number, fill: string, stroke: string | null = INK, sw = 2, rx = 0, op = 1): string {
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${op < 1 ? ` opacity="${op}"` : ''}/>`;
}
export function G(inner: string, tf = '', op = 1): string {
  return `<g${tf ? ` transform="${tf}"` : ''}${op < 1 ? ` opacity="${op}"` : ''}>${inner}</g>`;
}
export function lin(id: string, stops: [number, string, number?][], x2 = 0, y2 = 1): string {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
}
export function rad(id: string, stops: [number, string, number?][]): string {
  return `<radialGradient id="${id}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
}
export const f = (n: number) => (Math.round(n * 10) / 10).toString();

/** Periodic ridge across width w (edges match so the strip tiles). Returns polyline points. */
export function ridge(w: number, base: number, amp: number, rng: RNG, k = [2, 3, 5], step = 16): [number, number][] {
  const ph = k.map(() => rng.range(0, Math.PI * 2));
  const wt = k.map((_, i) => 1 / (i + 1));
  const tot = wt.reduce((a, b) => a + b, 0);
  const pts: [number, number][] = [];
  for (let x = 0; x <= w; x += step) {
    let v = 0;
    k.forEach((kk, i) => { v += wt[i] * Math.sin((Math.PI * 2 * kk * x) / w + ph[i]); });
    pts.push([x, base - amp * (0.5 + 0.5 * (v / tot))]);
  }
  return pts;
}
export function ridgePath(pts: [number, number][], bottom: number): string {
  let d = `M${pts[0][0]},${bottom} L${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    d += ` Q${f(x0)},${f(y0)} ${f((x0 + x1) / 2)},${f((y0 + y1) / 2)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L${f(last[0])},${f(last[1])} L${last[0]},${bottom} Z`;
  return d;
}
export function ridgeLine(pts: [number, number][]): string {
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    d += ` Q${f(x0)},${f(y0)} ${f((x0 + x1) / 2)},${f((y0 + y1) / 2)}`;
  }
  return d;
}
export function yAt(pts: [number, number][], x: number): number {
  for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
  }
  return pts[pts.length - 1][1];
}
/** Wrap an element horizontally so a tile of width w stays seamless. */
export function wrap(w: number, x: number, span: number, fn: (x: number) => string): string {
  let s = fn(x);
  if (x - span < 0) s += fn(x + w);
  if (x + span > w) s += fn(x - w);
  return s;
}

// Rolling terrain: a smooth height field per Ward (dunes, marsh banks, seabed ripples) that the
// player, hazards, pickups and Wardens all stand on, plus the painted renderer for it.
import Phaser from 'phaser';
import { W, H, GROUND_Y, type TimeState } from '../config';
import type { WardId, WardPalette } from '../data/wards';

type Wave = { a: number; l: number; p: number };
// Gentle, long swells: the ground reads as open land with the odd soft rise, not a hill-climb track.
const STYLE: Record<string, Wave[]> = {
  chimewind: [{ a: 20, l: 2600, p: 0 }, { a: 7, l: 1150, p: 1.3 }],
  marsh: [{ a: 12, l: 2300, p: 0.4 }, { a: 4, l: 950, p: 2.2 }],
  drylow: [{ a: 16, l: 2900, p: 0.9 }, { a: 5, l: 1250, p: 0.3 }],
};

export class Terrain {
  waves: Wave[];
  flat: boolean;
  constructor(ward: WardId | 'flat', seed = 1) {
    this.flat = ward === 'flat';
    const base = STYLE[ward] || [];
    this.waves = base.map((w, i) => ({ ...w, p: w.p + ((seed * (i + 3) * 2654435761) % 1000) / 159 }));
  }
  /** Height above the baseline at world x (pixels, up is positive). */
  h(x: number): number {
    if (this.flat || x < 300) return 0;
    const env = Math.min(1, (x - 300) / 900);      // the first stretch of every run is flat
    let h = 0;
    for (const w of this.waves) h += w.a * Math.sin((x / w.l) * Math.PI * 2 + w.p);
    return h * env * this.amp;
  }
  amp = 1;
  /** World y of the ground surface. */
  at(x: number): number { return GROUND_Y - this.h(x); }
  slope(x: number): number { return (this.at(x + 6) - this.at(x - 6)) / 12; }
}

let current = new Terrain('flat');
export function setTerrain(t: Terrain) { current = t; }
export function terrain(): Terrain { return current; }
/** Ground surface y at world x for the active run (baseline when no run). */
export function groundAt(x: number): number { return current.at(x); }

// ------------------------------------------------------------------------------------------
const hash = (n: number) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
const hex = (c: string) => parseInt(c.slice(1), 16);
function shade(c: number, k: number): number {
  const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
  const t = k < 0 ? 0 : 255, p = Math.abs(k);
  return (Math.round(r + (t - r) * p) << 16) | (Math.round(g + (t - g) * p) << 8) | Math.round(b + (t - b) * p);
}

export interface GapLike { x0: number; x1: number; mask: 'sand' | 'water' | 'both' }

/** Draws the ground for one Time-State in screen space each frame (so it works with the flip ripple mask). */
export class TerrainView {
  g: Phaser.GameObjects.Graphics;
  pal: WardPalette; ward: string; st: TimeState;
  tint = 0xffffff;   // time-of-day light, multiplied into every colour (Graphics can't be tinted)
  constructor(scene: Phaser.Scene, ward: string, st: TimeState, pal: WardPalette, depth = 30) {
    this.g = scene.add.graphics().setScrollFactor(0).setDepth(depth);
    this.pal = pal; this.ward = ward; this.st = st;
  }
  draw(scrollX: number, scrollY: number, gaps: GapLike[], t: number) {
    const g = this.g; g.clear();
    if (!g.visible) return;
    const T = terrain();
    const tn = this.tint;
    const lit = (c: number) => (((((c >> 16) & 255) * ((tn >> 16) & 255) / 255) << 16) | ((((c >> 8) & 255) * ((tn >> 8) & 255) / 255) << 8) | ((c & 255) * (tn & 255) / 255)) >>> 0;
    const ground = lit(hex(this.pal.ground)), hi = lit(hex(this.pal.groundHi)), sh = lit(hex(this.pal.groundSh)), mid = lit(hex(this.pal.mid));
    const ink = 0x2a2a3a;
    // valley floor far behind, so a dip never reveals the sky
    g.fillStyle(shade(mid, -0.22), 1).fillRect(0, GROUND_Y + 22, W, H - GROUND_Y);
    g.fillStyle(shade(mid, -0.32), 1).fillRect(0, GROUND_Y + 70, W, H - GROUND_Y);
    const step = 8;
    const x0 = -16, x1 = W + 16;
    const my = gaps.filter(gp => (gp.mask === 'both' || gp.mask === this.st) && gp.x1 > scrollX + x0 && gp.x0 < scrollX + x1);
    const inGap = (wx: number) => my.find(gp => wx > gp.x0 && wx < gp.x1);
    // runs of solid ground between holes
    const runs: [number, number][] = [];
    let a = x0;
    const holes = my.map(gp => [gp.x0 - scrollX, gp.x1 - scrollX] as [number, number]).sort((p, q) => p[0] - q[0]);
    for (const [h0, h1] of holes) { if (h0 > a) runs.push([a, Math.min(h0, x1)]); a = Math.max(a, h1); }
    if (a < x1) runs.push([a, x1]);
    const sy = (sx: number) => T.at(sx + scrollX) - scrollY;
    const line = (s0: number, s1: number, off: number) => {
      const pts: Phaser.Math.Vector2[] = [];
      for (let sx = s0; sx < s1; sx += step) pts.push(new Phaser.Math.Vector2(sx, sy(sx) + off));
      pts.push(new Phaser.Math.Vector2(s1, sy(s1) + off));
      return pts;
    };
    // holes first (pit or canal), drawn behind the cliff edges
    for (const gp of my) {
      const s0 = gp.x0 - scrollX, s1 = gp.x1 - scrollX;
      const ya = sy(s0), yb = sy(s1);
      // earth walls and the dark bottom: top edge runs from bank to bank so nothing pokes above the ground
      g.fillStyle(shade(sh, -0.55), 1).fillPoints([new Phaser.Math.Vector2(s0, ya + 4), new Phaser.Math.Vector2(s1, yb + 4), new Phaser.Math.Vector2(s1, H + 20), new Phaser.Math.Vector2(s0, H + 20)], true);
      g.fillStyle(shade(sh, -0.3), 1).fillTriangle(s0, ya, s0 + 28, ya + 46, s0, ya + 220).fillTriangle(s1, yb, s1 - 28, yb + 46, s1, yb + 220);
      if (this.st === 'water') {
        // a canal: the water sits a little below the banks, shading darker with depth, with ripples and foam at the walls
        const wy = Math.max(ya, yb) + 16;
        const acc = lit(hex(this.pal.accent)), glow = lit(hex(this.pal.glow));
        const bands = [[0, 0.05], [18, -0.15], [44, -0.32], [90, -0.48]] as const;
        for (const [dy, k] of bands) g.fillStyle(shade(acc, k), 1).fillRect(s0, wy + dy, s1 - s0, H - wy - dy + 20);
        g.lineStyle(3.2, glow, 0.95).beginPath();
        for (let sx = s0; sx <= s1; sx += 8) { const yy = wy + Math.sin(sx * 0.05 + t * 3) * 2.5; if (sx === s0) g.moveTo(sx, yy); else g.lineTo(sx, yy); }
        g.strokePath();
        for (let k = 0; k < 4; k++) {
          const rx = s0 + ((k * 97 + t * 40) % Math.max(40, s1 - s0 - 40)) + 20, ry = wy + 14 + k * 9;
          if (rx < s1 - 30) g.lineStyle(2, glow, 0.45).lineBetween(rx, ry, rx + 26, ry);
        }
        g.fillStyle(0xffffff, 0.75).fillEllipse(s0 + 6, wy + 2, 16, 6).fillEllipse(s1 - 6, wy + 2, 16, 6);
        g.lineStyle(2.4, 0x2a2a3a, 0.8).lineBetween(s0, wy, s0, H).lineBetween(s1, wy, s1, H);
      }
    }
    // a hole that only exists in this time: a faint bridge in the other time's colour says a flip will carry you over
    for (const gp of my) {
      if (gp.mask === 'both') continue;
      const s0 = gp.x0 - scrollX, s1 = gp.x1 - scrollX, ya = sy(s0), yb = sy(s1);
      const col = this.st === 'sand' ? 0x3fd6c9 : 0xe8b85a;
      const pulse = 0.75 + Math.sin(t * 5) * 0.25;
      g.fillStyle(col, 0.2 * pulse).fillPoints([new Phaser.Math.Vector2(s0, ya - 2), new Phaser.Math.Vector2(s1, yb - 2), new Phaser.Math.Vector2(s1, yb + 18), new Phaser.Math.Vector2(s0, ya + 18)], true);
      g.lineStyle(3, col, 0.75 * pulse);
      for (let sx = s0 + 8; sx < s1 - 18; sx += 28) { const u = (sx - s0) / Math.max(1, s1 - s0), u2 = (sx + 14 - s0) / Math.max(1, s1 - s0); g.lineBetween(sx, ya + (yb - ya) * u - 2, sx + 14, ya + (yb - ya) * u2 - 2); }
    }
    for (const [s0, s1] of runs) {
      if (s1 - s0 < 2) continue;
      const surf = line(s0, s1, 0);
      const poly = (off: number, col: number, alpha = 1) => {
        const pts = line(s0, s1, off);
        pts.push(new Phaser.Math.Vector2(s1, H + 20), new Phaser.Math.Vector2(s0, H + 20));
        g.fillStyle(col, alpha).fillPoints(pts, true);
      };
      poly(0, ground);
      poly(38, shade(ground, -0.07));
      poly(92, shade(ground, -0.14));
      poly(160, shade(sh, -0.1));
      // strata lines
      g.lineStyle(2, shade(sh, 0.05), 0.55).strokePoints(line(s0, s1, 38));
      g.lineStyle(2, shade(sh, -0.1), 0.5).strokePoints(line(s0, s1, 92));
      // sunlit lip + ink edge
      g.lineStyle(10, hi, 1).strokePoints(line(s0, s1, 6));
      g.lineStyle(3.2, ink, 1).strokePoints(surf);
      // cliff edges at holes
      if (s0 > x0 + 1) { const yy = sy(s0); g.lineStyle(3, ink, 1).lineBetween(s0, yy, s0 + 6, yy + 34).lineBetween(s0 + 6, yy + 34, s0 + 2, yy + 80); }
      if (s1 < x1 - 1) { const yy = sy(s1); g.lineStyle(3, ink, 1).lineBetween(s1, yy, s1 - 6, yy + 34).lineBetween(s1 - 6, yy + 34, s1 - 2, yy + 80); }
      // painted marks, fixed to the world so they scroll with the ground
      const c0 = Math.floor((s0 + scrollX) / 34), c1 = Math.ceil((s1 + scrollX) / 34);
      for (let c = c0; c <= c1; c++) {
        const r = hash(c * 7 + (this.st === 'water' ? 3 : 0));
        const wx = c * 34 + r * 24, sx = wx - scrollX;
        if (sx < s0 + 4 || sx > s1 - 4 || inGap(wx)) continue;
        const y = sy(sx), d = 18 + hash(c * 13) * 60;
        if (r < 0.45) {   // little ripple / crack marks inside the ground
          g.lineStyle(2, shade(sh, -0.05), 0.55).beginPath().moveTo(sx - 9, y + d).lineTo(sx, y + d - 4).lineTo(sx + 9, y + d).strokePath();
        } else if (r < 0.7) { // pebbles
          g.fillStyle(shade(sh, 0.1), 0.9).fillEllipse(sx, y + d, 9, 5); g.lineStyle(1.5, ink, 0.6).strokeEllipse(sx, y + d, 9, 5);
        }
        // tufts on the surface: dune grass, marsh reeds or seabed shells
        const r2 = hash(c * 31 + 5);
        if (r2 < 0.5) {
          if (this.ward === 'drylow') {
            g.fillStyle(this.st === 'water' ? 0xf08a7a : 0xf6eedc, 1).fillTriangle(sx - 6, y + 2, sx + 6, y + 2, sx, y - 7);
            g.lineStyle(1.5, ink, 0.8).strokeTriangle(sx - 6, y + 2, sx + 6, y + 2, sx, y - 7);
          } else {
            const green = this.st === 'water' || this.ward === 'marsh';
            const col = green ? (this.st === 'water' ? 0x4f9a5a : 0x7a8a4a) : shade(hi, -0.25);
            g.lineStyle(2.4, col, 1);
            for (let k = -2; k <= 2; k++) g.lineBetween(sx + k * 3, y + 2, sx + k * 6 + Math.sin(t * 2 + c) * 2.5, y - 10 - (2 - Math.abs(k)) * 5);
          }
        }
      }
    }
    // In Water-Time, a Sand-Time hole is filled with Glasswater you can run across: show the water surface.
    if (this.st === 'water') {
      const acc = lit(hex(this.pal.accent)), glow = lit(hex(this.pal.glow));
      for (const gp of gaps) {
        if (gp.mask !== 'sand' || gp.x1 < scrollX + x0 || gp.x0 > scrollX + x1) continue;
        const s0 = Math.max(x0, gp.x0 - scrollX), s1 = Math.min(x1, gp.x1 - scrollX);
        const top = line(s0, s1, -3), bot = line(s0, s1, 26).reverse();
        g.fillStyle(acc, 0.78).fillPoints([...top, ...bot], true);
        g.lineStyle(3, glow, 0.95).beginPath();
        for (let sx = s0; sx <= s1; sx += 8) { const yy = sy(sx) - 3 + Math.sin((sx + scrollX) * 0.05 + t * 3) * 2; if (sx === s0) g.moveTo(sx, yy); else g.lineTo(sx, yy); }
        g.strokePath();
        for (let k = 0; k < (s1 - s0) / 70; k++) { const rx = s0 + ((k * 83 + t * 50) % Math.max(40, s1 - s0 - 30)), ry = sy(rx) + 9 + (k % 3) * 5; g.lineStyle(2, glow, 0.5).lineBetween(rx, ry, rx + 22, ry); }
      }
    }
  }
}

// ------------------------------------------------------------------------------------------
// Distant rolling ridges with aerial haze (drawn in screen space with their own parallax).
export class Ridges {
  g: Phaser.GameObjects.Graphics;
  tint = 0xffffff;
  constructor(scene: Phaser.Scene, public color: number, public parallax: number, public baseY: number, public amp: number,
              public waves: { a: number; l: number; p: number }[], public outline: boolean) {
    this.g = scene.add.graphics().setScrollFactor(0);
  }
  draw(scrollX: number) {
    const g = this.g; g.clear();
    if (!g.visible) return;
    const tn = this.tint;
    const c = this.color;
    const lit = (((((c >> 16) & 255) * ((tn >> 16) & 255) / 255) << 16) | ((((c >> 8) & 255) * ((tn >> 8) & 255) / 255) << 8) | ((c & 255) * (tn & 255) / 255)) >>> 0;
    const pts: Phaser.Math.Vector2[] = [];
    const ox = scrollX * this.parallax;
    for (let sx = -200; sx <= W + 200; sx += 14) {
      let y = this.baseY;
      for (const w of this.waves) y -= w.a * this.amp * Math.sin(((sx + ox) / w.l) * Math.PI * 2 + w.p);
      pts.push(new Phaser.Math.Vector2(sx, y));
    }
    const line = pts.slice();
    pts.push(new Phaser.Math.Vector2(W + 200, H + 200), new Phaser.Math.Vector2(-200, H + 200));
    g.fillStyle(lit, 1).fillPoints(pts, true);
    if (this.outline) g.lineStyle(2.4, 0x2a2a3a, 0.55).strokePoints(line);
  }
}
export function mixColor(a: number, b: number, t: number): number {
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

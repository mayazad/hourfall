// Level entities (hazards, pickups, platforms, zones) and the ground model.
import Phaser from 'phaser';
import { GROUND_Y, type TimeState } from '../config';
import type { El, M } from '../data/chunks';
import { WARDEN_BACK } from '../art/maps';
import { groundAt } from './terrain';

export const LEVEL_Y = [60, 150, 240, 330];
const maskHas = (m: M, st: TimeState) => m === 'both' || m === st;

export interface Box { x0: number; y0: number; x1: number; y1: number }
export const overlap = (a: Box, b: Box) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

export class Ent {
  kind: string; x: number; y: number; w = 0; mask: M; sprite?: Phaser.GameObjects.Image | Phaser.GameObjects.TileSprite;
  extra: Phaser.GameObjects.GameObject[] = [];
  alive = true; passed = false; hitOnce = false; data: Record<string, any> = {};
  isHazard = false; isPickup = false; isPlatform = false; isZone = false; jammed = 0;
  gy = GROUND_Y;   // ground surface under this entity (terrain)
  constructor(kind: string, x: number, y: number, mask: M) { this.kind = kind; this.x = x; this.y = y; this.mask = mask; }
  box(): Box | null { return null; }
  destroy() { this.sprite?.destroy(); this.extra.forEach(e => e.destroy()); this.alive = false; }
}

export interface Platform { x0: number; x1: number; y: number; mask: M; poly?: [number, number][]; spring?: boolean; ent?: Ent }

export class World {
  scene: Phaser.Scene;
  ents: Ent[] = [];
  gaps: { x0: number; x1: number; mask: M }[] = [];
  crust: { x0: number; x1: number; crackAt: number; brokenUntil: number }[] = [];
  layer: Phaser.GameObjects.Container;
  front: Phaser.GameObjects.Container;
  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.layer = scene.add.container(0, 0).setDepth(40);
    this.front = scene.add.container(0, 0).setDepth(60);
  }

  spawn(el: El, x: number, beatPx: number, rng: () => number): void {
    const m: M = el.m || defaultMask(el.t);
    const S = this.scene;
    const G = groundAt(x);            // everything in this element sits on the terrain here
    const before = this.ents.length;
    const add = (e: Ent, key?: string, ox = 0.5, oy = 1, y = G, front = false) => {
      if (key) { e.sprite = S.add.image(x, y, key).setOrigin(ox, oy); (front ? this.front : this.layer).add(e.sprite); }
      this.ents.push(e); return e;
    };
    switch (el.t) {
      case 'gap': {
        const x1 = x + (el.w || 1) * beatPx;
        this.gaps.push({ x0: x, x1, mask: el.m || 'both' });
        const e = new Ent('gap', x, G, el.m || 'both'); e.w = x1 - x;
        const ts = S.add.tileSprite(x, G - 2, x1 - x, 240, 'pit').setOrigin(0, 0).setVisible(false); e.sprite = ts; this.layer.add(ts);
        this.ents.push(e);
        break;
      }
      case 'ledge': {
        const e = new Ent('ledge', x, G - LEVEL_Y[el.y ?? 1] + 30, m); e.w = (el.w || 2) * beatPx; e.isPlatform = true;
        const wid = (S as any).ward?.id && S.textures.exists(`ledgeMid_${(S as any).ward.id}`) ? (S as any).ward.id : 'chimewind';
        // walking surface sits at e.y (top edge of the slab texture is 8 px down)
        const g = S.add.tileSprite(x, e.y - 8, e.w, 52, `ledgeMid_${wid}`).setOrigin(0, 0);
        const cl = S.add.image(x, e.y - 8, `ledgeCap_${wid}`).setOrigin(1, 0);
        const cr = S.add.image(x + e.w, e.y - 8, `ledgeCap_${wid}`).setOrigin(1, 0).setFlipX(true).setOrigin(0, 0);
        e.sprite = g; this.layer.add([g, cl, cr]); e.extra.push(cl, cr); this.ents.push(e); break;
      }
      case 'lily': { const e = new Ent('lily', x, G - 6, 'water'); e.w = 110; e.isPlatform = true; add(e, 'lily', 0.5, 0.5, G + 4); e.data.base = G + 4; break; }
      case 'spring': { const e = new Ent('spring', x, G, m); e.w = 70; e.isPlatform = true; add(e, 'spring'); break; }
      case 'gear': { const e = new Ent('gear', x, G, m); e.isHazard = true; add(e, 'gear', 0.5, 0.5, G - 22); break; }
      case 'crate': { const e = new Ent('crate', x, G, m); e.isHazard = true; add(e, 'crate', 0.5, 1); break; }
      case 'sandfall': {
        const e = new Ent('sandfall', x, G, 'sand'); e.isHazard = true; e.data.p = el.p ?? 0;
        const topY = G - 430;
        add(e, 'sandfall', 0.5, 1, G + 6); (e.sprite as Phaser.GameObjects.Image).setDisplaySize(84, G + 6 - (topY + 70));
        const warn = S.add.image(x, topY + 96, 'sandfallWarn').setOrigin(0.5, 0.5); this.layer.add(warn); e.extra.push(warn);
        const src = S.add.image(x, topY, 'sandSource').setOrigin(0.5, 0); this.layer.add(src); e.extra.push(src);
        break;
      }
      case 'sandwall': { const e = new Ent('sandwall', x, G, 'sand'); e.isHazard = true; add(e, 'sandwall', 0.5, 1, G + 4); break; }
      case 'sluice': {
        const e = new Ent('sluice', x, G, 'water'); e.isHazard = true; add(e, 'sluice', 0.5, 1, G + 4);
        const gate = S.add.image(x, G - 300, 'sluiceGate').setOrigin(0.5, 0); this.layer.add(gate); e.extra.push(gate); e.data.gate = gate;
        break;
      }
      case 'tollbell': {
        const e = new Ent('tollbell', x, G, 'both'); add(e, 'tollPost', 0.5, 1, G + 4);
        const bell = S.add.image(x, G - 160, 'bell').setOrigin(0.5, 0.1); this.layer.add(bell); e.extra.push(bell); e.data.bell = bell; e.data.lastBar = -1;
        break;
      }
      case 'debris': { const e = new Ent('debris', x, G, 'water'); e.isHazard = true; add(e, 'debris', 0.5, 1, G + 4); break; }
      case 'jelly': { const e = new Ent('jelly', x, G - 120, 'water'); e.isHazard = true; add(e, 'jelly', 0.5, 0.5, G - 120); break; }
      case 'snapvine': {
        const e = new Ent('snapvine', x, G, 'water'); e.isHazard = true;
        const root = S.add.image(x, G + 6, 'snapRoot').setOrigin(0.5, 1);
        const top = S.add.image(x + 3, G - 4, 'snapLobe').setOrigin(0.5, 0.99).setFlipX(true);  // right lobe, teeth facing in
        const bot = S.add.image(x - 3, G - 4, 'snapLobe').setOrigin(0.5, 0.99);                 // left lobe
        this.layer.add([root, bot, top]); e.extra.push(root, top, bot); e.data.top = top; e.data.bot = bot; this.ents.push(e); break;
      }
      case 'reed': {
        const e = new Ent('reed', x, G, 'both'); e.isHazard = true; add(e, 'reedBase', 0.5, 1, G + 4);
        const whip = S.add.image(x, G - 120, 'reedWhip').setOrigin(0.97, 0.5); this.layer.add(whip); e.extra.push(whip); e.data.whip = whip;
        break;
      }
      case 'tower': { const e = new Ent('tower', x, G, 'sand'); e.isHazard = true; add(e, 'tower', 0.5, 0.99, G + 4); e.data.fall = 0; break; }
      case 'windlane': {
        const e = new Ent('windlane', x, G, 'sand'); e.isZone = true; e.w = (el.w || 4) * beatPx;
        const ts = S.add.tileSprite(x, G - 250, e.w, 130, 'windlane').setOrigin(0, 0).setAlpha(0.8); e.sprite = ts; this.layer.add(ts); this.ents.push(e); break;
      }
      case 'quag': {
        const e = new Ent('quag', x, G, 'sand'); e.isZone = true; e.w = (el.w || 3) * beatPx;
        const ts = S.add.tileSprite(x, G - 14, e.w, 40, 'quag').setOrigin(0, 0); e.sprite = ts; this.layer.add(ts); this.ents.push(e); break;
      }
      case 'crust': {
        const w = (el.w || 3) * beatPx; const n = Math.max(1, Math.floor(w / 150));
        for (let i = 0; i < n; i++) {
          const x0 = x + i * 150;
          this.crust.push({ x0, x1: x0 + 146, crackAt: 0, brokenUntil: 0 });
          const gc = groundAt(x0 + 73);
          const e = new Ent('crust', x0, gc, 'sand'); e.w = 146; e.data.idx = this.crust.length - 1; e.gy = gc;
          e.sprite = S.add.image(x0, gc, 'crust').setOrigin(0, 0.2); this.layer.add(e.sprite); this.ents.push(e);
        }
        break;
      }
      case 'tidefall': {
        const e = new Ent('tidefall', x, G, 'both'); e.isHazard = true; e.data.state = 0; e.data.wx = x + 900;
        add(e, 'tidefall', 0, 1, G + 30, true); e.sprite!.setVisible(false); break;
      }
      case 'wellS': case 'wellL': case 'mote': case 'shell': case 'still': case 'pearl': case 'cog': {
        const y = G - LEVEL_Y[el.y ?? 0];
        if (el.t === 'shell' && el.p !== undefined && rng() > el.p * 6) break;
        const key = { wellS: 'wellS', wellL: 'wellL', mote: 'mote', shell: 'shell', still: 'still', pearl: 'pearl', cog: 'cog' }[el.t]!;
        const e = new Ent(el.t, x, y, m); e.isPickup = true; add(e, key, 0.5, 0.5, y); e.data.base = y; break;
      }
      case 'motes': case 'motesArc': {
        const n = el.n || 5;
        for (let i = 0; i < n; i++) {
          const xx = x + i * beatPx * 0.32;
          const lift = el.t === 'motesArc' ? Math.sin((i / (n - 1 || 1)) * Math.PI) * 90 : 0;
          const y = groundAt(xx) - LEVEL_Y[el.y ?? 0] - lift;
          const e = new Ent('mote', xx, y, m); e.isPickup = true; add(e, 'mote', 0.5, 0.5, y); e.data.base = y;
        }
        break;
      }
    }
    for (let i = before; i < this.ents.length; i++) if (this.ents[i].gy === GROUND_Y && this.ents[i].kind !== 'crust') this.ents[i].gy = G;
  }

  /** Ground height under x for a state; null if a hole. */
  groundAt(x: number, st: TimeState, now: number): number | null {
    for (const g of this.gaps) if (x > g.x0 + 6 && x < g.x1 - 6 && maskHas(g.mask, st)) return null;
    if (st === 'sand') for (const c of this.crust) if (x > c.x0 && x < c.x1 && c.brokenUntil > now) return null;
    return groundAt(x);
  }

  platforms(st: TimeState, extra: Platform[]): Platform[] {
    const out: Platform[] = [];
    for (const e of this.ents) {
      if (!e.isPlatform || !maskHas(e.mask, st)) continue;
      if (e.kind === 'ledge') out.push({ x0: e.x, x1: e.x + e.w, y: e.y, mask: e.mask, ent: e });
      else if (e.kind === 'lily') out.push({ x0: e.x - 50, x1: e.x + 50, y: (e.sprite?.y ?? e.y) - 8, mask: 'water', ent: e });
      else if (e.kind === 'spring') out.push({ x0: e.x - 32, x1: e.x + 32, y: e.gy - 44, mask: e.mask, spring: true, ent: e });
    }
    return out.concat(extra);
  }

  cull(minX: number): void {
    this.ents = this.ents.filter(e => { if ((e.x + Math.max(e.w, 0)) < minX - 200 && e.kind !== 'tidefall') { e.destroy(); return false; } if (!e.alive) return false; return true; });
    this.gaps = this.gaps.filter(g => g.x1 > minX - 400);
    this.crust = this.crust.filter(c => c.x1 > minX - 400 || true).slice(-60);
  }
  clear(): void { this.ents.forEach(e => e.destroy()); this.ents = []; this.gaps = []; this.crust = []; }
}

function defaultMask(t: string): M {
  switch (t) {
    case 'sandfall': case 'sandwall': case 'tower': case 'windlane': case 'quag': case 'crust': return 'sand';
    case 'sluice': case 'lily': case 'debris': case 'jelly': case 'snapvine': return 'water';
    default: return 'both';
  }
}

// ---------------- Wardens ----------------
export class WardenCross {
  scene: Phaser.Scene; id: string; x: number; speed: number; ride: boolean;
  body: Phaser.GameObjects.Image; legs: Phaser.GameObjects.Image[] = []; t = 0; done = false; scale: number;
  waves: { x: number; y: number; vx: number; img: Phaser.GameObjects.Image; ground: boolean }[] = [];
  lastBar = -1; w: number;
  constructor(scene: Phaser.Scene, id: string, x: number, ride: boolean, layer: Phaser.GameObjects.Container) {
    this.scene = scene; this.id = id; this.x = x; this.ride = ride;
    this.scale = id === 'heron' ? 1.0 : 1.05;
    this.speed = id === 'heron' ? 0 : 60;
    const legKey = `${id}_leg`;
    const nLegs = id === 'heron' ? 2 : 4;
    for (let i = 0; i < nLegs; i++) {
      const lg = scene.add.image(0, GROUND_Y + 6, legKey).setOrigin(0.5, 1).setScale(this.scale);
      if (i % 2) lg.setTint(0xb0aab8);
      this.legs.push(lg); layer.add(lg);
    }
    this.body = scene.add.image(x, GROUND_Y - (id === 'heron' ? 360 : 110) * this.scale, id).setOrigin(0, 1).setScale(this.scale);
    layer.add(this.body);
    this.w = this.body.displayWidth;
    if (ride) this.body.setTint(0xfff4dc);
  }
  /** Walkable polyline in world coordinates. */
  back(): [number, number][] {
    const pts = WARDEN_BACK[this.id];
    if (!pts || !pts.length) return [];
    const top = this.body.y - this.body.displayHeight;
    const out: [number, number][] = [[this.body.x + (pts[0][0] - 160) * this.scale, groundAt(this.body.x + (pts[0][0] - 160) * this.scale)]];
    for (const [px, py] of pts) out.push([this.body.x + px * this.scale, top + py * this.scale]);
    return out;
  }
  update(dt: number, beat: number, playerX: number) {
    this.t += dt;
    this.x += this.speed * dt;
    this.body.x = this.x;
    const bob = Math.sin(this.t * 2.2) * 4;
    const bw = this.w;
    const gMid = groundAt(this.x + bw * 0.5);
    this.body.y = gMid - (this.id === 'heron' ? 360 : 110) * this.scale + bob;
    this.legs.forEach((lg, i) => {
      if (this.id === 'heron') {
        const up = Math.max(0, Math.sin((beat / 4) * Math.PI + i * Math.PI));
        lg.x = this.x + bw * (0.38 + i * 0.22); lg.y = groundAt(lg.x) + 6 - up * 150; lg.setData('up', up);
      } else {
        const frac = this.id === 'bellhorn' ? [0.24, 0.34, 0.66, 0.76][i] : [0.2, 0.32, 0.62, 0.78][i];
        lg.x = this.x + bw * frac; lg.y = groundAt(lg.x) + 6 - Math.max(0, Math.sin(this.t * 4 + i * 1.7)) * 16;
        lg.setRotation(Math.sin(this.t * 4 + i * 1.7) * 0.12);
      }
    });
    // shockwaves on each bar (not during rides)
    const bar = Math.floor(beat / 4);
    if (!this.ride && bar !== this.lastBar) {
      this.lastBar = bar;
      if (this.id === 'bellhorn') {
        const b = this.back();
        if (b.length) { const p = b[Math.floor(b.length * 0.75)]; this.spawnWave(p[0], p[1], -380); }
      } else if (this.id === 'heron') {
        this.spawnWave(this.x + bw * 0.5, groundAt(this.x + bw * 0.5), -460);
      } else {
        this.spawnWave(this.x + bw * 0.9, groundAt(this.x + bw * 0.9), -420);
      }
    }
    for (const wv of this.waves) { wv.x += wv.vx * dt; wv.img.x = wv.x; if (wv.ground) { wv.y = groundAt(wv.x); wv.img.y = wv.y + 4; } }
    this.waves = this.waves.filter(wv => { if (wv.x < playerX - 600) { wv.img.destroy(); return false; } return true; });
    if (this.x + bw < playerX - 500) this.done = true;
  }
  spawnWave(x: number, y: number, vx: number) {
    const img = this.scene.add.image(x, y + 4, 'wave').setOrigin(0.5, 1).setScale(0.8, 0.6).setDepth(55);
    this.waves.push({ x, y, vx, img, ground: Math.abs(y - groundAt(x)) < 30 });
  }
  /** Moving surface y at x for waves riding along the back. */
  hazardBoxes(): Box[] {
    const out: Box[] = this.waves.map(w => ({ x0: w.x - 26, y0: w.y - 30, x1: w.x + 26, y1: w.y }));
    if (this.id === 'heron') for (const lg of this.legs) if ((lg.getData('up') ?? 0) < 0.35) { const gy = groundAt(lg.x); out.push({ x0: lg.x - 18, y0: gy - 360, x1: lg.x + 18, y1: gy }); }
    return out;
  }
  destroy() { this.body.destroy(); this.legs.forEach(l => l.destroy()); this.waves.forEach(w => w.img.destroy()); }
}

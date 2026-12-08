// Legacy runner rig (characters without a model sheet yet): 2D bone rig + physics streamer.
import Phaser from 'phaser';
import { RIGS, ORIGIN, type RigSpec } from '../art/chars';
import type { CharDef } from '../data/chars';
import { GROUND_Y } from '../config';

const L1 = 28, L2 = 26; // thigh, shin lengths (1x units)

export type Pose = 'run' | 'jump' | 'fall' | 'slide' | 'surf' | 'stilled' | 'idle';

export class RigPlayer {
  scene: Phaser.Scene;
  char: CharDef; rig: RigSpec;
  root: Phaser.GameObjects.Container;
  body: Phaser.GameObjects.Container;
  parts: Record<string, Phaser.GameObjects.Image> = {};
  prop?: Phaser.GameObjects.Image;
  streamer: Phaser.GameObjects.Graphics;
  rope: { x: number; y: number }[] = [];
  rope2: { x: number; y: number }[] = [];
  phase = 0; chimeAnim = 0; pose: Pose = 'run'; tiltT = 0;
  x = 0; y = GROUND_Y; vy = 0; onGround = true; scaleK = 1.15;

  constructor(scene: Phaser.Scene, char: CharDef) {
    this.scene = scene; this.char = char; this.rig = RIGS[char.id];
    this.root = scene.add.container(0, GROUND_Y).setDepth(50);
    this.streamer = scene.add.graphics().setDepth(49);
    this.body = scene.add.container(0, 0);
    this.root.add(this.body);
    const mk = (part: string, key: string, tint?: number) => {
      const o = (ORIGIN as any)[part] as [number, number];
      const tex = scene.textures.get(key).getSourceImage() as HTMLImageElement;
      const img = scene.add.image(0, 0, key).setScale(0.5).setOrigin(o[0] * 2 / tex.width, o[1] * 2 / tex.height);
      if (tint) img.setTint(tint);
      return img;
    };
    const id = char.id;
    const back = 0xb8b4c0;
    if (id === 'sable') { this.prop = scene.add.image(0, 0, 'prop_board').setScale(0.5).setOrigin(0.5, 0.45); this.body.add(this.prop); }
    this.parts.armB = mk('arm', `${id}_arm`, back); this.parts.foreB = mk('fore', `${id}_fore`, back);
    this.parts.thighB = mk('thigh', `${id}_thigh`, back); this.parts.shinB = mk('shin', `${id}_shin`, back);
    this.parts.torso = mk('torso', `${id}_torso`); this.parts.head = mk('head', `${id}_head`);
    this.parts.thighF = mk('thigh', `${id}_thigh`); this.parts.shinF = mk('shin', `${id}_shin`);
    this.parts.armF = mk('arm', `${id}_arm`); this.parts.foreF = mk('fore', `${id}_fore`);
    this.body.add([this.parts.armB, this.parts.foreB, this.parts.thighB, this.parts.shinB, this.parts.torso, this.parts.head, this.parts.thighF, this.parts.shinF]);
    if (id === 'kairo') { this.prop = scene.add.image(0, 0, 'prop_diapason').setScale(0.5).setOrigin(0.5, 120 / 184); this.body.add(this.prop); }
    if (id === 'brann') { this.prop = scene.add.image(0, 0, 'prop_wrench').setScale(0.5).setOrigin(0.5, 0.85); this.body.add(this.prop); }
    this.body.add([this.parts.armF, this.parts.foreF]);
    if (id === 'moth') this.body.setAlpha(0.88);
    this.body.setScale(this.scaleK);
    for (let i = 0; i < 12; i++) { this.rope.push({ x: 0, y: 0 }); this.rope2.push({ x: 0, y: 0 }); }
  }

  setVisible(v: boolean) { this.root.setVisible(v); this.streamer.setVisible(v); }

  /** Lay out bones for the current pose. */
  animate(dt: number, speed: number, surfing: boolean) {
    const P = this.parts;
    const run = this.pose === 'run';
    if (run || this.pose === 'surf') this.phase = (this.phase + dt * (1.6 + speed / 260)) % 1;
    const w = this.phase * Math.PI * 2;
    let hipY = -(L1 + L2) + 2, lean = 0.08;
    let tF = 0, bF = 0.2, tB = 0, bB = 0.2, aF = 0, fF = 0.5, aB = 0, fB = 0.5, headTilt = 0;
    if (this.pose === 'run') {
      tF = 0.6 * Math.sin(w); bF = 0.2 + 1.0 * Math.max(0, -Math.cos(w));
      tB = 0.6 * Math.sin(w + Math.PI); bB = 0.2 + 1.0 * Math.max(0, -Math.cos(w + Math.PI));
      aF = -0.7 * Math.sin(w); aB = 0.7 * Math.sin(w); fF = 0.9; fB = 0.9;
      hipY += -3 * Math.abs(Math.cos(w)); lean = 0.12;
    } else if (this.pose === 'jump') {
      tF = 0.9; bF = 1.4; tB = -0.2; bB = 0.9; aF = -1.6; aB = 1.0; fF = 0.6; fB = 1.2; lean = 0.05;
    } else if (this.pose === 'fall') {
      tF = 0.4; bF = 0.5; tB = -0.1; bB = 0.3; aF = -2.2; aB = -1.6; fF = 0.3; fB = 0.4; lean = 0;
    } else if (this.pose === 'slide') {
      tF = 1.45; bF = 0.1; tB = 1.25; bB = 0.5; aF = -0.4; aB = 0.6; fF = 0.2; fB = 0.6; hipY = -14; lean = -1.15; headTilt = 0.9;
    } else if (this.pose === 'surf') {
      tF = 0.7; bF = 1.3; tB = -0.6; bB = 1.1; aF = -1.3; aB = 1.4; fF = 0.4; fB = 0.4; hipY = -40; lean = 0.25;
    } else if (this.pose === 'stilled' || this.pose === 'idle') {
      tF = 0.15; bF = 0.1; tB = -0.1; bB = 0.1; aF = 0.1; aB = -0.1; fF = 0.3; fB = 0.3; lean = 0.02;
    }
    if (this.chimeAnim > 0) {
      this.chimeAnim -= dt;
      const k = this.chimeAnim / 0.35;
      aF = k > 0.5 ? -2.6 : -2.6 + (0.5 - k) * 6; fF = 0.2;
    }
    // hip
    const hx = 0, hy = hipY;
    const leg = (thigh: Phaser.GameObjects.Image, shin: Phaser.GameObjects.Image, a: number, bend: number) => {
      thigh.setPosition(hx, hy).setRotation(-a);
      const kx = hx + Math.sin(a) * L1, ky = hy + Math.cos(a) * L1;
      shin.setPosition(kx, ky).setRotation(-(a - bend));
    };
    leg(P.thighB, P.shinB, tB, bB);
    leg(P.thighF, P.shinF, tF, bF);
    // torso + head (torso origin at hip)
    P.torso.setPosition(hx, hy).setRotation(lean);
    const neckX = hx + Math.sin(lean) * 48, neckY = hy - Math.cos(lean) * 48;
    P.head.setPosition(neckX, neckY + 2).setRotation(lean * 0.6 + headTilt * 0.2);
    const shX = hx + Math.sin(lean) * 42, shY = hy - Math.cos(lean) * 42;
    const arm = (up: Phaser.GameObjects.Image, fore: Phaser.GameObjects.Image, a: number, f: number) => {
      const aa = a + lean;
      up.setPosition(shX, shY).setRotation(-aa);
      const ex = shX + Math.sin(aa) * 22, ey = shY + Math.cos(aa) * 22;
      fore.setPosition(ex, ey).setRotation(-(aa - f));
      return { hx: ex + Math.sin(aa - f) * 24, hy: ey + Math.cos(aa - f) * 24, ang: aa - f };
    };
    arm(P.armB, P.foreB, aB, -fB);
    const hand = arm(P.armF, P.foreF, aF, -fF);
    if (this.prop) {
      if (this.char.id === 'kairo') this.prop.setPosition(hand.hx, hand.hy).setRotation(this.pose === 'slide' ? -1.2 : 0.35 - (this.chimeAnim > 0 ? 0.6 : 0) + Math.sin(w) * 0.05);
      else if (this.char.id === 'brann') this.prop.setPosition(hand.hx, hand.hy).setRotation(-hand.ang + Math.PI);
      else if (this.char.id === 'sable') {
        if (surfing) this.prop.setPosition(0, -6).setRotation(Math.PI / 2 + 0.05).setDepth(0);
        else this.prop.setPosition(hx - 10 + Math.sin(lean) * 22, hy - 24).setRotation(0.5 + lean);
      }
    }
  }

  /** Physics-ish streamer (scarf, sash, ponytail) trailing behind. */
  drawStreamer(dt: number, speed: number, wind: number) {
    const g = this.streamer;
    g.clear();
    const id = this.char.id;
    const P = this.parts;
    const k = this.scaleK;
    const rx = this.root.x, ry = this.root.y;
    const anchor = (part: Phaser.GameObjects.Image, dx: number, dy: number) => {
      const c = Math.cos(part.rotation), s = Math.sin(part.rotation);
      return { x: rx + (part.x + dx * c - dy * s) * k, y: ry + (part.y + dx * s + dy * c) * k };
    };
    const sim = (pts: { x: number; y: number }[], a: { x: number; y: number }, seg: number, flutter: number) => {
      pts[0].x = a.x; pts[0].y = a.y;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i], q = pts[i - 1];
        p.x -= (speed * 0.02 + wind) * dt * 30 * 0.2;
        p.y += (40 - wind * 0.3) * dt + Math.sin(this.scene.time.now / 90 + i * 0.9) * flutter * dt * 30;
        const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1;
        p.x = q.x + (dx / d) * seg; p.y = q.y + (dy / d) * seg;
      }
    };
    const drawRope = (pts: { x: number; y: number }[], col: number, w0: number, w1: number, beads: boolean) => {
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 1; i < pts.length; i++) {
          const t = i / pts.length;
          const wdt = (w0 + (w1 - w0) * t) * (pass === 0 ? 1 : 0.62);
          g.lineStyle(wdt, pass === 0 ? 0x2a2a3a : col, 1);
          g.beginPath(); g.moveTo(pts[i - 1].x, pts[i - 1].y); g.lineTo(pts[i].x, pts[i].y); g.strokePath();
        }
      }
      if (beads) {
        const e = pts[pts.length - 1];
        for (let j = -1; j <= 1; j++) { g.fillStyle(0x2a2a3a, 1).fillCircle(e.x + j * 4, e.y + 5 + Math.abs(j) * 2, 3.6); g.fillStyle(0xd4a23f, 1).fillCircle(e.x + j * 4, e.y + 5 + Math.abs(j) * 2, 2.6); }
      }
    };
    if (id === 'kairo') {
      sim(this.rope, anchor(P.head, -6, 4), 5.2, 1.4);
      drawRope(this.rope, 0xc4552b, 9, 7, true);
      const n = anchor(P.head, -2, 6);
      g.fillStyle(0x2a2a3a, 1).fillEllipse(n.x, n.y, 26, 14); g.fillStyle(0xc4552b, 1).fillEllipse(n.x, n.y, 22, 10);
    } else if (id === 'sable') {
      sim(this.rope, anchor(P.head, -16, -26), 5, 1.1);
      drawRope(this.rope, 0x2e2440, 9, 4, false);
      sim(this.rope2, anchor(P.torso, -12, -6), 5.4, 1.6);
      drawRope(this.rope2, 0xe3ae48, 7, 6, false);
    } else if (id === 'brann') {
      sim(this.rope, anchor(P.torso, -12, -20), 4, 0.8);
      drawRope(this.rope.slice(0, 7), 0x6b4630, 5, 4, false);
    } else {
      sim(this.rope, anchor(P.torso, -12, -40), 6, 1.8);
      drawRope(this.rope, 0xf6eed8, 14, 4, false);
      sim(this.rope2, anchor(P.torso, -6, -30), 5.4, 2.2);
      drawRope(this.rope2, 0xe8b85a, 6, 2, false);
    }
  }

  chime() { this.chimeAnim = 0.35; }
}

// ------------------------------------------------------------------------------------------
// The runner. Characters with a model sheet (Kairo, Sable) play hand-keyed frame animation
// rendered from their sheet drawings (public/chars/<id>.webp); others fall back to the rig.
// ------------------------------------------------------------------------------------------
const SPR_SCALE = 0.8;                  // 1 frame px → game px
const ORIGIN_X = (203 + 40) * 0.4 / 208, ORIGIN_Y = (832 + 150) * 0.4 / 400;
const RUN_FRAMES = 16;

export function hasSheetAnim(scene: Phaser.Scene, id: string): boolean { return scene.textures.exists(`${id}_anim`); }

export class Player {
  scene: Phaser.Scene; char: CharDef;
  root: Phaser.GameObjects.Container; body: Phaser.GameObjects.Container;
  spr?: Phaser.GameObjects.Sprite; legacy?: RigPlayer; dust?: Phaser.GameObjects.Particles.ParticleEmitter;
  pose: Pose = 'run'; x = 0; y = GROUND_Y; vy = 0; onGround = true; scaleK = 1;
  phase = 0; idleT = 0; slideT = 0; chimeT = -1; hitT = -1; landT = -1; takeT = -1; lastPose: Pose = 'run'; lastStep = -1;
  tilt = 0;   // ground slope angle (radians), set by the run

  constructor(scene: Phaser.Scene, char: CharDef) {
    this.scene = scene; this.char = char;
    if (!hasSheetAnim(scene, char.id)) {
      this.legacy = new RigPlayer(scene, char);
      this.root = this.legacy.root; this.body = this.legacy.body; this.scaleK = this.legacy.scaleK;
      return;
    }
    this.root = scene.add.container(0, GROUND_Y).setDepth(50);
    this.body = scene.add.container(0, 0);
    this.root.add(this.body);
    this.spr = scene.add.sprite(0, 0, `${char.id}_anim`, 'run_00').setOrigin(ORIGIN_X, ORIGIN_Y).setScale(SPR_SCALE);
    this.body.add(this.spr);
    if (!scene.textures.exists('dustpuff')) {
      const g = scene.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 0.9).fillCircle(8, 8, 8); g.generateTexture('dustpuff', 16, 16); g.destroy();
    }
    this.dust = scene.add.particles(0, 0, 'dustpuff', {
      emitting: false, lifespan: 520, speedX: { min: -90, max: -20 }, speedY: { min: -70, max: -10 }, scale: { start: 0.55, end: 1.5 },
      alpha: { start: 0.45, end: 0 }, tint: 0xd9c9a3, gravityY: 60,
    }).setDepth(49);
  }

  setVisible(v: boolean) { this.root.setVisible(v); this.legacy?.streamer.setVisible(v); }
  /** Tint for the current ground (dust picks up the Ward's colour). */
  setDustTint(c: number) { this.dust?.setParticleTint(c); }
  chime() { if (this.legacy) this.legacy.chime(); else this.chimeT = 0; }
  hit() { this.hitT = 0; }

  animate(dt: number, speed: number, surfing: boolean) {
    if (this.legacy) { this.legacy.pose = this.pose; this.legacy.animate(dt, speed, surfing); return; }
    const spr = this.spr!;
    const set = (f: string) => { if (spr.frame.name !== f) spr.setFrame(f); };
    let sx = 1, sy = 1, rot = 0;
    // landing squash / takeoff stretch
    const wasAir = this.lastPose === 'jump' || this.lastPose === 'fall';
    if (wasAir && (this.pose === 'run' || this.pose === 'slide')) { this.landT = 0; this.dustBurst(7); }
    if (!wasAir && this.pose === 'jump') this.takeT = 0;
    this.lastPose = this.pose;
    if (this.chimeT >= 0) {
      this.chimeT += dt;
      const k = Math.min(4, Math.floor(this.chimeT / 0.075));
      set(`chime_${k}`);
      if (k === 2 && this.chimeT - dt < 0.15 && this.chimeT >= 0.15) this.dustBurst(6);
      if (this.chimeT > 0.42) this.chimeT = -1;
    } else if (this.hitT >= 0) {
      this.hitT += dt; set(this.hitT < 0.12 ? 'hit_0' : 'hit_1'); if (this.hitT > 0.26) this.hitT = -1;
    } else if (this.pose === 'stilled') {
      set('stilled');
    } else if (this.pose === 'idle') {
      this.idleT += dt; set(`idle_${Math.floor(this.idleT * 6) % 6}`);
    } else if (this.pose === 'slide' || this.pose === 'surf') {
      this.slideT += dt; set(this.pose === 'surf' ? 'land' : `slide_${Math.floor(this.slideT * 12) % 3}`);
      if (Math.random() < dt * 14) this.dust?.explode(1, this.root.x - 30, this.root.y - 4);
    } else if (this.pose === 'jump' || this.pose === 'fall') {
      const v = this.vy;
      set(v < -620 ? 'jump_1' : v < -220 ? 'jump_2' : v < 180 ? 'jump_3' : v < 520 ? 'jump_4' : 'jump_5');
    } else {
      // run: cadence follows ground speed so the feet don't skate
      const cadence = Phaser.Math.Clamp(speed / 150, 1.1, 3.8);
      this.phase = (this.phase + dt * cadence) % 1;
      const f = Math.floor(this.phase * RUN_FRAMES);
      if (this.landT >= 0 && this.landT < 0.08) set('land');
      else set(`run_${String(f).padStart(2, '0')}`);
      const step = f < 8 ? 0 : 1;
      if (step !== this.lastStep && (f === 0 || f === 8)) { this.dust?.explode(2, this.root.x - 6, this.root.y - 2); }
      this.lastStep = step;
      rot = this.tilt * 0.4;
    }
    if (this.landT >= 0) { this.landT += dt; const k = Math.max(0, 1 - this.landT / 0.16); sy *= 1 - 0.12 * k; sx *= 1 + 0.09 * k; if (this.landT > 0.16) this.landT = -1; }
    if (this.takeT >= 0) { this.takeT += dt; const k = Math.max(0, 1 - this.takeT / 0.14); sy *= 1 + 0.1 * k; sx *= 1 - 0.07 * k; if (this.takeT > 0.14) this.takeT = -1; }
    spr.setScale(SPR_SCALE * sx, SPR_SCALE * sy);
    spr.setRotation(Phaser.Math.Linear(spr.rotation, rot, Math.min(1, dt * 10)));
  }
  dustBurst(n: number) { this.dust?.explode(n, this.root.x, this.root.y - 2); }
  drawStreamer(dt: number, speed: number, wind: number) { this.legacy?.drawStreamer(dt, speed, wind); }
}

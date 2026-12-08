// In-run HUD: Glass (top centre), Resonance + multiplier, Hour clock, score, Tide vial, Chime ring, buttons.
import Phaser from 'phaser';
import { W, H, CSS, FONT, HAND, PAL, safePad } from '../config';

export interface HudState {
  glass: number; glassMax: number; tide: number; tideMax: number; res: number; mult: number; harmony: boolean;
  charges: number; chargeMax: number; chargeProg: number; flipCd: number; flipCdMax: number; score: number;
  day: number; hour: number; barInHour: number; beatFrac: number; water: boolean; standstill: boolean;
  goal?: string; beatRing: boolean; showClock: boolean; pulse?: number;
}

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export class Hud {
  scene: Phaser.Scene;
  g: Phaser.GameObjects.Graphics;
  scoreT: Phaser.GameObjects.Text; multT: Phaser.GameObjects.Text; clockT: Phaser.GameObjects.Text; goalT: Phaser.GameObjects.Text;
  flipBtn: Phaser.GameObjects.Image; chimeBtn: Phaser.GameObjects.Image; pauseBtn: Phaser.GameObjects.Image;
  container: Phaser.GameObjects.Container;
  pad = 0;   // side margin for camera cutouts
  constructor(scene: Phaser.Scene, onFlip: () => void, onChime: () => void, onPause: () => void) {
    this.scene = scene;
    const P = this.pad = safePad();
    this.container = scene.add.container(0, 0).setDepth(200).setScrollFactor(0);
    this.g = scene.add.graphics();
    this.scoreT = scene.add.text(W - 110 - P, 26, '0', { fontFamily: FONT, fontSize: '30px', color: CSS.parchment, fontStyle: 'bold', stroke: CSS.ink, strokeThickness: 5 }).setOrigin(1, 0);
    this.multT = scene.add.text(W / 2 + 134, 60, '×1', { fontFamily: HAND, fontSize: '30px', color: CSS.gold, fontStyle: 'bold', stroke: CSS.ink, strokeThickness: 5 }).setOrigin(0, 0.5);
    this.clockT = scene.add.text(96 + P, 40, 'Day I · Hour 1', { fontFamily: HAND, fontSize: '28px', color: CSS.parchment, fontStyle: 'bold', stroke: CSS.ink, strokeThickness: 5 }).setOrigin(0, 0.5);
    this.goalT = scene.add.text(96 + P, 74, '', { fontFamily: FONT, fontSize: '18px', color: CSS.parchment, stroke: CSS.ink, strokeThickness: 4 }).setOrigin(0, 0.5);
    this.flipBtn = scene.add.image(W - 104 - P, H - 108, 'icoFlip').setScale(1.25).setInteractive();
    this.chimeBtn = scene.add.image(W - 240 - P, H - 80, 'icoChime').setScale(0.95).setInteractive();
    this.pauseBtn = scene.add.image(W - 46 - P, 46, 'icoPause').setScale(0.9).setInteractive();
    this.flipBtn.on('pointerdown', (p: Phaser.Input.Pointer) => { p.event?.stopPropagation?.(); onFlip(); this.flipBtn.setScale(1.15); });
    this.flipBtn.on('pointerup', () => this.flipBtn.setScale(1.25)); this.flipBtn.on('pointerout', () => this.flipBtn.setScale(1.25));
    this.chimeBtn.on('pointerdown', () => { onChime(); this.chimeBtn.setScale(0.86); });
    this.chimeBtn.on('pointerup', () => this.chimeBtn.setScale(0.95)); this.chimeBtn.on('pointerout', () => this.chimeBtn.setScale(0.95));
    this.pauseBtn.on('pointerup', onPause);
    this.container.add([this.g, this.scoreT, this.multT, this.clockT, this.goalT, this.flipBtn, this.chimeBtn, this.pauseBtn]);
  }
  isButton(x: number, y: number): boolean {
    const near = (img: Phaser.GameObjects.Image, r: number) => Math.hypot(x - img.x, y - img.y) < r;
    return near(this.flipBtn, 80) || near(this.chimeBtn, 64) || near(this.pauseBtn, 46);
  }
  update(s: HudState) {
    const g = this.g;
    g.clear();
    // Glass hourglass (top centre)
    const gx = W / 2, gy = 50;
    const fill = Phaser.Math.Clamp(s.glass / s.glassMax, 0, 1);
    const low = fill < 0.25;
    g.fillStyle(0x000000, 0.25).fillRoundedRect(gx - 112, gy - 30, 224, 60, 18);
    g.fillStyle(PAL.ink, 0.6).fillRoundedRect(gx - 104, gy - 12, 208, 24, 12);
    const col = s.standstill ? 0xe9e6ee : low ? (Math.floor(this.scene.time.now / 200) % 2 ? 0xc4552b : 0xe8b85a) : 0xe8b85a;
    g.fillStyle(col, 1).fillRoundedRect(gx - 100, gy - 8, 200 * fill, 16, 8);
    g.lineStyle(3, PAL.ink, 1).strokeRoundedRect(gx - 104, gy - 12, 208, 24, 12);
    // hourglass emblem
    g.fillStyle(PAL.brass, 1).fillRect(gx - 126, gy - 22, 22, 5).fillRect(gx - 126, gy + 17, 22, 5);
    g.fillStyle(0xeaf6f2, 0.9).fillTriangle(gx - 124, gy - 17, gx - 106, gy - 17, gx - 115, gy).fillTriangle(gx - 124, gy + 17, gx - 106, gy + 17, gx - 115, gy);
    g.fillStyle(PAL.gold, 1).fillTriangle(gx - 121, gy + 16, gx - 109, gy + 16, gx - 115, gy + 16 - 14 * fill);
    // Resonance bar
    const ry = gy + 28;
    g.fillStyle(PAL.ink, 0.65).fillRoundedRect(gx - 100, ry - 5, 200, 10, 5);
    g.fillStyle(s.harmony ? 0xffffff : s.water ? 0x7f9fa0 : 0x3fd6c9, 1).fillRoundedRect(gx - 98, ry - 3, 196 * (s.res / 100), 6, 3);
    for (const t of [25, 50]) g.fillStyle(PAL.parchment, 0.9).fillRect(gx - 98 + 1.96 * t, ry - 5, 2, 10);
    this.multT.setText(s.harmony ? 'HARMONY ×3' : `×${s.mult % 1 ? s.mult.toFixed(1) : s.mult}`).setColor(s.harmony ? '#FFFFFF' : CSS.gold);
    // Hour clock (top-left)
    const cx = 52 + this.pad, cy = 52, cr = 34 + 3 * (s.pulse || 0);
    g.fillStyle(0xefe4c8, 1).fillCircle(cx, cy, cr); g.lineStyle(3, PAL.ink, 1).strokeCircle(cx, cy, cr);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const on = i < s.barInHour;
      g.fillStyle(on ? (i >= 10 ? 0xc4552b : i >= 4 ? 0xe8b85a : 0x4f8f7e) : 0x2a2a3a, on ? 1 : 0.25).fillCircle(cx + Math.cos(a) * (cr - 8), cy + Math.sin(a) * (cr - 8), 3.6);
    }
    const ha = ((s.barInHour + s.beatFrac / 4) / 12) * Math.PI * 2 - Math.PI / 2;
    g.lineStyle(3, PAL.ink, 1).lineBetween(cx, cy, cx + Math.cos(ha) * (cr - 12), cy + Math.sin(ha) * (cr - 12));
    g.fillStyle(PAL.brass, 1).fillCircle(cx, cy, 4);
    this.clockT.setText(s.showClock ? `Day ${ROMAN[Math.min(12, s.day)] || s.day} · Hour ${s.hour}` : '');
    this.goalT.setText(s.goal || '');
    this.scoreT.setText(Math.floor(s.score).toLocaleString());
    // Tide vial ring around Flip button
    const fx = this.flipBtn.x, fy = this.flipBtn.y;
    g.lineStyle(10, PAL.ink, 0.55).beginPath().arc(fx, fy, 70, Math.PI * 0.75, Math.PI * 2.25).strokePath();
    g.lineStyle(7, s.tide < 20 ? 0xc4552b : 0x3fd6c9, 1).beginPath().arc(fx, fy, 70, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * (s.tide / s.tideMax)).strokePath();
    if (s.flipCd > 0) { g.fillStyle(0x2a2a3a, 0.5).slice(fx, fy, 58, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (s.flipCd / s.flipCdMax), false).fillPath(); }
    this.flipBtn.setTint(s.water ? 0xbff6f0 : 0xffffff);
    // Chime ring with notches
    const kx = this.chimeBtn.x, ky = this.chimeBtn.y;
    for (let i = 0; i < s.chargeMax; i++) {
      const a0 = -Math.PI / 2 + (i / s.chargeMax) * Math.PI * 2 + 0.08, a1 = -Math.PI / 2 + ((i + 1) / s.chargeMax) * Math.PI * 2 - 0.08;
      g.lineStyle(8, PAL.ink, 0.55).beginPath().arc(kx, ky, 52, a0, a1).strokePath();
      if (i < s.charges) g.lineStyle(5, 0xc4552b, 1).beginPath().arc(kx, ky, 52, a0, a1).strokePath();
      else if (i === s.charges) g.lineStyle(5, 0xc4552b, 0.45).beginPath().arc(kx, ky, 52, a0, a0 + (a1 - a0) * s.chargeProg).strokePath();
    }
    this.chimeBtn.setAlpha(s.charges > 0 ? 1 : 0.55);
    // beat ring (visible beat for accessibility)
    if (s.beatRing) {
      const k = 1 - (s.beatFrac % 1);
      const e = 6 * k * k;
      g.lineStyle(2 + 2 * k * k, s.standstill ? 0xe9e6ee : 0xf2e6cc, 0.2 + 0.7 * k * k).strokeRoundedRect(gx - 116 - e, gy - 34 - e, 232 + e * 2, 68 + e * 2, 20);
    }
  }
  setVisible(v: boolean) { this.container.setVisible(v); }
}

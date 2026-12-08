// Parchment + brass UI kit.
import Phaser from 'phaser';
import { CSS, FONT, HAND, PAL } from '../config';
import { AudioFX } from '../audio/music';

export const TXT = {
  title: (size = 64, color = CSS.ink): Phaser.Types.GameObjects.Text.TextStyle => ({ fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: 'bold' }),
  body: (size = 22, color = CSS.ink): Phaser.Types.GameObjects.Text.TextStyle => ({ fontFamily: FONT, fontSize: `${size}px`, color }),
  hand: (size = 30, color = CSS.ink): Phaser.Types.GameObjects.Text.TextStyle => ({ fontFamily: HAND, fontSize: `${size}px`, color, fontStyle: 'bold' }),
};

export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, alpha = 0.97): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.18).fillRoundedRect(x + 5, y + 7, w, h, 18);
  g.fillStyle(PAL.parchment, alpha).fillRoundedRect(x, y, w, h, 18);
  g.lineStyle(3, PAL.ink, 1).strokeRoundedRect(x, y, w, h, 18);
  g.lineStyle(1, PAL.ink, 0.35).strokeRoundedRect(x + 8, y + 8, w - 16, h - 16, 12);
  return g;
}

export interface Btn extends Phaser.GameObjects.Container { setEnabled(on: boolean): Btn; label: Phaser.GameObjects.Text }

export function button(scene: Phaser.Scene, x: number, y: number, label: string, onClick: () => void,
  opts: { w?: number; h?: number; color?: number; textColor?: string; size?: number } = {}): Btn {
  const w = opts.w ?? 240, h = opts.h ?? 64;
  const c = scene.add.container(x, y) as Btn;
  const g = scene.add.graphics();
  const col = opts.color ?? PAL.brass;
  const draw = (pressed: boolean, enabled: boolean) => {
    g.clear();
    if (!pressed) g.fillStyle(0x000000, 0.22).fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 14);
    g.fillStyle(enabled ? col : 0x9a9488, 1).fillRoundedRect(-w / 2, -h / 2 + (pressed ? 3 : 0), w, h, 14);
    g.fillStyle(0xffffff, 0.18).fillRoundedRect(-w / 2 + 6, -h / 2 + 5 + (pressed ? 3 : 0), w - 12, h * 0.32, 8);
    g.lineStyle(3, PAL.ink, 1).strokeRoundedRect(-w / 2, -h / 2 + (pressed ? 3 : 0), w, h, 14);
  };
  let enabled = true;
  draw(false, true);
  const t = scene.add.text(0, 0, label, { fontFamily: FONT, fontSize: `${opts.size ?? 26}px`, color: opts.textColor ?? CSS.ink, fontStyle: 'bold', align: 'center' }).setOrigin(0.5);
  c.add([g, t]);
  c.label = t;
  c.setSize(w, h);
  c.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
  c.on('pointerdown', () => { if (!enabled) return; draw(true, true); t.y = 3; });
  c.on('pointerout', () => { draw(false, enabled); t.y = 0; });
  c.on('pointerup', () => { if (!enabled) return; draw(false, true); t.y = 0; AudioFX.sfxPlay('ui'); onClick(); });
  c.setEnabled = (on: boolean) => { enabled = on; draw(false, on); t.setAlpha(on ? 1 : 0.6); return c; };
  return c;
}

export function iconButton(scene: Phaser.Scene, x: number, y: number, key: string, onClick: () => void, scale = 1): Phaser.GameObjects.Image {
  const img = scene.add.image(x, y, key).setScale(scale).setInteractive({ useHandCursor: true });
  img.on('pointerdown', () => img.setScale(scale * 0.92));
  img.on('pointerout', () => img.setScale(scale));
  img.on('pointerup', () => { img.setScale(scale); AudioFX.sfxPlay('ui'); onClick(); });
  return img;
}

export function fadeTo(scene: Phaser.Scene, key: string, data?: object): void {
  // fade every camera (scenes with a separate UI camera fade as one)
  for (const cam of scene.cameras.cameras) cam.fadeOut(260, 42, 42, 58);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}

export function paperOverlay(scene: Phaser.Scene, depth = 900): void {
  if (!scene.textures.exists('paper')) return;
  scene.add.tileSprite(0, 0, scene.scale.width, scene.scale.height, 'paper').setOrigin(0).setScrollFactor(0).setDepth(depth).setBlendMode(Phaser.BlendModes.MULTIPLY).setAlpha(0.55);
}

export function toast(scene: Phaser.Scene, text: string, y = 120, color = CSS.parchment): void {
  const t = scene.add.text(scene.scale.width / 2, y, text, { fontFamily: HAND, fontSize: '36px', color, fontStyle: 'bold', stroke: CSS.ink, strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0).setDepth(1000).setAlpha(0);
  scene.tweens.add({ targets: t, alpha: 1, y: y - 10, duration: 220, yoyo: true, hold: 1100, onComplete: () => t.destroy() });
}

/** Currencies strip shown on hub screens. */
export function topBar(scene: Phaser.Scene, timesand: number, cogs: number, marks: number, cx = scene.scale.width / 2, compact = false): Phaser.GameObjects.Container {
  const c = scene.add.container(0, 0).setScrollFactor(0).setDepth(500);
  const g = scene.add.graphics();
  const hw = compact ? 180 : 260;
  g.fillStyle(PAL.ink, 0.72).fillRoundedRect(cx - hw, 10, hw * 2, 50, 25);
  g.lineStyle(2, PAL.brass, 1).strokeRoundedRect(cx - hw, 10, hw * 2, 50, 25);
  const mk = (x: number, key: string, val: string) => {
    c.add(scene.add.image(x, 35, key).setScale(key === 'mote' ? 1.3 : 0.9));
    c.add(scene.add.text(x + 20, 35, val, { fontFamily: FONT, fontSize: '22px', color: CSS.parchment, fontStyle: 'bold' }).setOrigin(0, 0.5));
  };
  c.add(g);
  if (compact) { mk(cx - 150, 'mote', timesand.toLocaleString()); mk(cx - 10, 'cog', String(cogs)); mk(cx + 95, 'markOn', String(marks)); }
  else { mk(cx - 220, 'mote', timesand.toLocaleString()); mk(cx - 50, 'cog', String(cogs)); mk(cx + 100, 'markOn', `${marks} Marks`); }
  return c;
}

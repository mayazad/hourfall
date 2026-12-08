// Title screen + the wordless prologue ("Silence").
import Phaser from 'phaser';
import { W, H, GROUND_Y, CSS, FONT, HAND, safePad } from '../config';
import { ensure, wardSet } from '../art/textures';
import { LAYER_H } from '../art/wardArt';
import { wardById } from '../data/wards';
import { charById } from '../data/chars';
import { Player } from '../game/player';
import { Terrain, setTerrain } from '../game/terrain';
import { decorSet } from '../art/decor';
import { AudioFX } from '../audio/music';
import { S, save } from '../systems/save';
import { fadeTo, paperOverlay } from '../ui/ui';

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }
  layers: Phaser.GameObjects.TileSprite[] = []; waterLayers: Phaser.GameObjects.TileSprite[] = [];
  rays?: Phaser.GameObjects.Image; player!: Player; scroll = 0; mode: 'title' | 'prologue' = 'title'; started = false; sky!: Phaser.GameObjects.Graphics;
  async create() {
    setTerrain(new Terrain('flat'));
    this.started = false; this.mode = 'title'; this.scroll = 0;
    this.cameras.main.setBackgroundColor('#2A2A3A');
    await ensure(this, { ...wardSet('chimewind'), ...decorSet('chimewind') });
    const w = wardById('chimewind');
    this.sky = this.add.graphics();
    const col = (h: string) => Phaser.Display.Color.HexStringToColor(h).color;
    this.sky.fillGradientStyle(col(w.sand.skyTop), col(w.sand.skyTop), col('#E9A86A'), col('#E9A86A'), 1).fillRect(0, 0, W, H);
    this.add.image(980, 330, 'halo').setScale(3).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.6).setTint(0xfff0c8);
    this.rays = this.add.image(980, 330, 'rays').setScale(2.2).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.26).setTint(0xffe2a0);
    this.add.image(980, 330, 'sun').setScale(1.2);
    const mk = (st: 'sand' | 'water') => [
      this.add.tileSprite(0, GROUND_Y - LAYER_H.far + 70, W, LAYER_H.far, `chimewind_${st}_far`).setOrigin(0),
      this.add.tileSprite(0, GROUND_Y - LAYER_H.mid + 34, W, LAYER_H.mid, `chimewind_${st}_mid`).setOrigin(0),
      this.add.tileSprite(0, GROUND_Y - 40, W, LAYER_H.ground, `chimewind_${st}_ground`).setOrigin(0),
    ];
    this.layers = mk('sand'); this.waterLayers = mk('water');
    this.waterLayers.forEach(l => l.setVisible(false));
    this.player = new Player(this, charById('kairo'));
    this.player.root.setPosition(330, GROUND_Y);
    this.player.body.setScale(1.25);
    this.add.tileSprite(0, H - LAYER_H.near + 50, W, LAYER_H.near, 'chimewind_sand_near').setOrigin(0).setDepth(70);
    try { const fx = (this.cameras.main as any).postFX; if (fx) { const g = fx.addColorMatrix(); g.saturate(0.28); g.contrast(0.1, true); fx.addVignette(0.5, 0.5, 0.92, 0.28); } } catch { /* canvas */ }
    const title = this.add.text(W / 2 + 150, 170, 'HOURFALL', { fontFamily: FONT, fontSize: '104px', color: CSS.gold, fontStyle: 'bold', stroke: CSS.ink, strokeThickness: 12 }).setOrigin(0.5).setDepth(160);
    const tag = this.add.text(W / 2 + 150, 252, 'Run the sand. Turn the glass.', { fontFamily: HAND, fontSize: '40px', color: CSS.parchment, fontStyle: 'bold', stroke: CSS.ink, strokeThickness: 7 }).setOrigin(0.5).setDepth(160);
    const tap = this.add.text(W / 2 + 150, 330, S().prologueSeen ? 'Tap to continue' : 'Tap to begin', { fontFamily: FONT, fontSize: '34px', color: '#FFF4DC', fontStyle: 'bold', stroke: CSS.ink, strokeThickness: 8 }).setOrigin(0.5).setDepth(160);
    this.tweens.add({ targets: tap, alpha: 0.35, yoyo: true, repeat: -1, duration: 900 });
    this.add.text(W - 16 - safePad(), H - 12, 'v0.6 · early access build', { fontFamily: FONT, fontSize: '14px', color: CSS.parchment }).setOrigin(1, 1).setDepth(160).setAlpha(0.6);
    this.cameras.main.fadeIn(500, 42, 42, 58);
    this.input.once('pointerup', () => {
      if (this.started) return;
      this.started = true;
      AudioFX.unlock();
      AudioFX.start({ id: 'chimewind', bpm: 92, root: 60, scale: [0, 2, 4, 7, 9] });
      if (S().prologueSeen) { AudioFX.stop(); fadeTo(this, 'WorldMap'); return; }
      this.tweens.killTweensOf(tap);
      this.tweens.add({ targets: [title, tag, tap], alpha: 0, duration: 400 });
      this.prologue();
    });
  }
  prologue() {
    this.mode = 'prologue';
    AudioFX.setStandstill(true);
    const cam = this.cameras.main;
    let fx: any = null;
    try { fx = (cam as any).postFX?.addColorMatrix(); fx?.grayscale?.(0.9); } catch { /* canvas */ }
    this.player.pose = 'idle';
    const say = this.add.text(W / 2, 150, 'The great clock of Orrerra cracked at the Twelfth hour.\nSince then, nothing has moved.', { fontFamily: HAND, fontSize: '38px', color: CSS.parchment, fontStyle: 'bold', stroke: CSS.ink, strokeThickness: 7, align: 'center' }).setOrigin(0.5).setDepth(170).setAlpha(0);
    this.tweens.add({ targets: say, alpha: 1, duration: 900, delay: 300 });
    const hint = this.add.image(W / 2, H / 2 - 40, 'icoChime').setScale(1.4).setDepth(170).setAlpha(0);
    const hintT = this.add.text(W / 2, H / 2 + 26, 'tap to strike the fork', { fontFamily: HAND, fontSize: '28px', color: CSS.parchment, fontStyle: 'bold', stroke: CSS.ink, strokeThickness: 6 }).setOrigin(0.5).setDepth(170).setAlpha(0);
    this.tweens.add({ targets: [hint, hintT], alpha: 1, delay: 1600, duration: 600, yoyo: true, hold: 700, repeat: -1 });
    this.time.delayedCall(1400, () => {
      this.input.once('pointerup', () => {
        hint.destroy(); hintT.destroy(); this.tweens.add({ targets: say, alpha: 0, duration: 300 });
        this.player.chime();
        AudioFX.sfxPlay('chime', 0);
        const ring = this.add.image(this.player.root.x, GROUND_Y - 70, 'ring').setScale(0.3).setDepth(90).setTint(0xe2fffa);
        this.tweens.add({ targets: ring, scale: 8, alpha: 0, duration: 900 });
        try { fx?.reset?.(); } catch { /* ignore */ }
        AudioFX.setStandstill(false);
        AudioFX.setState('water');
        this.layers.forEach(l => l.setVisible(false)); this.waterLayers.forEach(l => l.setVisible(true));
        cam.flash(300, 200, 255, 250);
        this.time.delayedCall(1300, () => {
          AudioFX.setState('sand');
          this.waterLayers.forEach(l => l.setVisible(false)); this.layers.forEach(l => l.setVisible(true));
          AudioFX.sfxPlay('gate');
          const t = this.add.text(W / 2, H / 2 - 120, '…something far away answers.', { fontFamily: HAND, fontSize: '40px', color: CSS.parchment, fontStyle: 'bold', stroke: CSS.ink, strokeThickness: 7 }).setOrigin(0.5).setDepth(170).setAlpha(0);
          this.tweens.add({ targets: t, alpha: 1, duration: 600 });
          this.time.delayedCall(2200, () => {
            S().prologueSeen = true; save(); AudioFX.stop();
            fadeTo(this, 'Run', { mode: 'quest', ward: 'chimewind', quest: 'chimewind_01' });
          });
        });
      });
    });
  }
  update(_t: number, dms: number) {
    if (!this.player) return;
    const dt = dms / 1000;
    const moving = this.mode === 'title';
    if (moving) this.scroll += dt * 220;
    if (this.rays) this.rays.rotation += dt * 0.03;
    const all = [this.layers, this.waterLayers];
    for (const set of all) { set[0].tilePositionX = this.scroll * 0.12; set[1].tilePositionX = this.scroll * 0.35; set[2].tilePositionX = this.scroll; }
    this.player.pose = moving ? 'run' : this.player.pose;
    this.player.animate(dt, moving ? 300 : 0, false);
    this.player.drawStreamer(dt, moving ? 300 : 40, 0);
  }
}

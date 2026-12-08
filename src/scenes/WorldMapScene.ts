// The world map of Orrerra: seven Wards around the Great Dial; the Wayhouse walks between them.
import Phaser from 'phaser';
import { W, H, CSS, FONT, HAND, PAL, safePad } from '../config';
import { ensure, worldMapSet } from '../art/textures';
import { MAP_W, MAP_H } from '../art/maps';
import { WARDS, type WardId, type Ward } from '../data/wards';
import { S, save, wardStones, totalMarks } from '../systems/save';
import { button, panel, topBar, fadeTo, paperOverlay, TXT } from '../ui/ui';
import { moonsToday, IRI, VELL, IRI_FX, VELL_FX } from '../systems/moons';
import { AudioFX } from '../audio/music';

/** Every Ward that has been built is open from the start; waking its Warden is the goal, not the key. */
export function wardUnlocked(id: WardId): boolean {
  return id === 'chimewind' || id === 'marsh' || id === 'drylow';
}

export class WorldMapScene extends Phaser.Scene {
  constructor() { super('WorldMap'); }
  house!: Phaser.GameObjects.Image; drag: { x: number; y: number; sx: number; sy: number; moved: boolean } | null = null;
  walking = false; uiCam!: Phaser.Cameras.Scene2D.Camera; markers: Phaser.GameObjects.Container[] = []; pinch: number | null = null;
  // world bounds: the chart plus open sea, shaped to the screen so "zoomed all the way out" fits exactly
  static readonly BH = MAP_H + 220; static readonly BW = Math.max(MAP_W + 320, (MAP_H + 220) * W / H);
  readonly minZoom = H / WorldMapScene.BH; readonly maxZoom = 1.15;
  /** Keep an object on the fixed UI layer (not zoomed or panned by the map camera). */
  ui<T extends Phaser.GameObjects.GameObject>(o: T): T { this.cameras.main.ignore(o); return o; }
  setZoom(z: number) { this.cameras.main.setZoom(Phaser.Math.Clamp(z, this.minZoom, this.maxZoom)); }
  async create() {
    this.walking = false; this.markers = []; this.pinch = null;
    this.cameras.main.setBackgroundColor('#CFD7C4');   // same sea tone as the map's edge
    const loading = this.add.text(W / 2, H / 2, 'Unrolling the map…', TXT.title(36, CSS.ink)).setOrigin(0.5);
    await ensure(this, worldMapSet());
    loading.destroy();
    // open sea beyond the chart so zooming out never shows a hard edge
    const sea = this.add.graphics();
    const rng = new Phaser.Math.RandomDataGenerator(['sea']);
    for (let i = 0; i < 160; i++) {
      const x = rng.between(MAP_W / 2 - WorldMapScene.BW / 2, MAP_W / 2 + WorldMapScene.BW / 2), y = rng.between(-110, MAP_H + 110);
      if (x > 20 && x < MAP_W - 20 && y > 20 && y < MAP_H - 20) continue;
      sea.lineStyle(2, 0x7e9c90, 0.6).beginPath().arc(x, y, 9, Math.PI * 1.1, Math.PI * 1.9).strokePath().beginPath().arc(x + 16, y, 9, Math.PI * 1.1, Math.PI * 1.9).strokePath();
    }
    this.add.image(0, 0, 'worldmap').setOrigin(0);
    const cam = this.cameras.main;
    cam.setBounds(MAP_W / 2 - WorldMapScene.BW / 2, MAP_H / 2 - WorldMapScene.BH / 2, WorldMapScene.BW, WorldMapScene.BH);
    const last = WARDS.find(w => w.id === S().lastWard) || WARDS[0];
    // open on the whole of Orrerra, then settle toward the Ward you were last in
    cam.setZoom(this.minZoom); cam.centerOn(MAP_W / 2, MAP_H / 2);
    // ward markers
    for (const w of WARDS) this.marker(w);
    this.house = this.add.image(last.map.x + 70, last.map.y + 10, 'wayhouse').setScale(0.55).setDepth(30).setOrigin(0.5, 1);
    this.tweens.add({ targets: this.house, y: this.house.y - 6, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.easeInOut' });
    const worldObjs = this.children.list.slice();
    paperOverlay(this, 400);
    // UI (drawn by a second, fixed camera so it never zooms with the map)
    topBar(this, S().timesand, S().cogs, totalMarks());
    const ui = this.add.container(0, 0).setScrollFactor(0).setDepth(500);
    const P = safePad();
    const pill = this.add.graphics();
    pill.fillStyle(PAL.parchment, 0.92).fillRoundedRect(W - 262 - P, 14, 248, 84, 18).lineStyle(2, PAL.ink, 0.8).strokeRoundedRect(W - 262 - P, 14, 248, 84, 18);
    ui.add(pill);
    ui.add(button(this, 130 + P, H - 50, 'Wayhouse', () => fadeTo(this, 'Wayhouse'), { w: 210, h: 58 }));
    ui.add(button(this, W - 150 - P, H - 50, 'Daily Alignment', () => this.dailyPanel(), { w: 260, h: 58, color: 0xc8c0e8 }));
    ui.add(button(this, 70 + P, 40, '‹ Title', () => fadeTo(this, 'Title'), { w: 120, h: 46, size: 20, color: 0xe9ddc0 }));
    const m = moonsToday();
    ui.add(this.add.image(W - 170 - P, 42, 'iri').setScale(0.42));
    ui.add(this.add.image(W - 110 - P, 44, 'vell').setScale(0.5));
    ui.add(this.add.text(W - 138 - P, 80, `${IRI[m.iri]} Iri · ${VELL[m.vell]} Vell${m.grand ? ' · GRAND' : ''}`, { fontFamily: HAND, fontSize: '21px', color: CSS.ink, fontStyle: 'bold' }).setOrigin(0.5));
    const hint = this.add.text(W / 2, H - 22, 'Drag to explore · pinch or scroll to zoom · tap a Ward', { fontFamily: HAND, fontSize: '24px', color: CSS.ink, fontStyle: 'bold', backgroundColor: '#EFE4C8CC', padding: { x: 12, y: 2 } }).setOrigin(0.5);
    ui.add(hint); this.tweens.add({ targets: hint, alpha: 0, delay: 6000, duration: 800 });
    ui.add(button(this, W - 46 - P, 330, '+', () => cam.zoomTo(Phaser.Math.Clamp(cam.zoom * 1.3, this.minZoom, this.maxZoom), 250), { w: 56, h: 56, size: 30, color: 0xe9ddc0 }));
    ui.add(button(this, W - 46 - P, 396, '−', () => cam.zoomTo(Phaser.Math.Clamp(cam.zoom / 1.3, this.minZoom, this.maxZoom), 250), { w: 56, h: 56, size: 30, color: 0xe9ddc0 }));
    ui.add(button(this, W - 46 - P, 462, '◎', () => { cam.zoomTo(this.minZoom, 400); cam.pan(MAP_W / 2, MAP_H / 2, 400); }, { w: 56, h: 56, size: 26, color: 0xe9ddc0 }));
    this.uiCam = this.cameras.add(0, 0, W, H).setName('ui');
    const uiObjs = this.children.list.filter(o => !worldObjs.includes(o));
    cam.ignore(uiObjs); this.uiCam.ignore(worldObjs);
    // pan
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { this.drag = { x: p.x, y: p.y, sx: cam.scrollX, sy: cam.scrollY, moved: false }; });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const p1 = this.input.pointer1, p2 = this.input.pointer2;
      if (p1.isDown && p2.isDown) {          // pinch to zoom
        const d = Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y);
        if (this.pinch) this.setZoom(cam.zoom * (d / this.pinch));
        this.pinch = d; if (this.drag) this.drag.moved = true; return;
      }
      this.pinch = null;
      if (!this.drag || !p.isDown) return;
      const dx = (p.x - this.drag.x) / cam.zoom, dy = (p.y - this.drag.y) / cam.zoom;
      if (Math.abs(p.x - this.drag.x) + Math.abs(p.y - this.drag.y) > 8) this.drag.moved = true;
      cam.setScroll(this.drag.sx - dx, this.drag.sy - dy);
    });
    this.input.on('pointerup', () => { this.pinch = null; this.time.delayedCall(0, () => { this.drag = null; }); });
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => this.setZoom(cam.zoom * (dy > 0 ? 0.9 : 1.1)));
    this.cameras.main.fadeIn(350, 42, 42, 58);
    AudioFX.unlock();
  }

  marker(w: Ward) {
    const unlocked = w.released && wardUnlocked(w.id);
    const x = w.map.x, y = w.map.y;
    const c = this.add.container(x, y + 96).setDepth(20);
    this.markers.push(c);
    const g = this.add.graphics();
    const wide = 300;
    g.fillStyle(0x000000, 0.2).fillRoundedRect(-wide / 2 + 4, -26 + 5, wide, 70, 16);
    g.fillStyle(unlocked ? PAL.parchment : 0xd8ccb4, 1).fillRoundedRect(-wide / 2, -26, wide, 70, 16);
    g.lineStyle(3, PAL.ink, 1).strokeRoundedRect(-wide / 2, -26, wide, 70, 16);
    c.add(g);
    c.add(this.add.text(0, -6, w.name, { fontFamily: FONT, fontSize: '24px', color: CSS.ink, fontStyle: 'bold' }).setOrigin(0.5));
    let sub = '';
    if (!w.released) sub = `Ward ${w.order} · coming in a later season`;
    else if (!unlocked) sub = `Wake the ${WARDS[w.order - 2].warden} to open`;
    else { const st = wardStones(w.id); sub = `${st}/12 Hour-Stones${S().wards[w.id].woken ? ` · ${w.warden} woken` : ''}`; }
    c.add(this.add.text(0, 22, sub, { fontFamily: HAND, fontSize: '22px', color: CSS.muted, fontStyle: 'bold' }).setOrigin(0.5));
    if (!unlocked) {
      const cover = this.add.graphics().setDepth(15);
      cover.fillStyle(0xe3c890, 0.55).fillEllipse(x, y, 520, 300);
      for (let i = 0; i < 18; i++) cover.fillStyle(0xd9b070, 0.5).fillEllipse(x + Phaser.Math.Between(-220, 220), y + Phaser.Math.Between(-110, 110), Phaser.Math.Between(40, 120), Phaser.Math.Between(14, 30));
      this.add.image(x, y - 30, 'lock').setDepth(16).setScale(1.2);
    } else {
      const stones = wardStones(w.id);
      // a little Hour-Stone dial pinned to the left of the name plate
      const bx = -wide / 2 - 4, by = 8;
      c.add(this.add.circle(bx, by, 42, 0xefe4c8).setStrokeStyle(3, PAL.ink));
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        c.add(this.add.circle(bx + Math.cos(a) * 30, by + Math.sin(a) * 30, 6, i < stones ? 0xe8b85a : 0x2a2a3a, i < stones ? 1 : 0.25).setStrokeStyle(1.5, PAL.ink));
      }
      c.add(this.add.text(bx, by, String(w.order), { fontFamily: FONT, fontSize: '22px', color: CSS.ink, fontStyle: 'bold' }).setOrigin(0.5));
      if (w.id === S().lastWard) this.tweens.add({ targets: c, angle: { from: -1.5, to: 1.5 }, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.easeInOut' });
    }
    const hit = this.add.zone(x, y, 460, 320).setInteractive({ useHandCursor: unlocked });
    hit.on('pointerup', () => {
      if (this.drag?.moved || this.walking) return;
      if (!unlocked) { this.cameras.main.shake(120, 0.004); return; }
      this.walkTo(w);
    });
  }

  update() {
    const z = this.cameras.main.zoom;
    const k = Phaser.Math.Clamp(0.7 / z, 1, 1.6);   // name plates stay readable when zoomed out
    for (const m of this.markers) m.setScale(k);
    this.house?.setScale(0.55 * Phaser.Math.Clamp(0.7 / z, 1, 1.5));
  }

  walkTo(w: Ward) {
    this.walking = true;
    AudioFX.sfxPlay('ui');
    const dist = Phaser.Math.Distance.Between(this.house.x, this.house.y, w.map.x + 70, w.map.y + 10);
    this.cameras.main.pan(w.map.x, w.map.y - 60, Math.min(1400, 300 + dist * 0.8), 'Sine.easeInOut');
    this.cameras.main.zoomTo(1, Math.min(1400, 300 + dist * 0.8), 'Sine.easeInOut');
    this.tweens.add({
      targets: this.house, x: w.map.x + 70, y: w.map.y + 10, duration: Math.min(1400, 300 + dist * 0.8), ease: 'Sine.easeInOut',
      onComplete: () => { S().lastWard = w.id; save(); fadeTo(this, 'WardMap', { ward: w.id }); },
    });
  }

  dailyPanel() {
    const m = moonsToday();
    const c = this.ui(this.add.container(0, 0).setScrollFactor(0).setDepth(600));
    c.add(this.add.rectangle(0, 0, W, H, 0x1d1b2b, 0.55).setOrigin(0).setInteractive());
    c.add(panel(this, W / 2 - 330, 110, 660, 480));
    c.add(this.add.text(W / 2, 160, 'Daily Alignment', TXT.title(42)).setOrigin(0.5));
    c.add(this.add.image(W / 2 - 200, 260, 'iri').setScale(0.9));
    c.add(this.add.image(W / 2 + 200, 260, 'vell').setScale(1.1));
    c.add(this.add.text(W / 2 - 200, 330, `Iri · ${IRI[m.iri]}`, TXT.title(24)).setOrigin(0.5));
    c.add(this.add.text(W / 2 - 200, 364, IRI_FX[m.iri], { ...TXT.body(18, CSS.muted), align: 'center', wordWrap: { width: 280 } }).setOrigin(0.5, 0));
    c.add(this.add.text(W / 2 + 200, 330, `Vell · ${VELL[m.vell]}`, TXT.title(24)).setOrigin(0.5));
    c.add(this.add.text(W / 2 + 200, 364, VELL_FX[m.vell], { ...TXT.body(18, CSS.muted), align: 'center', wordWrap: { width: 280 } }).setOrigin(0.5, 0));
    const best = S().daily[`d${Math.floor(Date.now() / 86400000)}`] || 0;
    c.add(this.add.text(W / 2, 440, `Same seed for everyone today · your best: ${best.toLocaleString()}`, TXT.hand(24, CSS.ink)).setOrigin(0.5));
    const ward = (['chimewind', 'marsh', 'drylow'] as WardId[]).filter(wardUnlocked);
    const pick = ward[Math.floor(Date.now() / 86400000) % ward.length];
    c.add(button(this, W / 2 - 130, 520, 'Run today’s Day', () => fadeTo(this, 'Run', { mode: 'daily', ward: pick }), { w: 260, color: 0x3fd6c9 }));
    c.add(button(this, W / 2 + 150, 520, 'Close', () => c.destroy(), { w: 180, color: 0xe9ddc0 }));
  }
}

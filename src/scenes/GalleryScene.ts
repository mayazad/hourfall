// Dev-only art gallery (?gallery=ward&st=sand|water&page=scene|objects|wardens).
import Phaser from 'phaser';
import { W, H, GROUND_Y } from '../config';
import { ensure, wardSet } from '../art/textures';
import { LAYER_H } from '../art/wardArt';
import { wardById, type WardId } from '../data/wards';
import { objectArt } from '../art/objects';

export class GalleryScene extends Phaser.Scene {
  constructor() { super('Gallery'); }
  async create() {
    const q = new URLSearchParams(location.search);
    const id = (q.get('gallery') || 'chimewind') as WardId;
    const st = (q.get('st') || 'sand') as 'sand' | 'water';
    const page = q.get('page') || 'scene';
    if (page === 'objects') {
      const keys = Object.keys(objectArt());
      let x = 40, y = 40, rowH = 0;
      for (const k of keys) {
        const img = this.add.image(x, y, k).setOrigin(0);
        const s = Math.min(1, 160 / img.height, 200 / img.width);
        img.setScale(s);
        this.add.text(x, y + img.displayHeight + 2, k, { fontSize: '12px', color: '#fff' });
        x += img.displayWidth + 20; rowH = Math.max(rowH, img.displayHeight + 20);
        if (x > W - 160) { x = 40; y += rowH; rowH = 0; }
      }
      return;
    }
    if (page === 'wardens') {
      this.cameras.main.setBackgroundColor('#88a');
      this.add.image(20, 20, 'bellhorn').setOrigin(0).setScale(0.6);
      this.add.image(580, 20, 'heron').setOrigin(0).setScale(0.6);
      this.add.image(580, 300, 'nautilus').setOrigin(0).setScale(0.6);
      ['kairo', 'sable', 'brann', 'moth'].forEach((c, i) => {
        ['head', 'torso', 'arm', 'fore', 'thigh', 'shin'].forEach((p, j) => this.add.image(40 + j * 70, 360 + i * 85, `${c}_${p}`).setOrigin(0).setScale(0.5));
      });
      this.add.image(500, 400, 'prop_diapason').setOrigin(0).setScale(0.5);
      this.add.image(540, 400, 'prop_board').setOrigin(0).setScale(0.5);
      return;
    }
    await ensure(this, wardSet(id));
    const w = wardById(id);
    const p = st === 'sand' ? w.sand : w.water;
    const g = this.add.graphics();
    g.fillGradientStyle(Phaser.Display.Color.HexStringToColor(p.skyTop).color, Phaser.Display.Color.HexStringToColor(p.skyTop).color, Phaser.Display.Color.HexStringToColor(p.skyBot).color, Phaser.Display.Color.HexStringToColor(p.skyBot).color, 1);
    g.fillRect(0, 0, W, H);
    this.add.image(980, 130, 'sun').setScale(0.8);
    this.add.tileSprite(0, GROUND_Y - LAYER_H.far + 60, W, LAYER_H.far, `${id}_${st}_far`).setOrigin(0).setTilePosition(200, 0);
    this.add.tileSprite(0, GROUND_Y - LAYER_H.mid + 30, W, LAYER_H.mid, `${id}_${st}_mid`).setOrigin(0).setTilePosition(300, 0);
    if (q.has('life')) this.add.tileSprite(0, GROUND_Y - LAYER_H.life + 30, W, LAYER_H.life, `${id}_life`).setOrigin(0);
    this.add.tileSprite(0, GROUND_Y - 40, W, LAYER_H.ground, `${id}_${st}_ground`).setOrigin(0);
    this.add.image(400, GROUND_Y - 30, 'gear').setOrigin(0.5);
    this.add.image(600, GROUND_Y, 'sandwall').setOrigin(0.5, 1);
    this.add.image(760, GROUND_Y - 120, 'wellS');
    this.add.image(820, GROUND_Y - 120, 'mote');
    this.add.tileSprite(0, H - LAYER_H.near + 40, W, LAYER_H.near, `${id}_${st}_near`).setOrigin(0).setAlpha(0.95);
    this.add.tileSprite(0, 0, W, H, 'paper').setOrigin(0).setBlendMode(Phaser.BlendModes.MULTIPLY).setAlpha(0.55);
  }
}

import Phaser from 'phaser';
import { W, H, CSS, FONT } from '../config';
import { coreSet, ensure, makeGrain, wardenSet } from '../art/textures';
import { loadSave, S, devRichSave } from '../systems/save';
import { AudioFX } from '../audio/music';
import { fontsReady } from '../fontsReady';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    // hand-keyed character animation rendered from the model sheets
    for (const id of ['kairo', 'sable']) {
      this.load.atlas(`${id}_anim`, `chars/${id}.webp`, `chars/${id}.json`);
      this.load.image(`${id}_head`, `chars/${id}_head.png`);   // portrait from the model sheet (replaces the generated icon)
    }
    this.load.on('loaderror', () => { /* missing atlas: that character falls back to the procedural rig */ });
  }
  async create() {
    loadSave();
    if (new URLSearchParams(location.search).has('richsave')) devRichSave();
    AudioFX.setVolumes(S().settings.music, S().settings.sfx);
    const g = this.add.graphics();
    const title = this.add.text(W / 2, H / 2 - 60, 'HOURFALL', { fontFamily: FONT, fontSize: '64px', color: CSS.parchment, fontStyle: 'bold' }).setOrigin(0.5);
    const sub = this.add.text(W / 2, H / 2 + 70, 'turning the glass…', { fontFamily: FONT, fontSize: '20px', color: CSS.parchment }).setOrigin(0.5).setAlpha(0.7);
    const bar = (p: number) => {
      g.clear();
      g.lineStyle(2, 0xf2e6cc, 0.8).strokeRoundedRect(W / 2 - 200, H / 2 + 20, 400, 16, 8);
      g.fillStyle(0xe8b85a, 1).fillRoundedRect(W / 2 - 196, H / 2 + 24, Math.max(8, 392 * p), 8, 4);
    };
    bar(0);
    await fontsReady;
    try {
      const f = (document as any).fonts;
      await Promise.all(['bold 40px Fraunces', '40px Fraunces', '600 40px Fraunces', 'italic 40px Fraunces', 'bold 30px Caveat', '500 30px Caveat'].map(s => f?.load?.(s)));
    } catch { /* fonts optional */ }
    makeGrain(this);
    await ensure(this, { ...coreSet(), ...wardenSet() }, p => bar(p));
    title.destroy(); sub.destroy(); g.destroy();
    const params = new URLSearchParams(location.search);
    if (params.has('gallery')) this.scene.start('Gallery');
    else if (params.has('quest')) { const q = params.get('quest')!; this.scene.start('Run', { mode: 'quest', ward: q.split('_')[0], quest: q, autoplay: params.has('auto') }); }
    else if (params.has('run')) this.scene.start('Run', { mode: 'endless', ward: params.get('run') || 'chimewind', autoplay: params.has('auto') });
    else if (params.has('map')) this.scene.start('WorldMap');
    else if (params.has('scene')) this.scene.start(params.get('scene')!, params.has('ward') ? { ward: params.get('ward') } : params.has('room') ? { room: params.get('room') } : {});
    else this.scene.start('Title');
  }
}

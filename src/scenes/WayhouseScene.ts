// The Wayhouse hub: Hearth (characters + Dial), Pocket Orrery, Shell Rack & Almanac, Workbench, Wardrobe, Settings.
import Phaser from 'phaser';
import { W, H, CSS, FONT, HAND, PAL, safePad } from '../config';
import { CHARS, NODE_COST, MASTERY_XP, charById } from '../data/chars';
import { WARDS, PLAYABLE, wardById } from '../data/wards';
import { S, save, wardStones, totalMarks, resetSave } from '../systems/save';
import { button, panel, topBar, fadeTo, paperOverlay, TXT, toast } from '../ui/ui';
import { AudioFX } from '../audio/music';
import { TRAILS } from '../data/cosmetics';

const ROOMS = ['Hearth', 'Pocket Orrery', 'Shell Rack', 'Workbench', 'Wardrobe', 'Settings'] as const;
type Room = typeof ROOMS[number];
const RELICS: Record<string, [string, string]> = { bell_fragment: ['Bell Fragment', '+1 Chime charge'], heron_feather: ['Heron Feather', 'First hit each run bounces you up'], nautilus_whorl: ['Nautilus Whorl', 'First Tidefall each run is a free ride'] };
const TUNINGS: Record<string, [string, string, number]> = { reverb: ['Reverb', 'Chime undoes a hit from the last second', 0], wide: ['Wide', 'Chime area +30%', 40], quick: ['Quick', 'Chime charges 20% faster', 60], sharp: ['Sharp', 'Chime breaks crates for Cogs', 80], warm: ['Warm', 'Chime heals 8 Glass', 100], low: ['Low', 'Chime lasts 50% longer', 120] };

export function masteryRank(xp: number): number { let r = 0, need = MASTERY_XP(0), acc = 0; while (xp >= acc + need && r < 12) { acc += need; r++; need = MASTERY_XP(r); } return r; }

export class WayhouseScene extends Phaser.Scene {
  constructor() { super('Wayhouse'); }
  room: Room = 'Hearth'; content?: Phaser.GameObjects.Container; tabs?: Phaser.GameObjects.Container; charSel = 'kairo'; bar?: Phaser.GameObjects.Container;
  init(d: { room?: Room }) { this.room = d?.room || 'Hearth'; this.charSel = S().selectedChar; }
  create() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x3e3a5a, 0x3e3a5a, 0x7a5a4a, 0x7a5a4a, 1).fillRect(0, 0, W, H);
    // cozy interior: beams, window with dusk, lantern
    g.fillStyle(0x5e4430, 1).fillRect(0, 0, W, 26).fillRect(0, H - 40, W, 40);
    for (let x = 40; x < W; x += 220) g.fillStyle(0x4a3424, 1).fillRect(x, 0, 18, H);
    this.add.image(140, 600, 'wayhouse').setScale(0.9).setAlpha(0.35);
    paperOverlay(this, 50);
    this.bar = topBar(this, S().timesand, S().cogs, totalMarks());
    button(this, 80 + safePad(), 40, '‹ Map', () => fadeTo(this, 'WorldMap'), { w: 130, h: 48, size: 22, color: 0xe9ddc0 }).setDepth(600);
    this.draw();
    this.cameras.main.fadeIn(300, 42, 42, 58);
  }
  refreshBar() { this.bar?.destroy(); this.bar = topBar(this, S().timesand, S().cogs, totalMarks()); }
  draw() {
    this.content?.destroy();
    const c = this.add.container(0, 0).setDepth(200);
    this.content = c;
    this.tabs?.destroy();
    this.tabs = this.add.container(0, 0).setDepth(100);
    ROOMS.forEach((r, i) => this.tabs!.add(button(this, 130, 140 + i * 82, r, () => { this.room = r; this.draw(); }, { w: 220, h: 64, size: 22, color: r === this.room ? 0xe8b85a : 0xe9ddc0 })));
    c.add(panel(this, 270, 76, W - 300, H - 110));
    const x0 = 300, y0 = 100;
    if (this.room === 'Hearth') this.hearth(c, x0, y0);
    if (this.room === 'Pocket Orrery') this.orrery(c, x0, y0);
    if (this.room === 'Shell Rack') this.shells(c, x0, y0);
    if (this.room === 'Workbench') this.workbench(c, x0, y0);
    if (this.room === 'Wardrobe') this.wardrobe(c, x0, y0);
    if (this.room === 'Settings') this.settings(c, x0, y0);
  }

  hearth(c: Phaser.GameObjects.Container, x0: number, y0: number) {
    c.add(this.add.text(x0, y0, 'The Hearth', TXT.title(34)));
    // character cards
    CHARS.forEach((ch, i) => {
      const cs = S().chars[ch.id];
      const x = x0 + 10 + i * 112, y = y0 + 60;
      const g = this.add.graphics();
      const sel = this.charSel === ch.id;
      g.fillStyle(sel ? 0xe8b85a : cs.unlocked ? 0xf6eed8 : 0xb8b0a0, 1).fillRoundedRect(x, y, 100, 120, 12).lineStyle(sel ? 4 : 2, PAL.ink).strokeRoundedRect(x, y, 100, 120, 12);
      c.add(g);
      const head = this.add.image(x + 50, y + 50, `${ch.id}_head`).setScale(0.7);
      if (!cs.unlocked) head.setTint(0x333344);
      c.add(head);
      c.add(this.add.text(x + 50, y + 104, cs.unlocked ? ch.name : '???', TXT.title(18)).setOrigin(0.5));
      const z = this.add.zone(x + 50, y + 60, 100, 120).setInteractive({ useHandCursor: true });
      z.on('pointerup', () => { this.charSel = ch.id; this.draw(); });
      c.add(z);
    });
    const ch = charById(this.charSel);
    const cs = S().chars[ch.id];
    const tx = x0 + 470;
    c.add(this.add.text(tx, y0 + 50, ch.name, TXT.title(30)));
    const info = cs.unlocked
      ? `${ch.role}\nChime · ${ch.chime}: ${ch.chimeText}\nPassive: ${ch.passive}\nWeakness: ${ch.weakness}`
      : `Locked. ${ch.unlockQuest ? `Joins after ${wardById(ch.unlockQuest.split('_')[0] as any).name} quest ${Number(ch.unlockQuest.split('_')[1])}.` : ''}`;
    c.add(this.add.text(tx, y0 + 92, info, { ...TXT.body(18), wordWrap: { width: 440 }, lineSpacing: 6 }));
    if (cs.unlocked) {
      const selB = button(this, tx + 110, y0 + 232, S().selectedChar === ch.id ? 'Running as' : 'Run as', () => { S().selectedChar = ch.id; save(); this.draw(); }, { w: 200, h: 50, size: 20, color: S().selectedChar === ch.id ? 0x3fd6c9 : 0xe8b85a });
      c.add(selB);
    }
    // Dial: 12-node clock face
    const rank = masteryRank(cs.xp);
    const cx = x0 + 230, cy = y0 + 400, r = 140;
    c.add(this.add.circle(cx, cy, r + 30, 0xefe4c8).setStrokeStyle(3, PAL.ink));
    c.add(this.add.text(cx, cy - 18, 'Dial', TXT.title(26)).setOrigin(0.5));
    c.add(this.add.text(cx, cy + 14, `Mastery ${rank}`, TXT.hand(24, CSS.muted)).setOrigin(0.5));
    ch.nodes.forEach((n, i) => {
      const a = ((i + 1) / 12) * Math.PI * 2 - Math.PI / 2;
      const nx = cx + Math.cos(a) * r, ny = cy + Math.sin(a) * r;
      const owned = i < cs.nodes, next = i === cs.nodes;
      const col = owned ? (n.type === 'Chime' ? 0xc4552b : n.type === 'Stride' ? 0x7f77dd : n.type === 'Keystone' ? 0xe8b85a : 0x3fd6c9) : 0xd8ccb4;
      const dot = this.add.circle(nx, ny, i === 11 ? 22 : 17, col).setStrokeStyle(next ? 4 : 2, PAL.ink);
      c.add(dot);
      c.add(this.add.text(nx, ny, String(i + 1), TXT.title(i === 11 ? 18 : 15, owned ? '#FFFFFF' : CSS.ink)).setOrigin(0.5));
      dot.setInteractive({ useHandCursor: true }).on('pointerup', () => this.nodeInfo(ch.id, i));
    });
    if (cs.unlocked && cs.nodes < 12) this.nodeInfo(ch.id, cs.nodes, c);
    else if (cs.nodes >= 12) c.add(this.add.text(tx, y0 + 330, 'Dial complete!', TXT.title(26, '#7A3A1E')));
  }
  nodeInfoBox?: Phaser.GameObjects.Container;
  nodeInfo(cid: string, i: number, parent?: Phaser.GameObjects.Container) {
    this.nodeInfoBox?.destroy();
    const ch = charById(cid), cs = S().chars[cid];
    const n = ch.nodes[i];
    const box = this.add.container(0, 0).setDepth(210);
    this.nodeInfoBox = box;
    (parent || this.content!).add(box);
    const tx = 770, ty = 400;
    box.add(this.add.text(tx, ty, `${i + 1}. ${n.name}`, TXT.title(24)));
    box.add(this.add.text(tx, ty + 34, `${n.type} · ${n.text}`, { ...TXT.body(18), wordWrap: { width: 440 } }));
    const rank = masteryRank(cs.xp);
    if (i < cs.nodes) { box.add(this.add.text(tx, ty + 90, 'Owned', TXT.hand(26, '#2E7A5E'))); return; }
    if (i > cs.nodes) { box.add(this.add.text(tx, ty + 90, 'Unlock the earlier nodes first', TXT.hand(24, CSS.muted))); return; }
    const cost = NODE_COST[i];
    const canRank = rank >= i + 1, canPay = S().timesand >= cost;
    box.add(this.add.text(tx, ty + 82, `Needs Mastery ${i + 1} (you: ${rank}) · ${cost.toLocaleString()} Timesand`, { ...TXT.body(17, CSS.muted), wordWrap: { width: 440 } }));
    const b = button(this, tx + 120, ty + 150, 'Unlock node', () => {
      S().timesand -= cost; cs.nodes++; save(); AudioFX.sfxPlay('unlock'); this.refreshBar(); this.draw();
    }, { w: 240, h: 54, size: 22, color: 0xe8b85a });
    b.setEnabled(cs.unlocked && canRank && canPay);
    box.add(b);
    if (!canRank) box.add(this.add.text(tx, ty + 190, 'Play runs as this character to raise Mastery', TXT.hand(22, CSS.muted)));
  }

  orrery(c: Phaser.GameObjects.Container, x0: number, y0: number) {
    c.add(this.add.text(x0, y0, 'Pocket Orrery', TXT.title(34)));
    c.add(this.add.text(x0, y0 + 46, 'Every Hour-Stone you place restores a Ward. Big changes at 3, 6, 9 and 12.', TXT.body(18, CSS.muted)));
    PLAYABLE.forEach((id, i) => {
      const w = wardById(id); const st = wardStones(id);
      const cx = x0 + 150 + i * 300, cy = y0 + 270;
      c.add(this.add.circle(cx, cy, 110, 0xefe4c8).setStrokeStyle(3, PAL.ink));
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
        c.add(this.add.image(cx + Math.cos(a) * 84, cy + Math.sin(a) * 84, 'stone').setScale(0.55).setAlpha(k < st ? 1 : 0.2));
      }
      c.add(this.add.text(cx, cy - 10, `${st}/12`, TXT.title(30)).setOrigin(0.5));
      c.add(this.add.text(cx, cy + 22, st >= 12 ? 'Mended!' : st >= 9 ? 'People returning' : st >= 6 ? 'Life returns' : st >= 3 ? 'Water trickles' : 'Dry', TXT.hand(22, CSS.muted)).setOrigin(0.5));
      c.add(this.add.text(cx, cy + 140, w.name, TXT.title(22)).setOrigin(0.5));
      const ws = S().wards[id];
      c.add(this.add.text(cx, cy + 170, `Quest Stones ${ws.questStones.length}/8 · Endless ${ws.endlessStones.length}/4`, TXT.body(15, CSS.muted)).setOrigin(0.5));
    });
  }

  shells(c: Phaser.GameObjects.Container, x0: number, y0: number) {
    c.add(this.add.text(x0, y0, 'Shell Rack & Almanac', TXT.title(34)));
    PLAYABLE.forEach((id, i) => {
      const w = wardById(id), ws = S().wards[id];
      const y = y0 + 70 + i * 150;
      c.add(this.add.text(x0, y, w.name, TXT.title(24)));
      for (let k = 0; k < 8; k++) c.add(this.add.image(x0 + 20 + k * 46, y + 56, 'shell').setScale(0.9).setAlpha(k < ws.shells.length ? 1 : 0.2));
      c.add(this.add.text(x0 + 400, y + 40, `Stills ${ws.stills.length}/5 · Pearls ${ws.pearls.length}/4\nBest: Hour ${ws.bestHour} · ${ws.bestScore.toLocaleString()} pts`, TXT.body(17, CSS.muted)));
      const song = button(this, x0 + 780, y + 50, ws.shells.length >= 8 ? `Play “${w.shellSong}”` : `Shell Song ${ws.shells.length}/8`, () => this.playSong(id, ws.shells.length), { w: 300, h: 50, size: 18, color: ws.shells.length >= 8 ? 0x3fd6c9 : 0xe9ddc0 });
      c.add(song);
    });
    const st = S().stats;
    c.add(this.add.text(x0, H - 120, `Runs ${st.runs} · Perfect Flips ${st.perfectFlips} · Silent Clears ${st.silentClears} · Distance ${st.distance.toLocaleString()} m`, TXT.hand(24, CSS.ink)));
  }
  playSong(id: string, n: number) {
    const w = WARDS.find(x => x.id === id)!;
    AudioFX.unlock();
    AudioFX.start({ id: w.id, bpm: w.bpm, root: w.root, scale: w.scale });
    this.time.delayedCall(Math.max(2000, n * 900), () => AudioFX.stop());
    toast(this, n >= 8 ? w.shellSong : `${n} of 8 phrases found`, 140, CSS.gold);
  }

  workbench(c: Phaser.GameObjects.Container, x0: number, y0: number) {
    c.add(this.add.text(x0, y0, 'Workbench', TXT.title(34)));
    c.add(this.add.text(x0, y0 + 50, 'Relics (equip 2) — earned by waking Wardens', TXT.hand(26, CSS.muted)));
    const s = S();
    Object.entries(RELICS).forEach(([id, [name, text]], i) => {
      const have = s.relics.includes(id), on = s.equippedRelics.includes(id);
      const b = button(this, x0 + 150 + i * 300, y0 + 130, have ? `${on ? '✓ ' : ''}${name}` : '???', () => {
        if (on) s.equippedRelics = s.equippedRelics.filter(r => r !== id); else if (s.equippedRelics.length < 2) s.equippedRelics.push(id);
        save(); this.draw();
      }, { w: 290, h: 56, size: 20, color: on ? 0x3fd6c9 : 0xe9ddc0 });
      b.setEnabled(have); c.add(b);
      c.add(this.add.text(x0 + 150 + i * 300, y0 + 172, have ? text : 'Wake a Warden', TXT.body(15, CSS.muted)).setOrigin(0.5, 0));
    });
    c.add(this.add.text(x0, y0 + 230, 'Tunings (equip 1) — craft with Cogs', TXT.hand(26, CSS.muted)));
    Object.entries(TUNINGS).forEach(([id, [name, text, cost]], i) => {
      const have = s.tunings.includes(id), on = s.equippedTuning === id;
      const col = i % 3, row = Math.floor(i / 3);
      const x = x0 + 150 + col * 300, y = y0 + 300 + row * 120;
      const label = have ? `${on ? '✓ ' : ''}${name}` : cost ? `Craft ${name} · ${cost} Cogs` : `${name} (Wake reward)`;
      const b = button(this, x, y, label, () => {
        if (have) { s.equippedTuning = on ? null : id; }
        else if (cost && s.cogs >= cost) { s.cogs -= cost; s.tunings.push(id); AudioFX.sfxPlay('unlock'); this.refreshBar(); }
        save(); this.draw();
      }, { w: 290, h: 56, size: 19, color: on ? 0x3fd6c9 : 0xe9ddc0 });
      b.setEnabled(have || (cost > 0 && s.cogs >= cost));
      c.add(b);
      c.add(this.add.text(x, y + 40, text, TXT.body(15, CSS.muted)).setOrigin(0.5, 0));
    });
  }

  /** Run trails: bought once with Timesand, worn in every run. */
  wardrobe(c: Phaser.GameObjects.Container, x0: number, y0: number) {
    const cos = S().cosmetics;
    c.add(this.add.text(x0, y0, 'Wardrobe', TXT.title(34)));
    c.add(this.add.text(x0, y0 + 46, 'A trail follows you through every run. Buy one with Timesand, then wear it.', TXT.body(19, CSS.muted)));
    const cw = 214, ch = 168;
    TRAILS.forEach((tr, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = x0 + col * (cw + 16), y = y0 + 90 + row * (ch + 18);
      const owned = cos.owned.includes(tr.id), wearing = cos.trail === tr.id;
      const g = this.add.graphics();
      g.fillStyle(wearing ? 0xe8b85a : 0xf6eed8, 1).fillRoundedRect(x, y, cw, ch, 12).lineStyle(wearing ? 4 : 2, PAL.ink).strokeRoundedRect(x, y, cw, ch, 12);
      // a little preview: the trail's colours streaming left
      g.fillStyle(0x2a2a3a, 0.85).fillRoundedRect(x + 14, y + 14, cw - 28, 52, 10);
      if (tr.id !== 'none') for (let k = 0; k < 9; k++) g.fillStyle(tr.tints[k % tr.tints.length], 1 - k * 0.09).fillCircle(x + cw - 34 - k * 17, y + 40 + Math.sin(k * 1.3) * 8, 6 - k * 0.45);
      c.add(g);
      if (tr.id === 'none') c.add(this.add.text(x + cw / 2, y + 40, '—', TXT.body(22, CSS.parchment)).setOrigin(0.5));
      c.add(this.add.text(x + cw / 2, y + 88, tr.name, TXT.title(19)).setOrigin(0.5));
      const label = wearing ? 'Wearing' : owned ? 'Wear' : `${tr.price.toLocaleString()} Timesand`;
      const b = button(this, x + cw / 2, y + 134, label, () => {
        if (wearing) return;
        if (!owned) {
          if (S().timesand < tr.price) { toast(this, 'Not enough Timesand yet', 200); return; }
          S().timesand -= tr.price; cos.owned.push(tr.id); AudioFX.sfxPlay('unlock'); this.refreshBar();
        }
        cos.trail = tr.id; save(); this.draw();
      }, { w: cw - 28, h: 44, size: 18, color: wearing ? 0x3fd6c9 : owned ? 0xe9ddc0 : 0xe8b85a });
      if (!owned && S().timesand < tr.price) b.setEnabled(false);
      c.add(b);
    });
  }

  settings(c: Phaser.GameObjects.Container, x0: number, y0: number) {
    c.add(this.add.text(x0, y0, 'Settings & accessibility', TXT.title(34)));
    const st = S().settings;
    const rows: [string, () => string, () => void][] = [
      ['Music', () => (st.music > 0 ? 'on' : 'off'), () => { st.music = st.music > 0 ? 0 : 0.8; AudioFX.setVolumes(st.music, st.sfx); }],
      ['Sound effects', () => (st.sfx > 0 ? 'on' : 'off'), () => { st.sfx = st.sfx > 0 ? 0 : 0.9; AudioFX.setVolumes(st.music, st.sfx); }],
      ['Assist mode (slower, gentler)', () => (st.assist ? 'on' : 'off'), () => { st.assist = !st.assist; }],
      ['Visible beat ring', () => (st.beatRing ? 'on' : 'off'), () => { st.beatRing = !st.beatRing; }],
      ['Reduce motion', () => (st.reduceMotion ? 'on' : 'off'), () => { st.reduceMotion = !st.reduceMotion; }],
      ['Beat haptics', () => (st.haptics ? 'on' : 'off'), () => { st.haptics = !st.haptics; }],
      ['Fullscreen', () => (this.scale.isFullscreen ? 'on' : 'off'), () => { if (this.scale.isFullscreen) this.scale.stopFullscreen(); else this.scale.startFullscreen(); }],
    ];
    rows.forEach(([label, val, fn], i) => {
      const y = y0 + 76 + i * 60;
      c.add(this.add.text(x0, y, label, TXT.body(22)).setOrigin(0, 0.5));
      const b = button(this, x0 + 560, y, val(), () => { fn(); save(); b.label.setText(val()); }, { w: 140, h: 48, size: 20, color: 0xe9ddc0 });
      c.add(b);
    });
    c.add(this.add.text(x0, y0 + 520, 'Controls: tap left = jump (hold higher) · swipe down = slide · hourglass = Flip · fork or swipe up right = Chime.\nKeyboard: Space/↑ jump · ↓ slide · F/Shift Flip · C/E Chime · P pause.', { ...TXT.body(16, CSS.muted), wordWrap: { width: 860 } }));
    const rb = button(this, x0 + 790, y0 + 80, 'Reset progress', () => {
      if (rb.label.text !== 'Tap again to confirm') { rb.label.setText('Tap again to confirm'); return; }
      resetSave(); fadeTo(this, 'Title');
    }, { w: 250, h: 50, size: 19, color: 0xd88a7a });
    c.add(rb);
  }
}

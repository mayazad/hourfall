// A Ward's chapter map: 12 quests along a path through its landmarks, plus Endless and Wander.
import Phaser from 'phaser';
import { W, H, CSS, FONT, HAND, PAL, safePad } from '../config';
import { ensure, wardMapData, wardSet } from '../art/textures';
import { WMAP_W, WMAP_H } from '../art/maps';
import { wardById, type WardId } from '../data/wards';
import { questsFor, WAKE_STONES, type QuestDef } from '../data/quests';
import { CHARS, charById } from '../data/chars';
import { S, save, wardStones, totalMarks } from '../systems/save';
import { button, panel, topBar, fadeTo, paperOverlay, TXT } from '../ui/ui';
import { AudioFX } from '../audio/music';

/**
 * Quests 1–11 are always playable; the path only suggests an order (each one builds on what the one before
 * teaches). The Wake, the Ward's finale, still needs enough Hour-Stones.
 */
export function questAvailable(q: QuestDef): { ok: boolean; why?: string; after?: number } {
  const ws = S().wards[q.ward];
  const done = (n: number) => !!ws.quests[`${q.ward}_${String(n).padStart(2, '0')}`]?.done;
  if (q.n === 12) { const st = wardStones(q.ward), req = WAKE_STONES[q.ward]; if (st < req) return { ok: false, why: `The Wake needs ${req} Hour-Stones (you have ${st}). Earn them from quests, Mastery Marks and deeper Hours in the Long Day.` }; }
  if (q.n === 1) return { ok: true };
  const need = q.n === 9 || q.n === 10 ? 8 : q.n === 11 ? 10 : q.n === 12 ? 10 : q.n - 1;
  return done(need) ? { ok: true } : { ok: true, after: need };
}

/** The quest the path points at next: the first one not yet finished. */
function suggestedQuest(ward: WardId): number {
  const ws = S().wards[ward];
  for (const q of questsFor(ward)) if (!ws.quests[q.id]?.done && questAvailable(q).ok) return q.n;
  return 0;
}

export class WardMapScene extends Phaser.Scene {
  constructor() { super('WardMap'); }
  ward!: WardId; sheet?: Phaser.GameObjects.Container; drag: { moved: boolean } | null = null;
  init(d: { ward: WardId }) { this.ward = d.ward || 'chimewind'; }
  async create() {
    const w = wardById(this.ward);
    this.cameras.main.setBackgroundColor(w.sand.skyBot);
    const loading = this.add.text(W / 2, H / 2, w.name, TXT.title(40, CSS.ink)).setOrigin(0.5);
    const tier = Math.min(4, Math.floor(wardStones(this.ward) / 3));   // the chart heals as you mend the Ward
    const mw = Math.max(WMAP_W, Math.round(WMAP_H * W / H));   // wide screens get a wider chart, not empty margins
    const data = wardMapData(this.ward, tier, mw);
    const tkey = `wmap_${this.ward}_${tier}_${mw}`;
    await ensure(this, { [tkey]: data.tex });
    ensure(this, wardSet(this.ward)); // warm the Ward's level art in the background
    loading.destroy();
    // the whole chapter map fits the screen: every quest, landmark and the Warden's rest at a glance
    const k = Math.min(W / mw, H / WMAP_H);
    const ox = (W - mw * k) / 2, oy = (H - WMAP_H * k) / 2;
    this.add.image(ox, oy, tkey).setOrigin(0).setScale(k);
    // landmark labels
    data.landmarks.forEach((l, i) => {
      if (i === 0) return;
      const t = this.add.text(ox + l.x * k, oy + l.y * k, l.label, { fontFamily: HAND, fontSize: '21px', color: CSS.ink, fontStyle: 'bold', stroke: CSS.parchment, strokeThickness: 4 }).setOrigin(0.5).setAlpha(0.9);
      const half = t.width / 2 + 10;   // keep edge labels on screen
      t.x = Phaser.Math.Clamp(t.x, half, W - half);
    });
    // the Wayhouse parked at the trailhead
    const sx = ox + data.start[0] * k, sy = oy + data.start[1] * k;
    const house = this.add.image(sx, sy + 8, 'wayhouse').setScale(0.42).setOrigin(0.5, 1).setDepth(18);
    this.tweens.add({ targets: house, y: house.y - 4, yoyo: true, repeat: -1, duration: 650, ease: 'Sine.easeInOut' });
    this.add.text(sx, sy + 24, 'Wayhouse', { fontFamily: HAND, fontSize: '21px', color: CSS.ink, fontStyle: 'bold', stroke: CSS.parchment, strokeThickness: 4 }).setOrigin(0.5).setDepth(18);
    // quest nodes
    const qs = questsFor(this.ward);
    qs.forEach((q, i) => {
      const [nx, ny] = data.nodes[i];
      this.node(q, ox + nx * k, oy + ny * k);
    });
    paperOverlay(this, 400);
    // a hand-inked frame around the chart
    const fr = this.add.graphics().setDepth(450);
    fr.lineStyle(4, PAL.ink, 0.9).strokeRect(5, 5, W - 10, H - 10).lineStyle(1.5, PAL.ink, 0.6).strokeRect(13, 13, W - 26, H - 26);
    for (const [cx, cy] of [[13, 13], [W - 13, 13], [13, H - 13], [W - 13, H - 13]]) fr.fillStyle(PAL.brass, 1).fillCircle(cx, cy, 6).lineStyle(2, PAL.ink).strokeCircle(cx, cy, 6);
    // Fixed UI
    const P = safePad();
    topBar(this, S().timesand, S().cogs, totalMarks(), W - 200 - P, true);
    const ui = this.add.container(0, 0).setScrollFactor(0).setDepth(500);
    ui.add(button(this, 84 + P, 42, '‹ Map', () => fadeTo(this, 'WorldMap'), { w: 130, h: 48, size: 22, color: 0xe9ddc0 }));
    // chapter banner
    const bw = 470, bx = W / 2 - bw / 2 - 20;
    const titleBg = this.add.graphics();
    titleBg.fillStyle(0x000000, 0.18).fillRoundedRect(bx + 4, 14, bw, 92, 16);
    titleBg.fillStyle(PAL.parchment, 0.96).fillRoundedRect(bx, 10, bw, 92, 16).lineStyle(3, PAL.ink).strokeRoundedRect(bx, 10, bw, 92, 16);
    ui.add(titleBg);
    ui.add(this.add.text(bx + 20, 20, w.name, TXT.title(28)));
    ui.add(this.add.text(bx + bw - 18, 26, w.mapRule.split(':')[0], { fontFamily: HAND, fontSize: '22px', color: '#7A3A1E', fontStyle: 'bold' }).setOrigin(1, 0));
    const stones = wardStones(this.ward);
    for (let i = 0; i < 12; i++) ui.add(this.add.image(bx + 32 + i * 24, 78, 'stone').setScale(0.46).setAlpha(i < stones ? 1 : 0.22));
    ui.add(this.add.text(bx + bw - 18, 78, `${stones}/12 · ${['Dry', 'Water trickles', 'Life returns', 'Folk return', 'Mended'][tier]}`, TXT.hand(22, CSS.ink)).setOrigin(1, 0.5));
    // Long Day + Wander (right column, clear of the path)
    const ws = S().wards[this.ward];
    const eb = button(this, W - 170 - P, H - 118, 'The Long Day', () => fadeTo(this, 'Run', { mode: 'endless', ward: this.ward }), { w: 280, h: 62, color: 0xe8b85a });
    const wb = button(this, W - 170 - P, H - 50, 'Wander', () => fadeTo(this, 'Run', { mode: 'wander', ward: this.ward }), { w: 280, h: 50, size: 22, color: 0xc8e8e0 });
    ui.add([eb, wb]);
    ui.add(this.add.text(W - 170 - P, H - 166, `Best: Hour ${ws.bestHour || 0} · ${ws.bestScore.toLocaleString()} pts`, { fontFamily: HAND, fontSize: '22px', color: CSS.ink, fontStyle: 'bold', stroke: CSS.parchment, strokeThickness: 4 }).setOrigin(0.5));
    // character chip
    this.charChip(ui);
    this.cameras.main.fadeIn(300, 42, 42, 58);
  }

  node(q: QuestDef, x: number, y: number) {
    const ws = S().wards[this.ward];
    const prog = ws.quests[q.id];
    const av = questAvailable(q);
    const done = !!prog?.done;
    const r = q.n === 12 ? 44 : 32;
    const c = this.add.container(x, y).setDepth(20);
    const g = this.add.graphics();
    const fill = done ? 0xe8b85a : av.ok ? 0xf2e6cc : 0xa8a090;
    g.fillStyle(0x000000, 0.25).fillCircle(3, 5, r);
    g.fillStyle(fill, 1).fillCircle(0, 0, r);
    g.lineStyle(q.required ? 3 : 2, PAL.ink, 1).strokeCircle(0, 0, r);
    if (!q.required) g.lineStyle(2, PAL.ink, 0.6).strokeCircle(0, 0, r - 6);
    c.add(g);
    c.add(this.add.text(0, q.n === 12 ? -6 : 0, q.n === 12 ? 'XII' : String(q.n), { fontFamily: FONT, fontSize: q.n === 12 ? '26px' : '24px', color: CSS.ink, fontStyle: 'bold' }).setOrigin(0.5));
    if (q.n === 12) c.add(this.add.text(0, 18, 'Wake', { fontFamily: HAND, fontSize: '18px', color: CSS.ink, fontStyle: 'bold' }).setOrigin(0.5));
    if (!av.ok) c.add(this.add.image(r * 0.7, -r * 0.7, 'lock').setScale(0.42));
    for (let i = 0; i < 3; i++) c.add(this.add.image(-24 + i * 24, r + 14, prog?.marks[i] ? 'markOn' : 'markOff').setScale(0.62));
    if (av.ok && !done && q.n === suggestedQuest(this.ward)) {
      const ring = this.add.circle(x, y, r + 8).setStrokeStyle(4, 0xffffff, 0.9).setDepth(19);
      this.tweens.add({ targets: ring, scale: 1.25, alpha: 0, repeat: -1, duration: 1100 });
    }
    c.setSize(r * 2 + 20, r * 2 + 40).setInteractive({ useHandCursor: true });
    c.on('pointerup', () => { if (this.drag?.moved) return; this.openQuest(q); });
  }

  openQuest(q: QuestDef) {
    this.sheet?.destroy();
    AudioFX.sfxPlay('ui');
    const ws = S().wards[this.ward];
    const prog = ws.quests[q.id];
    const av = questAvailable(q);
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(600);
    this.sheet = c;
    c.add(this.add.rectangle(0, 0, W, H, 0x1d1b2b, 0.45).setOrigin(0).setInteractive().on('pointerup', () => { c.destroy(); this.sheet = undefined; }));
    c.add(panel(this, W / 2 - 360, 120, 720, 480));
    c.add(this.add.text(W / 2, 150, `${q.type.toUpperCase()} · QUEST ${q.n}${q.required ? '' : ' · OPTIONAL'}`, TXT.body(16, CSS.muted)).setOrigin(0.5));
    c.add(this.add.text(W / 2, 190, q.name, TXT.title(40)).setOrigin(0.5));
    if (q.teaches) c.add(this.add.text(W / 2, 236, `Teaches: ${q.teaches}`, TXT.hand(26, '#7A3A1E')).setOrigin(0.5));
    q.marks.forEach((m, i) => {
      c.add(this.add.image(W / 2 - 250, 292 + i * 44, prog?.marks[i] ? 'markOn' : 'markOff').setScale(1.05));
      c.add(this.add.text(W / 2 - 222, 292 + i * 44, `${['Complete', 'Craft', 'Mastery'][i]}: ${m}`, TXT.body(21)).setOrigin(0, 0.5));
    });
    const rewards: string[] = [];
    if (!prog?.done) { rewards.push(`+${q.timesand} Timesand`); if (q.stones && !(q.goal.kind === 'wake' && (q.goal as any).practice)) rewards.push(`+${q.stones} Hour-Stone${q.stones > 1 ? 's' : ''}`); if (q.unlockChar) rewards.push(`${charById(q.unlockChar).name} joins`); if (q.goal.kind === 'wake' && !(q.goal as any).practice) rewards.push('Warden Rides, a Relic, a Tuning'); }
    c.add(this.add.text(W / 2, 440, rewards.length ? `Rewards: ${rewards.join(' · ')}` : 'Completed — replay for missing Marks', { ...TXT.hand(26, CSS.ink), align: 'center', wordWrap: { width: 640 } }).setOrigin(0.5));
    if (!av.ok) c.add(this.add.text(W / 2, 490, av.why!, { ...TXT.body(18, '#7A3A1E'), align: 'center', wordWrap: { width: 620 } }).setOrigin(0.5));
    else if (av.after && !prog?.done) c.add(this.add.text(W / 2, 490, `Best after quest ${av.after}, but you can play it now`, { ...TXT.body(18, CSS.muted), align: 'center' }).setOrigin(0.5));
    const play = button(this, W / 2 - 120, 548, prog?.done ? 'Replay' : 'Play', () => { S().lastWard = this.ward; save(); fadeTo(this, 'Run', { mode: 'quest', ward: this.ward, quest: q.id }); }, { w: 220, color: 0x3fd6c9 });
    play.setEnabled(av.ok);
    c.add(play);
    c.add(button(this, W / 2 + 130, 548, 'Close', () => { c.destroy(); this.sheet = undefined; }, { w: 180, color: 0xe9ddc0 }));
  }

  charChip(ui: Phaser.GameObjects.Container) {
    const unlocked = CHARS.filter(ch => S().chars[ch.id].unlocked);
    const cur = charById(S().selectedChar);
    const X = 22 + safePad(), Y = H - 100;   // bottom-left corner, under the last row of the path
    const g = this.add.graphics(); g.fillStyle(PAL.parchment, 0.94).fillRoundedRect(X, Y, 266, 84, 16).lineStyle(3, PAL.ink).strokeRoundedRect(X, Y, 266, 84, 16);
    ui.add(g);
    const head = this.add.image(X + 46, Y + 42, `${cur.id}_head`).setScale(0.6);
    const name = this.add.text(X + 88, Y + 12, cur.name, TXT.title(24));
    const role = this.add.text(X + 88, Y + 46, `${cur.chime}: ${cur.role}`, TXT.hand(21, CSS.muted));
    ui.add([head, name, role]);
    if (unlocked.length > 1) {
      const sw = this.add.text(X + 254, Y + 42, '⇄', { fontFamily: FONT, fontSize: '34px', color: CSS.ink }).setOrigin(1, 0.5);
      ui.add(sw);
      const z = this.add.zone(X + 133, Y + 42, 266, 84).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(501);
      z.on('pointerup', () => {
        const i = unlocked.findIndex(ch => ch.id === S().selectedChar);
        const nx = unlocked[(i + 1) % unlocked.length];
        S().selectedChar = nx.id; save();
        head.setTexture(`${nx.id}_head`); name.setText(nx.name); role.setText(`${nx.chime}: ${nx.role}`);
        AudioFX.sfxPlay('ui');
      });
    }
  }
}

// The run: Endless (The Long Day), Daily Alignment, Wander and Quest runs share this scene.
import Phaser from 'phaser';
import * as C from '../config';
import { W, H, GROUND_Y, PLAYER_X, type TimeState } from '../config';
import { ensure, wardSet } from '../art/textures';
import { LAYER_H } from '../art/wardArt';
import { wardById, type WardId, type Ward } from '../data/wards';
import { charById, type CharDef } from '../data/chars';
import { baseMods, BOONS, SET_BONUS, boonById, poolFor, FAMILY_COLOR, type Mods, type Boon, type Family } from '../data/boons';
import { questById, questsFor, type QuestDef, type Cond } from '../data/quests';
import { questAvailable } from './WardMapScene';
import { Player } from '../game/player';
import { World, Ent, WardenCross, overlap, type Box, type Platform } from '../game/world';
import { Director } from '../game/director';
import { chunkById } from '../data/chunks';
import { setPieceFor, type SetPiece } from '../data/setpieces';
import { trailById } from '../data/cosmetics';
import { Hud } from '../game/hud';
import { Terrain, TerrainView, Ridges, mixColor, setTerrain, groundAt, terrain } from '../game/terrain';
import { decorSet, DECOR_N } from '../art/decor';
import { AudioFX } from '../audio/music';
import { S, save, wardStones } from '../systems/save';
import { RNG, hashStr } from '../systems/rng';
import { button, panel, TXT, toast, paperOverlay, fadeTo } from '../ui/ui';
import { moonsToday, dayKey } from '../systems/moons';

type Mode = 'endless' | 'daily' | 'wander' | 'quest';
interface RunData { mode: Mode; ward: WardId; quest?: string; autoplay?: boolean }
const maskHas = (m: string, st: TimeState) => m === 'both' || m === st;
const lerpColor = (a: number, b: number, t: number) => {
  const ca = Phaser.Display.Color.IntegerToColor(a), cb = Phaser.Display.Color.IntegerToColor(b);
  const c = Phaser.Display.Color.Interpolate.ColorWithColor(ca, cb, 100, t * 100);
  return Phaser.Display.Color.GetColor(c.r, c.g, c.b);
};
const hex = (s: string) => Phaser.Display.Color.HexStringToColor(s).color;

// Long Day: sky tint per hour (GDD §7.3)
const HOUR_TINT = [0xffd0c8, 0xffd0c8, 0xffe6cc, 0xfff4e4, 0xfffaf0, 0xffffff, 0xffffff, 0xfff0d0, 0xffd9a0, 0xffc890, 0xc8b8f0, 0xb0a8e0, 0x9c94d8];

export class RunScene extends Phaser.Scene {
  constructor() { super('Run'); }
  d!: RunData; ward!: Ward; char!: CharDef; quest?: QuestDef; mods!: Mods;
  player!: Player; world!: World; director!: Director; hud!: Hud; rng!: RNG;
  sets!: Record<TimeState, Phaser.GameObjects.TileSprite[]>; setCont!: Record<TimeState, Phaser.GameObjects.Container>;
  life?: Phaser.GameObjects.TileSprite; sky!: Phaser.GameObjects.Graphics; sun!: Phaser.GameObjects.Image; iri!: Phaser.GameObjects.Image; vell!: Phaser.GameObjects.Image; stars!: Phaser.GameObjects.Image;
  maskG!: Phaser.GameObjects.Graphics; mask!: Phaser.Display.Masks.GeometryMask; lens!: Phaser.GameObjects.Image;
  fx!: Phaser.GameObjects.Particles.ParticleEmitter; motePfx!: Phaser.GameObjects.Particles.ParticleEmitter;
  colorFx: any = null;
  // run state
  st: TimeState = 'sand'; px = 0; spawnX = 0; beat = 0; lastBeat = 0; t = 0;
  glass = 100; glassMax = 100; tide = 100; tideMax = 100; res = 0; resEarned = 0; harmonyT = 0; charges = 0; chargeMax = 3;
  flipCd = 0; flipT = 0; flipFrom: TimeState = 'sand'; invuln = 0; slideT = 0; slideQueued = false; jumpHeldT = 0; jumpHeld = false;
  coyoteT = 0; bufferT = 0; glideT = 0; burstT = 0; burstMul = 0; hushT = 0; surfT = 0; driftT = 0; wrenchT = 0;
  score = 0; motes = 0; wells = 0; shellsFound: string[] = []; perfects = 0; hits = 0; chimes = 0; gatesPassed = 0; springs = 0; tides = 0;
  hour = 1; day = 1; segment = 0; hitsWindow: number[] = []; cleanStreak = 0; cleanHour = true; longShadow = 0; dunerushT = 20;
  hourHitUsed = false; graceUsed = false; featherUsed = false; firstHitBounce = false; tidefallFree = false;
  boons: Record<string, number> = {}; paused = false; over = false; windBacks = 0; lastGrainT = 0; gateOpen = false;
  warden?: WardenCross; crossingDone = new Set<number>(); standstill = false; standstillZone: { x0: number; x1: number; chimed: boolean } | null = null;
  hints: { m: number; text: string }[] = []; rival?: { x: number; img: Phaser.GameObjects.Image }; stillX = 0; stillGot = false;
  goalDone = false; wakePhase = 0; wakeBeats: { beat: number; act: string; hit: boolean; icon?: Phaser.GameObjects.Text }[] = []; wakeScore = 0;
  pointer0: { x: number; y: number; t: number; id: number } | null = null; keys: any;
  bpm = 92; speedBase = C.BASE_SPEED; autoplay = false; dailyKey = ''; moonMods = { well: 1, res: 1, mote: 1, drain: 1, vis: false, startCharge: 0, flipCd: 0, tideRegen: 1, ghostLinger: false, pearls: false };
  overlay?: Phaser.GameObjects.Container; tutorialT?: Phaser.GameObjects.Text; glimpsed = new Set<Ent>();

  init(d: RunData) {
    this.d = d; this.ward = wardById(d.ward); this.quest = d.quest ? questById(d.quest) : undefined;
    this.autoplay = !!d.autoplay;
    Object.assign(this, {
      st: 'sand', px: 0, spawnX: 0, beat: 0, lastBeat: 0, t: 0, res: 0, resEarned: 0, harmonyT: 0, flipCd: 0, flipT: 0, invuln: 0, slideT: 0,
      slideQueued: false, jumpHeld: false, coyoteT: 0, bufferT: 0, glideT: 0, burstT: 0, hushT: 0, surfT: 0, driftT: 0, wrenchT: 0, score: 0, motes: 0, wells: 0,
      shellsFound: [], perfects: 0, hits: 0, chimes: 0, gatesPassed: 0, springs: 0, tides: 0, hour: 1, day: 1, segment: 0, hitsWindow: [], cleanStreak: 0,
      cleanHour: true, longShadow: 0, dunerushT: 20, hourHitUsed: false, graceUsed: false, featherUsed: false, boons: {}, paused: false, over: false,
      windBacks: 0, lastGrainT: 0, gateOpen: false, warden: undefined, crossingDone: new Set<number>(), standstill: false, standstillZone: null, hints: [],
      moteStreak: 0, lastMoteT: -9, rival: undefined, stillX: 0, stillGot: false, goalDone: false, wakePhase: 0, wakeBeats: [], wakeScore: 0, overlay: undefined, glimpsed: new Set<Ent>(),
    });
  }

  async create() {
    this.cameras.main.setBackgroundColor('#2A2A3A');
    const loading = this.add.text(W / 2, H / 2, `${this.ward.name}`, TXT.title(44, C.CSS.parchment)).setOrigin(0.5);
    await ensure(this, { ...wardSet(this.ward.id), ...decorSet(this.ward.id) });
    loading.destroy();
    this.char = charById(S().selectedChar) || charById('kairo');
    if (this.quest?.unlockChar && !S().chars[this.char.id].unlocked) this.char = charById('kairo');
    this.computeMods();
    const seed = this.d.mode === 'daily' ? hashStr(dayKey()) : this.quest ? hashStr(this.quest.id) : (Date.now() & 0xffffff);
    setTerrain(new Terrain(this.ward.id, seed));
    this.decoRng = new RNG(seed ^ 0x5eed); this.decor = []; this.birds = []; this.birdT = 4;
    this.buildBackground();
    this.world = new World(this);
    this.player = new Player(this, this.char);
    this.player.setDustTint(parseInt(this.ward.sand.groundHi.slice(1), 16));
    this.rng = new RNG(seed);
    this.director = new Director(seed);
    this.hud = new Hud(this, () => this.tryFlip(), () => this.tryChime(), () => this.pause());
    this.fx = this.add.particles(0, 0, 'grain', { speed: { min: 40, max: 160 }, lifespan: 700, scale: { start: 1, end: 0 }, gravityY: 300, emitting: false }).setDepth(80);
    this.motePfx = this.add.particles(0, 0, 'dot', { speed: { min: 30, max: 120 }, lifespan: 500, scale: { start: 0.6, end: 0 }, tint: 0xffe7a0, emitting: false }).setDepth(80);
    this.makeTrail();
    this.setPiece = null; this.setPiecesRun = 0; this.freeTideX = 0; this.nearMisses = 0; this.perfectChain = 0; this.slowT = 0;
    this.nextSetX = this.firstSetPieceX();
    this.setupCameras();
    this.setupInput();
    // stats
    this.glassMax = this.char.glassMax + this.mods.glassMaxAdd; this.glass = this.glassMax;
    this.tideMax = C.TIDE_MAX * this.mods.tideCapMul; this.tide = this.tideMax;
    this.chargeMax = C.CHIME_MAX + this.mods.chimeMaxBonus; this.charges = Math.min(this.chargeMax, this.mods.startCharge + this.moonMods.startCharge);
    this.firstHitBounce = this.mods.firstHitBounce; this.tidefallFree = this.mods.tidefallFree;
    this.bpm = this.ward.bpm;
    if (this.quest) this.setupQuest();
    AudioFX.unlock();
    AudioFX.setVolumes(S().settings.music, S().settings.sfx);
    AudioFX.start({ id: this.ward.id, bpm: this.bpm, root: this.ward.root, scale: this.ward.scale });
    AudioFX.setState('sand'); AudioFX.setStandstill(false);
    this.cameras.main.fadeIn(300, 42, 42, 58);
    this.spawnX = W + 200;
    this.fillLevel();
    this.ready = true;
    S().stats.runs++;
  }
  ready = false;

  // ---------------- cameras ----------------
  /** World camera zoomed in for big, close framing; a second camera draws the HUD and menus at 1:1. */
  setupCameras() {
    const old = this.cameras.getCamera('ui'); if (old) this.cameras.remove(old);
    const cam = this.cameras.main;
    cam.setZoom(RunScene.ZOOM);
    this.camY = RunScene.CAM_BASE; cam.scrollY = this.camY;
    this.uiCam = this.cameras.add(0, 0, W, H).setName('ui');
    this.events.on('prerender', this.routeCams, this);
    this.events.once('shutdown', () => this.events.off('prerender', this.routeCams, this));
    // colour grade: richer colour and contrast, soft vignette (WebGL only)
    try {
      const fx = (cam as any).postFX;
      if (fx) { this.grade = fx.addColorMatrix(); this.grade.saturate(0.28); this.grade.contrast(0.1, true); fx.addVignette(0.5, 0.5, 0.92, 0.28); }
    } catch { /* canvas renderer: no grading */ }
    this.routeCams();
  }
  routeCams() {
    if (!this.uiCam) return;
    for (const o of this.children.list as any[]) {
      if (o.__cam) continue;
      o.__cam = true;
      if (o.scrollFactorX === 0 && o.depth >= 100) this.cameras.main.ignore(o); else this.uiCam.ignore(o);
    }
  }
  /** World position → on-screen position (for HUD-layer text that points at the runner). */
  toScreen(wx: number, wy: number) {
    const c = this.cameras.main;
    return { x: (wx - c.scrollX - W / 2) * c.zoom + W / 2, y: (wy - c.scrollY - H / 2) * c.zoom + H / 2 };
  }

  // ---------------- setup ----------------
  computeMods() {
    const m = baseMods();
    const c = this.char;
    m.speedMul *= c.speedMul; m.hitMul *= c.hitMul; m.flipCdMul *= c.flipCdMul; m.resGainMul *= c.resGainMul; m.magnet = c.magnet;
    const nodes = S().chars[c.id]?.nodes ?? 0;
    c.nodes.slice(0, nodes).forEach(n => n.apply(m));
    for (const r of S().equippedRelics) {
      if (r === 'bell_fragment') m.chimeMaxBonus += 1;
      if (r === 'heron_feather') m.firstHitBounce = true;
      if (r === 'nautilus_whorl') m.tidefallFree = true;
    }
    const tun = S().equippedTuning;
    if (tun === 'reverb') m.reverb = true; if (tun === 'wide') m.chimeAreaMul *= 1.3; if (tun === 'quick') m.chimeRateMul *= 1.2;
    if (tun === 'sharp') m.sharp = true; if (tun === 'warm') m.chimeHeal = 8; if (tun === 'low') m.chimeDurMul *= 1.5;
    for (const [id, rank] of Object.entries(this.boons)) boonById(id).apply(m, rank);
    const fam: Record<Family, number> = { sand: 0, water: 0, chime: 0, stride: 0 };
    for (const id of Object.keys(this.boons)) fam[boonById(id).family]++;
    (Object.keys(fam) as Family[]).forEach(f => { if (fam[f] >= 3) SET_BONUS[f].apply(m); });
    // moons (Iri: every Endless run; Vell: Daily only)
    const mo = moonsToday();
    const mm = { well: 1, res: 1, mote: 1, drain: 1, vis: false, startCharge: 0, flipCd: 0, tideRegen: 1, ghostLinger: false, pearls: false };
    if (this.d.mode === 'endless' || this.d.mode === 'daily') {
      if (mo.iri === 0) mm.well = 1.25; if (mo.iri === 1) { mm.res = 1.15; mm.pearls = true; } if (mo.iri === 2) { mm.mote = 1.5; mm.drain = 1.1; }
    }
    if (this.d.mode === 'daily') {
      if (mo.vell === 0) { mm.vis = true; mm.mote *= 1.2; } if (mo.vell === 1) mm.startCharge = 1; if (mo.vell === 2) mm.flipCd = 0.2; if (mo.vell === 3) { mm.ghostLinger = true; mm.tideRegen = 1.2; }
    }
    this.moonMods = mm;
    this.mods = m;
    if (this.tideMax) this.tideMax = C.TIDE_MAX * m.tideCapMul;
    if (this.glassMax) this.glassMax = this.char.glassMax + m.glassMaxAdd;
    this.chargeMax = C.CHIME_MAX + m.chimeMaxBonus;
  }

  buildBackground() {
    const id = this.ward.id;
    this.sky = this.add.graphics().setScrollFactor(0).setDepth(0);
    this.stars = this.add.image(0, 0, 'stars').setOrigin(0).setScrollFactor(0).setDepth(1).setAlpha(0);
    this.halo = this.add.image(200, 300, 'halo').setScrollFactor(0).setDepth(2).setScale(2.6).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.55);
    this.rays = this.add.image(200, 300, 'rays').setScrollFactor(0).setDepth(3).setScale(1.9).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.22);
    this.sun = this.add.image(200, 300, 'sun').setScrollFactor(0).setDepth(2);
    this.iri = this.add.image(900, 600, 'iri').setScrollFactor(0).setDepth(2).setAlpha(0);
    this.vell = this.add.image(1000, 600, 'vell').setScrollFactor(0).setDepth(2).setAlpha(0);
    this.sets = { sand: [], water: [] };
    this.setCont = { sand: this.add.container(0, 0).setDepth(10), water: this.add.container(0, 0).setDepth(10) };
    const yFar = GROUND_Y - LAYER_H.far + 70, yMid = GROUND_Y - LAYER_H.mid + 34, yNear = GROUND_Y - 70;
    for (const st of ['sand', 'water'] as TimeState[]) {
      const far = this.add.tileSprite(0, yFar, W, LAYER_H.far, `${id}_${st}_far`).setOrigin(0).setScrollFactor(0);
      const mid = this.add.tileSprite(0, yMid, W, LAYER_H.mid, `${id}_${st}_mid`).setOrigin(0).setScrollFactor(0);
      const pal = this.ward[st];
      const skyB = hex(pal.skyBot);
      // Alto-style depth: a hazy distant ridge behind the far art, haze between far and mid, a soft rolling ridge in front of mid
      const ra = new Ridges(this, mixColor(hex(pal.far), skyB, 0.55), 0.06, GROUND_Y - 150, 1, [{ a: 60, l: 900, p: 0.7 }, { a: 22, l: 330, p: 2 }], false);
      const rb = new Ridges(this, mixColor(hex(pal.mid), hex(pal.ground), 0.4), 0.5, GROUND_Y + 6, 1, [{ a: 26, l: 700, p: 1.4 }, { a: 10, l: 260, p: 0.2 }], true);
      const fog = this.add.graphics().setScrollFactor(0);
      this.ridges[st] = [ra, rb]; this.fog[st] = fog;
      this.setCont[st].add([ra.g, far, fog, mid, rb.g]);
      this.groundV[st] = new TerrainView(this, id, st, this.ward[st], 30);
      this.sets[st] = [far, mid, this.groundV[st].g as any];
    }
    const stones = wardStones(id);
    if (stones >= 6) {
      this.life = this.add.tileSprite(0, yMid, W, LAYER_H.life, `${id}_life`).setOrigin(0).setScrollFactor(0).setDepth(11).setAlpha(stones >= 9 ? 1 : 0.6);
    }
    this.nearSets = {
      sand: this.add.tileSprite(0, yNear, W, LAYER_H.near, `${id}_sand_near`).setOrigin(0).setScrollFactor(0).setDepth(70),
      water: this.add.tileSprite(0, yNear, W, LAYER_H.near, `${id}_water_near`).setOrigin(0).setScrollFactor(0).setDepth(70),
    };
    this.maskG = this.make.graphics({}, false).setScrollFactor(0);
    this.mask = this.maskG.createGeometryMask();
    this.applyStateVisuals(true);
    this.lens = this.add.image(0, 0, 'lens').setScrollFactor(0).setDepth(85).setAlpha(0);
    // ambient life: wind-blown sand in Sand-Time; petals, fireflies or bubbles in Water-Time
    const under = id === 'drylow';
    const acc = parseInt(this.ward.sand.groundHi.slice(1), 16);
    this.ambient = {
      sand: this.add.particles(0, 0, 'grain', { x: { min: W * 0.3, max: W + 40 }, y: { min: 80, max: GROUND_Y + 40 }, lifespan: 5200, speedX: { min: -260, max: -120 }, speedY: { min: -12, max: 18 },
        scale: { min: 0.5, max: 1.2 }, alpha: { start: 0.75, end: 0 }, tint: acc, frequency: 70, quantity: 1 }).setScrollFactor(0).setDepth(66),
      water: this.add.particles(0, 0, under ? 'bubble' : id === 'marsh' ? 'glow' : 'petal', under
        ? { x: { min: 0, max: W }, y: H + 10, lifespan: 6000, speedY: { min: -90, max: -40 }, speedX: { min: -30, max: 10 }, scale: { min: 0.3, max: 0.9 }, alpha: { start: 0.7, end: 0 }, frequency: 160 }
        : { x: { min: W * 0.2, max: W + 40 }, y: { min: 60, max: GROUND_Y }, lifespan: 6500, speedX: { min: -110, max: -40 }, speedY: { min: -20, max: 25 }, rotate: { min: 0, max: 360 },
            scale: id === 'marsh' ? { start: 0.25, end: 0.05 } : { min: 0.5, max: 1 }, alpha: { start: 0.9, end: 0 }, tint: id === 'marsh' ? 0xd6ffb0 : 0xffffff, frequency: id === 'marsh' ? 140 : 180 }).setScrollFactor(0).setDepth(66),
    };
    this.ambient.water.emitting = false;
    // wind streaks rushing past: the sense of speed (Sand-Time only; Water-Time is calmer)
    this.streaks = this.add.particles(0, 0, 'streak', { x: W + 120, y: { min: 70, max: GROUND_Y - 30 }, speedX: { min: -1700, max: -1100 }, lifespan: 1300,
      alpha: { start: 0.4, end: 0 }, scaleX: { min: 0.7, max: 1.9 }, frequency: 85, tint: 0xfff4dc }).setScrollFactor(0).setDepth(67);
    this.drawSky(0);
  }
  nearSets!: Record<TimeState, Phaser.GameObjects.TileSprite>;
  groundV = {} as Record<TimeState, TerrainView>; camY = 0; moteStreak = 0; lastMoteT = -9;
  static readonly ZOOM = 1.25; static readonly CAM_BASE = 56;   // closer framing: runner and world ~25% bigger
  uiCam?: Phaser.Cameras.Scene2D.Camera; grade?: any;
  ridges = {} as Record<TimeState, Ridges[]>; fog = {} as Record<TimeState, Phaser.GameObjects.Graphics>;
  halo?: Phaser.GameObjects.Image; rays?: Phaser.GameObjects.Image; streaks?: Phaser.GameObjects.Particles.ParticleEmitter;
  decoRng!: RNG; decor: { x: number; sc: number; a: Phaser.GameObjects.Image; b: Phaser.GameObjects.Image }[] = [];
  birds: { img: Phaser.GameObjects.Image; vx: number; ph: number }[] = []; birdT = 4;
  ambient?: Record<TimeState, Phaser.GameObjects.Particles.ParticleEmitter>;

  setupQuest() {
    const qd = this.quest!;
    this.hints = (qd.hints || []).slice();
    if (qd.goal.kind === 'race') {
      const img = this.add.image(0, GROUND_Y, 'sable_head').setScale(0.6).setOrigin(0.5, 1).setDepth(48).setAlpha(0.85);
      this.rival = { x: 260, img };
    }
    if (qd.goal.kind === 'still') this.stillX = qd.goal.m * C.PX_PER_M;
    if (qd.goal.kind === 'wake') { this.wakePhase = 1; }
  }

  setupInput() {
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('SPACE,UP,W,DOWN,S,F,SHIFT,C,E,P,ESC,X,Z');
    kb.on('keydown-SPACE', () => this.jumpPress()); kb.on('keydown-UP', () => this.jumpPress()); kb.on('keydown-W', () => this.jumpPress());
    kb.on('keyup-SPACE', () => this.jumpRelease()); kb.on('keyup-UP', () => this.jumpRelease()); kb.on('keyup-W', () => this.jumpRelease());
    kb.on('keydown-DOWN', () => this.slidePress()); kb.on('keydown-S', () => this.slidePress());
    kb.on('keydown-F', () => this.tryFlip()); kb.on('keydown-SHIFT', () => this.tryFlip()); kb.on('keydown-X', () => this.tryFlip());
    kb.on('keydown-C', () => this.tryChime()); kb.on('keydown-E', () => this.tryChime()); kb.on('keydown-Z', () => this.tryChime());
    kb.on('keydown-P', () => this.pause()); kb.on('keydown-ESC', () => this.pause());
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      AudioFX.unlock();
      if (this.paused || this.over || this.hud.isButton(p.x, p.y)) return;
      if (p.x < W * 0.6) { this.pointer0 = { x: p.x, y: p.y, t: this.time.now, id: p.id }; this.jumpPress(); }
      else this.pointer0 = { x: p.x, y: p.y, t: this.time.now, id: p.id };
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const s = this.pointer0; if (!s || s.id !== p.id) return;
      const dy = p.y - s.y;
      if (dy > 40 && s.x < W * 0.6) { this.slidePress(); this.pointer0 = null; }
      else if (dy < -50 && s.x >= W * 0.6) { this.tryChime(); this.pointer0 = null; }
    });
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => { if (this.pointer0 && this.pointer0.id === p.id) this.pointer0 = null; this.jumpRelease(); });
  }

  // ---------------- actions ----------------
  jumpPress() {
    if (this.paused || this.over || !this.ready) return;
    if (this.wakePhase === 3) return this.wakeInput('jump');
    this.jumpHeld = true;
    if (this.player.onGround || this.coyoteT > 0) this.doJump(); else this.bufferT = this.mods.buffer;
  }
  jumpRelease() { this.jumpHeld = false; }
  doJump() {
    const p = this.player;
    const inQuag = this.zoneAt('quag');
    p.vy = C.JUMP_V * this.char.jumpMul * (inQuag ? 0.8 : 1);
    p.onGround = false; this.coyoteT = 0; this.bufferT = 0; this.jumpHeldT = 0; this.slideT = 0;
    this.onBeatAction();
    AudioFX.sfxPlay('jump');
  }
  slidePress() {
    if (this.paused || this.over || !this.ready) return;
    const p = this.player;
    if (p.onGround) { this.slideT = C.SLIDE_T; AudioFX.sfxPlay('slide'); }
    else { p.vy = Math.max(p.vy, 900); this.slideQueued = true; }
  }
  tryFlip() {
    if (this.paused || this.over || !this.ready) return;
    if (this.wakePhase === 3) return this.wakeInput('flip');
    if (this.wakePhase === 2) return;   // held in Water-Time inside the Chime
    if (this.flipCd > 0) return;
    if (this.st === 'sand' && this.tide < 8 && !this.mods.wellspring) { toast(this, 'The tide is out', 200); return; }
    const from = this.st, to: TimeState = from === 'sand' ? 'water' : 'sand';
    // Perfect Flip: a hazard of the time we leave would have hit us within the window
    const pb = this.playerBox();
    const reach = this.speed() * C.PERFECT_WINDOW;
    const perfect = this.world.ents.some(e => e.isHazard && e.mask === from && e.alive && (() => { const b = this.entBox(e); return b && b.x0 > pb.x1 - 10 && b.x0 < pb.x1 + reach && b.y0 < pb.y1 && b.y1 > pb.y0; })());
    this.flipFrom = from; this.st = to; this.flipT = C.FLIP_T;
    this.flipCd = C.FLIP_COOLDOWN * this.mods.flipCdMul - this.moonMods.flipCd;
    if (this.mods.glideAfterFlip && !this.player.onGround) this.glideT = this.mods.glideAfterFlip;
    if (from === 'water' && this.mods.riptide) { this.burstT = 1; this.burstMul = this.mods.riptide; }
    AudioFX.setState(to); AudioFX.sfxPlay('flip', to === 'water' ? 1 : 0);
    this.ripple(to);
    if (perfect) {
      this.perfects++; S().stats.perfectFlips++;
      this.addRes(6); this.score += 50 * this.mult();
      AudioFX.sfxPlay('perfect');
      this.burst(this.player.root.x + 30, this.player.root.y - 70, 0xffe7a0, 14);
      if (this.mods.perfectTideRefund) this.tide = Math.min(this.tideMax, this.tide + this.mods.perfectTideRefund);
      if (this.mods.glintHunter && to === 'sand') for (let i = 0; i < this.mods.glintHunter; i++) this.world.spawn({ b: 0, t: 'mote', y: 1 }, this.px + 120 + i * 40, 0, () => 0);
      if (this.char.id === 'moth' && this.mods.keystone && this.driftT > 0) this.heal(10);
      this.perfectChain = this.t - this.lastPerfectT < 8 ? this.perfectChain + 1 : 1; this.lastPerfectT = this.t;
      if (this.perfectChain > S().bests.perfectChain) S().bests.perfectChain = this.perfectChain;
      if (this.perfectChain > 1) this.score += 40 * this.perfectChain * this.mult();
      this.floatText(this.perfectChain > 1 ? `Perfect Flip ×${this.perfectChain}` : 'Perfect Flip', 0xffe7a0);
      this.perfectJuice();
    } else this.onBeatAction();
    this.applyStateVisuals(false);
    if (this.quest?.goal.kind === 'gates') { /* counted when passing walls */ }
  }
  tryChime() {
    if (this.paused || this.over || !this.ready) return;
    if (this.wakePhase === 3) return this.wakeInput('chime');
    const free = this.mods.chord && this.harmonyT > 0;
    if (this.charges <= 0 && !free) return;
    if (!free) this.charges--;
    this.chimes++;
    const onBeat = this.onBeatAction();
    this.player.chime();
    const note = Math.floor(this.beat) % 7;
    AudioFX.sfxPlay('chime', note);
    if (this.mods.choir) this.time.delayedCall(180, () => AudioFX.sfxPlay('chime', note + 2));
    const dur = this.mods.chimeDurMul * (this.mods.choir ? 1.5 : 1);
    const cid = this.char.id;
    if (cid === 'kairo') { this.hushT = 3 * dur; if (this.mods.keystone) { this.flipCd = 0; this.freezeNearby(2); } }
    if (cid === 'sable') this.surfT = 4 * dur;
    if (cid === 'brann') { this.wrenchT = 4 * dur; this.jamAhead(); }
    if (cid === 'moth') this.driftT = 2.5 * dur;
    if (onBeat && this.mods.perfectPitch) this.heal(this.mods.perfectPitch);
    if (this.mods.chimeHeal) this.heal(this.mods.chimeHeal);
    if (this.mods.reverb && this.lastHitT > 0 && this.t - this.lastHitT < 1) { this.heal(this.lastHitDmg); this.lastHitT = 0; }
    if (this.mods.overtone || this.mods.sharp) {
      for (const e of this.world.ents) {
        if (e.x < this.px - 100 || e.x > this.px + 450 * this.mods.chimeAreaMul) continue;
        if (this.mods.overtone && e.kind === 'sandfall') { e.jammed = 99; e.sprite?.setAlpha(0.15); }
        if (this.mods.sharp && e.kind === 'crate') { this.breakCrate(e); }
      }
    }
    // ring FX
    const ring = this.add.image(this.player.root.x, this.player.root.y - 60, 'ring').setDepth(84).setScale(0.3).setTint(0xe2fffa);
    this.tweens.add({ targets: ring, scale: 3.2 * this.mods.chimeAreaMul, alpha: 0, duration: 600, onComplete: () => ring.destroy() });
    if (this.standstill && this.standstillZone) { this.standstillZone.chimed = true; this.endStandstill(true); }
  }
  lastHitT = 0; lastHitDmg = 0;

  freezeNearby(sec: number) { for (const e of this.world.ents) if (e.isHazard && e.x > this.px && e.x < this.px + 500) e.jammed = Math.max(e.jammed, sec); }
  jamAhead() {
    for (const e of this.world.ents) if (e.isHazard && e.x > this.px - 50 && e.x < this.px + 700) {
      e.jammed = 4 * this.mods.chimeDurMul; e.sprite?.setTint(0x8a8a9a);
      if (this.mods.keystone) { this.world.spawn({ b: 0, t: 'cog', y: 1 }, e.x, 0, () => 0); }
    }
  }

  onBeatAction(): boolean {
    const f = this.beat - Math.round(this.beat);
    if (Math.abs(f) < 0.16) { this.addRes(3); return true; }
    return false;
  }

  // ---------------- core helpers ----------------
  speed(): number {
    const dayK = 1 + 0.1 * (this.day - 1), hourK = 1 + 0.015 * (this.hour - 1);
    let s = this.speedBase * Math.min(C.SPEED_CAP, dayK * hourK) * this.mods.speedMul;
    if (this.st === 'water') s *= C.WATER_SPEED;
    if (this.zoneAt('windlane')) s *= this.mods.gustStep ? 1.35 : 1.25;
    if (this.zoneAt('quag') && !this.mods.gustStep) s *= 0.62;
    if (this.burstT > 0) s *= 1 + this.burstMul;
    if (this.surfT > 0) s *= 1.3;
    if (this.harmonyT > 0) s *= 1.1;
    if (this.d.mode === 'wander') s *= 0.85;
    if (S().settings.assist) s *= 0.88;
    if (this.wakePhase === 3) s *= 0.5;
    return s;
  }
  mult(): number {
    if (this.harmonyT > 0) return 3;
    let m = this.res >= 50 ? 2 : this.res >= 25 ? 1.5 : 1;
    if (this.mods.goldenHour && this.hour >= 7 && this.hour <= 9) m += this.mods.goldenHour;
    return m + this.longShadow;
  }
  addRes(n: number) {
    if (this.st === 'water' && this.wakePhase !== 3) return;
    const g = n * this.mods.resGainMul * this.moonMods.res;
    this.res = Math.min(C.RES_MAX, this.res + g);
    const before = Math.floor(this.resEarned / C.CHIME_PER_RES);
    this.resEarned += g * this.mods.chimeRateMul;
    const after = Math.floor(this.resEarned / C.CHIME_PER_RES);
    if (after > before) {
      this.charges = Math.min(this.chargeMax, this.charges + (after - before));
      if (this.mods.rainOnGlass) this.heal(this.mods.rainOnGlass * (after - before));
    }
    this.resIdle = 0;
    if (this.res >= C.RES_MAX && this.harmonyT <= 0) this.startHarmony();
  }
  resIdle = 0;
  startHarmony() {
    this.harmonyT = this.spb() * 8; AudioFX.harmony = true;
    this.floatText('Harmony!', 0xffffff);
    this.cameras.main.flash(180, 255, 250, 230, false);
  }
  spb() { return 60 / (this.bpm * (1 + (this.day - 1) * 4 / this.bpm)); }
  heal(n: number) { this.glass = Math.min(this.glassMax, this.glass + n); }

  playerBox(): Box {
    const p = this.player;
    const slide = this.slideT > 0 || this.player.pose === 'slide';
    const w = slide ? 56 : 34, h = slide ? 46 : (this.surfT > 0 ? 112 : 104);
    return { x0: this.px - w / 2, y0: p.y - h, x1: this.px + w / 2, y1: p.y };
  }
  entBox(e: Ent): Box | null {
    const sp = e.sprite as Phaser.GameObjects.Image | undefined;
    switch (e.kind) {
      case 'gear': return { x0: e.x - 24, y0: e.gy - 44, x1: e.x + 24, y1: e.gy };
      case 'crate': return { x0: e.x - 26, y0: e.gy - 56, x1: e.x + 26, y1: e.gy };
      case 'sandfall': return e.data.active ? { x0: e.x - 22, y0: 0, x1: e.x + 22, y1: e.gy } : null;
      case 'sandwall': return { x0: e.x - 44, y0: e.gy - 320, x1: e.x + 44, y1: e.gy };
      case 'sluice': return e.data.open ? null : { x0: e.x - 36, y0: e.gy - 320, x1: e.x + 36, y1: e.gy };
      case 'debris': return { x0: e.x - 44, y0: e.gy - 40, x1: e.x + 44, y1: e.gy };
      case 'jelly': return sp ? { x0: sp.x - 18, y0: sp.y - 24, x1: sp.x + 18, y1: sp.y + 28 } : null;
      case 'snapvine': return e.data.closed ? { x0: e.x - 34, y0: e.gy - 130, x1: e.x + 34, y1: e.gy } : null;
      case 'reed': return e.data.lash ? { x0: e.x - 190, y0: e.gy - 132, x1: e.x - 10, y1: e.gy - 92 } : null;
      case 'tower': return e.data.fall > 0.85 ? { x0: e.x - 300, y0: e.gy - 150, x1: e.x - 30, y1: e.gy - 62 } : null;
      case 'tidefall': return e.data.state === 2 ? { x0: e.data.wx, y0: e.gy - 500, x1: e.data.wx + 140, y1: e.gy } : null;
    }
    return null;
  }
  zoneAt(kind: string): boolean {
    for (const e of this.world.ents) if (e.kind === kind && maskHas(e.mask, this.st) && this.px > e.x && this.px < e.x + e.w) return true;
    return false;
  }

  // ---------------- level generation ----------------
  fillLevel() {
    const beatPx = this.speed() * this.spb();
    while (this.spawnX < this.px + W + 500) {
      if (this.quest?.goal.kind === 'wake' && this.wakePhase === 3) { this.spawnX += beatPx * 4; continue; }
      const setLen = this.maybeSetPiece(this.spawnX, beatPx);
      if (setLen) { this.spawnX += setLen + beatPx; continue; }
      const forced = this.debugChunks.length ? chunkById(this.debugChunks[this.debugIdx++ % this.debugChunks.length]) : null;
      const ch = forced || this.director.next({
        ward: this.ward.id, hour: this.hour, day: this.day, segment: this.segment, hitsRecent: this.hitsWindow.length, cleanStreak: this.cleanStreak,
        tide: this.tide, canFlip: true, maxDiff: this.quest?.maxDiff, tags: this.quest?.tags, noFlips: this.quest?.noFlips,
      });
      const x0 = this.spawnX;
      for (const el of ch.els) {
        if (el.t === 'shell' && this.quest?.shells === undefined && this.d.mode === 'quest') continue;
        this.world.spawn(el, x0 + el.b * beatPx, beatPx, () => this.rng.next());
      }
      // keep the Glass economy fair: a spare shard after most chunks
      if (!ch.breather && this.rng.next() < 0.55) this.world.spawn({ b: 0, t: 'wellS', y: this.rng.next() < 0.5 ? 0 : 1, m: this.rng.next() < 0.6 ? 'both' : 'water' }, x0 + ch.beats * beatPx + beatPx * 0.25, beatPx, () => 0);
      // pearls under a Full Iri
      if (this.moonMods.pearls && this.rng.next() < 0.04) this.world.spawn({ b: 0, t: 'pearl', y: 2 }, x0 + beatPx * 2, beatPx, () => 0);
      // quest extras
      if (this.quest?.shells && this.shellsPlaced < this.quest.shells && this.rng.next() < 0.22) {
        this.world.spawn({ b: 0, t: 'ledge', w: 2, y: 2, m: 'water' }, x0 + beatPx, beatPx, () => 0);
        this.world.spawn({ b: 0, t: 'spring', m: 'water' }, x0 + beatPx * 0.6, beatPx, () => 0);
        this.world.spawn({ b: 0, t: 'shell', y: 3, m: 'water' }, x0 + beatPx * 2, beatPx, () => 0);
        this.shellsPlaced++;
      }
      this.spawnDecor(x0, x0 + ch.beats * beatPx);
      this.fillMotes(ch, x0, beatPx);
      this.spawnX += ch.beats * beatPx + beatPx * 0.5;
      this.applyStateVisuals(false, true);
    }
    if (this.stillX && !this.stillPlaced && this.spawnX > this.stillX) {
      this.world.spawn({ b: 0, t: 'still', y: 1 }, this.stillX, 0, () => 0); this.stillPlaced = true;
    }
  }
  shellsPlaced = 0; stillPlaced = false;
  debugChunks: string[] = (new URLSearchParams(location.search).get('chunks') || '').split(',').filter(Boolean); debugIdx = 0;

  // ---------------- visuals ----------------
  /** Birds cross the sky now and then (not under the sea). */
  updateAmbient(dt: number) {
    this.birdT -= dt;
    if (this.birdT <= 0 && this.textures.exists('bird') && !(this.ward.id === 'drylow' && this.st === 'water')) {
      this.birdT = 9 + this.decoRng.next() * 10;
      const n = 3 + Math.floor(this.decoRng.next() * 4), y0 = 90 + this.decoRng.next() * 160;
      for (let i = 0; i < n; i++) {
        const img = this.add.image(W + 40 + i * 34 + this.decoRng.next() * 20, y0 + (i % 2) * 18 + this.decoRng.next() * 14, 'bird').setScrollFactor(0).setDepth(5).setScale(0.8 + this.decoRng.next() * 0.4);
        this.birds.push({ img, vx: -(110 + this.decoRng.next() * 40), ph: this.decoRng.next() * 6 });
      }
    }
    for (const b of this.birds) { b.img.x += b.vx * dt; b.ph += dt * 10; b.img.setScale(b.img.scaleX, Math.abs(Math.sin(b.ph)) * 0.9 + 0.2); }
    this.birds = this.birds.filter(b => { if (b.img.x < -60) { b.img.destroy(); return false; } return true; });
  }
  /** Coin-line style mote trails: along the free ground between hazards and in arcs over the jumpable ones. */
  fillMotes(ch: { els: { b: number; t: string; w?: number }[]; beats: number; breather?: boolean }, x0: number, beatPx: number) {
    if (this.quest?.goal.kind === 'wake') return;
    const jumpable = new Set(['gear', 'crate', 'debris']);
    const busy = (b: number) => ch.els.some(e => e.t !== 'mote' && e.t !== 'motes' && e.t !== 'motesArc' && b > e.b - 0.7 && b < e.b + Math.max(0.7, (e.w || 0) + 0.45));
    let run = 0;
    for (let b = 0.25; b < ch.beats - 0.2; b += 0.5) {
      if (busy(b)) { run = 0; continue; }
      if (run > 7 && this.decoRng.next() < 0.5) { run = 0; continue; }   // short breathers in long lines
      const x = x0 + b * beatPx;
      if (this.world.gaps.some(g => x > g.x0 - 20 && x < g.x1 + 20)) continue;
      this.world.spawn({ b: 0, t: 'mote', y: 0 } as any, x, beatPx, () => 0); run++;
    }
    for (const e of ch.els) if (jumpable.has(e.t)) this.world.spawn({ b: 0, t: 'motesArc', n: 5, y: 0 } as any, x0 + (e.b - 0.64) * beatPx, beatPx, () => 0);
  }
  /** Scenery standing on the hills behind the runner (dry in Sand-Time, alive in Water-Time). */
  spawnDecor(x0: number, x1: number) {
    if (!this.textures.exists(`dec_${this.ward.id}_0_sand`)) return;
    const r = () => this.decoRng.next();
    const n = 1 + Math.floor(r() * 2.6);
    for (let k = 0; k < n; k++) {
      const x = x0 + r() * (x1 - x0);
      if (this.world.gaps.some(g => x > g.x0 - 60 && x < g.x1 + 60)) continue;
      const i = Math.floor(r() * DECOR_N), sc = 0.62 + r() * 0.36, flip = r() < 0.5;
      const y = groundAt(x) + 7;
      const mk = (st: TimeState) => this.add.image(x, y, `dec_${this.ward.id}_${i}_${st}`).setOrigin(0.5, 1).setScale(sc).setFlipX(flip).setDepth(34).setVisible(this.st === st);
      this.decor.push({ x, sc, a: mk('sand'), b: mk('water') });
    }
  }
  applyStateVisuals(instant: boolean, entsOnly = false) {
    const st = this.st;
    if (!entsOnly) {
      if (instant) {
        this.setCont.sand.setVisible(st === 'sand'); this.setCont.water.setVisible(st === 'water');
        this.sets.sand[2].setVisible(st === 'sand'); this.sets.water[2].setVisible(st === 'water');
        this.nearSets.sand.setVisible(st === 'sand'); this.nearSets.water.setVisible(st === 'water');
      }
      this.player?.body.setAlpha(this.char.id === 'moth' ? 0.88 : 1);
      if (this.life) this.life.setVisible(st === 'sand');
      for (const d of this.decor) { d.a.setVisible(st === 'sand'); d.b.setVisible(st === 'water'); }
      if (this.ambient) { this.ambient.sand.emitting = st === 'sand'; this.ambient.water.emitting = st === 'water'; }
      if (this.streaks) this.streaks.emitting = st === 'sand';
    }
    if (!this.world) return;
    const drift = this.driftT > 0;
    for (const e of this.world.ents) {
      if (e.kind === 'gap') { (e.sprite as Phaser.GameObjects.TileSprite)?.setTexture(st === 'water' ? 'canal' : 'pit'); continue; }
      const vis = drift || maskHas(e.mask, st);
      const objs = [e.sprite, ...e.extra].filter(Boolean) as any[];
      for (const o of objs) {
        if (e.kind === 'sandfall' && o === e.sprite) continue;
        o.setAlpha(vis ? (e.jammed > 50 ? 0.15 : 1) : 0.2);
        if (o.setTint && e.jammed <= 0) { if (vis) o.clearTint(); else o.setTint(e.mask === 'sand' ? 0xe8b85a : 0x3fd6c9); }
      }
    }
  }
  ripple(to: TimeState) {
    const from: TimeState = to === 'sand' ? 'water' : 'sand';
    const show = [this.setCont[to], this.sets[to][2], this.nearSets[to]];
    const hide = [this.setCont[from], this.sets[from][2], this.nearSets[from]];
    show.forEach(o => { o.setVisible(true); o.setMask(this.mask); });
    const cx = PLAYER_X, cy = this.player.y - this.camY - 60;
    const r = { v: 10 };
    if (S().settings.reduceMotion) r.v = 2000;
    const draw = () => { this.maskG.clear(); this.maskG.fillStyle(0xffffff).fillCircle(cx, cy, r.v); };
    draw();
    this.tweens.killTweensOf(r);
    this.tweens.add({ targets: r, v: 1500, duration: S().settings.reduceMotion ? 1 : 300, ease: 'Quad.easeOut', onUpdate: draw, onComplete: () => { show.forEach(o => o.clearMask()); hide.forEach(o => o.setVisible(false)); } });
    const ring = this.add.image(cx, cy, 'ring').setScrollFactor(0).setDepth(84).setScale(0.2).setTint(to === 'water' ? 0x3fd6c9 : 0xe8b85a);
    this.tweens.add({ targets: ring, scale: 6, alpha: 0, duration: 380, onComplete: () => ring.destroy() });
    this.fx.setParticleTint(to === 'water' ? 0x3fd6c9 : 0xe8b85a);
    this.fx.explode(18, this.player.root.x, this.player.y - 60);
  }
  glimpse() {
    const other: TimeState = this.st === 'sand' ? 'water' : 'sand';
    const objs = [this.setCont[other], this.sets[other][2]];
    objs.forEach(o => { o.setVisible(true); o.setMask(this.mask); });
    const cx = PLAYER_X + 160, cy = this.player.y - this.camY - 80;
    this.maskG.clear(); this.maskG.fillStyle(0xffffff).fillCircle(cx, cy, 150);
    this.lens.setPosition(cx, cy).setAlpha(1).setScale(1);
    this.tweens.add({ targets: this.lens, alpha: 0, delay: 420, duration: 160, onComplete: () => { if (this.flipT <= 0) { objs.forEach(o => { o.clearMask(); o.setVisible(this.st === other); }); } } });
  }
  drawSky(dt: number) {
    const pal = this.st === 'sand' ? this.ward.sand : this.ward.water;
    const hFrac = Math.min(12.99, (this.beat / 48) % 12) ;
    const hi = Math.floor(hFrac), ht = hFrac - hi;
    let tint = lerpColor(HOUR_TINT[hi], HOUR_TINT[Math.min(12, hi + 1)], ht);
    if (this.day === 2) tint = lerpColor(tint, 0xc8d8ff, 0.5);
    if (this.day >= 3) tint = lerpColor(tint, 0xd8b0d0, 0.45);
    if (this.standstill) tint = 0xffffff;
    const top = lerpColor(hex(pal.skyTop), tint, 0.25), bot = lerpColor(hex(pal.skyBot), tint, 0.35);
    const night = hFrac > 10 ? Math.min(1, (hFrac - 10) / 2) : 0;
    const t2 = lerpColor(top, 0x1d1b3b, night * 0.6), b2 = lerpColor(bot, 0x5a4a8a, night * 0.5);
    this.sky.clear().fillGradientStyle(t2, t2, b2, b2, 1).fillRect(0, 0, W, H);
    const tintAll = (o: any) => o.setTint?.(tint);
    if (this.groundV.sand) { this.groundV.sand.tint = tint; this.groundV.water.tint = tint; }
    for (const d of this.decor ?? []) { d.a.setTint(tint); d.b.setTint(tint); }
    [...this.sets.sand, ...this.sets.water, this.nearSets.sand, this.nearSets.water].forEach(tintAll);
    if (this.life) this.life.setTint(tint);
    // sun arc over Hours 1..11, then both moons rise at 12
    const a = Math.PI * (1 - Math.min(1, hFrac / 11.5));
    this.sun.setPosition(W / 2 + Math.cos(a) * 520, 470 - Math.sin(a) * 380).setAlpha(1 - night);
    this.halo?.setPosition(this.sun.x, this.sun.y).setAlpha((1 - night) * 0.6).setTint(lerpColor(0xfff0c8, tint, 0.4));
    this.rays?.setPosition(this.sun.x, this.sun.y).setAlpha((1 - night) * 0.24).setTint(lerpColor(0xffe2a0, tint, 0.3));
    for (const st of ['sand', 'water'] as TimeState[]) {
      for (const r of this.ridges[st] ?? []) r.tint = tint;
      const fg = this.fog[st];
      if (fg) { const fc = lerpColor(hex((st === 'sand' ? this.ward.sand : this.ward.water).skyBot), tint, 0.35); fg.clear().fillGradientStyle(fc, fc, fc, fc, 0, 0, 0.55, 0.55).fillRect(-200, GROUND_Y - 330, W + 400, 300).fillStyle(fc, 0.55).fillRect(-200, GROUND_Y - 30, W + 400, 200); }
    }
    this.sun.setTint(this.day >= 3 ? 0x8a6a9a : 0xffffff);
    this.stars.setAlpha(night * 0.9 + (this.day === 2 ? 0.25 : 0));
    const moon = Math.max(0, hFrac - 10.5) / 2.5;
    this.iri.setPosition(820, 560 - moon * 380).setAlpha(Math.min(1, moon * 1.5) * 0.95).setScale(1 + moon * 0.4);
    this.vell.setPosition(1010, 600 - moon * 360).setAlpha(Math.min(1, moon * 1.5) * 0.95);
    void dt;
  }

  // ---------------- main loop ----------------
  testSteps = Number(new URLSearchParams(location.search).get('steps') || 0);
  beatAcc = 0; wasPaused = false;
  update(_time: number, deltaMs: number) {
    if (!this.ready) return;
    if (this.paused) { this.wasPaused = true; return; }
    if (this.wasPaused) { this.wasPaused = false; AudioFX.align(this.beat); }
    if (this.testSteps > 0) { for (let i = 0; i < this.testSteps && this.ready && !this.paused; i++) this.step(1 / 30, true); return; }
    this.step(Math.min(0.05, deltaMs / 1000), false);
  }
  step(dtIn: number, fixed: boolean) {
    let dt = dtIn;
    if (this.lastGrainT > 0) { this.lastGrainT -= dt; dt *= 0.25; }
    if (this.slowT > 0) { this.slowT -= dtIn; dt *= 0.4; }
    this.beatPulse *= Math.exp(-dtIn * 7);
    if (this.over) { this.player.animate(dt, 0, false); return; }
    this.t += dt;
    // beat clock: audio is master when running; otherwise our own accumulator
    const bps = (this.bpm + 4 * (this.day - 1)) / 60;
    if (!fixed && AudioFX.ctx && AudioFX.ctx.state === 'running' && AudioFX.playing) { this.beat = AudioFX.beat(); this.beatAcc = this.beat; }
    else { this.beatAcc += dtIn * bps; this.beat = this.beatAcc; }
    const beatFloor = Math.floor(this.beat);
    if (beatFloor !== Math.floor(this.lastBeat)) this.onNewBeat(beatFloor);
    this.lastBeat = this.beat;
    const barInHour = Math.floor(this.beat / 4) % 12;
    this.segment = barInHour < 4 ? 0 : barInHour < 10 ? 1 : 2;
    const hourNow = Math.floor(this.beat / 48) + 1 - (this.day - 1) * 12;
    if (hourNow > this.hour && this.beat > 1) this.onHourEnd();
    // timers
    const hush = this.hushT > 0 ? 0.5 : 1;
    for (const k of ['flipCd', 'flipT', 'invuln', 'slideT', 'coyoteT', 'bufferT', 'glideT', 'burstT', 'hushT', 'surfT', 'driftT', 'wrenchT', 'harmonyT'] as const) (this as any)[k] = Math.max(0, (this as any)[k] - dt);
    if (this.harmonyT <= 0) AudioFX.harmony = false;
    if (this.mods.dunerush) { this.dunerushT -= dt; if (this.dunerushT <= 0) { this.dunerushT = 20; this.harmonyT = Math.max(this.harmonyT, this.spb() * 4); } }
    // movement
    const sp = this.speed() * hush;
    this.px += sp * dt;
    const p = this.player;
    // vertical physics
    const grav = C.GRAVITY * (p.vy > 0 ? C.FALL_GRAV : 1) * (this.st === 'water' ? C.WATER_GRAV : 1) * (this.zoneAt('windlane') ? 0.8 : 1) * (this.glideT > 0 && p.vy > 0 ? 0.25 : 1);
    if (this.jumpHeld && p.vy < 0 && this.jumpHeldT < C.JUMP_HOLD_T) { p.vy += C.JUMP_HOLD_BOOST * dt; this.jumpHeldT += dt; }
    const prevY = p.y;
    if (!(this.surfT > 0 && this.char.id === 'sable' && p.onGround)) p.vy += grav * dt;
    p.y += p.vy * dt;
    // landing on platforms / ground
    const plats = this.world.platforms(this.driftT > 0 ? 'sand' : this.st, this.wardenPlatforms());
    if (this.driftT > 0) plats.push(...this.world.platforms('water', []));
    let landed = false;
    if (p.vy >= 0) {
      for (const pl of plats) {
        let y = pl.y;
        if (pl.poly) { const yy = polyY(pl.poly, this.px); if (yy === null) continue; y = yy; }
        else if (this.px < pl.x0 || this.px > pl.x1) continue;
        if (prevY <= y + 14 && p.y >= y) {
          p.y = y; landed = true;
          if (pl.spring) { p.vy = -1420; landed = false; this.springs++; AudioFX.sfxPlay('spring'); this.addRes(4); this.tweens.add({ targets: pl.ent?.sprite, scaleY: 0.6, yoyo: true, duration: 90 }); }
          break;
        }
      }
      if (!landed) {
        const gy = this.groundY(this.px);
        if (gy !== null && prevY <= gy + 18 && p.y >= gy) { p.y = gy; landed = true; }
        // running downhill: stay glued to the slope instead of hopping off it
        else if (gy !== null && p.onGround && gy >= p.y && gy - p.y < 28) { p.y = gy; landed = true; }
      }
    }
    if (landed) {
      if (!p.onGround) { AudioFX.sfxPlay('land'); if (this.mods.duneRider) { this.burstT = 0.6; this.burstMul = 0.12; } if (this.slideQueued) { this.slideT = C.SLIDE_T; this.slideQueued = false; } this.crustStep(); }
      p.vy = 0; p.onGround = true; this.coyoteT = this.mods.coyote;
      if (this.bufferT > 0) this.doJump();
    } else {
      if (p.onGround) { p.onGround = false; this.coyoteT = this.mods.coyote; }
    }
    if (p.onGround) this.crustCheck();
    // fell into a gap
    if (p.y > groundAt(this.px) + 160) this.fellInGap();
    p.tilt = p.onGround ? Math.atan(terrain().slope(this.px)) : 0;
    // pose
    p.pose = this.surfT > 0 && this.char.id === 'sable' ? 'surf' : this.slideT > 0 ? 'slide' : !p.onGround ? (p.vy < 0 ? 'jump' : 'fall') : 'run';
    p.x = this.px;
    p.root.setPosition(this.px, p.y);
    p.animate(dt, sp, this.surfT > 0);
    p.drawStreamer(dt, sp, this.zoneAt('windlane') ? 30 : 0);
    if (this.invuln > 0) p.body.setAlpha(Math.floor(this.t * 20) % 2 ? 0.4 : 1); else p.body.setAlpha(this.char.id === 'moth' ? 0.88 : 1);
    if (this.flipT > 0 && this.flipFrom) p.body.setScale(this.player.scaleK * (1 + 0.08 * Math.sin((this.flipT / C.FLIP_T) * Math.PI)));
    // camera
    this.cameras.main.scrollX = this.px - PLAYER_X;
    const scroll = this.cameras.main.scrollX;
    this.sets.sand[0].tilePositionX = this.sets.water[0].tilePositionX = scroll * 0.12;
    this.sets.sand[1].tilePositionX = this.sets.water[1].tilePositionX = scroll * 0.35;
    // the camera eases vertically with the terrain so hills and dips stay framed
    const targetY = (groundAt(this.px + 160) - GROUND_Y) * 0.5 + RunScene.CAM_BASE;
    this.camY = Phaser.Math.Linear(this.camY, targetY, Math.min(1, dt * 3));
    this.cameras.main.scrollY = this.camY;
    for (const st of ['sand', 'water'] as TimeState[]) {
      this.groundV[st].draw(scroll, this.camY, this.world.gaps, this.t);
      if (this.setCont[st].visible) for (const r of this.ridges[st]) r.draw(scroll);
    }
    if (this.rays) this.rays.rotation += dt * 0.03;
    if (this.life) this.life.tilePositionX = scroll * 0.35;
    this.nearSets.sand.tilePositionX = this.nearSets.water.tilePositionX = scroll * 1.6;
    // meters
    if (this.d.mode !== 'wander' && this.wakePhase < 2) {
      if (this.st === 'sand') this.glass -= C.GLASS_DRAIN * (1 + (this.day - 1) * 0.1) * this.moonMods.drain * dt * (this.standstill ? 0.5 : 1);
      else this.heal(C.WATER_HEAL * this.mods.waterHealMul * dt);
    }
    if (this.st === 'water' && this.wakePhase < 2) {
      if (this.px > this.freeTideX) this.tide -= C.TIDE_COST * dt;
      if (this.mods.wellspring) this.tide = Math.max(10, this.tide);
      if (this.tide <= 0) { this.tide = 0; this.st = 'sand'; this.flipT = C.FLIP_T; this.flipFrom = 'water'; AudioFX.setState('sand'); AudioFX.sfxPlay('flip', 0); this.ripple('sand'); this.applyStateVisuals(false); toast(this, 'The tide ebbs', 200); }
    } else if (this.st === 'sand') this.tide = Math.min(this.tideMax, this.tide + C.TIDE_REGEN * this.moonMods.tideRegen * dt);
    this.resIdle += dt;
    if (this.resIdle > 2 && this.harmonyT <= 0 && this.st === 'sand') this.res = Math.max(0, this.res - 2 * dt);
    if (this.harmonyT <= 0 && this.res >= 100) this.res = 50;
    // score
    const pts = (this.st === 'sand' ? C.PTS_SAND : C.PTS_WATER) * (this.surfT > 0 ? 1.5 : 1);
    this.score += (sp * dt / C.PX_PER_M) * pts * this.mult();
    // entities
    this.updateEnts(dt * hush, dt);
    this.applyBeatPulse();
    this.updateSetPiece(dt);
    this.fillLevel();
    this.world.cull(this.px - PLAYER_X);
    this.decor = this.decor.filter(d => { if (d.x < this.px - PLAYER_X - 300) { d.a.destroy(); d.b.destroy(); return false; } return true; });
    this.updateAmbient(dt);
    this.updateWarden(dt);
    this.updateStandstill();
    this.updateQuest(dt);
    if (this.autoplay) this.autopilot();
    this.drawSky(dt);
    // glass empty → Last Grain → Stilled
    if (this.glass <= 0 && this.d.mode !== 'wander') {
      if (this.mods.hourGrace && !this.graceUsed) { this.graceUsed = true; this.glass = 1; this.floatText("Hour's Grace", 0xe2fffa); }
      else if (this.lastGrainT <= 0 && !this.lastGrainUsed) { this.lastGrainUsed = true; this.lastGrainT = 1; this.glass = 0.01; this.floatText('Last Grain', 0xffe7a0); }
      else if (this.lastGrainT <= 0) this.stilled();
    } else if (this.glass > 3) this.lastGrainUsed = false;
    this.hud.update({
      glass: this.glass, glassMax: this.glassMax, tide: this.tide, tideMax: this.tideMax, res: this.res, mult: this.mult(), harmony: this.harmonyT > 0,
      charges: this.charges, chargeMax: this.chargeMax, chargeProg: (this.resEarned % C.CHIME_PER_RES) / C.CHIME_PER_RES, flipCd: this.flipCd, flipCdMax: C.FLIP_COOLDOWN * this.mods.flipCdMul,
      score: this.score, day: this.day, hour: this.hour, barInHour: barInHour + 1, beatFrac: this.beat % 4, water: this.st === 'water', standstill: this.standstill, pulse: this.beatPulse,
      goal: this.goalText(), beatRing: S().settings.beatRing, showClock: !this.quest || this.quest.goal.kind === 'hour',
    });
  }
  lastGrainUsed = false;

  groundY(x: number): number | null {
    if (this.driftT > 0) { const a = this.world.groundAt(x, 'sand', this.t), b = this.world.groundAt(x, 'water', this.t); return a ?? b; }
    if (this.surfT > 0 && this.char.id === 'sable') { const a = this.world.groundAt(x, this.st, this.t); if (a === null) { const b = this.world.groundAt(x + 120, this.st, this.t); if (b !== null) return b; } return a; }
    return this.world.groundAt(x, this.st, this.t);
  }
  wardenPlatforms(): Platform[] { if (!this.warden) return []; const poly = this.warden.back(); return poly.length ? [{ x0: poly[0][0], x1: poly[poly.length - 1][0], y: 0, mask: 'both', poly }] : []; }
  crustStep() { for (const c of this.world.crust) if (this.px > c.x0 && this.px < c.x1 && c.crackAt === 0 && this.st === 'sand') { c.crackAt = this.t + 0.5; AudioFX.sfxPlay('crack'); } }
  crustCheck() {
    for (const c of this.world.crust) {
      if (this.st === 'sand' && this.px > c.x0 && this.px < c.x1 && c.crackAt === 0) { c.crackAt = this.t + 0.5; AudioFX.sfxPlay('crack'); }
      if (c.crackAt && this.t > c.crackAt && c.brokenUntil === 0) { c.brokenUntil = this.t + 4; }
    }
    for (const e of this.world.ents) if (e.kind === 'crust') { const c = this.world.crust[e.data.idx]; if (c && c.brokenUntil > this.t) e.sprite?.setVisible(false); }
  }
  fellInGap() {
    const p = this.player;
    this.damage(C.HEAVY_HIT, 'fall');
    let x = this.px + 40;
    for (let i = 0; i < 40 && this.groundY(x) === null; i++) x += 30;
    this.px = x; p.y = groundAt(x) - 140; p.vy = -300; this.invuln = 1.2;
    this.fx.setParticleTint(0xe8b85a); this.fx.explode(24, this.px, groundAt(x) - 20);
  }

  onNewBeat(b: number) {
    this.beatPulse = b % 4 === 0 ? 1 : 0.55;
    if (S().settings.haptics && b % 4 === 0 && navigator.vibrate && (b % 48) === 44) { try { navigator.vibrate(30); } catch { /* ignore */ } }
    // hints
    if (this.hints.length && this.px / C.PX_PER_M >= this.hints[0].m) { this.showHint(this.hints.shift()!.text); }
  }
  showHint(text: string) {
    this.tutorialT?.destroy();
    this.tutorialT = this.add.text(W / 2, 170, text, { fontFamily: C.HAND, fontSize: '34px', color: C.CSS.parchment, fontStyle: 'bold', stroke: C.CSS.ink, strokeThickness: 6, align: 'center', wordWrap: { width: 900 } }).setOrigin(0.5).setScrollFactor(0).setDepth(210);
    this.tweens.add({ targets: this.tutorialT, alpha: 0, delay: 3800, duration: 500 });
  }

  updateEnts(dt: number, realDt: number) {
    const pb = this.playerBox();
    const st = this.st;
    const beatIn = this.beat;
    for (const e of this.world.ents) {
      if (!e.alive) continue;
      if (e.jammed > 0 && e.jammed < 50) { e.jammed -= realDt; if (e.jammed <= 0) { e.sprite?.clearTint(); } }
      const sp = e.sprite as Phaser.GameObjects.Image | undefined;
      switch (e.kind) {
        case 'gear': if (sp && e.jammed <= 0) sp.rotation -= dt * 3; break;
        case 'sandfall': {
          const ph = Math.floor(beatIn + e.data.p) % 3;
          e.data.active = ph === 0 && e.jammed <= 0;
          const warn = ph === 2;
          if (sp) sp.setAlpha(maskHas(e.mask, st) ? (e.data.active ? 1 : 0.12) : (e.data.active ? 0.2 : 0.05));
          (e.extra[0] as Phaser.GameObjects.Image)?.setAlpha(warn && maskHas(e.mask, st) ? 1 : 0.2);
          break;
        }
        case 'sluice': {
          const bb = ((beatIn % 4) + 4) % 4;
          e.data.open = (bb >= 1.5 && bb < 3.5) || e.jammed > 0;
          const gate = e.data.gate as Phaser.GameObjects.Image;
          gate.y = Phaser.Math.Linear(gate.y, e.data.open ? e.gy - 560 : e.gy - 300, 0.3);
          break;
        }
        case 'tollbell': {
          const bell = e.data.bell as Phaser.GameObjects.Image;
          bell.rotation = Math.sin(beatIn * Math.PI / 2) * 0.35;
          const bar = Math.floor(beatIn / 4);
          if (bar !== e.data.lastBar && e.x > this.px + 80 && e.x < this.px + W) {
            e.data.lastBar = bar;
            const w = new Ent('wave', e.x - 20, e.gy, 'both'); w.isHazard = true; w.data.vx = -460; w.gy = e.gy;
            w.sprite = this.add.image(e.x - 20, e.gy + 4, 'wave').setOrigin(0.5, 1).setScale(0.8, 0.6); this.world.layer.add(w.sprite);
            this.world.ents.push(w); e.data.lastBar = bar;
          }
          break;
        }
        case 'wave': { e.x += e.data.vx * dt; e.gy = groundAt(e.x); if (sp) { sp.x = e.x; sp.y = e.gy + 4; } break; }
        case 'lily': if (sp) sp.y = e.data.base + Math.sin(this.t * 3 + e.x) * 3; break;
        case 'debris': if (sp && e.jammed <= 0) { e.x -= 30 * dt; sp.x = e.x; e.gy = groundAt(e.x); sp.y = e.gy + 4 + Math.sin(this.t * 2.4 + e.x) * 3; } break;
        case 'jelly': if (sp && e.jammed <= 0) sp.y = e.gy - 110 - Math.sin(beatIn * Math.PI / 2) * 70; break;
        case 'snapvine': {
          const bb = ((beatIn % 4) + 4) % 4;
          e.data.closed = bb < 0.7 && e.jammed <= 0;
          // lobes hinge at the root: spread open, then snap shut on the downbeat
          const tgt = e.data.closed ? 0.06 : 0.78;
          const top = e.data.top as Phaser.GameObjects.Image, bot = e.data.bot as Phaser.GameObjects.Image;
          top.rotation = Phaser.Math.Linear(top.rotation, tgt, e.data.closed ? 0.6 : 0.15);
          bot.rotation = -top.rotation;
          break;
        }
        case 'reed': {
          const f = ((beatIn % 1) + 1) % 1;
          e.data.lash = f > 0.45 && f < 0.85 && e.jammed <= 0;
          (e.data.whip as Phaser.GameObjects.Image).rotation = e.data.lash ? 0 : -1.1;
          break;
        }
        case 'tower': {
          if (st === 'sand' && e.x - this.px < 520 && e.jammed <= 0) e.data.fall = Math.min(1, e.data.fall + dt * 2.2);
          if (sp) sp.rotation = st === 'sand' ? -e.data.fall * 1.2 : 0;
          break;
        }
        case 'tidefall': {
          if (e.data.state === 0 && e.x - this.px < 900) { e.data.state = 1; e.data.t = 1.4; this.showHint('Tidefall!'); AudioFX.sfxPlay('wave'); this.cameras.main.shake(1200, 0.003); }
          if (e.data.state === 1) { e.data.t -= realDt; if (e.data.t <= 0) { e.data.state = 2; e.data.wx = this.px + W - PLAYER_X; sp?.setVisible(true); } }
          if (e.data.state === 2) {
            e.data.wx -= 1100 * realDt; if (sp) sp.x = e.data.wx - 60;
            if (e.data.wx < this.px && !e.passed) {
              e.passed = true; this.tides++;
              if (this.st === 'water' || this.driftT > 0) { this.burstT = 1.2; this.burstMul = 0.3; this.addRes(10); this.floatText('Rode the Tidefall', 0x7fe8ff); }
              else if (this.tidefallFree) { this.tidefallFree = false; this.burstT = 1; this.burstMul = 0.25; this.floatText('Nautilus Whorl', 0x7fe8ff); }
              else if (this.invuln <= 0 && this.surfT <= 0) this.damage(C.HEAVY_HIT, 'tide');
            }
            if (e.data.wx < this.px - W) { e.data.state = 3; sp?.setVisible(false); }
          }
          break;
        }
      }
      // pickups (magnet)
      if (e.isPickup && sp) {
        const visible = maskHas(e.mask, st) || this.driftT > 0;
        sp.y = e.data.base + Math.sin(this.t * 3 + e.x * 0.01) * 4;
        if (visible) {
          const dx = e.x - this.px, dy = sp.y - (this.player.y - 60);
          const mag = e.kind === 'mote' || e.kind.startsWith('well') ? this.mods.magnet : 40;
          if (Math.abs(dx) < mag && Math.abs(dy) < mag + 40) { e.x -= dx * Math.min(1, realDt * 10); e.data.base -= dy * Math.min(1, realDt * 10); sp.x = e.x; }
          if (Math.abs(e.x - this.px) < 30 && Math.abs(sp.y - (this.player.y - 55)) < 70) this.collect(e);
        }
        continue;
      }
      // hazards
      if (!e.isHazard || e.jammed > 0 || e.hitOnce) continue;
      const b = this.entBox(e);
      if (!b) continue;
      const ignoreMask = (e.mask !== 'both' && !maskHas(e.mask, st) && this.driftT <= 0) || (this.driftT > 0 && e.mask !== 'both');
      const leavingProtect = this.flipT > 0 && e.mask === this.flipFrom;
      if (ignoreMask || leavingProtect) {
        if (!e.passed && b.x1 < pb.x0) { e.passed = true; if (e.kind === 'sandwall' && st === 'water') { this.gatesPassed++; this.addRes(3); } }
        continue;
      }
      if (b.x0 < pb.x1 && b.x1 > pb.x0 && !overlap(pb, b)) {
        const gapY = Math.max(b.y0 - pb.y1, pb.y0 - b.y1);
        e.data.mg = Math.min(e.data.mg ?? 999, gapY);
      }
      if (overlap(pb, b)) {
        if (e.kind === 'crate' && (this.slideT > 0 || this.surfT > 0)) { this.breakCrate(e); continue; }
        if (e.kind === 'sandfall' && this.slideT > 0 && this.mods.sureFooting) continue;
        if (this.surfT > 0 && ['gear', 'crate', 'debris', 'jelly', 'wave'].includes(e.kind)) { e.hitOnce = true; this.bounceOff(e); continue; }
        if (this.invuln <= 0) { e.hitOnce = true; this.damage(e.kind === 'sandwall' ? C.HIT : C.HIT, e.kind); }
      } else if (!e.passed && b.x1 < pb.x0) {
        e.passed = true;
        if ((e.data.mg ?? 999) < 50) this.nearMiss();   // jump late or slide late and you scrape past
        this.cleanChunkCount++;
        if (this.cleanChunkCount % 4 === 0) { this.cleanStreak++; this.addRes(5); }
      }
      // glimpse before gates
      if (!this.glimpsed.has(e) && ((e.kind === 'sandwall' && st === 'sand') || (e.kind === 'sluice' && st === 'water'))) {
        const lead = (C.GLIMPSE_LEAD + this.mods.glimpseLead) * this.speed();
        if (e.x - this.px < lead && e.x > this.px) { this.glimpsed.add(e); this.glimpse(); }
      }
    }
    // remove dead waves
    this.world.ents = this.world.ents.filter(e => e.alive && !(e.kind === 'wave' && e.x < this.px - 400 && (e.destroy(), true)));
  }
  cleanChunkCount = 0;

  bounceOff(e: Ent) {
    const sp = e.sprite; if (!sp) return;
    this.tweens.add({ targets: sp, y: sp.y - 160, x: sp.x + 200, angle: 360, alpha: 0, duration: 500 });
    this.addRes(3); AudioFX.sfxPlay('perfect');
  }
  breakCrate(e: Ent) {
    e.hitOnce = true; e.isHazard = false;
    const n = 2 + (this.rng.next() < 0.3 ? 1 : 0);
    S().cogs += n; this.cogsRun += n;
    this.fx.setParticleTint(0x9a6e44); this.fx.explode(16, e.x, e.gy - 30);
    e.sprite?.destroy(); e.sprite = undefined;
    this.floatText(`+${n} Cogs`, 0xd4a23f);
    AudioFX.sfxPlay('crack');
  }
  cogsRun = 0;

  collect(e: Ent) {
    e.destroy();
    switch (e.kind) {
      case 'mote': {
        const n = this.mods.moteMul * this.moonMods.mote; this.motes += n; this.score += 20 * n; AudioFX.sfxPlay('mote', this.motes); this.motePfx.explode(6, e.x, e.y);
        // streaks of motes pay out and cheer
        this.moteStreak = this.t - this.lastMoteT < 0.75 ? this.moteStreak + 1 : 1; this.lastMoteT = this.t;
        if (this.moteStreak % 10 === 0) {
          this.score += 10 * this.moteStreak; AudioFX.sfxPlay('perfect'); this.burst(e.x, e.y, 0xffe7a0, 12);
          if (this.moteStreak === 25 || this.moteStreak === 50 || this.moteStreak === 100) this.banner(this.moteStreak >= 50 ? 'Golden Run!' : 'Sand Streak!', `${this.moteStreak} motes in a row`, 0xffe7a0);
          else this.floatText(`${this.moteStreak} in a row!`, 0xffe7a0);
        }
        break;
      }
      case 'wellS': case 'wellL': {
        const big = e.kind === 'wellL';
        this.heal((big ? C.WELL_LARGE : C.WELL_SMALL) * this.moonMods.well + this.mods.wellBonus);
        this.wells++; if (big) this.addRes(5);
        AudioFX.sfxPlay('well', this.wells); this.fx.setParticleTint(0x3fd6c9); this.fx.explode(10, e.x, e.y);
        if (this.lastGrainT > 0) this.lastGrainT = 0;
        break;
      }
      case 'shell': {
        const wsv = S().wards[this.ward.id];
        const id = `${this.ward.id}_shell_${wsv.shells.length + this.shellsFound.length + 1}`;
        if (wsv.shells.length + this.shellsFound.length < 8) { this.shellsFound.push(id); }
        AudioFX.sfxPlay('shell'); this.floatText('Echo Shell!', 0xa9f5ec); this.cameras.main.flash(200, 169, 245, 236);
        break;
      }
      case 'still': { this.stillGot = true; AudioFX.sfxPlay('unlock'); this.floatText('A Still!', 0xe9e6ee); break; }
      case 'pearl': { const wsv = S().wards[this.ward.id]; if (wsv.pearls.length < 4) wsv.pearls.push(`${this.ward.id}_pearl_${wsv.pearls.length + 1}`); AudioFX.sfxPlay('shell'); this.floatText('Lunar Pearl!', 0xf4f0f8); break; }
      case 'cog': { S().cogs++; this.cogsRun++; AudioFX.sfxPlay('mote', 3); break; }
    }
  }

  damage(amount: number, cause: string) {
    if (this.over) return;
    if (this.firstHitBounce) { this.firstHitBounce = false; this.player.vy = -900; this.player.onGround = false; this.invuln = 0.8; this.floatText('Heron Feather', 0xe2fffa); return; }
    if (this.st === 'water' && this.mods.undertow && !this.hourHitUsed) { this.hourHitUsed = true; this.invuln = 0.8; this.floatText('Undertow', 0x3fd6c9); return; }
    if (amount <= C.HIT && this.mods.featherstep && !this.featherUsed) { this.featherUsed = true; this.invuln = 0.8; this.floatText('Featherstep', 0xb8b0f0); return; }
    if (this.hour <= 2 && this.hits === 0 && this.d.mode !== 'quest' && this.day === 1) amount *= 0.5;
    let dmg = amount * this.mods.hitMul;
    if (this.mods.softLanding && !this.softUsed) { dmg *= 0.5; this.softUsed = true; }
    this.glass -= dmg; this.hits++; this.player.hit(); this.cleanHour = false; this.cleanStreak = 0;
    this.lastHitT = this.t; this.lastHitDmg = dmg; this.lastCause = cause;
    this.res *= 0.5; this.invuln = 0.9;
    this.hitsWindow.push(this.t);
    this.hitsWindow = this.hitsWindow.filter(t => this.t - t < 10);
    AudioFX.sfxPlay(amount >= C.HEAVY_HIT ? 'heavy' : 'hit');
    this.cameras.main.shake(amount >= C.HEAVY_HIT ? 260 : 140, amount >= C.HEAVY_HIT ? 0.01 : 0.005);
    this.fx.setParticleTint(0xe8b85a); this.fx.explode(14, this.px, this.player.y - 50);
    if (this.mods.shakeItOff) { this.burstT = 1.5; this.burstMul = 0.2; }
    // hit-stop
    this.screenFlash(0xc4552b, amount >= C.HEAVY_HIT ? 0.34 : 0.24);
    this.paused = true; this.time.delayedCall(amount >= C.HEAVY_HIT ? 110 : 75, () => { this.paused = false; });
  }
  softUsed = false; lastCause = '';
  // ---- feel: slow-mo, beat pulse, streaks, near misses ----
  slowT = 0; beatPulse = 0; perfectChain = 0; lastPerfectT = -99; nearMisses = 0; lastCloseT = -9;
  // ---- set pieces ----
  setPiece: { sp: SetPiece; x0: number; x1: number; warned: boolean; hits: number } | null = null;
  nextSetX = 0; setPiecesRun = 0; freeTideX = 0; flood?: Phaser.GameObjects.Graphics;

  addHitStopSafe() { /* placeholder for future juice */ }

  // ---------------- hours, gates, days ----------------
  onHourEnd() {
    const prev = this.hour;
    this.hour++;
    this.hourHitUsed = false; this.graceUsed = false; this.featherUsed = false; this.softUsed = false;
    if (this.cleanHour && this.mods.longShadow) this.longShadow = Math.min(1, this.longShadow + this.mods.longShadow);
    this.cleanHour = true;
    this.score += 1000;
    AudioFX.sfxPlay('gate');
    const totalHour = prev + (this.day - 1) * 12;
    // Endless Hour-Stones (3,6,9,12) — not in Wander
    if ((this.d.mode === 'endless' || this.d.mode === 'daily' || this.quest?.goal.kind === 'hour') && [3, 6, 9, 12].includes(totalHour)) {
      const ws = S().wards[this.ward.id];
      if (!ws.endlessStones.includes(totalHour)) { ws.endlessStones.push(totalHour); this.stonesRun++; this.floatText('Hour-Stone found!', 0xe9e6ee); save(); }
    }
    if (prev === 12 * this.day - (this.day - 1) * 12 && prev >= 12) { this.dialTurn(); }
    if (this.quest && this.quest.goal.kind !== 'hour') return;
    if (this.d.mode === 'wander') return;
    const crossing = this.crossingDone.has(totalHour);
    const every = totalHour <= 12 ? [4, 8, 12].includes(totalHour) : (totalHour - 12) % 2 === 0;
    if (every || crossing || totalHour <= 12) this.openGate(crossing ? 4 : 3);
  }
  stonesRun = 0;
  dialTurn() {
    this.day++; this.hour = 1;
    this.cameras.main.flash(600, 255, 230, 180);
    this.showHint(`Dial Turn — Day ${['', 'I', 'II', 'III', 'IV', 'V'][this.day] || this.day}`);
    AudioFX.setTempo((this.bpm + 4 * (this.day - 1)) / this.bpm);
    const cogs = 3 + this.day; S().cogs += cogs; this.cogsRun += cogs; this.score += 2000;
    this.glass = Math.min(this.glassMax, this.glass + 30);
  }

  openGate(n: number) {
    const pool = poolFor(this.chaptersDone()).filter(b => (this.boons[b.id] || 0) < 3);
    if (!pool.length) return;
    this.paused = true; this.gateOpen = true;
    if (AudioFX.ctx) AudioFX.ctx.suspend();
    const picks: Boon[] = [];
    const r = this.rng.shuffle(pool);
    if (n === 4) { const rare = r.find(b => b.rarity !== 'common'); if (rare) picks.push(rare); }
    for (const b of r) { if (picks.length >= n) break; if (!picks.includes(b)) picks.push(b); }
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(300);
    const bg = this.add.rectangle(0, 0, W, H, 0x1d1b2b, 0.72).setOrigin(0).setInteractive();
    const gate = this.add.image(W / 2, H / 2 + 20, 'gate').setScale(1.9).setAlpha(0.25);
    const title = this.add.text(W / 2, 70, n === 4 ? 'Grand Gate' : `Hour Gate · Hour ${this.hour}`, TXT.title(44, C.CSS.parchment)).setOrigin(0.5);
    const sub = this.add.text(W / 2, 116, 'Choose one boon for this run', TXT.hand(28, C.CSS.gold)).setOrigin(0.5);
    c.add([bg, gate, title, sub]);
    const cw = 250, gap = 24, total = picks.length * cw + (picks.length - 1) * gap;
    picks.forEach((b, i) => {
      const x = W / 2 - total / 2 + i * (cw + gap) + cw / 2, y = H / 2 + 40;
      const card = this.add.container(x, y + 40).setAlpha(0);
      const gg = this.add.graphics();
      const col = FAMILY_COLOR[b.family];
      gg.fillStyle(0x000000, 0.3).fillRoundedRect(-cw / 2 + 6, -170 + 8, cw, 340, 16);
      gg.fillStyle(0xf2e6cc, 1).fillRoundedRect(-cw / 2, -170, cw, 340, 16);
      gg.fillStyle(col, 1).fillRoundedRect(-cw / 2, -170, cw, 64, { tl: 16, tr: 16, bl: 0, br: 0 });
      gg.lineStyle(3, 0x2a2a3a).strokeRoundedRect(-cw / 2, -170, cw, 340, 16);
      const rank = (this.boons[b.id] || 0) + 1;
      const t1 = this.add.text(0, -138, b.family.toUpperCase(), TXT.body(16, '#2A2A3A')).setOrigin(0.5);
      const t2 = this.add.text(0, -70, b.name, { ...TXT.title(28), align: 'center', wordWrap: { width: cw - 30 } }).setOrigin(0.5);
      const t3 = this.add.text(0, 20, b.text, { ...TXT.body(20), align: 'center', wordWrap: { width: cw - 36 } }).setOrigin(0.5);
      const t4 = this.add.text(0, 120, `${b.rarity}${rank > 1 ? ` · rank ${rank}` : ''}`, TXT.hand(26, b.rarity === 'epic' ? '#7F2E8E' : b.rarity === 'rare' ? '#185FA5' : '#5E5446')).setOrigin(0.5);
      card.add([gg, t1, t2, t3, t4]);
      card.setSize(cw, 340).setInteractive(new Phaser.Geom.Rectangle(-cw / 2, -170, cw, 340), Phaser.Geom.Rectangle.Contains);
      card.on('pointerup', () => this.pickBoon(b, c));
      c.add(card);
      this.tweens.add({ targets: card, alpha: 1, y, delay: 80 * i, duration: 260, ease: 'Back.easeOut' });
    });
    this.overlay = c;
    if (this.autoplay) this.time.delayedCall(300, () => this.pickBoon(picks[0], c));
  }
  pickBoon(b: Boon, c: Phaser.GameObjects.Container) {
    if (!this.gateOpen) return;
    this.gateOpen = false;
    this.boons[b.id] = (this.boons[b.id] || 0) + 1;
    const g0 = this.glassMax, t0 = this.tideMax;
    this.computeMods();
    this.glass += this.glassMax - g0; this.tide += this.tideMax - t0;
    AudioFX.sfxPlay('unlock');
    c.destroy(); this.overlay = undefined;
    const fam: Record<string, number> = {};
    for (const id of Object.keys(this.boons)) fam[boonById(id).family] = (fam[boonById(id).family] || 0) + 1;
    if (fam[b.family] === 3) toast(this, `Set bonus: ${SET_BONUS[b.family].name}!`, 200, C.CSS.gold);
    this.resume();
  }
  chaptersDone(): number { return ['chimewind', 'marsh', 'drylow'].filter(w => S().wards[w as WardId].woken).length; }

  // ---------------- Wardens ----------------
  updateWarden(dt: number) {
    const totalHour = this.hour + (this.day - 1) * 12;
    const barInHour = Math.floor(this.beat / 4) % 12;
    const isCrossingHour = totalHour <= 12 ? [4, 8, 12].includes(totalHour) : (totalHour - 12) % 6 === 0;
    const wake = this.quest?.goal.kind === 'wake';
    const wantCross = (!this.quest && this.d.mode !== 'wander' && isCrossingHour && barInHour === 3 && !this.crossingDone.has(totalHour)) || (wake && this.wakePhase === 1 && !this.warden && !this.wakeSpawned);
    if (wantCross && !this.warden) {
      this.crossingDone.add(totalHour);
      if (wake) this.wakeSpawned = true;
      const ride = !wake && S().wards[this.ward.id].woken;
      this.warden = new WardenCross(this, this.ward.wardenId, this.px + W + 100, ride, this.world.layer);
      this.showHint(ride ? `${this.ward.warden} offers you a ride` : `${this.ward.warden} crosses your path`);
      // clear hazards where the giant walks
      for (const e of this.world.ents) if (e.x > this.px + W && e.x < this.px + W + 1400 && (e.isHazard || e.kind === 'gap')) e.destroy();
      this.world.gaps = this.world.gaps.filter(g => !(g.x0 > this.px + W && g.x0 < this.px + W + 1400));
      this.spawnX = Math.max(this.spawnX, this.px + W + 100 + 1300);
    }
    if (!this.warden) return;
    this.warden.update(dt, this.beat, this.px);
    if (this.warden.ride) {
      const poly = this.warden.back();
      if (poly.length && this.px > poly[1][0] && this.px < poly[poly.length - 1][0]) {
        this.burstT = 0.3; this.burstMul = 0.25;
        if (Math.random() < 0.3) this.world.spawn({ b: 0, t: 'mote', y: 2 }, this.px + 300 + Math.random() * 300, 0, () => 0);
      }
    }
    const pb = this.playerBox();
    for (const b of this.warden.hazardBoxes()) if (overlap(pb, b) && this.invuln <= 0 && this.surfT <= 0) this.damage(C.HIT, 'warden');
    if (this.warden.done) {
      this.warden.destroy(); this.warden = undefined; this.score += 500;
      if (wake && this.wakePhase === 1) this.wakeNext();
    }
  }
  wakeSpawned = false;

  // ---------------- Standstill ----------------
  updateStandstill() {
    const can = this.quest?.standstill || (this.day >= 2 && !this.quest && this.d.mode !== 'wander');
    if (can && !this.standstillZone && this.rng.next() < (this.quest?.standstill ? 0.006 : 0.0015) && this.px > 600) {
      const x0 = this.px + W, len = this.spb() * 4 * 3 * this.speed();
      this.standstillZone = { x0, x1: x0 + len, chimed: false };
    }
    const z = this.standstillZone;
    if (!z) return;
    if (!this.standstill && this.px > z.x0 && this.px < z.x1) this.startStandstill();
    if (this.standstill && this.px >= z.x1) this.endStandstill(false);
    if (!this.standstill && this.px > z.x1) this.standstillZone = null;
  }
  startStandstill() {
    this.standstill = true;
    AudioFX.setStandstill(true);
    try { if (!this.colorFx && (this.cameras.main as any).postFX) this.colorFx = (this.cameras.main as any).postFX.addColorMatrix(); this.colorFx?.grayscale?.(0.9); } catch { /* canvas renderer */ }
    this.showHint('The Standstill');
  }
  endStandstill(chimed: boolean) {
    if (!this.standstill) return;
    this.standstill = false;
    AudioFX.setStandstill(false);
    try { this.colorFx?.reset?.(); } catch { /* ignore */ }
    if (chimed) { this.addRes(10); this.floatText('Rang it back!', 0xe2fffa); this.cameras.main.flash(300, 233, 230, 238); }
    else { this.addRes(20); S().stats.silentClears++; this.floatText('Silent Clear', 0xe9e6ee); this.silentClears++; }
    if (this.standstillZone) this.standstillZone.x1 = this.px;
  }
  silentClears = 0;

  // ---------------- Quests ----------------
  goalText(): string {
    const q = this.quest; if (!q) return this.d.mode === 'daily' ? 'Daily Alignment' : this.d.mode === 'wander' ? 'Wander' : '';
    const g = q.goal, m = Math.floor(this.px / C.PX_PER_M);
    switch (g.kind) {
      case 'distance': return `${q.name} · ${Math.min(m, g.m)} / ${g.m} m`;
      case 'collect': return `${q.name} · Wellglass ${this.wells} / ${g.n}${g.time ? ` · ${Math.max(0, Math.ceil(g.time - this.t))} s` : ''}`;
      case 'gates': return `${q.name} · Sand Walls ${this.gatesPassed} / ${g.n}`;
      case 'hour': return `${q.name} · Hour ${this.hour} / ${g.n}`;
      case 'race': return `${q.name} · ${Math.min(m, g.m)} / ${g.m} m · Sable ${Math.floor((this.rival?.x || 0) / C.PX_PER_M)} m`;
      case 'still': return `${q.name} · ${this.stillGot ? 'Still found! Keep running' : `${m} / ${g.m} m`}`;
      case 'silent': return `${q.name} · ${Math.min(m, g.m)} / ${g.m} m`;
      case 'springs': return `${q.name} · Springs ${this.springs} / ${g.n}`;
      case 'tides': return `${q.name} · Tidefalls ${this.tides} / ${g.n}`;
      case 'wake': return `${q.name} · ${['', 'The Stampede', 'Inside the Chime', 'Retune: answer the bell'][this.wakePhase] || ''}`;
    }
  }
  updateQuest(dt: number) {
    const q = this.quest; if (!q || this.goalDone) return;
    const g = q.goal, m = this.px / C.PX_PER_M;
    if (this.rival) {
      this.rival.x += C.BASE_SPEED * 1.0 * dt * (m < 100 ? 1.08 : 0.98);
      this.rival.img.setPosition(this.rival.x, groundAt(this.rival.x) - 8 + Math.sin(this.t * 14) * 4);
    }
    let done = false, fail = false;
    switch (g.kind) {
      case 'distance': case 'silent': done = m >= g.m; break;
      case 'collect': done = this.wells >= g.n; if (g.time && this.t > g.time && !done) fail = true; break;
      case 'gates': done = this.gatesPassed >= g.n; break;
      case 'hour': done = this.hour >= g.n; break;
      case 'race': if (this.rival && this.rival.x / C.PX_PER_M >= g.m && m < g.m) fail = true; done = m >= g.m; break;
      case 'still': done = this.stillGot && m >= g.m + 40; if (m > g.m + 120 && !this.stillGot) fail = true; break;
      case 'springs': done = this.springs >= g.n; break;
      case 'tides': done = this.tides >= g.n; break;
      case 'wake': this.updateWake(); break;
    }
    if (done) { this.goalDone = true; this.finish(true); }
    else if (fail) { this.goalDone = true; this.finish(false); }
  }
  wakeNext() {
    this.wakePhase++;
    if (this.wakePhase === 2) {
      this.showHint('Inside the Chime: the world turns to water');
      this.wakePhaseEnd = this.px + this.speed() * this.spb() * 4 * 6;
      // the Warden's chime drowns the hour: Water-Time is held for the whole ritual
      if (this.st === 'sand') { this.st = 'water'; this.flipT = C.FLIP_T; this.flipFrom = 'sand'; AudioFX.setState('water'); AudioFX.sfxPlay('flip', 1); this.ripple('water'); this.applyStateVisuals(false); }
      for (const s of [...this.sets.sand, ...this.sets.water]) (s as any).setTint?.(0xb8b0e0);
    }
    if (this.wakePhase === 3) {
      this.showHint('Answer the heart-bell on the beat!');
      for (const e of this.world.ents) if (e.isHazard || e.kind === 'gap') e.destroy();
      this.world.gaps = [];
      const start = Math.ceil(this.beat / 4) * 4 + 4;
      const acts = ['jump', 'flip', 'jump', 'chime', 'flip', 'jump', 'flip', 'chime'];
      this.wakeBeats = acts.map((act, i) => ({ beat: start + i * 2, act, hit: false }));
      this.charges = Math.max(this.charges, 2); this.chargeMax = Math.max(this.chargeMax, 2);
      this.buildHeartBell();
    }
  }
  wakePhaseEnd = 0; heart?: Phaser.GameObjects.Container; heartBeat = -1;
  /** Phase 3 stage: the resting Warden fills the sky; prompts slide into the heart-bell. */
  buildHeartBell() {
    if (this.heart) return;
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(215);
    const ghost = this.add.image(W - 120, GROUND_Y - 40, this.ward.wardenId).setOrigin(1, 1).setScale(0.9).setAlpha(0.42).setTint(0xd8e8ff);
    this.tweens.add({ targets: ghost, scaleY: 0.93, yoyo: true, repeat: -1, duration: this.spb() * 2000, ease: 'Sine.easeInOut' });
    c.add(ghost);
    const lane = this.add.graphics();
    lane.fillStyle(0x1d1b2b, 0.35).fillRoundedRect(W / 2 - 40, 230, W / 2 + 20, 60, 30);
    c.add(lane);
    const ring = this.add.circle(W / 2, 260, 52, 0xfff4dc, 0.25).setStrokeStyle(6, 0xffe7a0, 1);
    const core = this.add.image(W / 2, 260, 'bell').setScale(1.1);
    const lbl = this.add.text(W / 2, 330, 'heart-bell', { fontFamily: C.HAND, fontSize: '26px', color: '#FFF4DC', fontStyle: 'bold', stroke: C.CSS.ink, strokeThickness: 5 }).setOrigin(0.5);
    c.add([ring, core, lbl]);
    c.setData('ring', ring);
    this.heart = c;
  }
  updateWake() {
    if (this.wakePhase === 2 && this.px > this.wakePhaseEnd) this.wakeNext();
    if (this.wakePhase === 3) {
      for (const wb of this.wakeBeats) {
        const dtb = wb.beat - this.beat;
        if (!wb.icon && dtb < 4) {
          const label = { jump: 'JUMP', flip: 'FLIP', chime: 'CHIME' }[wb.act]!;
          wb.icon = this.add.text(W / 2 + dtb * 140, 260, label, { fontFamily: C.FONT, fontSize: '34px', color: '#FFFFFF', fontStyle: 'bold', stroke: C.CSS.ink, strokeThickness: 6, backgroundColor: wb.act === 'flip' ? '#2E86A8' : wb.act === 'chime' ? '#C4552B' : '#8A6A2A', padding: { x: 10, y: 4 } }).setOrigin(0.5).setScrollFactor(0).setDepth(220);
        }
        if (wb.icon && !wb.hit) wb.icon.x = W / 2 + dtb * 140;
        if (!wb.hit && dtb < -0.5 && wb.icon && wb.icon.alpha === 1) { wb.icon.setAlpha(0.3).setTint(0x888888); }
      }
      // the heart-bell swells on every beat
      const ring = this.heart?.getData('ring') as Phaser.GameObjects.Arc | undefined;
      if (ring && Math.floor(this.beat) !== this.heartBeat) { this.heartBeat = Math.floor(this.beat); ring.setScale(1.25); this.tweens.add({ targets: ring, scale: 1, duration: this.spb() * 800, ease: 'Quad.easeOut' }); }
      const last = this.wakeBeats[this.wakeBeats.length - 1];
      if (last && this.beat > last.beat + 1.5) {
        const ok = this.wakeBeats.filter(w => w.hit).length;
        this.wakeBeats.forEach(w => w.icon?.destroy());
        if (ok >= 6) { this.heart?.destroy(); this.heart = undefined; }
        if (ok >= 6) { this.goalDone = true; this.floatText(`${this.ward.warden} lies down to rest`, 0xffe7a0); this.time.delayedCall(1200, () => this.finish(true)); }
        else { this.showHint(`${ok} / 8 — again, gently`); this.wakePhase = 2; this.wakeNext(); }
      }
    }
  }
  wakeInput(act: string) {
    if (act === 'jump' && this.player.onGround) this.doJump();
    if (act === 'chime') { this.player.chime(); AudioFX.sfxPlay('chime', Math.floor(this.beat)); }
    if (act === 'flip') { AudioFX.sfxPlay('flip', 1); }
    const wb = this.wakeBeats.find(w => !w.hit && Math.abs(w.beat - this.beat) < 0.45);
    if (wb && wb.act === act) {
      wb.hit = true; this.wakeScore++;
      AudioFX.sfxPlay('perfect');
      if (wb.icon) { this.tweens.add({ targets: wb.icon, scale: 1.6, alpha: 0, duration: 300 }); }
      this.cameras.main.flash(120, 255, 240, 200);
    }
  }
  condMet(c: Cond): boolean {
    switch (c.k) {
      case 'nohit': return this.hits === 0;
      case 'nochime': return this.chimes === 0;
      case 'shells': return this.shellsFound.length >= c.n;
      case 'perfect': return this.perfects >= c.n;
      case 'motes': return this.motes >= c.n;
      case 'wells': return this.wells >= c.n;
    }
  }

  // ---------------- end states ----------------
  stilled() {
    if (this.over) return;
    this.over = true;
    this.player.pose = 'stilled';
    this.player.body.list.forEach((o: any) => o.setTint?.(0xc8d4e8));
    AudioFX.sfxPlay('stilled');
    AudioFX.setStandstill(true);
    try { if (!this.colorFx && (this.cameras.main as any).postFX) this.colorFx = (this.cameras.main as any).postFX.addColorMatrix(); this.colorFx?.grayscale?.(0.85); } catch { /* ignore */ }
    this.time.delayedCall(900, () => this.windBackOffer());
  }
  windBackOffer() {
    const board = this.d.mode === 'daily';
    const canFree = this.windBacks === 0 && this.d.mode !== 'quest' || (this.d.mode === 'quest' && this.windBacks === 0);
    const canCogs = !board && this.windBacks === 1 && S().cogs >= 25;
    if (!canFree && !canCogs) return this.finish(false);
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(300);
    c.add(this.add.rectangle(0, 0, W, H, 0x1d1b2b, 0.6).setOrigin(0).setInteractive());
    c.add(panel(this, W / 2 - 300, H / 2 - 170, 600, 340));
    c.add(this.add.text(W / 2, H / 2 - 120, 'Stilled', TXT.title(52)).setOrigin(0.5));
    c.add(this.add.text(W / 2, H / 2 - 64, this.causeText(), TXT.body(20, C.CSS.muted)).setOrigin(0.5));
    c.add(button(this, W / 2, H / 2 + 20, canFree ? 'Wind Back (free)' : 'Wind Back · 25 Cogs', () => { c.destroy(); this.windBack(!canFree); }, { w: 360, color: 0x3fd6c9 }));
    c.add(button(this, W / 2, H / 2 + 100, 'End run', () => { c.destroy(); this.finish(false); }, { w: 360 }));
    this.overlay = c;
    if (this.autoplay) this.time.delayedCall(400, () => { c.destroy(); if (canFree) this.windBack(false); else this.finish(false); });
  }
  causeText(): string {
    const map: Record<string, string> = { fall: 'You fell into a gap', tide: 'The Tidefall caught you in Sand-Time', warden: 'A Warden’s shockwave', sandwall: 'A Sand Wall: Flip to Water-Time to pass', sluice: 'A Sluice Gate: Flip to Sand-Time or pass when open', sandfall: 'A Sandfall column', gear: 'A Buried Gear', wave: 'A Toll Bell shockwave' };
    return map[this.lastCause] || (this.glass <= 0 && this.hits === 0 ? 'Your Glass ran dry: grab Wellglass or rest in Water-Time' : 'Stilled by the sand');
  }
  windBack(paid: boolean) {
    if (paid) S().cogs -= 25;
    this.windBacks++;
    this.over = false;
    this.glass = this.glassMax * 0.4;
    this.player.body.list.forEach((o: any) => o.clearTint?.());
    if (this.char.id === 'moth') this.player.body.setAlpha(0.88);
    this.player.pose = 'run';
    AudioFX.setStandstill(false); AudioFX.sfxPlay('windback');
    try { this.colorFx?.reset?.(); } catch { /* ignore */ }
    for (const e of this.world.ents) if ((e.isHazard || e.kind === 'gap') && e.x > this.px - 100 && e.x < this.px + 700) e.destroy();
    this.world.gaps = this.world.gaps.filter(g => g.x1 < this.px - 100 || g.x0 > this.px + 700);
    this.player.y = groundAt(this.px); this.player.vy = 0; this.invuln = 2;
    this.lastGrainUsed = false;
  }

  finish(success: boolean) {
    this.over = true; this.ready = false;
    AudioFX.setStandstill(false);
    const s = S(); const ws = s.wards[this.ward.id];
    const banked = Math.floor(this.score / 50) + Math.floor(this.motes);
    s.timesand += banked;
    s.stats.distance += Math.floor(this.px / C.PX_PER_M);
    // Mastery XP for the character
    const cs = s.chars[this.char.id]; cs.xp += Math.floor(this.px / C.PX_PER_M) + this.perfects * 10;
    // collectibles persist
    for (const id of this.shellsFound) if (!ws.shells.includes(id) && ws.shells.length < 8) ws.shells.push(id);
    const lines: string[] = [];
    let marks: boolean[] = [];
    let newMarks = 0; const unlocked: string[] = [];
    if (this.quest) {
      const q = this.quest;
      const prev = ws.quests[q.id] || { done: false, marks: [false, false, false] as [boolean, boolean, boolean] };
      marks = success ? [true, this.condMet(q.craft), this.condMet(q.mastery)] : [false, false, false];
      const merged: [boolean, boolean, boolean] = [prev.marks[0] || marks[0], prev.marks[1] || marks[1], prev.marks[2] || marks[2]];
      newMarks = merged.filter(Boolean).length - prev.marks.filter(Boolean).length;
      const isPractice = q.goal.kind === 'wake' && (q.goal as any).practice;
      if (success) {
        if (!prev.done) {
          s.timesand += q.timesand;
          lines.push(`+${q.timesand} Timesand quest reward`);
          if (!isPractice) for (let i = 0; i < q.stones; i++) { ws.questStones.push(q.id); this.stonesRun++; }
          if (q.unlockChar && !s.chars[q.unlockChar].unlocked) { s.chars[q.unlockChar].unlocked = true; unlocked.push(q.unlockChar); }
          if (q.goal.kind === 'wake' && !isPractice) {
            ws.woken = true;
            const relic = { chimewind: 'bell_fragment', marsh: 'heron_feather', drylow: 'nautilus_whorl' }[this.ward.id as 'chimewind'];
            const tuning = { chimewind: 'reverb', marsh: 'sharp', drylow: 'low' }[this.ward.id as 'chimewind'];
            if (relic && !s.relics.includes(relic)) { s.relics.push(relic); if (s.equippedRelics.length < 2) s.equippedRelics.push(relic); }
            if (tuning && !s.tunings.includes(tuning)) s.tunings.push(tuning);
          }
          if (q.goal.kind === 'still') { if (ws.stills.length < 5) ws.stills.push(`${this.ward.id}_still_${ws.stills.length + 1}`); }
        }
        ws.quests[q.id] = { done: true, marks: merged };
      }
    } else {
      ws.bestScore = Math.max(ws.bestScore, Math.floor(this.score));
      ws.bestHour = Math.max(ws.bestHour, this.hour + (this.day - 1) * 12);
      if (this.d.mode === 'daily') s.daily[dayKey()] = Math.max(s.daily[dayKey()] || 0, Math.floor(this.score));
    }
    s.lastWard = this.ward.id;
    save();
    this.time.delayedCall(success && this.quest ? 300 : 500, () => this.results(success, banked, marks, newMarks, lines, unlocked));
  }

  results(success: boolean, banked: number, marks: boolean[], newMarks: number, lines: string[], unlocked: string[]) {
    AudioFX.stop();
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(320);
    c.add(this.add.rectangle(0, 0, W, H, 0x1d1b2b, 0.66).setOrigin(0).setInteractive());
    c.add(panel(this, W / 2 - 380, 70, 760, 580));
    const q = this.quest;
    const title = q ? (success ? (q.goal.kind === 'wake' ? 'The Warden wakes' : 'Quest complete') : 'Not this time') : 'The Long Day ends';
    c.add(this.add.text(W / 2, 128, title, TXT.title(48)).setOrigin(0.5));
    c.add(this.add.text(W / 2, 178, q ? q.name : `${this.ward.name} · Day ${this.day} · Hour ${this.hour}`, TXT.hand(32, C.CSS.muted)).setOrigin(0.5));
    let y = 230;
    if (q) {
      q.marks.forEach((m, i) => {
        c.add(this.add.image(W / 2 - 280, y + 14, marks[i] ? 'markOn' : 'markOff').setScale(1.1));
        c.add(this.add.text(W / 2 - 250, y, m, TXT.body(22, marks[i] ? C.CSS.ink : C.CSS.muted)));
        y += 42;
      });
      y += 6;
    }
    const stats = [
      ['Score', Math.floor(this.score).toLocaleString()], ['Timesand banked', `+${banked}`], ['Perfect Flips', `${this.perfects}`],
      ['Wellglass', `${this.wells}`], ['Echo Shells', `${this.shellsFound.length}`], ['Hour-Stones', `${this.stonesRun}`],
    ];
    if (this.cogsRun) stats.push(['Cogs', `+${this.cogsRun}`]);
    stats.forEach(([k, v], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      c.add(this.add.text(W / 2 - 300 + col * 320, y + row * 36, k, TXT.body(20, C.CSS.muted)));
      c.add(this.add.text(W / 2 - 20 + col * 320, y + row * 36, v, TXT.title(22)).setOrigin(1, 0));
    });
    y += Math.ceil(stats.length / 2) * 36 + 8;
    for (const l of lines) { c.add(this.add.text(W / 2, y, l, TXT.hand(26, C.CSS.ink)).setOrigin(0.5, 0)); y += 30; }
    for (const u of unlocked) { c.add(this.add.text(W / 2, y, `${charById(u).name} joins you!`, TXT.title(26, '#7A3A1E')).setOrigin(0.5, 0)); y += 34; AudioFX.unlock(); }
    if (newMarks > 0) { c.add(this.add.text(W / 2, y, `+${newMarks} Mark${newMarks > 1 ? 's' : ''}`, TXT.hand(26, '#7A5A1E')).setOrigin(0.5, 0)); }
    const retry = () => { c.destroy(); this.scene.restart(this.d); };
    const back = () => fadeTo(this, 'WardMap', { ward: this.ward.id });
    // after a win, offer the natural next step instead of a plain replay
    const nextQ = q && success ? questsFor(this.ward.id).find(n => n.n === q.n + 1) : undefined;
    if (q && success && q.goal.kind === 'wake' && !(q.goal as any).practice) {
      c.add(button(this, W / 2 - 150, 600, 'See the world', () => fadeTo(this, 'WorldMap'), { w: 260, color: 0x3fd6c9 }));
    } else if (nextQ && questAvailable(nextQ).ok && !S().wards[this.ward.id].quests[nextQ.id]?.done) {
      c.add(button(this, W / 2 - 150, 600, `Next: ${nextQ.name}`, () => { c.destroy(); this.scene.restart({ ...this.d, quest: nextQ.id, autoplay: false }); }, { w: 260, size: nextQ.name.length > 12 ? 20 : 24, color: 0x3fd6c9 }));
    } else c.add(button(this, W / 2 - 150, 600, success || !q ? 'Run again' : 'Try again', retry, { w: 260 }));
    c.add(button(this, W / 2 + 150, 600, 'Ward map', back, { w: 260, color: 0xe9ddc0 }));
    if (this.autoplay) (window as any).__results = { success, score: Math.floor(this.score), hour: this.hour, day: this.day };
  }

  // ---------------- pause ----------------
  pause() {
    if (this.paused || this.over || this.gateOpen) return;
    this.paused = true;
    if (AudioFX.ctx) AudioFX.ctx.suspend();
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(310);
    c.add(this.add.rectangle(0, 0, W, H, 0x1d1b2b, 0.6).setOrigin(0).setInteractive());
    c.add(panel(this, W / 2 - 280, 120, 560, 480));
    c.add(this.add.text(W / 2, 175, 'Paused', TXT.title(48)).setOrigin(0.5));
    const st = S().settings;
    c.add(button(this, W / 2, 260, 'Resume', () => { c.destroy(); this.resume(); }, { w: 340, color: 0x3fd6c9 }));
    const mus = button(this, W / 2, 340, `Music: ${st.music > 0 ? 'on' : 'off'}`, () => { st.music = st.music > 0 ? 0 : 0.8; AudioFX.setVolumes(st.music, st.sfx); mus.label.setText(`Music: ${st.music > 0 ? 'on' : 'off'}`); save(); }, { w: 340, color: 0xe9ddc0 });
    const asst = button(this, W / 2, 415, `Assist mode: ${st.assist ? 'on' : 'off'}`, () => { st.assist = !st.assist; asst.label.setText(`Assist mode: ${st.assist ? 'on' : 'off'}`); save(); }, { w: 340, color: 0xe9ddc0 });
    c.add([mus, asst]);
    c.add(button(this, W / 2, 500, 'Leave run', () => { c.destroy(); AudioFX.stop(); if (AudioFX.ctx) AudioFX.ctx.resume(); fadeTo(this, 'WardMap', { ward: this.ward.id }); }, { w: 340 }));
    this.overlay = c;
  }
  resume() {
    this.paused = false;
    if (AudioFX.ctx) { AudioFX.ctx.resume(); }
  }

  // ---------------- FX helpers ----------------
  floatText(text: string, color: number) {
    // above the runner's head (clear of the sprite), pops in, holds, then drifts up and fades
    const sp0 = this.toScreen(this.px + 30, this.player.y - 250);
    const t = this.add.text(sp0.x, sp0.y, text, { fontFamily: C.HAND, fontSize: '40px', color: '#' + color.toString(16).padStart(6, '0'), fontStyle: 'bold', stroke: C.CSS.ink, strokeThickness: 7 }).setOrigin(0.5).setScrollFactor(0).setDepth(205).setScale(0.6);
    this.tweens.add({ targets: t, scale: 1, duration: 140, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, y: t.y - 50, alpha: 0, delay: 450, duration: 700, onComplete: () => t.destroy() });
  }
  burst(x: number, y: number, tint: number, n: number) { this.motePfx.setParticleTint(tint); this.motePfx.explode(n, x, y); }
  burstSmall() { this.motePfx.setParticleTint(0xe2fffa); this.motePfx.explode(4, this.px + 20, this.player.y - 40); }

  // ---------------- feel ----------------
  /** A full-screen flash of colour that fades fast (hits red, perfect flips white). */
  screenFlash(color: number, alpha: number, glow = false) {
    if (S().settings.reduceMotion) alpha *= 0.4;
    const r = this.add.rectangle(0, 0, W, H, color, alpha).setOrigin(0).setScrollFactor(0).setDepth(190).setBlendMode(glow ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
    this.tweens.add({ targets: r, alpha: 0, duration: 260, onComplete: () => r.destroy() });
  }
  /** Perfect Flip: a beat of slow motion, a camera punch, a flash and a ring of light. */
  perfectJuice() {
    this.slowT = 0.24;
    this.screenFlash(0xfff4dc, 0.22, true);
    const cam = this.cameras.main;
    if (!S().settings.reduceMotion) this.tweens.add({ targets: cam, zoom: RunScene.ZOOM * 1.05, duration: 80, yoyo: true, ease: 'Quad.easeOut' });
    const ring = this.add.image(this.px + 10, this.player.y - 60, 'ring').setScale(0.25).setDepth(90).setTint(this.st === 'water' ? 0xa9f5ec : 0xffe7a0);
    this.tweens.add({ targets: ring, scale: 2.4, alpha: 0, duration: 420, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
  }
  /** Passing a hazard by a hair. */
  nearMiss() {
    this.nearMisses++;
    if (this.nearMisses > S().bests.nearMisses) S().bests.nearMisses = this.nearMisses;
    this.addRes(4 * this.mods.nearMissMul); this.score += 25 * this.mult(); this.burstSmall();
    if (this.t - this.lastCloseT > 0.7) { this.lastCloseT = this.t; this.floatText('Close!', 0xa9f5ec); AudioFX.sfxPlay('mote', 7); }
  }
  /** A big centred banner for moments that matter (streaks, set pieces). */
  banner(title: string, sub: string, color = 0xffe7a0) {
    const css = '#' + color.toString(16).padStart(6, '0');
    const t = this.add.text(W / 2, 200, title, { fontFamily: C.FONT, fontSize: '54px', color: css, fontStyle: 'bold', stroke: C.CSS.ink, strokeThickness: 9 }).setOrigin(0.5).setScrollFactor(0).setDepth(206).setScale(0.4);
    const u = this.add.text(W / 2, 252, sub, { fontFamily: C.HAND, fontSize: '28px', color: C.CSS.parchment, fontStyle: 'bold', stroke: C.CSS.ink, strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0).setDepth(206).setAlpha(0);
    this.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.easeOut' });
    this.tweens.add({ targets: u, alpha: 1, duration: 260, delay: 120 });
    this.tweens.add({ targets: [t, u], alpha: 0, y: '-=30', delay: 1700, duration: 400, onComplete: () => { t.destroy(); u.destroy(); } });
  }
  /** The world keeps the beat: motes and scenery bounce on every beat, harder on the bar. */
  applyBeatPulse() {
    const k = S().settings.reduceMotion ? 0.4 : 1;
    const p = this.beatPulse * k;
    const left = this.px - PLAYER_X - 80, right = left + W / RunScene.ZOOM + 200;
    for (const e of this.world.ents) {
      if (e.kind !== 'mote' || !e.sprite || e.x < left || e.x > right) continue;
      const sp = e.sprite as Phaser.GameObjects.Image;
      if (e.data.s0 === undefined) e.data.s0 = sp.scaleX;
      sp.setScale(e.data.s0 * (1 + 0.26 * p));
    }
    for (const d of this.decor) {
      if (d.x < left || d.x > right) continue;
      const img = this.st === 'sand' ? d.a : d.b;
      img.setScale(d.sc * (1 - 0.015 * p), d.sc * (1 + 0.04 * p));
    }
  }

  // ---------------- set pieces ----------------
  firstSetPieceX(): number {
    if (new URLSearchParams(location.search).has('setpiece')) return this.px + 6 * C.BASE_SPEED;   // debug: one almost straight away
    const q = this.quest;
    if (q) {
      const g = q.goal as { kind: string; m?: number };
      // one set piece a little past halfway through longer distance quests
      return g.kind === 'distance' && (g.m || 0) >= 450 ? this.px + (g.m || 0) * C.PX_PER_M * 0.55 : Infinity;
    }
    return this.d.mode === 'endless' || this.d.mode === 'wander' || this.d.mode === 'daily' ? this.px + 40 * C.BASE_SPEED : Infinity;
  }
  /** Lay out the Ward's set piece at x0 if one is due; returns its length in px, or 0. */
  maybeSetPiece(x0: number, beatPx: number): number {
    if (this.setPiece || x0 < this.nextSetX || this.quest?.goal.kind === 'wake') return 0;
    const sp = setPieceFor(this.ward.id);
    if (!sp || (sp.needsFlips && this.quest?.noFlips)) { this.nextSetX = Infinity; return 0; }
    for (const el of sp.els) this.world.spawn(el, x0 + el.b * beatPx, beatPx, () => this.rng.next());
    const len = sp.beats * beatPx;
    this.spawnDecor(x0, x0 + len);
    this.setPiece = { sp, x0, x1: x0 + len, warned: false, hits: this.hits };
    this.nextSetX = this.quest ? Infinity : x0 + len + (55 + this.rng.next() * 20) * C.BASE_SPEED;
    return len;
  }
  updateSetPiece(dt: number) {
    const s = this.setPiece;
    if (!s) return;
    const lead = this.speed() * 2.2;
    if (!s.warned && s.x0 - this.px < lead) {
      s.warned = true; s.hits = this.hits;
      this.banner(s.sp.name, s.sp.warn, 0xffffff);
      AudioFX.sfxPlay('gate');
      if (!S().settings.reduceMotion) this.cameras.main.shake(600, 0.004);
      if (s.sp.freeTide) { this.freeTideX = s.x1; this.tide = this.tideMax; }
      if (s.sp.id === 'flood_gate') this.flood = this.add.graphics().setScrollFactor(0).setDepth(120);
    }
    if (this.flood) this.drawFlood(this.px > s.x0 - 60 ? 1 : 0.4);
    if (this.px > s.x1) {
      const clean = this.hits === s.hits;
      const pts = (clean ? s.sp.reward : s.sp.reward / 2) * this.mult();
      this.score += pts; this.setPiecesRun++;
      S().bests.setPieces++;
      this.banner(clean ? `${s.sp.name} cleared!` : `${s.sp.name} survived`, `+${Math.round(pts).toLocaleString()} points${clean ? ' · no hits' : ''}`, clean ? 0xffe7a0 : 0xf2e6cc);
      AudioFX.sfxPlay('perfect');
      for (let i = 0; i < 3; i++) this.burst(this.px + 40 + i * 40, this.player.y - 80 - i * 20, clean ? 0xffe7a0 : 0xe2fffa, 12);
      this.flood?.destroy(); this.flood = undefined;
      this.setPiece = null;
    }
  }
  /** Flood Gate: a wall of water surging behind the runner. */
  drawFlood(strength: number) {
    const g = this.flood!; g.clear();
    const t = this.t, edge = 120 + Math.sin(t * 2.2) * 24 * strength;
    g.fillStyle(0x3fd6c9, 0.22 * strength).fillRect(0, 0, edge + 60, H);
    g.fillStyle(0x2a8a9a, 0.55 * strength);
    g.beginPath(); g.moveTo(0, H);
    for (let y = H; y >= 120; y -= 20) g.lineTo(edge + Math.sin(y * 0.03 + t * 6) * 14, y);
    g.lineTo(0, 120); g.closePath(); g.fillPath();
    g.lineStyle(5, 0xe2fffa, 0.8 * strength); g.beginPath();
    for (let y = H; y >= 120; y -= 20) { const x = edge + Math.sin(y * 0.03 + t * 6) * 14; if (y === H) g.moveTo(x, y); else g.lineTo(x, y); }
    g.strokePath();
  }

  // ---------------- cosmetics ----------------
  makeTrail() {
    const tr = trailById(S().cosmetics.trail);
    if (tr.id === 'none' || !this.textures.exists(tr.tex)) return;
    const em = this.add.particles(0, 0, tr.tex, {
      speedX: { min: -140, max: -60 }, speedY: tr.rise ? { min: -60, max: -10 } : { min: -25, max: 25 },
      lifespan: 650, frequency: 45, quantity: 1,
      scale: { start: tr.tex === 'glow' ? 0.12 : tr.tex === 'grain' ? 1.4 : 0.6, end: 0 }, alpha: { start: 0.95, end: 0 },
      tint: tr.tints, blendMode: tr.add ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL,
    }).setDepth(48);
    em.startFollow(this.player.root, -22, -92);
  }

  // ---------------- autopilot (testing / attract mode) ----------------
  autopilot() {
    const p = this.player;
    if (this.wakePhase === 3) {
      const wb = this.wakeBeats.find(w => !w.hit && Math.abs(w.beat - this.beat) < 0.15);
      if (wb) { if (wb.act === 'jump') { this.jumpPress(); this.jumpRelease(); } else if (wb.act === 'flip') this.tryFlip(); else this.tryChime(); }
      return;
    }
    const ahead = this.world.ents.filter(e => e.x > this.px - 10 && e.x < this.px + 260);
    const st = this.st;
    // flip routes: flip before a hole that only exists in this time; never flip while running on floor borrowed from it
    const borrowed = this.world.gaps.some(g => g.mask !== 'both' && g.mask !== st && this.px > g.x0 - 50 && this.px < g.x1 + 12);
    const holeHere = this.world.gaps.find(g => g.mask !== 'both' && g.mask === st && g.x0 - this.px < 130 && g.x1 > this.px + 20);
    if (holeHere && !borrowed && this.flipCd <= 0) this.tryFlip();
    const tf = () => { if (!borrowed && !holeHere) this.tryFlip(); };
    const hasAhead = (k: string, m?: TimeState) => ahead.some(e => e.kind === k && (!m || e.mask === m) && e.x - this.px < 220);
    if ((hasAhead('sandwall') && st === 'sand') || (this.world.gaps.some(g => g.x0 - this.px < 120 && g.x0 > this.px && g.x1 - g.x0 > 300) && st === 'sand' && this.world.ents.some(e => e.kind === 'lily' && e.x > this.px && e.x < this.px + 500))) { if (this.tide > 20) tf(); }
    if (st === 'water' && (this.tide < 25 || (hasAhead('sluice') && !ahead.find(e => e.kind === 'sluice')?.data.open))) {
      const blocked = ahead.some(e => e.kind === 'sandwall' && e.x - this.px < 260) || this.world.gaps.some(g => g.x0 < this.px + 200 && g.x1 > this.px - 20 && g.x1 - g.x0 > 300);
      if (!blocked) tf();
    }
    const jumpables = ['gear', 'crate', 'wave', 'debris'];
    const lowAhead = ahead.some(e => jumpables.includes(e.kind) && maskHas(e.mask, st) && e.x - this.px < 110 && e.x - this.px > 20);
    const gapAhead = this.world.gaps.some(g => g.x0 - this.px < 70 && g.x0 - this.px > 0 && maskHas(g.mask, st)) && !(st === 'water' && this.world.ents.some(e => e.kind === 'lily' && e.x > this.px && e.x < this.px + 200));
    const reed = ahead.some(e => (e.kind === 'reed' || e.kind === 'tower') && e.x - this.px < 150 && e.x - this.px > 0);
    if ((lowAhead || gapAhead) && p.onGround) { this.jumpHeld = true; this.doJump(); this.time.delayedCall(140, () => { this.jumpHeld = false; }); }
    else if (reed && p.onGround) this.slidePress();
    if (this.glass < 35 && this.charges > 0) this.tryChime();
    if (st === 'sand' && this.glass < 55 && this.tide > 80 && !ahead.some(e => e.mask === 'water' && e.isHazard)) tf();
  }
}

function polyY(poly: [number, number][], x: number): number | null {
  if (x < poly[0][0] || x > poly[poly.length - 1][0]) return null;
  for (let i = 1; i < poly.length; i++) if (x <= poly[i][0]) {
    const [x0, y0] = poly[i - 1], [x1, y1] = poly[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
  }
  return null;
}

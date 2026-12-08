// Procedural adaptive music + SFX on WebAudio. Every Hour is 12 bars; the Ward bell rings on bar 12.
import { RNG, hashStr } from '../systems/rng';
import type { TimeState } from '../config';

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

interface MusicSpec { id: string; bpm: number; root: number; scale: number[] }

class AudioEngine {
  ctx: AudioContext | null = null;
  master!: GainNode; music!: GainNode; sfx!: GainNode;
  sand!: GainNode; water!: GainNode; shared!: GainNode; still!: GainNode;
  reverb!: ConvolverNode; revSend!: GainNode;
  noiseBuf!: AudioBuffer;
  spec: MusicSpec | null = null;
  playing = false;
  t0 = 0; spb = 0.6; nextBeat = 0; private timer: number | null = null;
  private motif: number[] = []; private motif2: number[] = []; private bassline: number[] = [];
  state: TimeState = 'sand';
  standstill = false; harmony = false; tempoMul = 1;
  musicVol = 0.8; sfxVol = 0.9;
  onBeat: ((beat: number) => void) | null = null;
  private fallbackStart = performance.now() / 1000;

  unlock(): void {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC() as AudioContext;
    } catch { this.ctx = null; return; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = 0.9; this.master.connect(c.destination);
    this.music = c.createGain(); this.music.gain.value = this.musicVol; this.music.connect(this.master);
    this.sfx = c.createGain(); this.sfx.gain.value = this.sfxVol; this.sfx.connect(this.master);
    this.sand = c.createGain(); this.water = c.createGain(); this.shared = c.createGain(); this.still = c.createGain();
    this.water.gain.value = 0; this.still.gain.value = 0;
    for (const g of [this.sand, this.water, this.shared]) g.connect(this.music);
    this.still.connect(this.master);
    this.reverb = c.createConvolver(); this.reverb.buffer = this.impulse(2.6); this.revSend = c.createGain(); this.revSend.gain.value = 0.5;
    this.revSend.connect(this.reverb); this.reverb.connect(this.music);
    this.noiseBuf = c.createBuffer(1, c.sampleRate * 1, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  private impulse(sec: number): AudioBuffer {
    const c = this.ctx!, len = c.sampleRate * sec, b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    return b;
  }
  setVolumes(music: number, sfx: number): void {
    this.musicVol = music; this.sfxVol = sfx;
    if (this.ctx) { this.music.gain.value = music; this.sfx.gain.value = sfx; }
  }
  now(): number { return this.ctx ? this.ctx.currentTime : performance.now() / 1000 - this.fallbackStart; }

  /** Current beat position (float). Works even without audio. */
  beat(): number { return (this.now() - this.t0) / this.spb; }

  start(spec: MusicSpec, tempoMul = 1): void {
    this.stop();
    this.spec = spec; this.tempoMul = tempoMul;
    this.spb = 60 / (spec.bpm * tempoMul);
    const rng = new RNG(hashStr(spec.id + 'music'));
    const deg = () => rng.int(0, spec.scale.length * 2 - 1);
    this.motif = Array.from({ length: 8 }, () => (rng.next() < 0.25 ? -1 : deg()));
    this.motif2 = Array.from({ length: 8 }, () => (rng.next() < 0.35 ? -1 : deg()));
    this.bassline = [0, 0, 4, 3].map(i => Math.min(i, spec.scale.length - 1));
    this.t0 = this.now() + 0.15;
    this.nextBeat = 0;
    this.playing = true;
    this.timer = window.setInterval(() => this.schedule(), 25);
  }
  setTempo(mul: number): void {
    if (!this.spec) return;
    const b = this.beat();
    this.tempoMul = mul;
    this.spb = 60 / (this.spec.bpm * mul);
    this.t0 = this.now() - b * this.spb;
  }
  /** Keep the music phase continuous with the game's beat after a pause. */
  align(beat: number): void {
    if (!this.playing) return;
    this.t0 = this.now() - beat * this.spb;
    this.nextBeat = Math.ceil(beat);
  }
  stop(): void { if (this.timer) clearInterval(this.timer); this.timer = null; this.playing = false; }

  setState(st: TimeState): void {
    this.state = st;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.sand.gain.setTargetAtTime(st === 'sand' && !this.standstill ? 1 : 0, t, 0.06);
    this.water.gain.setTargetAtTime(st === 'water' && !this.standstill ? 1 : 0, t, 0.06);
  }
  setStandstill(on: boolean): void {
    this.standstill = on;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.shared.gain.setTargetAtTime(on ? 0 : 1, t, 0.08);
    this.still.gain.setTargetAtTime(on ? 1 : 0, t, 0.08);
    this.setState(this.state);
  }

  private schedule(): void {
    if (!this.playing || !this.spec) return;
    const ahead = this.now() + 0.15;
    while (this.t0 + this.nextBeat * this.spb < ahead) {
      const b = this.nextBeat;
      const t = this.t0 + b * this.spb;
      if (this.ctx) this.playBeat(b, Math.max(t, this.ctx.currentTime));
      this.onBeat?.(b);
      this.nextBeat++;
    }
  }

  private playBeat(b: number, t: number): void {
    const s = this.spec!;
    const bar = Math.floor(b / 4), beatInBar = b % 4, barInHour = bar % 12;
    const section = barInHour < 4 ? 0 : barInHour < 10 ? 1 : 2; // tick, tock, toll
    const sc = (i: number, oct = 0) => s.root + s.scale[((i % s.scale.length) + s.scale.length) % s.scale.length] + 12 * (Math.floor(i / s.scale.length) + oct);
    const id = s.id;
    // standstill metronome: bell-beads tick
    this.tone(this.still, 2400, t, 0.04, 0.05, 'sine');
    // bass / drone
    const bassDeg = this.bassline[bar % 4];
    if (beatInBar === 0) {
      if (id === 'drylow') this.drone(this.shared, mtof(sc(bassDeg, -2)), t, this.spb * 4, 0.09);
      else this.pluck(this.shared, mtof(sc(bassDeg, -2)), t, this.spb * 1.8, 0.16);
    }
    // percussion (sand stem = dry, water stem = soft)
    const hit = section === 1 || beatInBar % 2 === 0;
    if (beatInBar === 0 || (section === 1 && beatInBar === 2)) this.kick(this.sand, t, 0.28);
    if (hit) this.clack(this.sand, t + (beatInBar % 2 ? 0 : this.spb * 0.5), id === 'marsh' ? 1800 : 2600, 0.06);
    if (section >= 1) this.clack(this.sand, t + this.spb * 0.75, 5200, 0.025);
    if (beatInBar === 0 || beatInBar === 2) this.drop(this.water, t, 0.06);
    // melody: two eighth notes per beat from motif
    const m = (bar % 4 < 2 ? this.motif : this.motif2);
    for (let k = 0; k < 2; k++) {
      const n = m[(beatInBar * 2 + k) % 8];
      if (n < 0 || (section === 0 && k === 1)) continue;
      const tt = t + k * this.spb * 0.5;
      if (id === 'chimewind') { this.bell(this.sand, mtof(sc(n, 1)), tt, 1.2, 0.05); this.harp(this.water, mtof(sc(n, 1)), tt, 0.05); }
      else if (id === 'marsh') { this.pluck(this.sand, mtof(sc(n, 1)), tt, 0.5, 0.07); this.harp(this.water, mtof(sc(n, 1)), tt, 0.05); }
      else { this.glass(this.sand, mtof(sc(n, 1)), tt, 0.04); this.glass(this.water, mtof(sc(n, 1)), tt, 0.05); }
    }
    // water pad on each bar
    if (beatInBar === 0) this.pad(this.water, [sc(bassDeg), sc(bassDeg + 2), sc(bassDeg + 4)].map(mtof), t, this.spb * 4, 0.035);
    if (this.harmony && beatInBar % 2 === 0) this.bell(this.shared, mtof(sc(bassDeg + 4, 2)), t, 0.8, 0.03);
    // The Ward's great bell on bar 12 (toll)
    if (barInHour === 11 && beatInBar === 0) this.bigBell(t);
  }

  // ---------- instruments ----------
  private env(g: GainNode, t: number, a: number, peak: number, dec: number): void {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  private osc(dest: AudioNode, type: OscillatorType, f: number, t: number, dur: number, peak: number, a = 0.005): OscillatorNode {
    const c = this.ctx!, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f; o.connect(g); g.connect(dest);
    this.env(g, t, a, peak, dur); o.start(t); o.stop(t + a + dur + 0.05);
    return o;
  }
  tone(dest: AudioNode, f: number, t: number, dur: number, peak: number, type: OscillatorType = 'sine'): void { if (this.ctx) this.osc(dest, type, f, t, dur, peak); }
  bell(dest: AudioNode, f: number, t: number, dur: number, peak: number): void {
    this.osc(dest, 'sine', f, t, dur, peak); this.osc(dest, 'sine', f * 2.76, t, dur * 0.5, peak * 0.35); this.osc(dest, 'sine', f * 5.4, t, dur * 0.25, peak * 0.15);
  }
  private bigBell(t: number): void {
    const f = mtof(this.spec!.root - 12);
    for (const [m, g, d] of [[1, 0.2, 4], [2.0, 0.08, 3], [2.76, 0.06, 2.4], [5.4, 0.03, 1.4]] as const) this.osc(this.shared, 'sine', f * m, t, d, g);
    this.osc(this.revSend, 'sine', f, t, 4, 0.1);
  }
  private harp(dest: AudioNode, f: number, t: number, peak: number): void {
    this.osc(dest, 'triangle', f, t, 0.9, peak); this.osc(this.revSend, 'sine', f * 2, t, 0.8, peak * 0.6);
  }
  private glass(dest: AudioNode, f: number, t: number, peak: number): void {
    this.osc(dest, 'sine', f, t, 1.4, peak, 0.08); this.osc(this.revSend, 'sine', f * 1.5, t, 1.2, peak * 0.4, 0.1);
  }
  pluck(dest: AudioNode, f: number, t: number, dur: number, peak: number): void {
    if (!this.ctx) return;
    const c = this.ctx, o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + dur);
    o.connect(lp); lp.connect(g); g.connect(dest); this.env(g, t, 0.004, peak, dur); o.start(t); o.stop(t + dur + 0.1);
  }
  private pad(dest: AudioNode, fs: number[], t: number, dur: number, peak: number): void {
    const c = this.ctx!;
    for (const f of fs) for (const det of [-6, 6]) {
      const o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
      o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; lp.type = 'lowpass'; lp.frequency.value = 900;
      o.connect(lp); lp.connect(g); g.connect(dest); g.connect(this.revSend);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak / fs.length, t + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.05);
    }
  }
  private drone(dest: AudioNode, f: number, t: number, dur: number, peak: number): void {
    const c = this.ctx!, o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 320;
    o.connect(lp); lp.connect(g); g.connect(dest);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.05);
  }
  private noise(dest: AudioNode, t: number, dur: number, peak: number, type: BiquadFilterType, freq: number, q = 1): void {
    const c = this.ctx!, src = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    src.buffer = this.noiseBuf; fl.type = type; fl.frequency.value = freq; fl.Q.value = q;
    src.connect(fl); fl.connect(g); g.connect(dest); this.env(g, t, 0.002, peak, dur); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  private kick(dest: AudioNode, t: number, peak: number): void {
    const c = this.ctx!, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
    o.connect(g); g.connect(dest); this.env(g, t, 0.003, peak, 0.25); o.start(t); o.stop(t + 0.3);
  }
  private clack(dest: AudioNode, t: number, freq: number, peak: number): void { this.noise(dest, t, 0.05, peak, 'bandpass', freq, 3); }
  private drop(dest: AudioNode, t: number, peak: number): void {
    const c = this.ctx!, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(500, t + 0.08);
    o.connect(g); g.connect(dest); g.connect(this.revSend); this.env(g, t, 0.002, peak, 0.12); o.start(t); o.stop(t + 0.2);
  }

  // ---------- SFX ----------
  sfxPlay(name: string, arg = 0): void {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + 0.005, d = this.sfx;
    const s = this.spec || { root: 60, scale: [0, 2, 4, 7, 9] } as MusicSpec;
    // whole, non-negative scale steps only: a fractional count (moon bonuses make motes worth 1.2) used to give NaN pitches
    const key = (n: number) => { const i = Math.max(0, Math.floor(n) || 0); return mtof(s.root + 12 + s.scale[i % s.scale.length] + 12 * Math.floor(i / s.scale.length)); };
    try { this.playSfx(name, arg, c, t, d, key); } catch { /* a sound must never stop the game */ }
  }
  private playSfx(name: string, arg: number, c: AudioContext, t: number, d: AudioNode, key: (n: number) => number): void {
    switch (name) {
      case 'jump': this.noise(d, t, 0.12, 0.08, 'bandpass', 900, 1.2); this.osc(d, 'sine', 380, t, 0.1, 0.05); break;
      case 'land': this.noise(d, t, 0.08, 0.07, 'lowpass', 500); break;
      case 'slide': this.noise(d, t, 0.3, 0.06, 'bandpass', 1400, 0.8); break;
      case 'flip': {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(arg ? 300 : 900, t); o.frequency.exponentialRampToValueAtTime(arg ? 900 : 300, t + 0.18);
        o.connect(g); g.connect(d); g.connect(this.revSend); this.env(g, t, 0.01, 0.12, 0.2); o.start(t); o.stop(t + 0.3);
        this.noise(d, t, 0.2, 0.05, arg ? 'highpass' : 'bandpass', arg ? 3000 : 1200); break;
      }
      case 'perfect': this.bell(d, key(7), t, 0.6, 0.12); this.bell(d, key(9), t + 0.06, 0.6, 0.08); break;
      case 'hit': this.kick(d, t, 0.4); this.bell(d, 2200, t, 0.2, 0.05); this.noise(d, t, 0.25, 0.12, 'lowpass', 700); break;
      case 'heavy': this.kick(d, t, 0.6); this.noise(d, t, 0.5, 0.2, 'lowpass', 400); break;
      case 'well': this.bell(d, key(5 + (arg % 5)), t, 0.4, 0.08); break;
      case 'mote': this.osc(d, 'triangle', key(10 + (arg % 3)), t, 0.08, 0.04); break;
      case 'shell': for (let i = 0; i < 4; i++) this.harp(d, key(5 + i * 2), t + i * 0.09, 0.08); break;
      case 'chime': { const f = key(arg % 7); this.bell(d, f / 2, t, 2.2, 0.2); this.osc(this.revSend, 'sine', f, t, 2, 0.14); break; }
      case 'gate': for (let i = 0; i < 3; i++) this.bell(d, key(5 + i * 2), t + i * 0.12, 1, 0.08); break;
      case 'ui': this.osc(d, 'triangle', 880, t, 0.06, 0.05); break;
      case 'stilled': { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(600, t); o.frequency.exponentialRampToValueAtTime(120, t + 1.2); o.connect(g); g.connect(d); g.connect(this.revSend); this.env(g, t, 0.02, 0.15, 1.3); o.start(t); o.stop(t + 1.5); break; }
      case 'windback': for (let i = 0; i < 6; i++) this.bell(d, key(10 - i), t + i * 0.05, 0.4, 0.06); break;
      case 'crack': this.noise(d, t, 0.15, 0.1, 'highpass', 2500); break;
      case 'spring': { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.25); o.connect(g); g.connect(d); this.env(g, t, 0.005, 0.1, 0.3); o.start(t); o.stop(t + 0.4); break; }
      case 'wave': this.noise(d, t, 1.2, 0.18, 'lowpass', 600); break;
      case 'unlock': for (let i = 0; i < 5; i++) this.bell(d, key(i * 2), t + i * 0.1, 1.2, 0.07); break;
    }
  }
}

export const AudioFX = new AudioEngine();

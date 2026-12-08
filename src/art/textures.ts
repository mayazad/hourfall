// Rasterize SVG art into Phaser textures (once, cached), with progress.
import Phaser from 'phaser';
import type { Tex } from './objects';
import { objectArt } from './objects';
import { rigArt } from './chars';
import { skyArt, wardLayer, LAYER_H, LW, type LayerName } from './wardArt';
import { wardenArt, worldMap, wardMap, wayhouseArt, WMAP_W, type WardMapData } from './maps';
import type { WardId } from '../data/wards';

function load(scene: Phaser.Scene, key: string, t: Tex): Promise<void> {
  return new Promise(res => {
    if (scene.textures.exists(key)) return res();
    const blob = new Blob([t.svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      if (!scene.textures.exists(key)) scene.textures.addImage(key, img);
      URL.revokeObjectURL(url);
      res();
    };
    img.onerror = () => { console.warn('texture failed', key); URL.revokeObjectURL(url); res(); };
    img.width = t.w; img.height = t.h;
    img.src = url;
  });
}

export async function ensure(scene: Phaser.Scene, set: Record<string, Tex>, onProgress?: (p: number) => void): Promise<void> {
  const keys = Object.keys(set).filter(k => !scene.textures.exists(k));
  let done = 0;
  const queue = keys.slice();
  const worker = async () => {
    while (queue.length) {
      const k = queue.shift()!;
      await load(scene, k, set[k]);
      done++;
      onProgress?.(done / Math.max(1, keys.length));
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}

export function coreSet(): Record<string, Tex> {
  const sky = skyArt();
  return { ...objectArt(), ...rigArt(), ...sky, wayhouse: wayhouseArt() };
}

export function wardSet(id: WardId): Record<string, Tex> {
  const out: Record<string, Tex> = {};
  for (const st of ['sand', 'water'] as const) {
    for (const layer of ['far', 'mid', 'near', 'ground'] as LayerName[]) {
      out[`${id}_${st}_${layer}`] = { svg: wardLayer(id, st, layer), w: layer === 'ground' ? 800 : LW, h: LAYER_H[layer] };
    }
  }
  out[`${id}_life`] = { svg: wardLayer(id, 'sand', 'life'), w: LW, h: LAYER_H.life };
  return out;
}

export function wardenSet(): Record<string, Tex> { return wardenArt(); }
export function worldMapSet(): Record<string, Tex> { return { worldmap: worldMap() }; }

const wmCache: Record<string, WardMapData> = {};
export function wardMapData(id: WardId, tier = 0, mw = WMAP_W): WardMapData {
  const key = `${id}_${tier}_${mw}`;
  if (!wmCache[key]) wmCache[key] = wardMap(id, tier, mw);
  return wmCache[key]!;
}

/** Watercolour paper grain overlay made with canvas noise (fast, no SVG filters). */
export function makeGrain(scene: Phaser.Scene): void {
  if (scene.textures.exists('paper')) return;
  const size = 256;
  const c = scene.textures.createCanvas('paper', size, size)!;
  const ctx = c.getContext();
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 200 + Math.random() * 55;
    img.data[i * 4] = v; img.data[i * 4 + 1] = v * 0.94; img.data[i * 4 + 2] = v * 0.84;
    img.data[i * 4 + 3] = Math.random() < 0.5 ? 18 : 6;
  }
  ctx.putImageData(img, 0, 0);
  c.refresh();
}

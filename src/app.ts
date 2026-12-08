import Phaser from 'phaser';
import './style.css';
import './fontsReady';
import { W, H, idealWidth } from './config';
import { BootScene } from './scenes/BootScene';
import { GalleryScene } from './scenes/GalleryScene';
import { TitleScene } from './scenes/TitleScene';
import { WorldMapScene } from './scenes/WorldMapScene';
import { WardMapScene } from './scenes/WardMapScene';
import { WayhouseScene } from './scenes/WayhouseScene';
import { RunScene } from './scenes/RunScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#2A2A3A',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 3 },
  render: { antialias: true, pixelArt: false, roundPixels: false },
  fps: { target: 60 },
  scene: [BootScene, GalleryScene, TitleScene, WorldMapScene, WardMapScene, WayhouseScene, RunScene],
});
(window as any).__game = game;

// The width is fixed when the game starts. If the screen's shape changes a lot later (a browser
// rotated from portrait to landscape), restart from a menu so the layout fits again.
let resizeT = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeT);
  resizeT = window.setTimeout(() => {
    if (Math.abs(idealWidth() - W) / W > 0.06 && !game.scene.isActive('Run')) location.reload();
  }, 700);
});

// Installable/offline web app: register the service worker when the page is served over https on its own (not in dev).
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol === 'https:' && window.top === window.self) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* hosting may not allow it; the game runs fine without */ });
}

// ---- app lifecycle (Android back button, backgrounding) ----
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { AudioFX } from './audio/music';
import { fadeTo } from './ui/ui';

function activeKey(): string { return game.scene.getScenes(true).map(s => s.scene.key).find(k => k !== 'Boot') || 'Boot'; }

document.addEventListener('visibilitychange', () => {
  const run = game.scene.getScene('Run') as unknown as { ready?: boolean; over?: boolean; paused?: boolean; pause?: () => void } | null;
  if (document.hidden) {
    if (activeKey() === 'Run' && run?.ready && !run.over) run.pause?.();
    AudioFX.ctx?.suspend();
  } else if (!(activeKey() === 'Run' && run?.paused)) AudioFX.ctx?.resume();
});

if (Capacitor.isNativePlatform()) {
  App.addListener('backButton', () => {
    const key = activeKey();
    const sc = game.scene.getScene(key) as Phaser.Scene & { paused?: boolean; over?: boolean; pause?: () => void };
    if (key === 'Run') { if (!sc.paused && !sc.over) sc.pause?.(); else fadeTo(sc, 'WorldMap'); }
    else if (key === 'WardMap' || key === 'Wayhouse') fadeTo(sc, 'WorldMap');
    else if (key === 'WorldMap') fadeTo(sc, 'Title');
    else App.exitApp();
  });
}

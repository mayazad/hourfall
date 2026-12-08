import { defineConfig, type Plugin } from 'vite';
import { fileURLToPath } from 'node:url';

// `vite build`                 → dist/          self-contained (fonts + Phaser bundled): Android/Capacitor, itch.io, any static host
// `vite build --mode artifact` → dist-artifact/ only the game's own code; Phaser and fonts load from their public CDNs
const CDN_HEAD = [
  '<link rel="preconnect" href="https://fonts.googleapis.com">',
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Fraunces:ital,wght@0,400;0,600;0,700;1,400&display=swap">',
  '<script src="https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js"></script>',
].join('\n');

function artifactHtml(): Plugin {
  return {
    name: 'hourfall-artifact-html',
    transformIndexHtml(html) {
      return html
        .replace(/<link rel="manifest"[^>]*>\n?/, '')
        .replace(/<link rel="apple-touch-icon"[^>]*>\n?/, '')
        .replace('</title>', '</title>\n' + CDN_HEAD);
    },
  };
}

export default defineConfig(({ mode }) => {
  const artifact = mode === 'artifact';
  return {
    base: './',
    publicDir: 'public',
    plugins: artifact ? [artifactHtml()] : [],
    resolve: artifact ? { alias: [{ find: /^phaser$/, replacement: fileURLToPath(new URL('./src/phaser-global.ts', import.meta.url)) }] } : {},
    build: { outDir: artifact ? 'dist-artifact' : 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 2500, target: 'es2020' },
  };
});

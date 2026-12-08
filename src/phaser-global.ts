// Web-artifact build only: Phaser comes from its official CDN build (window.Phaser) instead of the bundle.
const P = (window as unknown as { Phaser: typeof import('phaser') }).Phaser;
export default P;

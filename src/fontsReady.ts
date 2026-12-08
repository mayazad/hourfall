// Resolves once the bundled font CSS is in the page (offline builds); the CDN build gets fonts from Google Fonts instead.
export const fontsReady: Promise<unknown> = import.meta.env.MODE !== 'cdn' ? import('./fonts') : Promise.resolve();

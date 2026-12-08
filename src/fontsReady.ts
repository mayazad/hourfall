// Resolves once the bundled font CSS is in the page (offline builds); the web artifact gets fonts from Google Fonts instead.
export const fontsReady: Promise<unknown> = import.meta.env.MODE !== 'artifact' ? import('./fonts') : Promise.resolve();

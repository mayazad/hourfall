// On Android the system bars slide away just after launch, which changes the window size.
// Wait until the size stops changing, then start the game so it is laid out for the real screen.
function settled(): Promise<void> {
  return new Promise(resolve => {
    let last = '', same = 0, tries = 0;
    const tick = () => {
      const now = `${window.innerWidth}x${window.innerHeight}`;
      same = now === last ? same + 1 : 0; last = now;
      if (same >= 3 || ++tries > 30) resolve(); else setTimeout(tick, 50);
    };
    tick();
  });
}

settled().then(() => import('./app'));

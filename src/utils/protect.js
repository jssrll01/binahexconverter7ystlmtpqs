export function installProtections() {
  const stop = (e) => e.preventDefault();
  document.addEventListener('contextmenu', stop);
  document.addEventListener('keydown', (e) => {
    const c = e.code, ctrl = e.ctrlKey || e.metaKey;
    const bad =
      e.key === 'F12' ||
      (ctrl && e.shiftKey && ['KeyI', 'KeyJ', 'KeyC'].includes(c)) ||
      (ctrl && !e.shiftKey && c === 'KeyU') ||
      (e.metaKey && e.altKey && ['KeyI', 'KeyJ', 'KeyC', 'KeyU'].includes(c));
    if (bad) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => document.addEventListener(t, stop, { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  document.addEventListener('dragstart', (e) => { if (!e.target.closest || !e.target.closest('[data-draggable]')) e.preventDefault(); });
}

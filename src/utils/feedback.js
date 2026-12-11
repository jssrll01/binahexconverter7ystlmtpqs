export const fb = { haptics: true, sounds: false };
let ctx;
export function haptic(ms = 10) {
  if (fb.haptics && navigator.vibrate) { try { navigator.vibrate(ms); } catch {} }
}
export function beep(kind = 'tap') {
  if (!fb.sounds) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square';
    o.frequency.value = kind === 'ok' ? 880 : kind === 'err' ? 180 : 520;
    g.gain.value = 0.025;
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.05);
  } catch {}
}
export const tap = (kind = 'tap') => { haptic(kind === 'err' ? 30 : 8); beep(kind); };

const enc = new TextEncoder(), dec = new TextDecoder();
const toB64 = (s) => {
  let b = '';
  for (const x of enc.encode(s)) b += String.fromCharCode(x);
  return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64 = (t) => {
  t = t.replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  return dec.decode(Uint8Array.from(atob(t), (c) => c.charCodeAt(0)));
};
export const makeShareLink = (o) => location.origin + '/convert#s=' + toB64(JSON.stringify(o));
export function readShare() {
  const m = location.hash.match(/^#s=(.+)$/);
  if (!m) return null;
  try { return JSON.parse(fromB64(m[1])); } catch { return null; }
}
export const clearHash = () => { try { history.replaceState(history.state, '', location.pathname); } catch {} };
export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch {
    try {
      const a = document.createElement('textarea');
      a.value = t; a.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(a); a.select();
      const ok = document.execCommand('copy');
      a.remove();
      return ok;
    } catch { return false; }
  }
}
export async function shareUrl(url, title) {
  if (navigator.share) {
    try { await navigator.share({ title, url }); return 'shared'; }
    catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  }
  return (await copyText(url)) ? 'copied' : 'fail';
}

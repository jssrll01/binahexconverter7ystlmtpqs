export function download(name, text, mime = 'text/plain') {
  const b = new Blob([text], { type: mime + ';charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function toCsv(text) {
  const enc = new TextEncoder();
  const rows = ['index,char,codepoint,decimal,hex,binary,octal'];
  let i = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    const q = '"' + ch.replace(/"/g, '""') + '"';
    for (const b of enc.encode(ch)) {
      rows.push([i, q, 'U+' + cp.toString(16).toUpperCase().padStart(4, '0'), b, b.toString(16).padStart(2, '0'), b.toString(2).padStart(8, '0'), b.toString(8)].join(','));
    }
    i++;
  }
  return rows.join('\n');
}

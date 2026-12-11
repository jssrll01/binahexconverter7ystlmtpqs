export const LANGS = [
  { value: 'js', label: 'JS' },
  { value: 'py', label: 'Python' },
  { value: 'c', label: 'C' },
];
export function snippet(lang, text) {
  const b = [...new TextEncoder().encode(text)];
  if (lang === 'py') return `data = bytes([${b.join(', ')}])\ntext = data.decode("utf-8")\nprint(text)`;
  if (lang === 'c') {
    const arr = b.map((x) => '0x' + x.toString(16).padStart(2, '0')).join(', ');
    return `#include <stdio.h>\n\nstatic const unsigned char data[] = {${arr}};\n\nint main(void) {\n  fwrite(data, 1, sizeof data, stdout);\n  return 0;\n}`;
  }
  return `const bytes = new Uint8Array([${b.join(', ')}]);\nconst text = new TextDecoder().decode(bytes);\nconsole.log(text);`;
}

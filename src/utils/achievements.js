import { Zap, Binary, Layers, Hash, Trophy, Flame, Star, GraduationCap, Award } from 'lucide-react';
import { dayKey } from './store';

export function currentStreak(byDay = {}) {
  const d = new Date();
  let n = 0;
  if (!byDay[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (byDay[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export function bestStreak(byDay = {}) {
  let best = 0, cur = 0, prev = 0;
  for (const k of Object.keys(byDay).sort()) {
    const t = new Date(k + 'T00:00:00').getTime();
    cur = prev && Math.round((t - prev) / 864e5) === 1 ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = t;
  }
  return best;
}
export function lastDays(byDay = {}, n = 14) {
  const out = [], d = new Date();
  d.setDate(d.getDate() - (n - 1));
  for (let i = 0; i < n; i++) {
    const k = dayKey(d);
    out.push({ label: k, short: String(d.getDate()), value: byDay[k] || 0 });
    d.setDate(d.getDate() + 1);
  }
  return out;
}
export const ACH = [
  { id: 'first', name: 'Hello world', desc: 'First conversion', icon: Zap, test: (c) => c.s.total >= 1 },
  { id: 'ten', name: 'Bit flipper', desc: '10 conversions', icon: Binary, test: (c) => c.s.total >= 10 },
  { id: 'hundred', name: 'Byte cruncher', desc: '100 conversions', icon: Layers, test: (c) => c.s.total >= 100 },
  { id: 'kb', name: 'Kilobyte', desc: 'Convert 1024 bytes', icon: Hash, test: (c) => c.s.bytes >= 1024 },
  { id: 'all', name: 'Polyglot', desc: 'Use all 5 formats', icon: Award, test: (c) => Object.keys(c.s.byFormat || {}).length >= 5 },
  { id: 's3', name: 'On a roll', desc: '3 day streak', icon: Flame, test: (c) => c.best >= 3 },
  { id: 's7', name: 'Full week', desc: '7 day streak', icon: Flame, test: (c) => c.best >= 7 },
  { id: 'fav', name: 'Collector', desc: 'Save 5 favorites', icon: Star, test: (c) => c.favs >= 5 },
  { id: 'quiz', name: 'Fluent', desc: 'Score 8+ in a quiz', icon: GraduationCap, test: (c) => c.quiz.best >= 8 },
  { id: 'perfect', name: 'Perfect run', desc: '10 out of 10 in a quiz', icon: Trophy, test: (c) => c.quiz.best >= 10 },
];

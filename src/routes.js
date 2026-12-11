import { lazy } from 'react';
import { Home, ArrowLeftRight, Wrench, History, Settings, Star, BarChart3, HelpCircle, GraduationCap } from 'lucide-react';

const mods = import.meta.glob('./pages/*.jsx');
const file = (n) => `./pages/${n}.jsx`;
export const pageExists = (n) => !!mods[file(n)];

const ALL = [
  { path: '/', page: 'Home', name: 'Home', icon: Home, nav: true, desc: 'Overview' },
  { path: '/convert', page: 'Convert', name: 'Convert', icon: ArrowLeftRight, nav: true, desc: 'Encode and decode text' },
  { path: '/tools', page: 'Tools', name: 'Tools', icon: Wrench, nav: true, desc: 'Bits, XOR, colors, diff' },
  { path: '/history', page: 'History', name: 'History', icon: History, nav: true, desc: 'Past conversions' },
  { path: '/settings', page: 'Settings', name: 'Settings', icon: Settings, nav: true, desc: 'Make it yours' },
  { path: '/favorites', page: 'Favorites', name: 'Favorites', icon: Star, desc: 'Pinned results' },
  { path: '/quiz', page: 'Quiz', name: 'Quiz', icon: GraduationCap, desc: 'Binary to text practice' },
  { path: '/stats', page: 'Stats', name: 'Stats', icon: BarChart3, desc: 'Usage and streaks' },
  { path: '/help', page: 'Help', name: 'Help', icon: HelpCircle, desc: 'FAQ and shortcuts' },
];

export const ROUTES = ALL.filter((r) => pageExists(r.page)).map((r) => ({ ...r, Comp: lazy(mods[file(r.page)]) }));
export const NAV = ROUTES.filter((r) => r.nav);
export const NotFound = lazy(mods['./pages/NotFound.jsx']);

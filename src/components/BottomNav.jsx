import { NavLink, useLocation } from 'react-router-dom';
import { NAV } from '../routes';
import { useSettings } from '../hooks/useSettings';
import { tap } from '../utils/feedback';

export default function BottomNav() {
  const { s } = useSettings();
  const { pathname } = useLocation();
  if (NAV.length < 2) return null;
  const idx = NAV.findIndex((r) => (r.path === '/' ? pathname === '/' : pathname.startsWith(r.path)));
  return (
    <nav className="nav" aria-label="Main">
      <div className="nav-in">
        <span className="nav-ind" style={{ width: 100 / NAV.length + '%', transform: `translateX(${Math.max(idx, 0) * 100}%)`, opacity: idx < 0 ? 0 : 1 }} />
        {NAV.map((r) => {
          const I = r.icon;
          return (
            <NavLink key={r.path} to={r.path} end={r.path === '/'} onClick={() => tap()} aria-label={r.name}>
              <I size={20} />
              {s.navLabels && <span>{r.name}</span>}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

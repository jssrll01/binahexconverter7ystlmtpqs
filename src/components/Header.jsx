import { Link } from 'react-router-dom';
import { Download, HelpCircle } from 'lucide-react';
import '../styles/brand-mark.css';
import Button from './Button';
import useInstall from '../hooks/useInstall';
import useOnline from '../hooks/useOnline';
import { ROUTES } from '../routes';

export default function Header() {
  const { canInstall, install } = useInstall();
  const on = useOnline();
  const hasHelp = ROUTES.some((r) => r.path === '/help');
  return (
    <header className="hdr">
      <div className="hdr-in">
        <Link to="/" className="brand" aria-label="Binahex home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="bxBg" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#06B6D4" />
                  <stop offset="0.5" stopColor="#6366F1" />
                  <stop offset="1" stopColor="#C026D3" />
                </linearGradient>
                <radialGradient id="bxGlow" cx="130" cy="90" r="380" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.38" />
                  <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="bxHex" x1="256" y1="106" x2="256" y2="406" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.28" />
                  <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.06" />
                </linearGradient>
              </defs>
              <rect width="512" height="512" rx="112" fill="url(#bxBg)" />
              <rect width="512" height="512" rx="112" fill="url(#bxGlow)" />
              <polygon points="256,106 386,181 386,331 256,406 126,331 126,181" fill="url(#bxHex)" stroke="#FFFFFF" strokeOpacity="0.95" strokeWidth="14" strokeLinejoin="round" />
              <ellipse cx="216" cy="256" rx="30" ry="46" fill="none" stroke="#FFFFFF" strokeWidth="18" />
              <path d="M282 232 L308 211 V302" fill="none" stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>Binahex</span>
        </Link>
        <span className="grow" />
        <span className={'dot ' + (on ? 'on' : '')} title={on ? 'Online' : 'Offline'} />
        {canInstall && <Button variant="primary" size="sm" icon={Download} onClick={install}>Install</Button>}
        {hasHelp && <Link to="/help" className="btn btn-ghost btn-icon" aria-label="Help"><HelpCircle size={18} /></Link>}
      </div>
    </header>
  );
}

import { Link } from 'react-router-dom';
import { Binary, Download, HelpCircle } from 'lucide-react';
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
          <span className="brand-mark"><Binary size={18} /></span>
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

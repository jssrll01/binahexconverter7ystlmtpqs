import { Inbox, AlertTriangle, CheckCircle2, WifiOff } from 'lucide-react';
import Button from './Button';
import useOnline from '../hooks/useOnline';

export const EmptyState = ({ icon: Icon = Inbox, title, text, action, small }) => (
  <div className={'state' + (small ? ' sm' : '')}>
    <Icon size={36} strokeWidth={1.5} />
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {action}
  </div>
);
export const ErrorState = ({ title = 'Something went wrong', text, onRetry }) => (
  <div className="state" role="alert">
    <AlertTriangle size={36} strokeWidth={1.5} />
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {onRetry && <Button onClick={onRetry}>Try again</Button>}
  </div>
);
export const SuccessState = ({ title, text, action }) => (
  <div className="state">
    <CheckCircle2 size={36} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {action}
  </div>
);
export function OfflineBanner() {
  const on = useOnline();
  if (on) return null;
  return (
    <div className="banner" role="status">
      <WifiOff size={16} />
      <span>You are offline. Everything keeps working locally.</span>
    </div>
  );
}

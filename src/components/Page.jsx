import useReady from '../hooks/useReady';
import { PageSkeleton } from './Skeleton';
export default function Page({ children, cards = 3 }) {
  const ready = useReady();
  if (!ready) return <PageSkeleton cards={cards} />;
  return <div className="page stagger">{children}</div>;
}

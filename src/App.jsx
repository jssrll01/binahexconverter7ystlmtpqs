import { Suspense, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import { PageSkeleton } from './components/Skeleton';
import { ROUTES, NAV, NotFound } from './routes';
import { useSettings } from './hooks/useSettings';
import useShortcuts from './hooks/useShortcuts';

export default function App() {
  const nav = useNavigate(), loc = useLocation();
  const { s } = useSettings();
  useEffect(() => {
    try {
      const started = sessionStorage.getItem('bhx:started');
      sessionStorage.setItem('bhx:started', '1');
      if (!started && loc.pathname === '/' && s.startPage !== '/' && ROUTES.some((r) => r.path === s.startPage)) {
        nav(s.startPage, { replace: true });
      }
    } catch {}
  }, []);
  useShortcuts(Object.fromEntries(NAV.map((r, i) => ['alt+' + (i + 1), () => nav(r.path)])));
  return (
    <Layout>
      <ErrorBoundary>
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            {ROUTES.map((r) => <Route key={r.path} path={r.path} element={<r.Comp />} />)}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}

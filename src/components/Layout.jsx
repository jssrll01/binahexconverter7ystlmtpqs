import { lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import BottomNav from './BottomNav';
import DigitRain from './DigitRain';
import { OfflineBanner } from './StateViews';
import { useSettings } from '../hooks/useSettings';

const TourMod = import.meta.glob('./Tour.jsx');
const Tour = TourMod['./Tour.jsx'] ? lazy(TourMod['./Tour.jsx']) : null;

export default function Layout({ children }) {
  const { s, reduced } = useSettings();
  const loc = useLocation();
  return (
    <div className="app">
      <DigitRain enabled={s.rain} speed={s.rainSpeed} reduced={reduced} tick={s.theme + s.accentIntensity} />
      <Header />
      <main className="main">
        <OfflineBanner />
        <div key={loc.pathname} className="page-enter">{children}</div>
      </main>
      <BottomNav />
      {Tour && !s.onboarded && (
        <Suspense fallback={null}>
          <Tour />
        </Suspense>
      )}
    </div>
  );
}

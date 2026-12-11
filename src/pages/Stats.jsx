import { Link } from 'react-router-dom';
import { BarChart3, Flame, Trophy } from 'lucide-react';
import Page from '../components/Page';
import CountUp from '../components/CountUp';
import { Bars, HBars } from '../components/Charts';
import { EmptyState } from '../components/StateViews';
import useData from '../hooks/useData';
import { getStats, getFavorites, dayKey } from '../utils/store';
import { load } from '../utils/storage';
import { FORMATS } from '../utils/convert';
import { ACH, currentStreak, bestStreak, lastDays } from '../utils/achievements';

const getQuiz = () => load('quiz', { best: 0, played: 0, correct: 0 });

export default function Stats() {
  const st = useData(getStats), favs = useData(getFavorites), quiz = useData(getQuiz);
  const byDay = st.byDay || {}, byFormat = st.byFormat || {}, byMode = st.byMode || {};
  const cur = currentStreak(byDay), best = bestStreak(byDay);
  const ctx = { s: st, best, favs: favs.length, quiz };
  const got = ACH.filter((a) => a.test(ctx)).length;
  const acc = quiz.played ? Math.round((quiz.correct / (quiz.played * 10)) * 100) : 0;
  const S = (v, l) => <div className="stat"><b><CountUp value={v} /></b><span className="label">{l}</span></div>;
  return (
    <Page cards={4}>
      <div className="stack">
        <h1 className="h1">Stats</h1>
        <p className="muted sm">{st.first ? 'Tracking since ' + dayKey(new Date(st.first)) : 'Your usage stays on this device.'}</p>
      </div>
      <section className="stats">
        {S(st.total || 0, 'Total')}{S(st.chars || 0, 'Chars')}{S(st.bytes || 0, 'Bytes')}
        {S(cur, 'Streak')}{S(best, 'Best')}{S(Object.keys(byDay).length, 'Days')}
      </section>
      {!st.total ? (
        <section className="card">
          <EmptyState icon={BarChart3} title="No stats yet" text="Convert something and your charts fill in here."
            action={<Link className="btn btn-primary" to="/convert">Open converter</Link>} />
        </section>
      ) : (
        <>
          <section className="card stack">
            <div className="row between">
              <span className="label">Last 14 days</span>
              <span className="chip"><Flame size={12} /> {cur} day streak</span>
            </div>
            <Bars data={lastDays(byDay, 14)} />
          </section>
          <section className="card stack">
            <span className="label">By format</span>
            <HBars data={FORMATS.map((f) => ({ label: f.short, value: byFormat[f.id] || 0 }))} />
          </section>
          <section className="card stack">
            <span className="label">By mode</span>
            <HBars data={[{ label: 'ENC', value: byMode.encode || 0 }, { label: 'DEC', value: byMode.decode || 0 }]} />
          </section>
        </>
      )}
      <section className="card stack">
        <div className="row between">
          <span className="label">Achievements</span>
          <span className="chip"><Trophy size={12} /> {got}/{ACH.length}</span>
        </div>
        <div className="ach">
          {ACH.map((a) => {
            const I = a.icon, on = a.test(ctx);
            return (
              <div key={a.id} className={'ach-i' + (on ? ' on' : '')}>
                <I size={18} />
                <div><b>{a.name}</b><span>{a.desc}</span></div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="card stack">
        <div className="row between">
          <span className="label">Quiz</span>
          <Link to="/quiz" className="btn btn-sm">Play</Link>
        </div>
        <div className="stats">
          {S(quiz.played, 'Played')}{S(quiz.best, 'Best')}{S(acc, 'Accuracy %')}
        </div>
      </section>
    </Page>
  );
}

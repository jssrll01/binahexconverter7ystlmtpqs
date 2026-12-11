import { useState } from 'react';
import { GraduationCap, ArrowRight, RotateCcw } from 'lucide-react';
import Page from '../components/Page';
import Button from '../components/Button';
import Segmented from '../components/Segmented';
import { SuccessState } from '../components/StateViews';
import { encode } from '../utils/convert';
import { load, save } from '../utils/storage';
import { tap } from '../utils/feedback';

const ROUNDS = 10;
const WORDS = 'cat dog bit hex sun map key log run zip box cup fox net web app cpu ram bug arc'.split(' ');
const LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'.split('');
const KINDS = [{ value: 'letters', label: 'Letters' }, { value: 'words', label: 'Words' }, { value: 'hex', label: 'Hex' }];
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

function makeQ(kind) {
  const pool = kind === 'words' ? WORDS : LET;
  const ans = rnd(pool), set = new Set([ans]);
  while (set.size < 4) set.add(rnd(pool));
  const opts = [...set].sort(() => Math.random() - 0.5);
  const q = encode(ans, { format: kind === 'hex' ? 'hex' : 'binary', width: 8, group: 8, sep: 'space', upper: true, prefix: false, little: false }).out;
  return { ans, opts, q };
}

export default function Quiz() {
  const [kind, setKind] = useState('letters'), [phase, setPhase] = useState('setup');
  const [round, setRound] = useState(0), [score, setScore] = useState(0), [q, setQ] = useState(null), [picked, setPicked] = useState(null);
  const [rec, setRec] = useState(() => load('quiz', { best: 0, played: 0, correct: 0 }));
  const start = () => { setRound(0); setScore(0); setPicked(null); setQ(makeQ(kind)); setPhase('play'); };
  const answer = (o) => {
    if (picked) return;
    const ok = o === q.ans;
    setPicked(o);
    tap(ok ? 'ok' : 'err');
    if (ok) setScore((x) => x + 1);
  };
  const next = () => {
    if (round + 1 >= ROUNDS) {
      const r = { best: Math.max(rec.best, score), played: rec.played + 1, correct: rec.correct + score };
      save('quiz', r);
      setRec(r);
      setPhase('done');
      return;
    }
    setRound(round + 1);
    setPicked(null);
    setQ(makeQ(kind));
  };
  return (
    <Page cards={2}>
      <div className="stack">
        <h1 className="h1">Quiz</h1>
        <p className="muted sm">Read the code, pick the text. {ROUNDS} rounds.</p>
      </div>
      {phase === 'setup' && (
        <section className="card stack">
          <span className="label">Mode</span>
          <Segmented value={kind} onChange={setKind} options={KINDS} />
          <p className="muted sm">{kind === 'hex' ? 'Each character is shown as hex bytes.' : 'Each character is shown as 8-bit binary.'}</p>
          <div className="row between">
            <span className="chip">Best {rec.best}/{ROUNDS}</span>
            <Button variant="primary" icon={GraduationCap} onClick={start}>Start</Button>
          </div>
        </section>
      )}
      {phase === 'play' && q && (
        <section className="card stack" key={round}>
          <div className="row between">
            <span className="label">Round {round + 1} / {ROUNDS}</span>
            <span className="chip">Score {score}</span>
          </div>
          <div className="quiz-q selectable enter">{q.q}</div>
          <div className="opts">
            {q.opts.map((o) => (
              <button key={o} type="button" onClick={() => answer(o)}
                className={'opt' + (picked && o === q.ans ? ' ok' : picked === o ? ' bad' : '')}>{o}</button>
            ))}
          </div>
          {picked && (
            <div className="row between enter">
              <span className="sm muted">{picked === q.ans ? 'Correct.' : 'It was ' + q.ans + '.'}</span>
              <Button variant="primary" icon={ArrowRight} onClick={next}>{round + 1 >= ROUNDS ? 'Finish' : 'Next'}</Button>
            </div>
          )}
        </section>
      )}
      {phase === 'done' && (
        <section className="card">
          <SuccessState title={score + ' / ' + ROUNDS} text={'Best score ' + rec.best + '. Games played ' + rec.played + '.'}
            action={<div className="row"><Button onClick={() => setPhase('setup')}>Change mode</Button><Button variant="primary" icon={RotateCcw} onClick={start}>Play again</Button></div>} />
        </section>
      )}
    </Page>
  );
}

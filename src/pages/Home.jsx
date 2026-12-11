import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Terminal } from 'lucide-react';
import Page from '../components/Page';
import { Scramble, Typed } from '../components/TextFx';
import BitGrid from '../components/BitGrid';
import CountUp from '../components/CountUp';
import Button from '../components/Button';
import { EmptyState } from '../components/StateViews';
import useData from '../hooks/useData';
import { getHistory, getStats, dayKey } from '../utils/store';
import { ROUTES } from '../routes';
import { timeAgo } from '../utils/format';
import { fmtLabel } from '../utils/convert';

const printable = (b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '');

export default function Home() {
  const nav = useNavigate();
  const [byte, setByte] = useState(72);
  const hist = useData(getHistory);
  const st = useData(getStats);
  const bits = byte.toString(2).padStart(8, '0');
  const toggle = (i) => setByte((b) => b ^ (128 >> i));
  const type = (v) => {
    const ch = [...v].pop();
    if (!ch) return setByte(0);
    const c = ch.codePointAt(0);
    setByte(c < 256 ? c : 63);
  };
  const today = (st.byDay && st.byDay[dayKey()]) || 0;
  const tiles = ROUTES.filter((r) => r.path !== '/');
  return (
    <Page cards={3}>
      <section className="stack" style={{ gap: 'var(--sp-2)' }}>
        <h1 className="h1" style={{ fontSize: '2rem' }}>
          <Scramble text="Binahex Converter" />
        </h1>
        <p className="muted mono sm"><Typed text="text > binary > hex > decimal > octal > base64" speed={30} /></p>
      </section>

      <section className="card stack">
        <span className="label">Live byte - tap a bit to flip it</span>
        <BitGrid bits={bits} onToggle={toggle} />
        <div className="grid2">
          <input className="inp" value={printable(byte)} onChange={(e) => type(e.target.value)} placeholder="Type a character" maxLength={4} aria-label="Character" />
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <span className="chip">DEC {byte}</span>
            <span className="chip">HEX {byte.toString(16).toUpperCase().padStart(2, '0')}</span>
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="stat"><b><CountUp value={st.total || 0} /></b><span className="label">Conversions</span></div>
        <div className="stat"><b><CountUp value={today} /></b><span className="label">Today</span></div>
        <div className="stat"><b><CountUp value={st.bytes || 0} /></b><span className="label">Bytes</span></div>
      </section>

      <Link to="/convert" className="btn btn-primary" style={{ height: 'calc(var(--ctl) + 6px)' }}>
        Start converting <ArrowRight size={18} />
      </Link>

      <section className="tiles">
        {tiles.map((r) => {
          const I = r.icon;
          return (
            <Link key={r.path} to={r.path} className="tile">
              <I size={22} />
              <b>{r.name}</b>
              <span>{r.desc}</span>
            </Link>
          );
        })}
      </section>

      <section className="card stack">
        <span className="label">Recent</span>
        {hist.length === 0 ? (
          <EmptyState small icon={Terminal} title="No conversions yet" text="Your latest results will show up here."
            action={<Button variant="primary" onClick={() => nav('/convert')}>Open converter</Button>} />
        ) : (
          <div className="list">
            {hist.slice(0, 4).map((h) => (
              <button key={h.id} type="button" className="li" onClick={() => nav('/convert', { state: { input: h.input, mode: h.mode, format: h.format } })}>
                <div className="li-t">
                  <b>{h.input}</b>
                  <span>{h.mode === 'encode' ? 'Encode' : 'Decode'} - {fmtLabel(h.format)} - {timeAgo(h.ts)}</span>
                </div>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        )}
      </section>
    </Page>
  );
}

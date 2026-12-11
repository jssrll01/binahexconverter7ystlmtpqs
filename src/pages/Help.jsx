import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Compass, Star, GraduationCap, BarChart3 } from 'lucide-react';
import Page from '../components/Page';
import Button from '../components/Button';
import { useSettings } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import { NAV } from '../routes';

const FAQ = [
  ['Does Binahex send my text anywhere?', 'No. Every conversion runs in your browser and all data stays in local storage on this device.'],
  ['Does it work offline?', 'Yes. After the first visit the app is cached by a service worker, and you can install it to your home screen.'],
  ['Why do some characters take several bytes?', 'Text is encoded as UTF-8. Basic Latin letters take 1 byte, accented letters 2, many symbols 3 and emoji 4.'],
  ['What does bit width do?', 'It sets how many bits make one unit. 8 is one byte per unit, 16 and 32 pack several bytes together, and 7 is classic ASCII.'],
  ['What is endianness?', 'For 16 and 32 bit units, big-endian puts the most significant byte first and little-endian puts it last.'],
  ['How does auto-detect work?', 'In Code to text mode it checks the characters, prefixes and length to guess the format. Turn it off in the options to choose manually.'],
  ['How do I share a result?', 'Use the share button on the output. The text travels inside the link hash, so nothing is uploaded.'],
  ['How do I move my data to another device?', 'Open Settings, then Data, and download a backup. Restore that JSON file on the other device.'],
];
const KEYS = [
  [['Alt', '1-' + NAV.length], 'Jump between tabs'], [['Ctrl', 'Enter'], 'Copy output'], [['Alt', 'S'], 'Swap input and output'],
  [['Alt', 'M'], 'Switch encode and decode'], [['Alt', 'X'], 'Clear input'], [['Ctrl', 'Z'], 'Undo'], [['Ctrl', 'Y'], 'Redo'],
];
const MORE = [
  { to: '/favorites', name: 'Favorites', icon: Star, desc: 'Pinned results' },
  { to: '/quiz', name: 'Quiz', icon: GraduationCap, desc: 'Practice reading binary' },
  { to: '/stats', name: 'Stats', icon: BarChart3, desc: 'Charts and achievements' },
];

export default function Help() {
  const { set } = useSettings();
  const toast = useToast();
  const [open, setOpen] = useState(0);
  return (
    <Page cards={3}>
      <div className="stack">
        <h1 className="h1">Help</h1>
        <p className="muted sm">Answers, shortcuts and hidden corners.</p>
      </div>
      <section className="card stack">
        <span className="label">FAQ</span>
        <div>
          {FAQ.map(([q, a], i) => (
            <div className="faq" key={q}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{q}</span><ChevronDown size={16} />
              </button>
              {open === i && <p className="enter">{a}</p>}
            </div>
          ))}
        </div>
      </section>
      <section className="card stack">
        <span className="label">Keyboard shortcuts</span>
        {KEYS.map(([k, d]) => (
          <div className="row between" key={d}>
            <span className="sm muted">{d}</span>
            <span className="row" style={{ gap: 'var(--sp-1)' }}>{k.map((x) => <span className="kbd" key={x}>{x}</span>)}</span>
          </div>
        ))}
      </section>
      <section className="tiles">
        {MORE.map((m) => {
          const I = m.icon;
          return <Link key={m.to} to={m.to} className="tile"><I size={22} /><b>{m.name}</b><span>{m.desc}</span></Link>;
        })}
      </section>
      <section className="card row between">
        <div><div className="sm">Welcome tour</div><small className="muted sm">Show the intro again.</small></div>
        <Button icon={Compass} onClick={() => { set('onboarded', false); toast('Tour restarted', { type: 'info' }); }}>Replay</Button>
      </section>
    </Page>
  );
}

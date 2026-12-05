import type { ReactNode } from 'react';
import './Content.css';
import '../modes/modes.css';
import Link from './Link';
import Prose, { Inline } from './Prose';
import AdSense from '../AdSense';
import { MODES, getMode, type ModeId } from '../../content/modes';
import { UPDATES, getUpdate } from '../../content/updates';
import RaceMode from '../modes/RaceMode';
import DailyMode from '../modes/DailyMode';
import CustomTextMode from '../modes/CustomTextMode';
import WordRainGame from '../modes/WordRainGame';

function fmtDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

const TOOLS: Record<ModeId, () => ReactNode> = {
  multiplayer: () => <RaceMode />,
  daily: () => <DailyMode />,
  'text-practice': () => <CustomTextMode />,
  'word-rain': () => <WordRainGame />,
};

export function ModePage({ id }: { id: ModeId }) {
  const mode = getMode(id);
  const others = MODES.filter((m) => m.id !== id);
  return (
    <main className="cp mode-page">
      <header className="mode-head">
        <p className="cp-kicker">{mode.kicker}</p>
        <h1 className="cp-title">{mode.title}</h1>
        <p className="cp-dek">{mode.pitch}</p>
      </header>

      <section className="mode-stage" aria-label={mode.name}>
        {TOOLS[id]()}
      </section>

      <div className="mode-below">
        <article className="article-body">
          <Prose source={mode.article} adSlot={<AdSense className="cp-ad cp-ad-inline" />} />
        </article>

        <section className="mode-faq">
          <h2 className="home-h2">Questions about {mode.name.toLowerCase()}</h2>
          <div className="home-faq">
            {mode.faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p><Inline text={f.a} /></p>
              </details>
            ))}
          </div>
        </section>

        <section className="mode-others">
          <h2 className="home-h2">Other ways to play</h2>
          <ModeCards modes={others} compact />
        </section>
      </div>
    </main>
  );
}

const EXTRA_WAYS = [
  { href: '/', tag: 'Classic', name: 'Typing test', pitch: '15, 30, 60 or 120 seconds of common words, with an instant breakdown of speed, accuracy, consistency and your slowest keys.' },
  { href: '/', tag: 'Code', name: 'Code modes', pitch: 'JavaScript, Python, JSON and SQL snippets for developers. Brackets, operators and all.' },
  { href: '/drills', tag: 'Practice', name: 'Drills', pitch: 'Eight focused word lists for one row, one finger pattern or one habit at a time.' },
];

export function ModeCards({ modes, compact = false }: { modes: typeof MODES; compact?: boolean }) {
  return (
    <div className={`mode-cards ${compact ? 'is-compact' : ''}`}>
      {modes.map((m, i) => (
        <Link key={m.id} href={m.path} className="mode-card">
          <span className="mode-card-top">
            <kbd className="mode-card-key">{String.fromCharCode(65 + i)}</kbd>
            <span className="mode-card-tag">{m.tag}</span>
          </span>
          <span className="mode-card-name">{m.name}</span>
          <span className="mode-card-pitch">{m.pitch}</span>
          <span className="mode-card-go">Play →</span>
        </Link>
      ))}
    </div>
  );
}

export function ModesHub() {
  return (
    <main className="cp">
      <header className="cp-head">
        <p className="cp-kicker">Ways to play</p>
        <h1 className="cp-title">Modes</h1>
        <p className="cp-dek">
          Every mode on TypeBlitz scores you the same way: five keystrokes make a word, and every wrong key counts. What changes is what you type,
          who you are up against, and how long you have.
        </p>
      </header>

      <ModeCards modes={MODES} />

      <section className="ledger-section" style={{ marginTop: '2.6rem' }}>
        <h2 className="ledger-cat">Inside the main test</h2>
        <ol className="ledger">
          {EXTRA_WAYS.map((w, i) => (
            <li key={w.name}>
              <Link href={w.href} className="ledger-row">
                <span className="ledger-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="ledger-main">
                  <span className="ledger-title">{w.name}</span>
                  <span className="ledger-dek">{w.pitch}</span>
                </span>
                <span className="ledger-meta">{w.tag}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="cp-aside-block">
        <h2>Which mode should I play?</h2>
        <p>
          Want a number you can track week to week? Use the classic <Link href="/">typing test</Link> at 60 seconds, or the{' '}
          <Link href="/daily">Daily Challenge</Link>, where everyone gets the same passage. Want motivation? <Link href="/multiplayer">Race</Link>{' '}
          someone. Fixing a specific weakness? Pick a <Link href="/drills">drill</Link> or paste the words you trip over into{' '}
          <Link href="/text-practice">your own text</Link>. Just warming up? Two rounds of <Link href="/games/word-rain">Word Rain</Link>.
        </p>
      </section>
      <AdSense className="cp-ad" />
    </main>
  );
}

export function UpdatesIndex() {
  return (
    <main className="cp">
      <header className="cp-head">
        <p className="cp-kicker">Changelog</p>
        <h1 className="cp-title">Updates</h1>
        <p className="cp-dek">What has changed on TypeBlitz and when, newest first. Have an idea or found a bug? <Link href="/contact">Tell us</Link>.</p>
      </header>
      <ol className="updates">
        {UPDATES.map((u) => (
          <li key={u.slug}>
            <time dateTime={u.date}>{fmtDate(u.date)}</time>
            <Link href={`/updates/${u.slug}`} className="updates-link">
              <span className="ledger-title">{u.title}</span>
              <span className="ledger-dek">{u.summary}</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}

export function UpdatePage({ slug }: { slug: string }) {
  const u = getUpdate(slug);
  if (!u) return null;
  const i = UPDATES.indexOf(u);
  const older = UPDATES[i + 1];
  const newer = UPDATES[i - 1];
  return (
    <main className="cp cp-article">
      <nav className="cp-crumbs" aria-label="Breadcrumb"><Link href="/updates">Updates</Link> <span>/</span> <span>{fmtDate(u.date)}</span></nav>
      <header className="cp-head">
        <p className="cp-kicker"><time dateTime={u.date}>{fmtDate(u.date)}</time></p>
        <h1 className="cp-title">{u.title}</h1>
        <p className="cp-dek">{u.summary}</p>
      </header>
      <article className="article-body article-body-narrow">
        <Prose source={u.body} />
      </article>
      <nav className="drill-pager">
        {older ? <Link href={`/updates/${older.slug}`}>← {older.title}</Link> : <span />}
        {newer ? <Link href={`/updates/${newer.slug}`}>{newer.title} →</Link> : <span />}
      </nav>
    </main>
  );
}

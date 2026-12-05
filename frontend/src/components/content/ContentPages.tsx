import { useMemo, useState } from 'react';
import './Content.css';
import Link from './Link';
import Prose, { Inline } from './Prose';
import { parseProse } from './proseParse';
import AdSense from '../AdSense';
import LegalPage, { type LegalPageType } from '../LegalPage';
import { ModePage, ModesHub, UpdatesIndex, UpdatePage, ModeCards } from './ModePages';
import { MODES, modeForPath } from '../../content/modes';
import { UPDATES, getUpdate } from '../../content/updates';
import { GUIDES, getGuide, readingMinutes, AUTHOR, type Guide } from '../../content/guides';
import { DRILLS, getDrill } from '../../content/drills';
import { GLOSSARY, FAQ, BENCHMARKS } from '../../content/reference';

const CATEGORY_ORDER: Guide['category'][] = ['Measurement', 'Technique', 'Practice', 'Hardware', 'Health'];

function fmtDate(iso: string) {
  const d = new Date(`${iso}T12:00:00Z`);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function Keycaps({ keys }: { keys: string }) {
  const caps = keys.split(/\s+/).filter((k) => k.length <= 2);
  if (caps.length < 3) return <span className="drill-keys-text">{keys}</span>;
  return (
    <span className="keycaps" aria-label={keys}>
      {caps.map((k, i) => <kbd key={i}>{k}</kbd>)}
    </span>
  );
}

function PageHead({ kicker, title, dek }: { kicker: string; title: string; dek?: string }) {
  return (
    <header className="cp-head">
      <p className="cp-kicker">{kicker}</p>
      <h1 className="cp-title">{title}</h1>
      {dek && <p className="cp-dek">{dek}</p>}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Guides                                                              */
/* ------------------------------------------------------------------ */

export function GuidesIndex() {
  return (
    <main className="cp">
      <PageHead
        kicker="The TypeBlitz field notes"
        title="Guides"
        dek="Longer reading on how typing speed is measured, how to practise so it actually improves, and the hardware and habits around it. Every guide is written for TypeBlitz and updated as the site changes."
      />
      {CATEGORY_ORDER.map((cat) => {
        const list = GUIDES.filter((g) => g.category === cat);
        if (!list.length) return null;
        return (
          <section key={cat} className="ledger-section">
            <h2 className="ledger-cat">{cat}</h2>
            <ol className="ledger">
              {list.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="ledger-row">
                    <span className="ledger-num">{pad(GUIDES.indexOf(g) + 1)}</span>
                    <span className="ledger-main">
                      <span className="ledger-title">{g.title}</span>
                      <span className="ledger-dek">{g.dek}</span>
                    </span>
                    <span className="ledger-meta">{readingMinutes(g.body)} min</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
      <AdSense className="cp-ad" />
    </main>
  );
}

export function GuidePage({ slug }: { slug: string }) {
  const guide = getGuide(slug);
  if (!guide) return <NotFound />;
  const toc = parseProse(guide.body).filter((b) => b.kind === 'h2') as { kind: 'h2'; text: string; id: string }[];
  const idx = GUIDES.indexOf(guide);
  const next = GUIDES[(idx + 1) % GUIDES.length];
  const related = GUIDES.filter((g) => g.slug !== guide.slug && g.category === guide.category).slice(0, 2);

  return (
    <main className="cp cp-article">
      <nav className="cp-crumbs" aria-label="Breadcrumb">
        <Link href="/guides">Guides</Link> <span>/</span> <span>{guide.category}</span>
      </nav>
      <PageHead kicker={`${guide.category} · ${readingMinutes(guide.body)} min read`} title={guide.title} dek={guide.dek} />

      <div className="article-grid">
        <aside className="article-rail">
          <dl className="rail-meta">
            <div><dt>Written by</dt><dd><Link href="/about">{AUTHOR}</Link></dd></div>
            <div><dt>Published</dt><dd>{fmtDate(guide.published)}</dd></div>
            {guide.updated !== guide.published && <div><dt>Updated</dt><dd>{fmtDate(guide.updated)}</dd></div>}
          </dl>
          {toc.length > 2 && (
            <nav className="rail-toc" aria-label="In this guide">
              <p className="rail-label">In this guide</p>
              <ol>
                {toc.map((h) => <li key={h.id}><a href={`#${h.id}`}><Inline text={h.text} /></a></li>)}
              </ol>
            </nav>
          )}
        </aside>

        <article className="article-body">
          <Prose source={guide.body} adSlot={<AdSense className="cp-ad cp-ad-inline" />} />

          <footer className="article-foot">
            <Link href="/" className="cp-cta">Put it into practice: take a test →</Link>
            {related.length > 0 && (
              <div className="article-related">
                <p className="rail-label">Related</p>
                <ul>
                  {related.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`}>{g.title}</Link></li>)}
                </ul>
              </div>
            )}
            <Link href={`/guides/${next.slug}`} className="article-next">
              <span className="rail-label">Next guide</span>
              <span className="article-next-title">{next.title}</span>
            </Link>
          </footer>
        </article>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Drills                                                              */
/* ------------------------------------------------------------------ */

export function DrillsIndex() {
  return (
    <main className="cp">
      <PageHead
        kicker="Targeted practice"
        title="Drills"
        dek="A typing test measures everything at once. A drill isolates one thing: a row, a finger pattern, a reading habit. Pick the one that matches the weak spot your results point to, read the short brief, then run it in the normal test."
      />
      <div className="drill-list">
        {DRILLS.map((d, i) => (
          <Link key={d.slug} href={`/drills/${d.slug}`} className="drill-row">
            <span className="ledger-num">{pad(i + 1)}</span>
            <span className="drill-row-main">
              <span className="ledger-title">{d.title}</span>
              <span className="ledger-dek">{d.short}</span>
              <Keycaps keys={d.keys} />
            </span>
            <span className="drill-level" data-level={d.level}>{d.level}</span>
          </Link>
        ))}
      </div>
      <section className="cp-aside-block">
        <h2>Which drill should I start with?</h2>
        <p>
          New to touch typing? Go in order: <Link href="/drills/home-row">home row</Link>, <Link href="/drills/top-row">top row</Link>, then{' '}
          <Link href="/drills/bottom-row">bottom row</Link>. Already fluent? Take three 60-second tests, open the heatmap after each, and match what you see:
          the same letter pairs slow every time → <Link href="/drills/same-finger">same-finger pairs</Link>; good accuracy but low consistency →{' '}
          <Link href="/drills/look-ahead">reading ahead</Link>; you write code → <Link href="/drills/code-symbols">programmer symbols</Link>.
        </p>
      </section>
    </main>
  );
}

export function DrillPage({ slug }: { slug: string }) {
  const drill = getDrill(slug);
  if (!drill) return <NotFound />;
  const i = DRILLS.indexOf(drill);
  const prev = DRILLS[(i - 1 + DRILLS.length) % DRILLS.length];
  const next = DRILLS[(i + 1) % DRILLS.length];
  return (
    <main className="cp cp-article">
      <nav className="cp-crumbs" aria-label="Breadcrumb">
        <Link href="/drills">Drills</Link> <span>/</span> <span>{drill.level}</span>
      </nav>
      <PageHead kicker={`Drill ${pad(i + 1)} · ${drill.level}`} title={drill.title} dek={drill.short} />

      <div className="drill-spec">
        <div><span className="rail-label">Keys</span><Keycaps keys={drill.keys} /></div>
        <div><span className="rail-label">Target</span><p>{drill.target}</p></div>
        <Link href={`/?drill=${drill.slug}`} className="cp-cta cp-cta-solid">Start this drill →</Link>
      </div>

      <article className="article-body article-body-narrow">
        <Prose source={drill.body} />
        <h2>Sample words</h2>
        <p className="drill-sample">{drill.words.slice(0, 18).join('  ·  ')}</p>
      </article>

      <nav className="drill-pager">
        <Link href={`/drills/${prev.slug}`}>← {prev.title}</Link>
        <Link href={`/drills/${next.slug}`}>{next.title} →</Link>
      </nav>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Tools                                                               */
/* ------------------------------------------------------------------ */

function readLocalBests() {
  const out: { label: string; wpm: number; acc: number; date: string }[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith('typeblitz_pb_')) continue;
      const [, , mode, dur] = key.split('_');
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      if (v && typeof v.wpm === 'number') out.push({ label: `${mode} · ${dur}s`, wpm: v.wpm, acc: v.accuracy, date: v.date });
    }
  } catch {
    // storage unavailable
  }
  return out.sort((a, b) => b.wpm - a.wpm);
}

export function WpmCalculatorPage() {
  const [chars, setChars] = useState(250);
  const [errors, setErrors] = useState(6);
  const [seconds, setSeconds] = useState(60);
  const [bests] = useState(() => (typeof window === 'undefined' ? [] : readLocalBests()));

  const r = useMemo(() => {
    const mins = Math.max(seconds, 1) / 60;
    const c = Math.max(chars, 0);
    const e = Math.min(Math.max(errors, 0), c);
    const raw = c / 5 / mins;
    const net = Math.max(0, (c - e) / 5 / mins);
    const acc = c > 0 ? ((c - e) / c) * 100 : 100;
    return { raw, net, acc, words: c / 5 };
  }, [chars, errors, seconds]);

  const band = BENCHMARKS.find((b) => {
    const [lo, hi] = b.range.replace('Under ', '0–').replace('+', '–9999').split('–').map(Number);
    return r.net >= lo && r.net < hi;
  });

  return (
    <main className="cp">
      <PageHead
        kicker="Tool"
        title="WPM calculator"
        dek="Work out net speed, raw speed and accuracy from any typing session, including ones typed outside TypeBlitz. It uses the same formulas as the test itself."
      />

      <section className="calc">
        <div className="calc-inputs">
          <label>
            <span>Characters typed <em>(including spaces)</em></span>
            <input type="number" min={0} value={chars} onChange={(e) => setChars(Number(e.target.value))} />
          </label>
          <label>
            <span>Errors <em>(wrong keystrokes)</em></span>
            <input type="number" min={0} value={errors} onChange={(e) => setErrors(Number(e.target.value))} />
          </label>
          <label>
            <span>Time <em>(seconds)</em></span>
            <input type="number" min={1} value={seconds} onChange={(e) => setSeconds(Number(e.target.value))} />
          </label>
        </div>
        <div className="calc-out" aria-live="polite">
          <div className="calc-big"><span>{Math.round(r.net)}</span><small>net WPM</small></div>
          <dl>
            <div><dt>Raw WPM</dt><dd>{Math.round(r.raw)}</dd></div>
            <div><dt>Accuracy</dt><dd>{r.acc.toFixed(1)}%</dd></div>
            <div><dt>Standard words</dt><dd>{r.words.toFixed(1)}</dd></div>
            <div><dt>Cost of errors</dt><dd>{Math.round(r.raw - r.net)} WPM</dd></div>
          </dl>
          {band && <p className="calc-band"><strong>{band.label}.</strong> {band.note}</p>}
        </div>
      </section>

      <section className="calc-formula">
        <h2>The formulas</h2>
        <pre>{`raw WPM  = characters ÷ 5 ÷ minutes
net WPM  = (characters − errors) ÷ 5 ÷ minutes
accuracy = (characters − errors) ÷ characters × 100`}</pre>
        <p>
          One "word" is five characters, spaces included, so long and short words count fairly. For the reasoning behind each number, and how
          consistency is calculated, read <Link href="/guides/what-wpm-really-measures">What WPM really measures</Link>.
        </p>
      </section>

      <section id="benchmarks" className="bench">
        <h2>What different speeds mean</h2>
        <p className="bench-intro">
          These bands are a practical guide, not a scientific scale. Commonly quoted figures put the average adult at around 40 WPM. Accuracy matters
          as much as speed: 60 WPM at 98% beats 75 WPM at 90% for almost any real task.
        </p>
        <div className="prose-table-wrap">
          <table>
            <thead><tr><th>Net WPM</th><th>Band</th><th>What it usually looks like</th></tr></thead>
            <tbody>
              {BENCHMARKS.map((b) => (
                <tr key={b.range} className={band === b ? 'is-current' : ''}><td className="mono">{b.range}</td><td>{b.label}</td><td>{b.note}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bests">
        <h2>Your personal bests on this device</h2>
        {bests.length === 0 ? (
          <p className="bench-intro">
            No results saved in this browser yet. <Link href="/">Take a test</Link> and your best score for each mode and duration will appear here.
            Nothing leaves your device.
          </p>
        ) : (
          <ul className="bests-list">
            {bests.map((b) => (
              <li key={b.label}><span>{b.label}</span><strong>{b.wpm} WPM</strong><em>{b.acc}%</em></li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Reference                                                           */
/* ------------------------------------------------------------------ */

export function GlossaryPage() {
  const letters = Array.from(new Set(GLOSSARY.map((g) => g.term[0].toUpperCase())));
  return (
    <main className="cp">
      <PageHead kicker="Reference" title="Glossary" dek="The vocabulary of typing tests, keyboards and practice, in plain language. Terms link to the guide that covers them in depth." />
      <nav className="glossary-jump" aria-label="Jump to letter">
        {letters.map((l) => <a key={l} href={`#letter-${l}`}>{l}</a>)}
      </nav>
      <dl className="glossary">
        {letters.map((l) => (
          <div key={l} className="glossary-group" id={`letter-${l}`}>
            <span className="glossary-letter" aria-hidden="true">{l}</span>
            <div>
              {GLOSSARY.filter((g) => g.term[0].toUpperCase() === l).map((g) => (
                <div key={g.term} className="glossary-item">
                  <dt>{g.term}</dt>
                  <dd>{g.def} {g.see && <Link href={g.see} className="glossary-see">Read more →</Link>}</dd>
                </div>
              ))}
            </div>
          </div>
        ))}
      </dl>
      <AdSense className="cp-ad" />
    </main>
  );
}

export function FaqPage() {
  return (
    <main className="cp">
      <PageHead kicker="Help" title="Frequently asked questions" dek="Short answers to the questions people ask most. Can't find yours? Get in touch through the contact page." />
      <div className="faq">
        {FAQ.map((f, i) => (
          <details key={i} open={i < 3}>
            <summary><span className="ledger-num">{pad(i + 1)}</span>{f.q}</summary>
            <p><Inline text={f.a} /></p>
          </details>
        ))}
      </div>
      <p className="cp-after">Still stuck? <Link href="/contact">Contact us</Link>.</p>
    </main>
  );
}

export function AboutPage() {
  return (
    <main className="cp cp-article">
      <PageHead kicker="About" title="Why TypeBlitz exists" />
      <article className="article-body article-body-narrow">
        <Prose source={`
TypeBlitz started as a personal project by ${AUTHOR}: a typing test that tells you *why* a run went the way it did, not just how fast it was. Most tests stop at a single WPM figure. TypeBlitz records the timing of every keystroke so it can show where your rhythm broke, which keys you miss most, and which letter pairs slow you down.

## What makes it different

- **Cadence analysis.** After each test you get a key-by-key heatmap, errors broken down by finger, and a list of your slowest letter transitions. The [heatmap guide](/guides/reading-your-heatmap) explains how to use it.
- **Honest scoring.** Corrected mistakes still count against accuracy, and consistency is measured from your actual per-second pace. All the formulas are published in [What WPM really measures](/guides/what-wpm-really-measures).
- **Code modes.** JavaScript, Python, JSON and SQL snippets for developers, who type very differently from writers.
- **Targeted [drills](/drills)** for specific rows, finger patterns and reading habits, and long-form [guides](/guides) on technique, hardware and ergonomics.
- **Small touches.** Mechanical switch sound profiles, several colour themes, a Zen mode with no timer, and a Sudden Death mode for when you want pressure.

## How it is built

The front end is a React application. Results are only stored if you choose to sign in; otherwise your personal bests stay in your own browser. Signed-in results are saved through a small API so they can appear on your profile and on the [leaderboard](/leaderboard). The source code is public on [GitHub](https://github.com/abdullah-netiz/typeblitz), and bug reports and suggestions are welcome there.

## How the content is written

The guides are written for TypeBlitz and checked against how the site actually behaves. Where a guide describes a formula or feature, it matches the code that runs on the site. Where a figure is a rough convention rather than a measured fact (such as typical typing speeds), the guide says so. Guides show the date they were last updated, and they get revised when the site changes.

## How the site is funded

TypeBlitz is free to use. It is supported by advertising on the guide and reference pages, and by optional support on [Patreon](https://www.patreon.com/cw/typeblitz). The typing test itself stays free of ads, so nothing gets in the way while you type.

## Get in touch

Questions, corrections and feature ideas are all welcome. See the [contact page](/contact) for email and GitHub details.
`} />
      </article>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Home page content (below the test)                                  */
/* ------------------------------------------------------------------ */

export function HomeContent() {
  const featured = GUIDES.slice(0, 4);
  return (
    <section className="home-content" aria-label="About this typing test">
      <div className="home-intro">
        <h1 className="home-h1">A typing test that shows you why, not just how fast</h1>
        <p>
          Start typing above and the test begins on your first keystroke. When it ends, TypeBlitz breaks your run into net speed, raw speed,
          accuracy and consistency, then maps every key you pressed so you can see exactly where time was lost. Choose 15 to 120 seconds, add
          punctuation or numbers, switch to code snippets, or turn on Sudden Death if you want one mistake to end it.
        </p>
      </div>

      <div className="home-play">
        <h2 className="home-h2">Ways to play</h2>
        <ModeCards modes={MODES} />
        <p className="home-more"><Link href="/modes">All modes, including code and Zen →</Link></p>
      </div>

      <div className="home-scores">
        <div>
          <span className="home-score-label">WPM</span>
          <code>(chars − errors) ÷ 5 ÷ min</code>
          <p>Speed after mistakes. A word is five keystrokes, spaces included.</p>
        </div>
        <div>
          <span className="home-score-label">Raw</span>
          <code>chars ÷ 5 ÷ min</code>
          <p>How fast your fingers moved, right or wrong. The gap to WPM is what errors cost you.</p>
        </div>
        <div>
          <span className="home-score-label">Accuracy</span>
          <code>correct ÷ typed</code>
          <p>Backspacing fixes the text, not the record. Every wrong keystroke counts.</p>
        </div>
        <div>
          <span className="home-score-label">Consistency</span>
          <code>1 − σ/μ of per-second pace</code>
          <p>How steady your rhythm was. Bursts and stalls pull it down.</p>
        </div>
      </div>
      <p className="home-more"><Link href="/guides/what-wpm-really-measures">How each number is calculated, with worked examples →</Link></p>

      <div className="home-split">
        <div>
          <h2 className="home-h2">From the guides</h2>
          <ol className="ledger ledger-compact">
            {featured.map((g, i) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="ledger-row">
                  <span className="ledger-num">{pad(i + 1)}</span>
                  <span className="ledger-main">
                    <span className="ledger-title">{g.title}</span>
                    <span className="ledger-dek">{g.dek}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="home-more"><Link href="/guides">All {GUIDES.length} guides →</Link></p>
        </div>
        <div>
          <h2 className="home-h2">Practise a weak spot</h2>
          <ul className="home-drills">
            {DRILLS.slice(0, 6).map((d) => (
              <li key={d.slug}>
                <Link href={`/drills/${d.slug}`}>
                  <span className="ledger-title">{d.title}</span>
                  <span className="home-drill-level">{d.level}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="home-more"><Link href="/drills">All drills →</Link> · <Link href="/tools/wpm-calculator">WPM calculator →</Link></p>
        </div>
      </div>

      <div className="home-updates">
        <h2 className="home-h2">Latest updates</h2>
        <ol className="updates">
          {UPDATES.slice(0, 3).map((u) => (
            <li key={u.slug}>
              <time dateTime={u.date}>{fmtDate(u.date)}</time>
              <Link href={`/updates/${u.slug}`} className="updates-link">
                <span className="ledger-title">{u.title}</span>
                <span className="ledger-dek">{u.summary}</span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="home-more"><Link href="/updates">Full changelog →</Link></p>
      </div>

      <div className="home-faq">
        <h2 className="home-h2">Quick answers</h2>
        {FAQ.slice(0, 5).map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p><Inline text={f.a} /></p>
          </details>
        ))}
        <p className="home-more"><Link href="/faq">More questions →</Link></p>
      </div>
    </section>
  );
}

export function NotFound() {
  return (
    <main className="cp cp-404">
      <PageHead kicker="404" title="That page isn't here" dek="The link may be old, or the address may have a typo." />
      <p className="cp-after">
        Try the <Link href="/">typing test</Link>, the <Link href="/guides">guides</Link> or the <Link href="/drills">drills</Link>.
      </p>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Path → page. Shared by the app and the build-time prerenderer.      */
/* ------------------------------------------------------------------ */

const LEGAL_PAGES: LegalPageType[] = ['privacy', 'terms', 'security', 'contact'];

export function ContentRoute({ path }: { path: string }) {
  const mode = modeForPath(path);
  if (mode) return <ModePage id={mode.id} />;
  if (path === '/modes') return <ModesHub />;
  if (path === '/updates') return <UpdatesIndex />;
  if (path.startsWith('/updates/') && getUpdate(path.slice(9))) return <UpdatePage slug={path.slice(9)} />;
  if (path === '/guides') return <GuidesIndex />;
  if (path.startsWith('/guides/')) return <GuidePage slug={path.slice(8)} />;
  if (path === '/drills') return <DrillsIndex />;
  if (path.startsWith('/drills/')) return <DrillPage slug={path.slice(8)} />;
  if (path === '/tools/wpm-calculator') return <WpmCalculatorPage />;
  if (path === '/glossary') return <GlossaryPage />;
  if (path === '/faq') return <FaqPage />;
  if (path === '/about') return <AboutPage />;
  const legal = path.slice(1) as LegalPageType;
  if (LEGAL_PAGES.includes(legal)) return <LegalPage page={legal} />;
  return <NotFound />;
}

/* eslint-disable react-refresh/only-export-components -- build-time entry, never hot-reloaded */
/**
 * Build-time entry used by scripts/prerender.mjs. It renders each content
 * page to static HTML so crawlers see real text without running JavaScript.
 * Must stay free of Firebase and other browser-only imports.
 */
import { renderToString } from 'react-dom/server';
import { ContentRoute, HomeContent } from './components/content/ContentPages';
import Link from './components/content/Link';

export { allStaticPaths, getRouteMeta, fullTitle, SITE } from './content/routes';
export { GUIDES } from './content/guides';

const NAV = [
  ['/', 'Test'],
  ['/multiplayer', 'Race'],
  ['/modes', 'Modes'],
  ['/guides', 'Guides'],
  ['/leaderboard', 'Leaderboard'],
];

const FOOTER = [
  ['/modes', 'Modes'],
  ['/multiplayer', 'Live races'],
  ['/daily', 'Daily Challenge'],
  ['/guides', 'Guides'],
  ['/drills', 'Drills'],
  ['/tools/wpm-calculator', 'WPM calculator'],
  ['/glossary', 'Glossary'],
  ['/faq', 'FAQ'],
  ['/about', 'About'],
  ['/updates', 'Updates'],
  ['/privacy', 'Privacy'],
  ['/terms', 'Terms'],
  ['/security', 'Security'],
  ['/contact', 'Contact'],
];

function StaticShell({ path }: { path: string }) {
  return (
    <div className="typeblitz-container">
      <header className="header">
        <div className="header-left">
          <Link href="/" className="logo"><span>type</span>blitz</Link>
          <nav className="header-nav-tabs">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} className={`nav-tab-btn ${path === href || (href !== '/' && path.startsWith(href)) ? 'active' : ''}`}>
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {path === '/' ? <HomeContent /> : <ContentRoute path={path} />}

      <footer className="footer">
        <div className="footer-info">
          {FOOTER.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </div>
      </footer>
    </div>
  );
}

export function render(path: string) {
  return renderToString(<StaticShell path={path} />);
}

import { GUIDES, getGuide, AUTHOR } from './guides';
import { DRILLS, getDrill } from './drills';
import { MODES, modeForPath } from './modes';
import { UPDATES, getUpdate } from './updates';

export const SITE = 'https://www.typeblitz.app';
export const SITE_NAME = 'TypeBlitz';

export interface RouteMeta {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  jsonLd?: object;
}

const LEGAL: Record<string, { title: string; description: string }> = {
  '/privacy': { title: 'Privacy Policy', description: 'What TypeBlitz collects, how it is used, advertising cookies, and how to request deletion of your data.' },
  '/terms': { title: 'Terms and Conditions', description: 'The terms for using TypeBlitz, including acceptable use, accounts, leaderboard results and service availability.' },
  '/security': { title: 'Security', description: 'How TypeBlitz protects accounts and data, and how to report a security issue responsibly.' },
  '/contact': { title: 'Contact', description: 'Contact TypeBlitz by email or GitHub for support, bug reports, feedback and privacy requests.' },
};

/** Every page that should exist as a prerendered, indexable HTML file. */
export function allStaticPaths(): string[] {
  return [
    '/',
    '/modes',
    ...MODES.map((m) => m.path),
    '/updates',
    ...UPDATES.map((u) => `/updates/${u.slug}`),
    '/guides',
    ...GUIDES.map((g) => `/guides/${g.slug}`),
    '/drills',
    ...DRILLS.map((d) => `/drills/${d.slug}`),
    '/tools/wpm-calculator',
    '/glossary',
    '/faq',
    '/about',
    ...Object.keys(LEGAL),
  ];
}

export function getRouteMeta(path: string): RouteMeta {
  const base = { path };

  if (path === '/') {
    return {
      ...base,
      title: 'TypeBlitz: Typing Speed Test with Cadence Analysis, Drills and Guides',
      description: 'Free typing speed test that measures net and raw WPM, accuracy and consistency, with a key heatmap, code typing modes, targeted drills and in-depth typing guides.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: SITE_NAME,
        url: SITE,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'All',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
    };
  }
  const mode = modeForPath(path);
  if (mode) return { ...base, title: mode.title, description: mode.description };
  if (path === '/modes') {
    return { ...base, title: 'Typing Modes: Live Races, Daily Challenge, Games and Custom Text', description: 'Every way to play on TypeBlitz: live multiplayer typing races, a shared daily passage, the Word Rain arcade game, custom text practice, code modes and drills.' };
  }
  if (path === '/updates') {
    return { ...base, title: 'Updates and Changelog', description: 'What has changed on TypeBlitz and when: new modes, guides, features and fixes, newest first.' };
  }
  if (path.startsWith('/updates/')) {
    const u = getUpdate(path.slice(9));
    if (u) {
      return {
        ...base,
        title: u.title,
        description: u.summary,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: u.title,
          description: u.summary,
          datePublished: u.date,
          publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE },
          mainEntityOfPage: `${SITE}${path}`,
        },
      };
    }
  }
  if (path === '/guides') {
    return { ...base, title: 'Typing Guides: Technique, Measurement, Hardware and Ergonomics', description: 'In-depth guides on touch typing, how WPM is measured, breaking plateaus, typing code, keyboard layouts, switches and desk ergonomics.' };
  }
  if (path.startsWith('/guides/')) {
    const g = getGuide(path.slice(8));
    if (g) {
      return {
        ...base,
        title: g.title,
        description: g.description,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: g.title,
          description: g.description,
          datePublished: g.published,
          dateModified: g.updated,
          author: { '@type': 'Person', name: AUTHOR },
          publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE },
          mainEntityOfPage: `${SITE}${path}`,
        },
      };
    }
  }
  if (path === '/drills') {
    return { ...base, title: 'Typing Drills: Targeted Practice for Every Row and Weak Spot', description: 'Eight focused typing drills for the home row, top and bottom rows, same-finger pairs, one-handed words, reading ahead, code symbols and numbers.' };
  }
  if (path.startsWith('/drills/')) {
    const d = getDrill(path.slice(8));
    if (d) return { ...base, title: `${d.title} typing drill`, description: d.description };
  }
  if (path === '/tools/wpm-calculator') {
    return { ...base, title: 'WPM Calculator and Typing Speed Benchmarks', description: 'Work out net WPM, raw WPM and accuracy from characters, errors and time, and see what different typing speeds mean in practice.' };
  }
  if (path === '/glossary') {
    return { ...base, title: 'Typing Glossary: WPM, Consistency, Switches and Layouts Explained', description: 'Plain-language definitions of typing and keyboard terms, from raw WPM and consistency to actuation point, bigrams and Colemak.' };
  }
  if (path === '/faq') {
    return {
      ...base,
      title: 'Frequently Asked Questions',
      description: 'Answers about how TypeBlitz calculates WPM, accuracy and consistency, accounts, the leaderboard, layouts and data.',
    };
  }
  if (path === '/about') {
    return { ...base, title: 'About TypeBlitz', description: 'Why TypeBlitz exists, how it measures typing, how it is built, and who maintains it.' };
  }
  if (LEGAL[path]) return { ...base, ...LEGAL[path] };
  if (path === '/leaderboard') return { ...base, title: 'Global Leaderboard', description: 'The fastest TypeBlitz typists, ranked by best net WPM.' };
  if (path === '/account') return { ...base, title: 'Your Account', description: 'Sign in to save your typing results.', noindex: true };

  return { ...base, title: 'Page not found', description: 'This page does not exist.', noindex: true };
}

export function fullTitle(meta: RouteMeta) {
  return meta.path === '/' ? meta.title : `${meta.title} · ${SITE_NAME}`;
}

/** The public changelog. Newest first. Keep entries factual: they describe what shipped. */
export interface Update {
  slug: string;
  date: string;
  title: string;
  summary: string;
  body: string;
}

export const UPDATES: Update[] = [
  {
    slug: 'live-races-daily-challenge-word-rain',
    date: '2026-12-05',
    title: 'Live races, a Daily Challenge, Word Rain and your own text',
    summary: 'TypeBlitz now has four new ways to play, each with its own page: live multiplayer races, one shared passage a day, an arcade game, and practice on any text you paste in.',
    body: `
The typing test has always been the heart of TypeBlitz, but practising the same kind of test every day gets stale. This update adds four new modes. Each one exercises a different skill, and each has its own page explaining how it works.

## Live races

[Live races](/multiplayer) put up to six typists on the same short passage at the same time. You can join a **quick race** with whoever is online, or open a **private room** and send friends a link. The host starts each race and can run rematches with a new passage.

TypeBlitz is still a small site, so if you are alone in a quick race for a few seconds, practice bots join. They are always labelled as bots and type at steady, human-like speeds, which makes them handy pacers.

The race server keeps its own clock and refuses impossible progress, so results on the track are believable.

## Daily Challenge

The [Daily Challenge](/daily) is a 40-word passage that is identical for everyone and changes at midnight UTC. It includes capitals and punctuation. Your best run of the day and your daily streak are saved in your browser, and signed-in players appear on the day's board.

## Word Rain

[Word Rain](/games/word-rain) is an arcade game: words fall, you type them before they land. It speeds up every eight words. It trains reading scattered words quickly and staying calm after a mistake, and it makes a good warm-up.

## Your own text

[Your own text](/text-practice) lets you paste anything (your own writing, vocabulary, code) and get a scored run. The text never leaves your browser.

## Also in this update

- A [Modes](/modes) page that lists every way to play in one place.
- This updates page, so you can see what changed and when.
- The homepage now links to every mode.
`,
  },
  {
    slug: 'guides-drills-and-calculator',
    date: '2026-12-05',
    title: 'Guides, drills, a WPM calculator and a glossary',
    summary: 'Eight long-form guides, eight targeted drills that run inside the test, a WPM calculator with speed benchmarks, and a typing glossary.',
    body: `
A number on a results screen only helps if you know what to do with it. This update adds a reading and practice section to TypeBlitz.

## Guides

Eight [guides](/guides) cover how WPM, accuracy and consistency are calculated (using the exact formulas the site runs), a four-week plan for learning touch typing as an adult, how to break a speed plateau, typing code, keyboard layouts, mechanical switches, desk ergonomics, and how to read the post-test heatmap.

## Drills

Eight [drills](/drills) isolate one skill each: the home row, top and bottom rows, same-finger letter pairs, one-handed words, reading ahead, programmer symbols, and numbers. Every drill has a short brief, then a button that loads its word list straight into the normal test.

## Tools and reference

- The [WPM calculator](/tools/wpm-calculator) works out net speed, raw speed and accuracy from any session, shows what different speeds mean, and lists your personal bests on this device.
- The [glossary](/glossary) explains typing and keyboard terms in plain language.
- An [FAQ](/faq) and an [About](/about) page explain how the site works and how it is funded.

Every page now has its own address, so you can bookmark and share it.
`,
  },
  {
    slug: 'https-everywhere',
    date: '2026-11-27',
    title: 'HTTPS everywhere',
    summary: 'All traffic to the site and the results server now goes over HTTPS, with strict transport security turned on.',
    body: `
TypeBlitz now always uses an encrypted connection. Plain HTTP requests to the site or the results server are redirected to HTTPS, and browsers are told to remember that (HTTP Strict Transport Security), so later visits never try an unencrypted connection at all.

You don't need to do anything. If you have bookmarked an old \`http://\` address, it will keep working and be upgraded automatically.

The [security page](/security) explains how accounts and results are protected and how to report a problem.
`,
  },
  {
    slug: 'vice-theme',
    date: '2026-11-23',
    title: 'A neon sunset theme, and a roomier layout on wide screens',
    summary: 'A new animated neon theme joins the theme picker, and the typing area now uses more of the width on large monitors.',
    body: `
The theme picker has a new entry: a neon sunset theme with pink and cyan accents, an ambient glow behind the page, and subtle animation that reacts while you type. It joins the existing themes: Botanical Olive (the default), Coffee Espresso, Nordic Slate, Tokyo Night and Midnight Cyber.

This update also fixes a small upward jump of the text when a test started, and gives the typing area more room on wide screens, so long lines wrap less often.
`,
  },
  {
    slug: 'loading-screens',
    date: '2026-11-18',
    title: 'Clearer loading for the leaderboard and your scores',
    summary: 'Shimmering placeholders and a wake-up notice now appear while the results server starts.',
    body: `
The server that stores results sleeps when nobody has used it for a while. The first request after a quiet period wakes it, which can take a little time. Until now, the leaderboard and your recent scores just looked empty while that happened.

Now they show placeholder rows while loading, and if the server is still waking after a couple of seconds a short notice explains why. Once it is awake, everything loads normally.
`,
  },
  {
    slug: 'heatmap-sound-and-modes',
    date: '2026-11-08',
    title: 'Key heatmap, switch sounds, code modes, Zen and Sudden Death',
    summary: 'The biggest update so far: post-test cadence analysis, mechanical switch audio, code typing modes and two new ways to play.',
    body: `
This update shaped TypeBlitz into what it is today.

## See why a run went the way it did

After every test you now get a **key heatmap** that colours each key by error rate, a breakdown of mistakes by finger, and a list of the **letter pairs that slowed you down** the most. The [heatmap guide](/guides/reading-your-heatmap) explains how to use it. The **consistency** score now measures how steady your pace was second by second.

## Sound

Typing can now play synthesised **mechanical switch sounds** with several profiles, from a soft linear thock to a sharp clicky snap. Turn it off any time from the sound menu.

## New modes

- **Code modes** for JavaScript, Python, JSON and SQL, built from realistic snippets.
- **Zen mode** with no timer; finish with Shift + Enter.
- **Sudden Death**: one wrong key, or one Backspace, ends the test.

## Fixes

Very short tests could produce impossible WPM figures; they now score zero, and results above 300 WPM are rejected. Emoji badges were replaced with drawn icons.
`,
  },
];

export function getUpdate(slug: string) {
  return UPDATES.find((u) => u.slug === slug);
}

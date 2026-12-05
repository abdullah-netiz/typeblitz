import type { FaqItem } from './reference';

export type ModeId = 'multiplayer' | 'daily' | 'text-practice' | 'word-rain';

export interface ModeInfo {
  id: ModeId;
  path: string;
  name: string;
  kicker: string;
  title: string;          // page H1
  pitch: string;          // short line for cards
  description: string;    // meta description
  tag: string;            // small label on cards
  article: string;        // Prose markup shown under the tool
  faq: FaqItem[];
}

export const MODES: ModeInfo[] = [
  {
    id: 'multiplayer',
    path: '/multiplayer',
    name: 'Live races',
    kicker: 'Multiplayer',
    title: 'Race other typists, live',
    pitch: 'Same passage, up to six lanes, one finish line. Quick match or a private room for friends.',
    description: 'Free live typing races. Join a quick race against whoever is online or open a private room and invite friends with a link. Up to six racers per passage.',
    tag: 'Live',
    article: `
## How a race works

Everyone in a room gets the same passage of about 28 common words. A short countdown gives you time to settle your hands on the home row, then the passage unlocks for everyone at the same moment. Each lane shows how far through the passage that typist is, updated several times a second, and the first to type the last word correctly finishes first.

You can backspace to fix mistakes inside the word you are typing, but once you press space the word is submitted. A wrong word still moves you forward, so racing sloppy can look fast on the track while your accuracy and final WPM tell a different story.

## Quick race or private room

- **Quick race** puts you in the next public room that is about to start. When two or more people are waiting, an eight-second countdown begins and anyone who joins in the first few seconds of it gets a lane.
- **Race friends** opens a private room with a five-letter code. Share the invite link, wait for everyone to arrive, and press start. After each race the host can run a rematch with a fresh passage, so a group can play round after round.

## About the practice bots

TypeBlitz is a small site, and there will not always be someone online to race. If you wait alone in a quick race for about twelve seconds, two or three **practice bots** join so you still get a race. Bots are always labelled "bot" on the track. Each one types at a steady pace somewhere between the low 30s and high 70s WPM with a little natural wobble, which makes them useful pacers: pick the bot just faster than you and try to pass it. In private rooms the host decides whether bots fill the empty lanes.

::ad::

## Fair play

The race server keeps its own clock. It will not accept progress faster than a 300 WPM typist could physically produce, and a finishing speed is checked against the time the server actually measured, so a modified browser can't post an impossible result. Names are limited to letters, numbers and a few simple symbols.

## Getting better at racing

Racing rewards a slightly different skill from a timed test. Because the passage is short, a clean start matters a lot. A few habits help:

1. Read the first three or four words during the countdown so you can start without hesitating.
2. Aim for steady accuracy instead of bursts. Every wrong word costs you more than the time it took to type.
3. After a race, take a normal test and look at your heatmap. Race passages use the same common words as the main test, so your slowest letter pairs will be the same in both.

For a structured plan, read [Why slowing down makes you faster](/guides/accuracy-before-speed).
`,
    faq: [
      { q: 'Do I need an account to race?', a: 'No. Pick any name and race. Signing in only matters for the main test and Daily Challenge leaderboards.' },
      { q: 'Why did it take a while to connect?', a: 'The race server goes to sleep when nobody has used it for a while. The first connection wakes it up, which can take up to a minute. After that, races start immediately.' },
      { q: 'How many people can race at once?', a: 'Up to six lanes per room, including any practice bots.' },
      { q: 'Are the bots real players?', a: 'No. Practice bots are simple pacers run by the server, and they are always labelled "bot". They only appear when a quick race has no other humans, or when a private room host turns them on.' },
    ],
  },
  {
    id: 'daily',
    path: '/daily',
    name: 'Daily Challenge',
    kicker: 'Once a day',
    title: 'The Daily Challenge',
    pitch: 'One passage for everyone, new every midnight UTC. Keep your streak alive and climb today’s board.',
    description: 'A new 40-word typing passage every day, the same for every player. Set your best time, build a daily streak and compare yourself on the daily leaderboard.',
    tag: 'Daily',
    article: `
## One passage, everyone

Every day at midnight UTC a new 40-word passage appears. Everybody in the world gets exactly the same text, with the same capital letters, commas and full stops, until the next midnight. That makes the Daily Challenge the fairest comparison on the site: there is no luck in which words you were given.

Unlike the main test there is no timer counting down. The clock starts on your first keystroke and stops when you type the final word correctly, and your speed is worked out from the whole passage. Punctuation and capitals are included, so expect a slightly lower score than on plain lowercase words.

## Attempts, bests and streaks

You can play as many times as you like. The board keeps your **best** run of the day, and your attempt count is recorded alongside it. That is deliberate. The first run on a fresh passage is the honest one, and repeat runs show how fast you learn a text. Both are worth noticing.

Your **streak** counts the consecutive days on which you finished at least one run. It is stored in your browser, so it follows the device rather than the account. A streak is a gentle way to make practice a habit: one honest minute a day does more than a long session once a week.

::ad::

## The daily board

Signed-in players who finish a run are added to that day's board, which shows the top 25 by WPM, with accuracy as the tie-breaker. Results are checked on the server and anything outside realistic human speeds is rejected. You can always play without signing in; your best and streak are still saved locally.

## Using the challenge as a benchmark

Because the passage is the same for everyone, it is also a good way to check your own progress over time. A simple routine:

- Play the Daily Challenge **once, cold**, before any other practice. Note the WPM and accuracy.
- Do your normal practice: a few tests, a [drill](/drills) for your weak spot.
- Play it **once more** at the end. The gap between the two runs is how much warming up is worth to you.

Over a few weeks, the cold-run number is one of the most honest measures of your everyday typing speed.
`,
    faq: [
      { q: 'When does the passage change?', a: 'At midnight UTC. The page shows a countdown to the next one.' },
      { q: 'Why is my score lower than on the main test?', a: 'The daily passage has capitals and punctuation, which take extra keystrokes and Shift presses. Compare daily runs with other daily runs.' },
      { q: 'Does retrying replace my score?', a: 'Only if it is better. The board keeps your best run of the day.' },
      { q: 'I changed device and lost my streak.', a: 'Streaks are stored in the browser on the device you play on, so each device keeps its own streak.' },
    ],
  },
  {
    id: 'text-practice',
    path: '/text-practice',
    name: 'Your own text',
    kicker: 'Custom practice',
    title: 'Practise on your own text',
    pitch: 'Paste anything, from your own writing to vocabulary or code, and get a scored run.',
    description: 'Paste any text and practise typing it with live WPM and accuracy. Ideal for vocabulary, work terms, code, or your own writing. Text never leaves your browser.',
    tag: 'Custom',
    article: `
## Why practise on your own words?

The main test uses the 200 most common English words, which is the right choice for a fair benchmark. But nobody's real typing looks like that. A nurse types drug names, a developer types identifiers, a student types the vocabulary of whatever they are studying, and someone learning a language needs words that are not on any English frequency list.

Practising on the text you actually write is the fastest way to make it automatic. The words you type daily but stumble over (a colleague's surname, a product code, a technical term) are exactly the ones worth drilling.

## How it works

Paste or type up to 5,000 characters into the box. TypeBlitz splits it into words and uses up to the first 400. Two options shape the run:

- **Lowercase everything** removes capitals, which is useful when you want to focus on letters rather than Shift.
- **Remove punctuation** strips symbols and leaves letters, numbers and apostrophes.

Curly quotes and long dashes copied from documents are converted to plain keyboard characters automatically, so you won't get stuck on a character your keyboard can't produce. Scoring is the same as the main test: net WPM, raw WPM and accuracy, with every wrong keystroke counted.

::ad::

## Ideas for what to paste

1. **Your own last email or document.** It is the most realistic sample of how you type.
2. **A list of tricky words.** Names, places and terms you often misspell.
3. **Language vocabulary.** Typing a word while saying it in your head helps you remember it.
4. **A code file.** For more on that, see [Typing code is a different sport](/guides/typing-for-programmers).
5. **A passage you are memorising**, such as a speech or a poem you wrote yourself.

## Privacy

The text stays in your browser. It is saved locally so it is still there next time you visit, and it is never sent to the TypeBlitz server. Avoid pasting passwords or other secrets anyway, because anyone using the same browser can see what is saved.
`,
    faq: [
      { q: 'Is my text uploaded anywhere?', a: 'No. It is kept in your browser’s local storage only.' },
      { q: 'Can I use other languages?', a: 'Yes. Any characters your keyboard can type will work, including accented letters and non-Latin scripts.' },
      { q: 'Is there a length limit?', a: 'You can paste up to 5,000 characters, and runs use up to the first 400 words.' },
    ],
  },
  {
    id: 'word-rain',
    path: '/games/word-rain',
    name: 'Word Rain',
    kicker: 'Arcade',
    title: 'Word Rain',
    pitch: 'Words drop from the top. Type them before they land. It gets faster every eight words.',
    description: 'Word Rain is a free arcade typing game: clear falling words before they reach the ground. Levels speed up as you go. Great for warm-ups and reaction speed.',
    tag: 'Game',
    article: `
## How to play

Press **Start** (or Enter). Words begin to fall from the top of the field. Type any word you can see. As soon as your letters exactly match a falling word, it clears, so there is no need to press space. If more than one word starts with the same letters, the one closest to the ground is targeted first, and it is highlighted as you type.

If you make a mistake, the typing line at the bottom turns red. Press Backspace to fix it, or Space, Enter or Escape to clear the line and start over. Let three words reach the ground and the round ends.

## Levels and scoring

Every eight words you clear, the level goes up. Higher levels drop words faster, spawn them more often and use longer words. Each cleared word scores **ten points per letter, multiplied by the level**, so long words late in a round are worth far more than short words early on. Your best score is saved in your browser.

The game also shows a running WPM figure, calculated the same way as everywhere else on TypeBlitz: five characters per word, including the invisible space you would have typed between words.

::ad::

## What it trains

Word Rain trains things a normal test doesn't:

- **Scanning.** You have to read words scattered across the screen, not in a neat line, which trains your eyes to pick up whole words quickly.
- **Prioritising.** The lowest word is the most urgent, but a long word high up is worth more. Good players clear the danger first and the points second.
- **Recovering from errors.** Clearing the line and carrying on calmly is exactly the habit that helps on timed tests too.

It is also a good warm-up. Two or three rounds before a test gets your fingers moving without the pressure of a score that counts.

## Tips

1. Watch the bottom third of the field. Words turn red when they are close to landing.
2. Commit to a word. Switching halfway wastes the letters you already typed.
3. Don't chase every word at higher levels. Let a short, high word fall a little while you clear the long one below it.
`,
    faq: [
      { q: 'Do I have to press space after each word?', a: 'No. A word clears the moment your letters match it exactly. Space clears your typing line if you want to start over.' },
      { q: 'Is my score saved online?', a: 'Not yet. Your best score is stored in your browser.' },
      { q: 'Does it pause if I switch tabs?', a: 'Yes. The game freezes while the tab is hidden and continues when you come back.' },
    ],
  },
];

export function getMode(id: ModeId) {
  return MODES.find((m) => m.id === id)!;
}

export function modeForPath(path: string) {
  return MODES.find((m) => m.path === path);
}

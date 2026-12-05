export interface Guide {
  slug: string;
  title: string;
  dek: string;            // one-line standfirst under the title
  description: string;    // meta description
  category: 'Measurement' | 'Technique' | 'Practice' | 'Hardware' | 'Health';
  published: string;      // ISO date
  updated: string;
  body: string;           // see components/content/Prose.tsx for the markup
}

export const AUTHOR = 'Abdullah';

export const GUIDES: Guide[] = [
  {
    slug: 'what-wpm-really-measures',
    title: 'What WPM really measures, and what it hides',
    dek: 'Net speed, raw speed, accuracy and consistency are four different numbers. Here is how each one is worked out on TypeBlitz, with the arithmetic shown.',
    description: 'How words per minute is calculated, the difference between net and raw WPM, how accuracy and consistency are scored, and how to read your results honestly.',
    category: 'Measurement',
    published: '2026-11-14',
    updated: '2026-12-05',
    body: `
Every typing test puts a large number at the top of the results screen, and almost everyone reads only that number. That is a shame, because the headline WPM is a compressed summary of several different things your hands did. Once you know how it is put together, you can tell whether a bad run came from slow fingers, sloppy fingers, or a mind that kept stalling halfway through a word.

This guide walks through the four numbers TypeBlitz shows after a test: **WPM**, **raw**, **accuracy** and **consistency**. The formulas below are the ones the site actually runs. There is no hidden adjustment.

## A "word" is five characters

Typing speed is not counted in real words. If it were, a passage full of "a", "it" and "to" would score far higher than one full of "consideration" and "development", even at the same finger speed. So the convention, which goes back to typewriter-era speed tests, is that one word equals **five characters**, and the space you type after a word counts as a character too.

That means typing "the cat sat" plus the final space is 12 characters, or 2.4 standard words. Whether the passage had three words or thirty doesn't matter. Only the keystrokes count.

## Raw WPM: every keystroke, right or wrong

Raw WPM answers a simple question: how fast were your fingers moving? TypeBlitz adds up every character you committed, including the space after each finished word, divides by five, and divides again by the elapsed minutes.

| You typed | Time | Calculation | Raw WPM |
| 300 characters | 60 s | 300 / 5 / 1 | 60 |
| 300 characters | 30 s | 300 / 5 / 0.5 | 120 |
| 140 characters | 15 s | 140 / 5 / 0.25 | 112 |

Raw speed ignores mistakes completely. It is a measure of rhythm and reach, not of quality.

## Net WPM: speed after mistakes

The big number is **net WPM**. It uses the same arithmetic, except every error is subtracted from the character count before dividing. An error is any keystroke that did not match the expected character, plus a word you submitted with the space bar while it was still wrong.

Suppose you typed 300 characters in one minute and 12 of those keystrokes were wrong. Raw is 300 / 5 = 60. Net is (300 − 12) / 5 = 57.6, which rounds to 58.

> The gap between raw and net is the clearest sign of how much your mistakes cost. A gap of one or two WPM is normal. A gap of ten or more means accuracy, not speed, is what is holding you back.

Two guard rails apply. A run shorter than 1.5 seconds, or with fewer than three characters, scores zero. Results are also capped at 300 WPM, which is above any sustained human speed recorded on a standard keyboard, so a reading that high almost certainly comes from a stuck key or a script.

::ad::

## Accuracy: correct keystrokes over all keystrokes

Accuracy is correct characters divided by total characters typed. In the example above, 288 of 300 were right, so accuracy is 96%.

Something feels off to many people the first time they think about this: **fixing a mistake does not erase it**. If you type a wrong letter, notice it, and backspace, the wrong keystroke has already been counted. That is on purpose. A test that forgave corrected errors would reward the habit of hammering keys and cleaning up afterwards, and that habit is slow in real writing.

As a rough guide to what the percentages feel like in practice:

- **98% and above**: you rarely break rhythm to fix things. This is the zone to aim for.
- **94–97%**: typical for someone pushing a little past their comfortable speed.
- **Below 94%**: you are spending a meaningful share of every minute on corrections. Slowing down will very likely raise your net WPM, not lower it.

## Consistency: how steady your pace was

Consistency is the most useful number on the screen, and the one people skip. It asks: did you type at a steady pace, or in bursts and stalls?

TypeBlitz splits your test into one-second slices and counts the keystrokes in each slice. Each slice gets turned into a speed. Then it works out the average of those speeds and how far, on average, the slices stray from it (the standard deviation). Dividing the spread by the average gives the *coefficient of variation*, and consistency is shown as 100% minus that figure.

A typist who produces exactly the same number of keystrokes every second would score 100%. Someone who rattles off a familiar word in a blur and then freezes on the next unfamiliar one will see a much lower score, even if their average speed is identical.

In practice most steady typists land somewhere between the high 60s and the high 80s. Very short tests swing more, because a single hesitation is a big share of fifteen seconds.

## Reading the four numbers together

The numbers mean the most when you compare them with each other. A few patterns turn up again and again:

- **High raw, much lower net, low accuracy.** You are typing faster than you can control. Drop your target speed by about 10% for a week and the net figure usually climbs.
- **Good accuracy, low consistency.** Your fingers know the keys, but you are reading one word at a time. Practise looking one or two words ahead of the caret; the [reading-ahead drill](/drills/look-ahead) exists for this.
- **High consistency, flat speed for months.** You have a comfortable groove and you are staying in it. Short bursts at a deliberately uncomfortable pace, followed by normal runs, are how people usually break through. See [Why slowing down makes you faster](/guides/accuracy-before-speed) for a full plan.

## Why your score changes between test lengths

A 15-second test rewards a fast start and forgives a lack of stamina. A 120-second test exposes every lapse of attention. Most people score highest on 15 or 30 seconds and a few WPM lower on 60 and 120. That is normal. When you compare yourself over time, compare like with like. TypeBlitz stores personal bests separately for each duration and mode for that reason.

## The honest summary

WPM is a good number to track and a bad number to obsess over. Watch the net figure for progress, the raw-to-net gap for discipline, and consistency for fluency. If all three are moving in the right direction month over month, you are improving, whatever any single test says.
`,
  },

  {
    slug: 'learn-touch-typing-as-an-adult',
    title: 'Learning to touch type as an adult: a four-week plan',
    dek: 'You already type every day, which is both your advantage and your biggest obstacle. A realistic schedule for replacing a hunt-and-peck habit without wrecking your productivity.',
    description: 'A practical four-week plan for adults learning touch typing: home row position, finger assignments, daily practice routine, and how to survive the temporary slowdown.',
    category: 'Technique',
    published: '2026-11-16',
    updated: '2026-12-01',
    body: `
Children learning to type start with a blank slate. Adults don't. If you have been using a keyboard for years with two or four fingers and a lot of glancing down, you have thousands of hours of muscle memory pulling you back to the old way. Touch typing is still learnable at any age, but the plan has to deal with that existing habit, not pretend it isn't there.

This is the plan I would give a friend. It assumes about twenty minutes of deliberate practice a day, and it assumes you still have to get real work done during the month.

## What touch typing actually is

Touch typing means two things: each key is pressed by one assigned finger, and you find keys by position rather than by looking. The speed comes from the second part. Once your eyes stay on the screen, you can read ahead, catch errors the instant they happen, and stop paying the small cost of looking down and finding your place again hundreds of times an hour.

## The home position

Rest your left fingers on **A S D F** and your right fingers on **J K L ;**. Most keyboards have a small raised bump on F and J. Those bumps are how you find home without looking, so make a habit of feeling for them every time your hands come back to the keyboard.

Each finger owns a column that slants slightly up and to the left:

| Finger | Left hand | Right hand |
| Index | R T F G V B (and 4 5) | Y U H J N M (and 6 7) |
| Middle | E D C (and 3) | I K , (and 8) |
| Ring | W S X (and 2) | O L . (and 9) |
| Little | Q A Z (and 1), Shift, Tab | P ; / (and 0), Enter, Shift |
| Thumbs | Space | Space |

The index fingers work hardest because each covers two columns. That is normal. Don't let a strong middle finger "help out" on index keys; that shortcut is exactly what you are trying to unlearn.

## Week one: home row and the top row, slowly

For the first week, speed is irrelevant. Your only goal is to press the right key with the right finger without looking.

1. Spend five minutes on the [home row drill](/drills/home-row). Say the letters in your head if it helps.
2. Spend ten minutes on the [top row reach drill](/drills/top-row), returning each finger to home after every reach.
3. Finish with one 60-second test on normal words, eyes on the screen. Write down the net WPM and accuracy and move on.

Expect your speed to collapse, often to half of what you managed with your old method. That is not failure. It is the cost of rewiring, and it is temporary.

> If the dip makes work impossible, use the new technique only during practice and in low-stakes writing (personal notes, chat) for the first week. Switching all at once is ideal, but switching *mostly* is far better than giving up.

::ad::

## Week two: bottom row, numbers and shifting

Add the [bottom row drill](/drills/bottom-row). The bottom row tends to feel worst, because the reaches go down and inward and the hand wants to drift. Keep your wrists still and let the fingers do the moving.

This is also the week to learn proper Shift use: hold Shift with the little finger of the **opposite** hand from the letter you are capitalising. For a capital "T" (left index), hold right Shift. It feels awkward for a few days and then becomes automatic.

## Week three: real words and rhythm

By now you can find every letter. The work shifts from finding keys to linking them. Spend most of each session on ordinary word tests at 30 and 60 seconds. Turn on punctuation for one run in three.

Pay attention to rhythm. Aim for an even tap-tap-tap rather than a fast burst followed by a pause. On TypeBlitz the consistency score after each test tells you how even you were. Many adults find their speed returns to its old level somewhere in this week.

## Week four: push, then consolidate

Alternate two kinds of runs:

- **Push runs**: deliberately go a little faster than comfortable, accepting accuracy in the low 90s.
- **Clean runs**: go at a speed where you can keep 98% or better.

The push runs stretch the ceiling; the clean runs teach your hands what good looks like at the new speed. A ratio of one push to two clean works well.

## Common traps

- **Peeking.** Every glance at the keyboard reinforces the old habit. If you can't stop, put a cloth over your hands for a few sessions. It sounds silly and it works.
- **Anchoring the wrists.** Resting the heel of your hand on the desk while typing pins the wrist and forces awkward reaches. Hover lightly, or rest only between bursts.
- **Practising only with the test.** Use the technique in everything you type. Ten minutes of practice plus four hours of old-style typing at work is a losing trade.
- **Judging by day three.** Progress shows up over weeks. Keep the daily numbers, but look at the weekly average.

## What to expect afterwards

Most people who stick with a plan like this pass their old hunt-and-peck speed within a month. After that, gains come more slowly and steadily. More important than the number is the feeling: writing stops being something you do with your eyes and becomes something you do with your hands while your attention stays on the words.
`,
  },

  {
    slug: 'accuracy-before-speed',
    title: 'Why slowing down makes you faster',
    dek: 'Plateaus are rarely about finger speed. They come from error recovery, hesitation and reading habits. How to find out which one is yours, and what to do about it.',
    description: 'Why accuracy-first practice breaks typing plateaus, how much each error really costs, and a weekly routine that mixes push runs with clean runs.',
    category: 'Practice',
    published: '2026-11-18',
    updated: '2026-12-03',
    body: `
Almost every typist hits a plateau. You practise for weeks, and the number stops moving. The natural response is to try harder, which mostly means trying to go faster. That usually makes things worse, and it's worth understanding why.

## The real cost of one mistake

A typo doesn't cost one keystroke. Think through what actually happens when you mistype a letter in the middle of a word:

1. You press the wrong key.
2. A moment later you notice. Your rhythm breaks.
3. You press Backspace, sometimes twice because you overshoot.
4. You re-type the correct character.
5. You find your place in the passage again and restart your rhythm.

That is three or four extra keystrokes plus a pause, and the pause is the expensive part. On top of that, the wrong keystroke still counts against your accuracy on TypeBlitz, because correcting a mistake doesn't erase it. Two or three errors per line can quietly eat ten or fifteen percent of your net speed, even while your raw speed looks impressive.

## Three different kinds of plateau

Before changing your practice, work out which plateau you are on. Your results screen has the clues.

### The sloppy plateau

**Signs:** raw WPM well above net WPM, accuracy below about 95%.

Your fingers can move faster than you can control them. The fix is the least exciting advice in this guide and also the one that works best: slow down until accuracy sits at 97–98%, stay there for a week, then nudge the pace up.

### The hesitant plateau

**Signs:** good accuracy, consistency below about 70%, and a slow-pairs list full of the same few letter combinations.

You aren't making many mistakes, but you stall on particular transitions. The post-test heatmap on TypeBlitz lists your slowest letter pairs; those are your targets. Pairs typed by the same finger (like "ed", "un" or "ce") and awkward stretches (like "br" or "my") are the usual suspects. Our guide to [reading the heatmap](/guides/reading-your-heatmap) explains how to turn that list into a practice routine.

### The reading plateau

**Signs:** good accuracy, decent consistency inside words, but a noticeable stall at the start of each new word.

Your eyes are on the word you are typing rather than the next one. Fast typists read a word or two ahead, so the next word is already "loaded" by the time their fingers reach it. The [look-ahead drill](/drills/look-ahead) trains exactly this.

::ad::

## A weekly routine that works

Here is a simple structure that covers all three kinds of plateau. It needs about twenty minutes a day.

| Day | Focus | What to do |
| Mon | Baseline | Three 60-second tests at normal effort. Note the median, not the best. |
| Tue | Clean | Ten 30-second tests aiming for 98%+ accuracy. Speed is secondary. |
| Wed | Weak pairs | Practise your five slowest pairs from the heatmap, then three normal tests. |
| Thu | Push | Six 15-second tests deliberately faster than comfortable. Accept errors. |
| Fri | Clean | Repeat Tuesday. |
| Sat | Stamina | Two or three 120-second tests. Focus on staying even through the end. |
| Sun | Rest | Hands off. Recovery is part of training. |

Push days matter because clean practice alone settles into a comfortable groove. Clean days matter because push practice alone builds sloppy habits. Together they raise the ceiling and then fill it in.

## Use Sudden Death sparingly

TypeBlitz has a Sudden Death toggle: one wrong key, or any use of Backspace, ends the test immediately. It's a great way to feel how much attention accuracy really takes. Used once or twice a session, it sharpens focus. Used all the time, it tends to make people tense and slow, so treat it as a seasoning, not the meal.

## Track the right numbers

Your personal best is a poor measure of progress because one lucky run can set it. Better options:

- the **median** of your first three tests each day;
- your **accuracy** on clean days;
- your **consistency** on 60-second tests.

If those three trend upward over a month, you are improving, even if the personal best hasn't moved.

## The short version

Speed is a by-product of accuracy and fluency. Practise those directly and the speed comes along. Chase the speed directly and you usually get frustration and a lot of Backspace.
`,
  },

  {
    slug: 'typing-for-programmers',
    title: 'Typing code is a different sport',
    dek: 'Prose typists and programmers use the same keyboard in very different ways. Symbols, brackets, case conventions and editor habits, and how to practise each.',
    description: 'How typing source code differs from typing prose, which keys programmers should drill, and how to use the JavaScript, Python, JSON and SQL modes on TypeBlitz.',
    category: 'Technique',
    published: '2026-11-21',
    updated: '2026-12-02',
    body: `
If you write software, ordinary typing tests only measure part of what you do. English prose is mostly lowercase letters and spaces. Code is full of brackets, operators, mixed case, underscores, quotes and numbers, and most of those live on the keys that touch-typing courses rush through. That is why TypeBlitz has separate JavaScript, Python, JSON and SQL modes, and why your score in them will probably be well below your score on plain words.

## What makes code harder to type

Take a line of everyday JavaScript and count what's in it:

> \`const evens = numbers.filter(n => n % 2 === 0);\` contains 11 symbol keystrokes, four of which need Shift, and the equals key alone is pressed five times.

Compare that with a line of prose, where you might go a whole sentence without touching anything but letters, spaces and one full stop. Code asks your little fingers, the weakest ones, to do far more work, and it asks for Shift constantly.

There is also less redundancy. A typo in prose is often readable anyway. A typo in code is a bug, so accuracy matters more than speed in a way it rarely does when writing an email.

## The keys worth drilling

On a standard US layout, these are the keys that slow most programmers down:

- **Brackets**: \`( ) [ ] { }\`. Parentheses need Shift plus 9 or 0; braces need Shift plus the bracket keys. The right little finger does most of the work.
- **Operators**: \`= + - * / %\` and combinations like \`=>\`, \`===\`, \`!=\`, \`&&\`, \`||\`.
- **Quotes and backticks**: single quotes, double quotes and the backtick all sit at the far edges of the keyboard.
- **Underscore and hyphen**: constant in \`snake_case\` and \`kebab-case\` names.
- **Semicolon and colon**: one key, two meanings, both everywhere.

The [symbols drill](/drills/code-symbols) mixes these into short, realistic fragments rather than random noise, so you practise the combinations you actually meet.

::ad::

## Shift discipline matters more

Typists who learned "properly" hold Shift with the opposite hand from the key being shifted. Many self-taught programmers hold left Shift for everything, which forces awkward one-handed chords for symbols on the left side of the keyboard such as \`!\`, \`@\`, \`#\`, \`$\` and \`%\`. If your slow-pairs list after a code test is full of symbol transitions, this is the first thing to check.

## How to practise in the code modes

The code modes on TypeBlitz take a real-looking snippet and split it on whitespace, so each "word" is a token like \`await\`, \`fetch(url);\` or \`{\`. A few tips:

1. **Expect a lower score.** A drop of 30–40% from your plain-words score is common at first. Compare code runs only with other code runs.
2. **Read the whole token first.** Tokens like \`res.json();\` are better typed as one planned motion than letter by letter.
3. **Rotate languages.** Python is light on braces and heavy on colons and underscores. SQL is mostly words and commas but has long identifiers. JSON is almost all quotes, colons and braces. Each one exercises a different part of the keyboard.
4. **Stay accurate.** Aim for 96% or better. In code, the habit of typing it right the first time pays off far beyond the test.

## Editors change the equation

In a real editor, autocomplete, snippets and auto-closing brackets do a lot of the typing for you. That doesn't make typing skill irrelevant. It changes which skills matter:

- Fast, accurate **identifier typing** still matters, because autocomplete needs the first few letters to be right.
- **Navigation keys** (arrows, Home, End, word jumps with Ctrl or Alt) become as important as letters. Practising those is outside the scope of a typing test, but worth doing in your editor.
- **Not looking down** matters more than raw speed. Every glance at the keyboard is a glance away from the code.

## A sensible weekly mix

If you are a developer who wants to type better, try this mix: three days a week of normal words to build general fluency, two days of code modes rotating through the languages, and a few minutes of symbol drills at the start of each session. Within a few weeks most people find that symbols stop feeling like interruptions and start feeling like ordinary keys.
`,
  },

  {
    slug: 'keyboard-layouts-qwerty-dvorak-colemak',
    title: 'QWERTY, Dvorak, Colemak: should you switch layouts?',
    dek: 'Where the layouts came from, what the alternatives actually change, and an honest look at whether switching is worth the months it takes.',
    description: 'A balanced history and comparison of the QWERTY, Dvorak and Colemak keyboard layouts, with practical advice on whether switching is worth it for you.',
    category: 'Hardware',
    published: '2026-11-24',
    updated: '2026-12-04',
    body: `
Sooner or later, every keen typist reads about alternative keyboard layouts and wonders whether QWERTY is holding them back. The honest answer is "probably a little, but less than the internet suggests". To see why, it helps to know where these layouts came from.

## Where QWERTY came from

QWERTY grew out of the typewriters developed by Christopher Latham Sholes and his collaborators in the late 1860s and early 1870s. The layout changed several times during development and settled close to its modern form on the Sholes and Glidden machine, which Remington began selling in 1874. Remington's commercial success, and the typing schools that trained people on its machines, made QWERTY the default.

You'll often read that QWERTY was designed to slow typists down. The real story is less tidy. One common explanation is that the arrangement separated letter pairs that often appear together, so neighbouring type bars were less likely to clash and jam. Some historians argue the early users, including telegraph operators transcribing Morse code, influenced the arrangement too. What is clear is that QWERTY wasn't designed around the comfort of modern touch typists, and nobody set out to make it efficient by today's standards.

## Dvorak: designed for the hands

In 1936 August Dvorak and William Dealey patented the **Dvorak Simplified Keyboard**. Their idea was to arrange keys around the letter frequencies of English and the way hands move:

- all five vowels sit on the left home row (A O E U I), with the most common consonants on the right home row (D H T N S);
- typing tends to alternate between hands, which lets one hand get ready while the other is typing;
- far more typing happens on the home row, so fingers travel less.

Dvorak is a complete rearrangement. Almost every letter moves, and so do some punctuation keys, which means common shortcuts like copy and paste move too.

::ad::

## Colemak: a modern compromise

**Colemak**, released by Shai Coleman in 2006, takes a different approach. It also aims to put the most common letters on the home row, but it keeps much of QWERTY in place. Only seventeen keys change position; Z, X, C and V stay put (so cut, copy and paste don't move), and so does most punctuation. Those who switch usually find Colemak quicker to learn than Dvorak, because so much stays familiar.

There are further variations, such as Colemak-DH (which moves a couple of keys to reduce awkward sideways stretches) and Workman, each with its own enthusiasts.

## How they compare

| | QWERTY | Dvorak | Colemak |
| Keys moved from QWERTY | — | Nearly all | 17 |
| Copy / paste shortcuts | Standard | Moved | Unchanged |
| Home-row use | Low | High | High |
| Typical learning period | — | Months | Weeks to months |
| Available everywhere | Yes | Built into most OSes | Built in on some OSes, installable on others |

## Does switching make you faster?

This is where honesty matters. There is no strong evidence that switching layouts, on its own, makes an experienced typist dramatically faster. Some of the fastest typists in the world use QWERTY. Speed comes mainly from practice, accuracy and fluency, and those carry across layouts.

What the alternative layouts more reliably offer is **comfort**: less finger travel, more work on the home row, fewer awkward stretches. If you type for many hours a day, or your hands get tired, that can be worth a lot.

## The real costs

- **The learning dip.** Expect to drop to a fraction of your current speed for weeks. If you type for a living, plan carefully.
- **Shared computers.** Every machine you don't own will still be QWERTY. Some people keep both layouts and lose some fluency in each.
- **Shortcuts.** On Dvorak especially, keyboard shortcuts move, and some apps behave oddly.
- **Phones and laptops.** Most phones default to QWERTY-style layouts, which can be confusing during the transition.

## So, should you switch?

Switching is a reasonable choice if you type a great deal, if you are already a confident touch typist who wants a project, or if comfort matters more to you than portability. If you are still hunting and pecking, **learn to touch type on QWERTY first**. That single change will make a much bigger difference than any layout. Our [four-week plan](/guides/learn-touch-typing-as-an-adult) is a good place to start.

TypeBlitz tests what you type, not which keys you press, so it works with any layout your operating system supports. The only part that assumes QWERTY is the finger map in the post-test heatmap.
`,
  },

  {
    slug: 'keyboard-switches-explained',
    title: 'Linear, tactile, clicky: keyboard switches in plain language',
    dek: 'What actually happens under a key when you press it, why the type of switch changes how typing feels, and how to choose without drowning in jargon.',
    description: 'A plain-language guide to mechanical keyboard switches: linear, tactile and clicky types, actuation force and travel, membrane versus mechanical, and how to choose.',
    category: 'Hardware',
    published: '2026-11-26',
    updated: '2026-12-02',
    body: `
If you've used TypeBlitz with sound turned on, you've heard simulated switch profiles: some smooth and muted, some sharp and clicky. Those sounds are modelled on real families of mechanical keyboard switches. This guide explains what those families are, so the terms on product pages start to make sense.

## Membrane versus mechanical

Most laptop and office keyboards use a **membrane** or **scissor** design. Pressing a key pushes a rubber dome down until it closes a circuit on a sheet underneath. They are cheap, quiet and thin. The downside is that the key usually has to travel close to the bottom before it registers, and the feel can be mushy.

A **mechanical** keyboard has a separate switch under every key, each with its own spring and metal contacts. The key registers partway down, at the **actuation point**, so you don't need to press all the way. Each switch type also has its own feel and sound.

Neither kind is objectively better for typing speed. Plenty of very fast typists use laptops. Mechanical keyboards mostly offer consistency, durability, repairability and choice.

## The three families

### Linear

A linear switch moves straight down with no bump and no click. The only thing you feel is the spring getting slightly firmer. They tend to feel smooth and quiet, and many gamers like them for fast repeated presses.

For typing, the main downside is that nothing tells you the key has registered, so many people "bottom out", pressing all the way down on every stroke. That is louder and, over long sessions, more tiring.

### Tactile

A tactile switch has a small bump partway through the press, roughly where the key actuates. The bump is a signal: *that's enough, you can let go*. Typists who learn to respond to it often press more lightly and type more evenly.

Tactile switches are a popular middle ground for people who type a lot and share a room with others.

### Clicky

A clicky switch has a bump **and** a distinct click sound. Many people find the feedback satisfying and helpful for rhythm. Your colleagues, housemates and video-call listeners may feel differently.

::ad::

## Numbers on the spec sheet

| Term | What it means | Typical values |
| Actuation force | How hard you press before the key registers | Often around 45–65 grams-force |
| Actuation point | How far down the key registers | Often around 2 mm |
| Total travel | How far the key can go before it stops | Often around 4 mm |
| Bottom-out force | Force needed at the very bottom of travel | Higher than actuation force |

Lighter switches need less effort but are easier to press by accident. Heavier switches are more forgiving of resting fingers but can tire your hands over hours. Middling weights suit most typists.

## Things that matter as much as the switch

- **Keycap profile.** The height and shape of the caps change how far your fingers reach. Some profiles are sculpted row by row, others are flat.
- **Layout size.** Full-size, tenkeyless and smaller boards change how far you reach for the mouse, which affects your shoulder more than your fingers.
- **Stabilisers.** The long keys (space, Shift, Enter) have stabilisers. Rattly ones are distracting.
- **Case and plate.** These change the sound much more than people expect.

## How to choose

1. **Try before you buy** if you can. A switch tester (a small board with one of each switch) is cheap and tells you more than any review.
2. **Think about where you type.** A shared office or a home with sleeping children pushes you towards linear or quiet tactile switches.
3. **Don't buy for speed.** Choose the keyboard that is most comfortable over a long session. Comfort helps you practise more, and practice is what actually makes you faster.

TypeBlitz's sound profiles are a fun way to explore what different switch styles sound like, but sound is only one part of the experience. Feel matters more, and you can only judge feel with your own fingers.
`,
  },

  {
    slug: 'typing-ergonomics-desk-setup',
    title: 'A desk setup for long typing sessions',
    dek: 'Chair, desk, keyboard, screen and breaks: the small adjustments that make hours of typing more comfortable.',
    description: 'Practical ergonomics for people who type a lot: chair and desk height, wrist position, monitor placement, laptop setups, and break routines.',
    category: 'Health',
    published: '2026-11-28',
    updated: '2026-12-05',
    body: `
Speed is fun to chase, but comfort is what lets you keep typing for years. Most discomfort from computer work comes from a few common setup problems, and most of those are cheap or free to fix.

> This guide is general information, not medical advice. If you have ongoing pain, numbness or tingling in your hands, wrists, arms or neck, see a doctor or physiotherapist rather than adjusting your setup and hoping.

## Start from the floor up

### Feet and chair

Sit with your feet flat on the floor, or on a footrest, and your thighs roughly parallel to the ground. Your lower back should be supported, either by the chair or by a small cushion. If your chair is too high for your feet to reach the floor once your desk height is right, a footrest is the fix. Don't lower the chair until your arms are at the wrong height.

### Desk and elbows

With your shoulders relaxed and your upper arms hanging naturally, your elbows should be bent at roughly a right angle or slightly more open, and your forearms should be close to level with the keyboard. If you have to shrug to reach the keys, the desk is too high relative to your chair. If you have to reach down, it's too low.

## Hands and wrists

Aim for **neutral wrists**: straight, not bent up, down or sideways.

- **Keyboard feet.** Many keyboards have flip-out feet at the back. They tilt the keyboard towards you and can bend your wrists upward. For many people, typing flat or even with a slight negative tilt is more comfortable.
- **Hover, don't anchor.** Resting the heels of your hands firmly on the desk while typing pins your wrists and forces your fingers to stretch. Let your hands float while typing and rest them between bursts.
- **Palm rests** are for pauses. Rest the fleshy part of your palm on them, not the underside of your wrist.
- **Light touch.** If you're using a mechanical keyboard, you don't need to bottom out every key. Typing lightly is easier on your fingers and usually faster.

::ad::

## Screen position

Place the screen about an arm's length away, directly in front of you, with the top of the screen at or slightly below eye level. If you wear varifocal or bifocal glasses, you may be more comfortable with the screen a little lower, so you don't tilt your head back.

Laptops are the classic problem: if the screen is at a good height, the keyboard is too high, and vice versa. The usual fix is a laptop stand plus a separate keyboard and mouse. That one change often helps more than anything else in this guide.

## Mouse and reach

A full-size keyboard with a number pad pushes the mouse further to the right, so you keep reaching sideways. If you rarely use the number pad, a tenkeyless or compact keyboard keeps the mouse closer to your body.

## Movement and breaks

Even a perfect setup becomes uncomfortable if you hold one position for hours.

- **Micro-breaks.** Every half hour or so, take your hands off the keyboard for a few seconds. Open and close your hands, roll your shoulders, look away from the screen.
- **Eye breaks.** A common rule of thumb is to look at something about 20 feet (6 metres) away for 20 seconds every 20 minutes. It's easy to remember and gives your focusing muscles a rest.
- **Proper breaks.** Stand up and walk around at least once an hour.

## A quick checklist

- Feet supported, back supported.
- Shoulders relaxed, elbows near a right angle.
- Wrists straight, hands floating while typing.
- Screen at arm's length, top at about eye level.
- Mouse close to the keyboard.
- Short breaks often, longer breaks every hour.

## Typing practice and comfort

When you practise on TypeBlitz, notice how your hands feel at the end of a 120-second test. Tension in your forearms or shoulders is a sign to slow down and relax your grip on the keys. The fastest typists look surprisingly relaxed. Effort shows up as tension, and tension slows you down.
`,
  },

  {
    slug: 'reading-your-heatmap',
    title: 'How to read your heatmap and slow-pair report',
    dek: 'After every test TypeBlitz shows which keys you missed and which letter transitions slowed you down. Here is how to turn that into a practice plan.',
    description: 'A guide to the TypeBlitz post-test keyboard heatmap: key error colours, finger error counts, slow letter pairs, and how to design practice around them.',
    category: 'Measurement',
    published: '2026-12-01',
    updated: '2026-12-05',
    body: `
Most typing tests tell you *how fast* you were. The heatmap on TypeBlitz tries to tell you *why*. After each test you'll see a keyboard coloured by accuracy, a breakdown of errors by finger, and a list of the letter pairs where you slowed down. This guide explains each part and how to use it.

## The key colours

Every key you pressed during the test is coloured by its error rate, meaning how many of the presses on that key were wrong.

| Colour band | Error rate on that key | What it suggests |
| Clean | 0% | No problems on this key in this test |
| Slight | Up to 15% | Occasional slips, worth watching |
| High | Above 15% | A real weak spot |
| Untouched | Not typed | Not enough data |

A single test is a small sample. A key pressed only twice with one mistake shows as a 50% error rate, which looks alarming but means very little. Look for keys that stay coloured across **several** tests before you build practice around them.

## Errors by finger

TypeBlitz maps each key to the finger that should press it on a standard QWERTY layout, then counts mistakes per finger. This view often reveals more than individual keys do. If your right ring finger has twice as many errors as any other, the issue may not be the O or L key at all. It may be that the finger is lazy, drifts off home, or that your middle finger keeps stealing its keys.

If you use a different layout or a non-standard fingering, take this view with a pinch of salt. The finger mapping assumes standard touch-typing assignments.

::ad::

## Slow pairs

This is the most useful part of the report. While you type, TypeBlitz records the time between each pair of consecutive keystrokes. Gaps longer than two seconds are ignored, so a pause to scratch your nose doesn't skew the results. At the end it averages the time for each letter pair and compares it with your overall average.

Each slow pair gets a label based on how much slower it was than your normal pace:

- **Minor delay**: a little slower than your average.
- **Slight pause**: at least about 1.3 times your average.
- **Hesitation**: at least about 1.8 times your average, or more than 350 ms.
- **Noticeable pause**: at least about 2.5 times your average, or more than half a second.

## Why certain pairs are slow

Slow pairs usually fall into a few groups:

- **Same-finger pairs.** "ed", "ce", "un", "my", "br". One finger has to press two keys in a row, so it can't prepare the second press in advance.
- **Row jumps on one hand.** "ex", "cr", "mu". The hand has to jump between top and bottom rows.
- **Awkward stretches.** Pairs that use the index finger's extra column (T, G, B, Y, H, N) combined with a neighbouring finger.
- **Unfamiliar sequences.** Pairs you simply don't see often, such as in names or code.

## Turning the report into practice

1. **Collect several tests.** Take five 60-second tests and note the slow pairs that appear in at least three of them.
2. **Pick three to five.** More than that dilutes your practice.
3. **Practise them inside words.** Typing "ed ed ed ed" builds a rhythm you never use in real writing. Find real words that contain the pair: for "ed" that might be *edge, needed, credit, wedding, medal*.
4. **Go slowly and evenly.** The aim is to make the transition smooth, not fast. Speed comes once it is smooth.
5. **Re-test.** After a week, take five more tests and see which pairs have dropped off the list.

The [same-finger drill](/drills/same-finger) is built around exactly these troublesome pairs.

## What the report can't tell you

The heatmap sees keystrokes, not hands. It can't tell whether you used the right finger, whether your wrists were tense, or whether you were looking at the keyboard. Use it as a guide to where to look, then pay attention to your hands while you practise.
`,
  },
];

export function getGuide(slug: string) {
  return GUIDES.find((g) => g.slug === slug);
}

export function wordCount(text: string) {
  return text.replace(/[^\w\s'-]/g, ' ').split(/\s+/).filter(Boolean).length;
}

export function readingMinutes(text: string) {
  return Math.max(1, Math.round(wordCount(text) / 230));
}

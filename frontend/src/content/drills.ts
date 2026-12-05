export interface Drill {
  slug: string;
  title: string;
  short: string;          // used on the index
  description: string;    // meta description
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  keys: string;           // which part of the keyboard it trains
  target: string;         // what "good" looks like
  body: string;           // Prose markup
  words: string[];
}

export const DRILLS: Drill[] = [
  {
    slug: 'home-row',
    title: 'Home row only',
    short: 'Nine keys, no reaching. The foundation every other drill builds on.',
    description: 'A home-row typing drill using only A S D F G H J K L. Build finger placement and stop looking at the keyboard.',
    level: 'Beginner',
    keys: 'A S D F G H J K L',
    target: '100% accuracy at any speed, eyes on the screen the whole time',
    body: `
Every word in this drill can be typed without any finger leaving the middle row. That makes it the best place to learn where your fingers live and to break the habit of looking down.

## How to do it

- Find the bumps on **F** and **J** with your index fingers before you start.
- Keep your eyes on the screen. If you lose your place, feel for the bumps again rather than looking.
- G and H belong to your index fingers. Let them slide sideways and come straight back.

## What to watch for

The most common mistake is letting the middle finger take G or the right index take K. Go slowly enough that every key is pressed by its own finger. Speed is not the point yet.
`,
    words: ['ask', 'dad', 'sad', 'fad', 'gas', 'has', 'had', 'lad', 'all', 'fall', 'hall', 'glass', 'flask', 'flash', 'salad', 'shall', 'lass', 'alas', 'gala', 'slag', 'flag', 'jag', 'half', 'dash', 'lash', 'sash', 'gash', 'skald', 'falls', 'glad', 'lads', 'adds', 'alfalfa', 'shah', 'hash', 'asks', 'flags', 'halls', 'glads'],
  },
  {
    slug: 'top-row',
    title: 'Top row reaches',
    short: 'Words heavy in Q W E R T Y U I O P, with a clean return to home after each reach.',
    description: 'A top-row typing drill built from words like typewriter, quiet and territory. Practise upward reaches and returning to the home row.',
    level: 'Beginner',
    keys: 'Q W E R T Y U I O P',
    target: '97%+ accuracy, fingers back on home between words',
    body: `
The top row holds most of the vowels on a QWERTY keyboard, so you use it constantly. These words are chosen to lean heavily on it. Some, like *typewriter* and *territory*, use nothing else.

## How to do it

- Reach up with **one** finger. The rest of the hand should stay close to home.
- After each word, settle back onto A S D F and J K L ; before starting the next.
- E, R, U and I are the busiest keys. If they feel clumsy, slow down until they don't.

## What to watch for

If your whole hand lifts and drifts upward, you will start missing keys on the way back down. Small reaches, quick returns.
`,
    words: ['typewriter', 'quiet', 'power', 'tower', 'pretty', 'write', 'require', 'territory', 'pottery', 'equity', 'route', 'quote', 'outer', 'prop', 'root', 'tire', 'weep', 'rope', 'yurt', 'pewter', 'query', 'tripe', 'trout', 'purity', 'repertoire', 'proprietor', 'were', 'your', 'other', 'tiptoe', 'poetry', 'rupture', 'equip', 'quirk', 'witty'],
  },
  {
    slug: 'bottom-row',
    title: 'Bottom row control',
    short: 'Z X C V B N M and the comma and full stop: the row most people secretly look at.',
    description: 'A bottom-row typing drill with words full of Z, X, C, V, B, N and M. Improve downward reaches without moving your wrists.',
    level: 'Intermediate',
    keys: 'Z X C V B N M , .',
    target: '96%+ accuracy without glancing down',
    body: `
The bottom row is where touch typing usually breaks down. The reaches go down and slightly inward, which feels unnatural, and many self-taught typists still look at the keyboard here even after the rest has become automatic.

## How to do it

- Curl the finger down to the key rather than moving your wrist.
- **B** belongs to the left index finger, not the right. **N** and **M** belong to the right index.
- The little fingers are responsible for Z. It is a long stretch at first and gets easier quickly.

## What to watch for

If you keep missing C and V, check that your left index finger is not doing both jobs. C belongs to the middle finger.
`,
    words: ['zinc', 'cabin', 'maven', 'banana', 'bomb', 'combine', 'convex', 'mix', 'oxen', 'buzz', 'vex', 'cave', 'become', 'number', 'climb', 'zebra', 'crumb', 'nimble', 'venom', 'mob', 'cab', 'van', 'ban', 'cinema', 'maximum', 'zombie', 'bronze', 'vacancy', 'mechanic', 'nebula', 'carbon,', 'minimum.', 'blank,', 'next.'],
  },
  {
    slug: 'same-finger',
    title: 'Same-finger pairs',
    short: 'ed, ce, un, my, br, nu: the letter pairs that most often show up in slow-pair reports.',
    description: 'A typing drill targeting same-finger letter pairs such as ed, ce, un, my and br, the transitions that most often slow typists down.',
    level: 'Intermediate',
    keys: 'Common same-finger bigrams',
    target: 'An even rhythm: no audible stall inside words',
    body: `
When one finger has to press two keys in a row, it can't get ready for the second key while it is still pressing the first. That is why pairs like **ed**, **ce**, **un** and **my** so often top the slow-pairs list in the TypeBlitz heatmap. This drill packs those pairs into real words.

## How to do it

- Aim for evenness, not speed. Listen to your typing. You want tap-tap-tap, not tap-tap……tap.
- Let the finger travel in one smooth arc between the two keys rather than lifting high.

## What to watch for

The temptation is to let a neighbouring finger "help", for example typing the C in *ce* with the index finger. That feels faster now and creates a hard-to-fix habit later. See [How to read your heatmap](/guides/reading-your-heatmap) for the background.
`,
    words: ['edge', 'needed', 'credit', 'wedding', 'medal', 'under', 'fun', 'cedar', 'ice', 'myth', 'bright', 'brown', 'number', 'decide', 'hunt', 'nuance', 'menu', 'sunny', 'unique', 'decent', 'piece', 'twice', 'brief', 'library', 'my', 'many', 'tummy', 'ceremony', 'educated', 'deduce', 'lunch', 'nuts', 'brunch', 'debut', 'grumpy'],
  },
  {
    slug: 'one-hand-words',
    title: 'One-handed words',
    short: 'Words typed entirely by one hand: stewardess, minimum, afterwards, opinion. A test of finger independence.',
    description: 'A typing drill using words typed entirely with one hand, such as stewardess and opinion, to train finger independence and rhythm.',
    level: 'Advanced',
    keys: 'Left-hand-only and right-hand-only words',
    target: 'Accuracy above 95% while keeping the idle hand relaxed',
    body: `
Normal English alternates hands a lot, which gives each hand a moment to prepare. Words like *stewardess*, *afterwards* and *reverberated* are typed entirely with the left hand on QWERTY; *opinion*, *million* and *lollipop* with the right. With no help from the other hand, these words expose any finger that is out of position or slow to respond.

## How to do it

- Keep the idle hand resting lightly on home. Don't let it tense up.
- Expect your speed to dip. These words are hard for everyone.
- Notice which fingers stumble. That is useful information for your other practice.

## What to watch for

Long left-hand words strain the left little and ring fingers. If you feel tension in your forearm, stop for a minute and shake your hands out.
`,
    words: ['stewardess', 'afterwards', 'reverberated', 'sweaters', 'desserts', 'cards', 'water', 'great', 'beat', 'tree', 'were', 'after', 'best', 'fast', 'gave', 'started', 'opinion', 'million', 'lollipop', 'pumpkin', 'union', 'monopoly', 'kimono', 'hymn', 'puppy', 'only', 'look', 'pool', 'onion', 'minimum', 'nylon', 'hulk'],
  },
  {
    slug: 'look-ahead',
    title: 'Reading ahead',
    short: 'Longer words in a steady stream, for typists whose speed stalls at the start of each new word.',
    description: 'A typing drill that trains you to read one or two words ahead of the caret, the habit that separates fluent typists from word-by-word typists.',
    level: 'Intermediate',
    keys: 'Fluency and reading habits',
    target: 'Consistency score of 75% or higher',
    body: `
If your accuracy is good but your speed is stuck, the problem is often your eyes rather than your fingers. Word-by-word typists read a word, type it, then read the next one, so there is a small pause at every word boundary. Fluent typists read a word or two ahead, so the next word is already planned when their fingers get there.

## How to do it

- While typing a word, deliberately move your eyes to the **next** word.
- It will feel like you are not paying attention to what you are typing. Trust your fingers.
- Use 60-second runs. Short runs are over before the habit kicks in.

## What to watch for

Check the **consistency** score after each run. It goes up as the gaps between words shrink, often before your WPM moves. [What WPM really measures](/guides/what-wpm-really-measures) explains how consistency is worked out.
`,
    words: ['although', 'everything', 'wonderful', 'beneath', 'thousand', 'question', 'remember', 'together', 'character', 'situation', 'important', 'something', 'different', 'children', 'following', 'without', 'between', 'continue', 'possible', 'national', 'whatever', 'mountain', 'language', 'probably', 'everyone', 'interest', 'community', 'yesterday', 'business', 'listening', 'brightness', 'carefully'],
  },
  {
    slug: 'code-symbols',
    title: 'Programmer symbols',
    short: 'Brackets, operators, quotes and underscores as they really appear in code.',
    description: 'A symbol typing drill for programmers: brackets, arrow functions, comparison operators, quotes, underscores and semicolons in realistic code fragments.',
    level: 'Advanced',
    keys: '( ) [ ] { } = > < ! & | ; : _ \' "',
    target: '95%+ accuracy using the opposite-hand Shift',
    body: `
Code uses the edges of the keyboard far more than prose does. This drill uses short fragments you would actually type, such as \`fn();\`, \`=>\`, \`!==\` and \`user_id\`, so you practise realistic combinations rather than random symbols.

## How to do it

- Hold Shift with the **opposite** hand from the symbol key. For \`(\` (right hand), use left Shift.
- Treat each fragment as one motion. Read it fully, then type it.
- Expect a low WPM. Compare this drill only with itself.

## What to watch for

Brackets and braces are right-little-finger work on a US layout. If your heatmap shows that finger with a lot of errors, slow down here first. For more context, read [Typing code is a different sport](/guides/typing-for-programmers).
`,
    words: ['fn();', '=>', '!==', '===', '&&', '||', 'user_id', 'a[0]', '{}', '[];', 'x++;', 'i<n;', '>=', '<=', "'id'", '"name":', 'if(ok)', '{key:', 'value},', 'arr.map(x', '=>', 'x*2);', 'max_len', '#include', '@param', '$var', '100%', '::', '->', 'obj?.key', 'a!=b', '(a,b)'],
  },
  {
    slug: 'numbers-and-dates',
    title: 'Numbers, times and dates',
    short: 'Years, prices, times and decimals, for anyone who types figures for work.',
    description: 'A number-row typing drill with years, times, decimals and percentages. Practise the number row without switching to a number pad.',
    level: 'Intermediate',
    keys: '1 2 3 4 5 6 7 8 9 0 . : , %',
    target: '96%+ accuracy without looking at the number row',
    body: `
The number row is the furthest reach on the keyboard, and many touch typists still look at it. If you type invoices, timetables, spreadsheets or code, building this reach properly saves a lot of glancing.

## How to do it

- Each number belongs to the finger directly below it in the top row: **1** is the left little finger, **5** is the left index, **6** is usually the right index.
- Reach up from home, press, and return. Don't hover over the number row.
- Read the whole figure first. "1,024" is easier as one chunk than as five characters.

## What to watch for

5 and 6 are the most commonly confused keys. Their finger assignments vary between typists, so pick one assignment and stick to it.
`,
    words: ['2026', '1080', '42', '365', '7.5', '3.14', '1999', '60', '404', '255', '0.25', '12:30', '99%', '512', '1,024', '18:45', '2.0', '31', '7,500', '08:00', '64', '15%', '1984', '6.02', '250', '3:15', '47', '1,200', '0.5', '90'],
  },
];

export function getDrill(slug: string | null | undefined) {
  return slug ? DRILLS.find((d) => d.slug === slug) : undefined;
}

export function generateDrillWords(drill: Drill, count: number): string[] {
  const out: string[] = [];
  let last = '';
  for (let i = 0; i < count; i++) {
    let w = drill.words[Math.floor(Math.random() * drill.words.length)];
    if (w === last && drill.words.length > 1) w = drill.words[(drill.words.indexOf(w) + 1) % drill.words.length];
    out.push(w);
    last = w;
  }
  return out;
}

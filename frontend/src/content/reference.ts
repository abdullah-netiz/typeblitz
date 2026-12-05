export interface GlossaryTerm {
  term: string;
  def: string;
  see?: string; // internal link
}

export const GLOSSARY: GlossaryTerm[] = [
  { term: 'Accuracy', def: 'Correct keystrokes divided by all keystrokes, as a percentage. On TypeBlitz a mistake still counts even if you fix it with Backspace.', see: '/guides/what-wpm-really-measures' },
  { term: 'Actuation point', def: 'How far a key has to travel before the keyboard registers the press. On many mechanical switches it is around 2 mm, roughly halfway down.', see: '/guides/keyboard-switches-explained' },
  { term: 'Bigram', def: 'A pair of characters typed one after the other, such as "th" or "ed". Typing speed varies a lot from one bigram to another, which is why TypeBlitz reports your slowest pairs.', see: '/guides/reading-your-heatmap' },
  { term: 'Bottoming out', def: 'Pressing a key all the way to the end of its travel. It is louder and can be more tiring than releasing the key once it has actuated.' },
  { term: 'Burst speed', def: 'Your speed over a very short stretch, often a single word. Burst speed is usually much higher than sustained speed and shows your finger-speed ceiling.' },
  { term: 'Clicky switch', def: 'A mechanical switch with a tactile bump and an audible click when it actuates.', see: '/guides/keyboard-switches-explained' },
  { term: 'Coefficient of variation', def: 'The standard deviation of a set of values divided by their average. TypeBlitz uses it on your per-second speeds to produce the consistency score.' },
  { term: 'Colemak', def: 'An alternative keyboard layout released in 2006 that moves 17 keys from QWERTY and keeps common shortcuts like copy and paste in place.', see: '/guides/keyboard-layouts-qwerty-dvorak-colemak' },
  { term: 'Consistency', def: 'How steady your pace was during a test, from 0 to 100%. It is 100% minus the coefficient of variation of your per-second speed.', see: '/guides/what-wpm-really-measures' },
  { term: 'Dvorak', def: 'The Dvorak Simplified Keyboard, patented in 1936 by August Dvorak and William Dealey. Vowels sit on the left home row and common consonants on the right.', see: '/guides/keyboard-layouts-qwerty-dvorak-colemak' },
  { term: 'Hand alternation', def: 'Switching between hands from one keystroke to the next. Alternation lets one hand get ready while the other types, which is part of why some words feel easier than others.' },
  { term: 'Home row', def: 'The middle row of letter keys. In touch typing the fingers rest on A S D F and J K L ; and return there after every reach.', see: '/drills/home-row' },
  { term: 'Hunt and peck', def: 'Typing by looking at the keyboard and pressing keys with whichever fingers are convenient, usually only two to four.' },
  { term: 'Key rollover', def: 'How many keys a keyboard can register at once. N-key rollover (NKRO) means every key is detected even when many are held together.' },
  { term: 'Linear switch', def: 'A mechanical switch that moves straight down with no bump or click.', see: '/guides/keyboard-switches-explained' },
  { term: 'Net WPM', def: 'Typing speed after errors are subtracted: (characters typed − errors) ÷ 5 ÷ minutes. This is the main number on the TypeBlitz results screen.', see: '/tools/wpm-calculator' },
  { term: 'Plateau', def: 'A stretch of practice where speed stops improving. It usually comes from accuracy, hesitation or reading habits rather than finger speed.', see: '/guides/accuracy-before-speed' },
  { term: 'QWERTY', def: 'The standard English keyboard layout, named after the first six letters of the top row. It grew out of 1870s typewriter design.', see: '/guides/keyboard-layouts-qwerty-dvorak-colemak' },
  { term: 'Raw WPM', def: 'Typing speed counting every keystroke, right or wrong: characters typed ÷ 5 ÷ minutes.', see: '/guides/what-wpm-really-measures' },
  { term: 'Same-finger bigram', def: 'A letter pair typed twice in a row by the same finger, such as "ed" or "un" on QWERTY. These are among the slowest transitions for most typists.', see: '/drills/same-finger' },
  { term: 'Sudden Death', def: 'A TypeBlitz test option where a single wrong key, or any Backspace, ends the test immediately.' },
  { term: 'Tactile switch', def: 'A mechanical switch with a small bump partway through the press, roughly where it actuates.', see: '/guides/keyboard-switches-explained' },
  { term: 'Tenkeyless (TKL)', def: 'A keyboard without the number pad. It keeps the mouse closer to your body, which many people find more comfortable.', see: '/guides/typing-ergonomics-desk-setup' },
  { term: 'Touch typing', def: 'Typing without looking at the keyboard, with each key assigned to a particular finger.', see: '/guides/learn-touch-typing-as-an-adult' },
  { term: 'Word (in WPM)', def: 'A standardised unit of five characters, including spaces. It makes scores comparable regardless of word length.' },
  { term: 'Zen mode', def: 'A TypeBlitz mode with no timer. You type until you choose to stop with Shift + Enter.' },
];

export interface FaqItem { q: string; a: string }

export const FAQ: FaqItem[] = [
  { q: 'Is TypeBlitz free?', a: 'Yes. Every test, mode, theme, sound profile, drill and guide is free. The site is supported by advertising on its article pages and by optional support through Patreon.' },
  { q: 'Do I need an account?', a: 'No. You can take unlimited tests without signing in, and your personal bests are stored in your browser. An account is only needed if you want your results saved to your profile and shown on the global leaderboard.' },
  { q: 'How is WPM calculated?', a: 'Every five characters, including spaces, count as one word. Net WPM is (characters typed − errors) ÷ 5 ÷ minutes. Raw WPM is the same without subtracting errors. The guide [What WPM really measures](/guides/what-wpm-really-measures) shows worked examples, and the [WPM calculator](/tools/wpm-calculator) lets you try your own numbers.' },
  { q: 'Why did my accuracy go down even though I fixed my mistakes?', a: 'Because every wrong keystroke is counted when you make it. Correcting a mistake with Backspace fixes the text but not the record. This rewards typing it right the first time, which is also what makes you faster in real writing.' },
  { q: 'What is a good typing speed?', a: 'Commonly quoted figures put the average adult at around 40 WPM. For most office work, 50–70 WPM with high accuracy is comfortable, and 80+ is fast. Accuracy and consistency matter more than the headline number. Our [benchmarks table](/tools/wpm-calculator#benchmarks) gives more detail.' },
  { q: 'What does the consistency score mean?', a: 'It measures how steady your pace was. TypeBlitz splits the test into one-second slices, works out a speed for each, and compares how much they vary. Even, rhythmic typing scores high; bursts followed by pauses score low.' },
  { q: 'Why is my score so much lower in the code modes?', a: 'Code uses many more symbols, brackets and Shift combinations than prose, and those keys are further from the home row. A drop of 30–40% from your plain-words speed is normal at first. Compare code runs only with other code runs.' },
  { q: 'Does TypeBlitz work with Dvorak, Colemak or other layouts?', a: 'Yes. The test checks the characters you produce, not which physical keys you press, so any layout your operating system supports will work. The finger breakdown in the heatmap assumes standard QWERTY finger assignments.' },
  { q: 'Can I use TypeBlitz on a phone?', a: 'You can open it on a phone, but the test is designed for physical keyboards. On-screen keyboards, autocorrect and predictive text make the results hard to compare with keyboard typing.' },
  { q: 'Why does the leaderboard sometimes take a while to load?', a: 'The results server runs on a host that goes to sleep when it is idle. The first request after a quiet period wakes it up, which can take a short while. The page shows a notice while that happens.' },
  { q: 'How do I reset or restart a test?', a: 'Press Tab at any time. In Zen mode, press Shift + Enter to finish the session and see your results.' },
  { q: 'How do I delete my data?', a: 'Local data (preferences and personal bests) can be cleared through your browser settings. For account data, email the address on the [contact page](/contact) and we will help.' },
];

export interface Benchmark { range: string; label: string; note: string }

export const BENCHMARKS: Benchmark[] = [
  { range: 'Under 25', label: 'Getting started', note: 'Typical when learning touch typing or using two fingers. Focus entirely on accuracy and not looking down.' },
  { range: '25–40', label: 'Developing', note: 'Comfortable for casual use. Most people who type a little every day sit around here.' },
  { range: '40–55', label: 'Solid', note: 'Around and above the figure commonly quoted as an adult average. Fine for most jobs.' },
  { range: '55–75', label: 'Proficient', note: 'Typing stops being a bottleneck for most writing and office work.' },
  { range: '75–100', label: 'Fast', note: 'Usually means confident touch typing with good accuracy and reading ahead.' },
  { range: '100–130', label: 'Very fast', note: 'Takes sustained deliberate practice. Accuracy and consistency become the main limits.' },
  { range: '130+', label: 'Exceptional', note: 'A small group of dedicated typists reach this on standard tests.' },
];

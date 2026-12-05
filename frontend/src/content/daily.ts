import { COMMON_WORDS } from '../utils/wordGenerator';

/** Same passage for everyone on the same UTC day. */
export function utcToday() {
  return new Date().toISOString().slice(0, 10);
}

function seeded(seedText: string) {
  let h = 1779033703 ^ seedText.length;
  for (let i = 0; i < seedText.length; i++) {
    h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dailyPassage(date: string): string[] {
  const rand = seeded(`typeblitz-daily-${date}`);
  const pool = COMMON_WORDS.filter((w) => w !== 'I');
  const out: string[] = [];
  let sentenceStart = true;
  for (let i = 0; i < 40; i++) {
    let w = pool[Math.floor(rand() * pool.length)];
    if (sentenceStart) w = w[0].toUpperCase() + w.slice(1);
    sentenceStart = false;
    const r = rand();
    if (i === 39 || r < 0.08) { w += '.'; sentenceStart = true; }
    else if (r < 0.16) w += ',';
    out.push(w);
  }
  return out;
}

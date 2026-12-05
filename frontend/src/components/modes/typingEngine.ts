import { useCallback, useEffect, useRef, useState } from 'react';
import { calculateWPM } from '../../utils/wpmCalculator';
import { soundEngine } from '../../audio/soundEngine';

/**
 * A compact typing engine shared by the race, daily challenge and custom-text
 * modes. Scoring matches the main test: every keystroke counts toward raw
 * speed, every wrong keystroke (and every word submitted wrong) is an error.
 */

export interface TypingResult {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  timeMs: number;
  chars: number;
  errors: number;
}

interface EngineOptions {
  active: boolean;
  onProgress?: (doneChars: number) => void;
  onFinish?: (r: TypingResult) => void;
}

export function useTypingEngine(words: string[], { active, onProgress, onFinish }: EngineOptions) {
  const [index, setIndex] = useState(0);
  const [current, setCurrent] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [errors, setErrors] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [result, setResult] = useState<TypingResult | null>(null);
  const [liveWpm, setLiveWpm] = useState(0);

  const cbRef = useRef({ onProgress, onFinish });
  useEffect(() => { cbRef.current = { onProgress, onFinish }; });

  const reset = useCallback(() => {
    setIndex(0); setCurrent(''); setHistory([]); setErrors(0); setStartedAt(null); setResult(null); setLiveWpm(0);
  }, []);

  // New passage → fresh state (adjusted during render, not in an effect)
  const wordsKey = words.join(' ');
  const [seenKey, setSeenKey] = useState(wordsKey);
  if (seenKey !== wordsKey) {
    setSeenKey(wordsKey);
    setIndex(0); setCurrent(''); setHistory([]); setErrors(0); setStartedAt(null); setResult(null); setLiveWpm(0);
  }

  const offsetOf = useCallback((i: number) => {
    let n = 0;
    for (let k = 0; k < i; k++) n += words[k].length + 1;
    return n;
  }, [words]);

  const finish = useCallback((hist: string[], errs: number, start: number) => {
    const end = Date.now();
    const typed = hist.reduce((a, w) => a + w.length + 1, 0) - 1;
    const s = calculateWPM(Math.max(typed, 0), errs, start, end);
    const r = { ...s, timeMs: end - start, chars: typed, errors: errs };
    setResult(r);
    cbRef.current.onProgress?.(offsetOf(words.length));
    cbRef.current.onFinish?.(r);
  }, [offsetOf, words.length]);

  useEffect(() => {
    if (!active || result || words.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1 && e.key !== 'Backspace') return;
      e.preventDefault();

      const start = startedAt ?? Date.now();
      if (startedAt === null) setStartedAt(start);
      const target = words[index] ?? '';

      if (e.key === 'Backspace') {
        soundEngine.playKey('Backspace', false);
        setCurrent((c) => c.slice(0, -1));
        return;
      }

      if (e.key === ' ') {
        if (!current) return;
        const wrong = current !== target;
        soundEngine.playKey(' ', wrong);
        const errs = errors + (wrong ? 1 : 0);
        if (wrong) setErrors(errs);
        const hist = [...history, current];
        setHistory(hist);
        setCurrent('');
        if (index + 1 >= words.length) {
          finish(hist, errs, start);
        } else {
          setIndex(index + 1);
          cbRef.current.onProgress?.(offsetOf(index + 1));
        }
        return;
      }

      if (current.length >= target.length + 8) return;
      const next = current + e.key;
      const wrong = e.key !== target[current.length];
      soundEngine.playKey(e.key, wrong);
      const errs = errors + (wrong ? 1 : 0);
      if (wrong) setErrors(errs);
      setCurrent(next);

      // Correct prefix of the current word counts as progress
      if (target.startsWith(next)) cbRef.current.onProgress?.(offsetOf(index) + next.length);

      // Last word typed exactly → finish without needing a space
      if (index === words.length - 1 && next === target) finish([...history, next], errs, start);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, result, words, index, current, history, errors, startedAt, finish, offsetOf]);

  // Live WPM while typing
  useEffect(() => {
    if (!startedAt || result) return;
    const t = setInterval(() => {
      const typed = history.reduce((a, w) => a + w.length + 1, 0) + current.length;
      setLiveWpm(calculateWPM(typed, errors, startedAt, Date.now()).wpm);
    }, 400);
    return () => clearInterval(t);
  }, [startedAt, result, history, current, errors]);

  return { index, current, history, errors, startedAt, result, liveWpm, reset };
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { COMMON_WORDS } from '../../utils/wordGenerator';
import { soundEngine } from '../../audio/soundEngine';

interface Drop { id: number; word: string; x: number; y: number; speed: number }
type Phase = 'ready' | 'playing' | 'over';

interface View {
  drops: Drop[];
  buffer: string;
  bad: boolean;
  targetId: number | null;
  score: number;
  level: number;
  cleared: number;
  lives: number;
  wpm: number;
  flashing: boolean;
}

const EMPTY_VIEW: View = { drops: [], buffer: '', bad: false, targetId: null, score: 0, level: 1, cleared: 0, lives: 3, wpm: 0, flashing: false };

const FIELD_H = 420;
const LIVES = 3;
const BEST_KEY = 'typeblitz_wordrain_best';

const POOL = COMMON_WORDS.filter((w) => w !== 'I');

function pickWord(level: number, avoid: Set<string>) {
  const minLen = level < 3 ? 2 : level < 6 ? 3 : 4;
  const maxLen = level < 3 ? 5 : level < 6 ? 7 : 10;
  for (let tries = 0; tries < 40; tries++) {
    const w = POOL[Math.floor(Math.random() * POOL.length)];
    if (w.length >= minLen && w.length <= maxLen && !avoid.has(w[0])) return w;
  }
  return POOL[Math.floor(Math.random() * POOL.length)];
}

export default function WordRainGame() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [view, setView] = useState<View>(EMPTY_VIEW);
  const [best, setBest] = useState(() => {
    if (typeof window === 'undefined') return 0;
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
  });

  const drops = useRef<Drop[]>([]);
  const buffer = useRef('');
  const bufferBad = useRef(false);
  const stats = useRef({ score: 0, cleared: 0, lives: LIVES, level: 1, chars: 0, startedAt: 0, flash: 0 });
  const lastSpawn = useRef(0);
  const lastTime = useRef(0);
  const nextId = useRef(1);
  const raf = useRef(0);
  const fieldRef = useRef<HTMLDivElement>(null);

  // Copy the simulation (kept in refs for speed) into state for rendering
  const publish = useCallback(() => {
    const s = stats.current;
    const t = performance.now();
    const minutes = Math.max(1 / 60, (t - s.startedAt) / 60000);
    const target = buffer.current
      ? drops.current.filter((d) => d.word.startsWith(buffer.current)).sort((a, b) => b.y - a.y)[0]
      : undefined;
    setView({
      drops: drops.current.map((d) => ({ ...d })),
      buffer: buffer.current,
      bad: bufferBad.current,
      targetId: target?.id ?? null,
      score: s.score,
      level: s.level,
      cleared: s.cleared,
      lives: s.lives,
      wpm: Math.round(s.chars / 5 / minutes),
      flashing: t - s.flash < 260,
    });
  }, []);

  const start = useCallback(() => {
    drops.current = [];
    buffer.current = '';
    bufferBad.current = false;
    stats.current = { score: 0, cleared: 0, lives: LIVES, level: 1, chars: 0, startedAt: performance.now(), flash: 0 };
    lastSpawn.current = 0;
    lastTime.current = performance.now();
    publish();
    setPhase('playing');
  }, [publish]);

  const end = useCallback(() => {
    publish();
    setPhase('over');
    const s = stats.current.score;
    setBest((b) => {
      const nb = Math.max(b, s);
      try { localStorage.setItem(BEST_KEY, String(nb)); } catch { /* ignore */ }
      return nb;
    });
  }, [publish]);

  // Game loop
  useEffect(() => {
    if (phase !== 'playing') return;
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - lastTime.current) / 1000);
      lastTime.current = t;
      const s = stats.current;
      const width = fieldRef.current?.clientWidth ?? 700;

      const spawnEvery = Math.max(0.75, 2.1 - s.level * 0.16);
      if (t - lastSpawn.current > spawnEvery * 1000 || drops.current.length === 0) {
        lastSpawn.current = t;
        const firsts = new Set(drops.current.map((d) => d.word[0]));
        const word = pickWord(s.level, firsts);
        const charW = 11;
        drops.current.push({
          id: nextId.current++,
          word,
          x: 12 + Math.random() * Math.max(10, width - word.length * charW - 40),
          y: -24,
          speed: 26 + s.level * 7 + Math.random() * 10,
        });
      }

      for (const d of drops.current) d.y += d.speed * dt;
      const landed = drops.current.filter((d) => d.y > FIELD_H - 58);
      if (landed.length) {
        drops.current = drops.current.filter((d) => d.y <= FIELD_H - 58);
        s.lives -= landed.length;
        s.flash = t;
        if (landed.some((d) => buffer.current && d.word.startsWith(buffer.current))) buffer.current = '';
        soundEngine.playKey(' ', true);
        if (s.lives <= 0) { end(); return; }
      }
      publish();
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    const onVis = () => { if (document.hidden) cancelAnimationFrame(raf.current); else { lastTime.current = performance.now(); raf.current = requestAnimationFrame(loop); } };
    document.addEventListener('visibilitychange', onVis);
    return () => { cancelAnimationFrame(raf.current); document.removeEventListener('visibilitychange', onVis); };
  }, [phase, end, publish]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (phase !== 'playing') {
        if (e.key === 'Enter') { e.preventDefault(); start(); }
        return;
      }
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); buffer.current = ''; bufferBad.current = false; return; }
      if (e.key === 'Backspace') { e.preventDefault(); buffer.current = buffer.current.slice(0, -1); bufferBad.current = !drops.current.some((d) => d.word.startsWith(buffer.current)); return; }
      if (e.key.length !== 1) return;
      e.preventDefault();

      const next = buffer.current + e.key.toLowerCase();
      const matches = drops.current.filter((d) => d.word.startsWith(next)).sort((a, b) => b.y - a.y);
      soundEngine.playKey(e.key, matches.length === 0);
      buffer.current = next;
      bufferBad.current = matches.length === 0;
      const hit = matches.find((d) => d.word === next);
      if (hit) {
        const s = stats.current;
        drops.current = drops.current.filter((d) => d.id !== hit.id);
        s.cleared += 1;
        s.chars += hit.word.length + 1;
        s.score += hit.word.length * 10 * s.level;
        if (s.cleared % 8 === 0) s.level += 1;
        buffer.current = '';
        bufferBad.current = false;
      }
      publish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, start, publish]);

  const v = view;

  return (
    <div className="mode-tool rain">
      <div className="rain-hud">
        <span><small>score</small>{v.score}</span>
        <span><small>level</small>{v.level}</span>
        <span><small>cleared</small>{v.cleared}</span>
        <span><small>wpm</small>{v.wpm}</span>
        <span className="rain-lives" aria-label={`${Math.max(0, v.lives)} lives left`}>
          {Array.from({ length: LIVES }).map((_, i) => <i key={i} className={i < v.lives ? 'on' : ''} />)}
        </span>
        <span><small>best</small>{best}</span>
      </div>

      <div className={`rain-field ${phase === 'playing' && v.flashing ? 'rain-hit' : ''}`} ref={fieldRef} style={{ height: FIELD_H }}>
        {phase === 'playing' && v.drops.map((d) => {
          const isTarget = v.targetId === d.id;
          const typed = isTarget ? v.buffer.length : 0;
          const danger = d.y > FIELD_H * 0.62;
          return (
            <span key={d.id} className={`rain-drop ${isTarget ? 'is-target' : ''} ${danger ? 'is-danger' : ''}`} style={{ transform: `translate(${d.x}px, ${d.y}px)` }}>
              <b>{d.word.slice(0, typed)}</b>{d.word.slice(typed)}
            </span>
          );
        })}

        {phase !== 'playing' && (
          <div className="rain-panel">
            {phase === 'ready' ? (
              <>
                <p className="rain-title">Word Rain</p>
                <p>Words fall from the top. Type one to clear it; no need to press space. Let three reach the ground and the round is over.</p>
              </>
            ) : (
              <>
                <p className="rain-title">Round over</p>
                <p>{v.score} points · {v.cleared} words · level {v.level} · {v.wpm} WPM{v.score >= best && v.score > 0 ? ' · new best!' : ''}</p>
              </>
            )}
            <button className="race-start" onClick={start}>{phase === 'ready' ? 'Start' : 'Play again'} <kbd>Enter</kbd></button>
          </div>
        )}

        <div className="rain-ground" />
        {phase === 'playing' && (
          <div className={`rain-buffer ${v.bad ? 'is-bad' : ''}`}>
            {v.buffer || <span className="rain-buffer-hint">type a word… (space clears)</span>}
          </div>
        )}
      </div>
    </div>
  );
}

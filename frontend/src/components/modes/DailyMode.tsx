import { useCallback, useEffect, useMemo, useState } from 'react';
import { TypingBox } from './TypingBox';
import { useTypingEngine, type TypingResult } from './typingEngine';
import { utcToday, dailyPassage } from '../../content/daily';
import { API_URL, useAuthSnapshot } from '../../authStore';
import Link from '../content/Link';

interface DailyRow { rank: number; displayName: string; wpm: number; accuracy: number; attempts: number }
interface LocalDaily { best: number; acc: number; attempts: number }

function readLocal(date: string): LocalDaily | null {
  try { return JSON.parse(localStorage.getItem(`typeblitz_daily_${date}`) || 'null'); } catch { return null; }
}

function readStreak(today: string) {
  try {
    const days: string[] = JSON.parse(localStorage.getItem('typeblitz_daily_days') || '[]');
    const set = new Set(days);
    let streak = 0;
    const d = new Date(`${today}T00:00:00Z`);
    if (!set.has(today)) d.setUTCDate(d.getUTCDate() - 1);
    while (set.has(d.toISOString().slice(0, 10))) { streak++; d.setUTCDate(d.getUTCDate() - 1); }
    return streak;
  } catch { return 0; }
}

function untilMidnightUtc(nowMs: number) {
  const next = new Date(nowMs);
  next.setUTCHours(24, 0, 0, 0);
  const s = Math.max(0, Math.floor((next.getTime() - nowMs) / 1000));
  return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m`;
}

export default function DailyMode() {
  const auth = useAuthSnapshot();
  const [date] = useState(utcToday);
  const words = useMemo(() => dailyPassage(date), [date]);
  const [local, setLocal] = useState<LocalDaily | null>(() => (typeof window === 'undefined' ? null : readLocal(date)));
  const [streak, setStreak] = useState(() => (typeof window === 'undefined' ? 0 : readStreak(date)));
  const [rows, setRows] = useState<DailyRow[] | null>(null);
  const [boardError, setBoardError] = useState(API_URL ? '' : 'Leaderboard unavailable in this build.');
  const [saveNote, setSaveNote] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadBoard = useCallback(() => {
    if (!API_URL) return;
    fetch(`${API_URL}/api/daily/${date}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('bad status'))))
      .then((d: DailyRow[]) => { setRows(d); setBoardError(''); })
      .catch(() => setBoardError('Could not load today\'s leaderboard. The server may be waking up.'));
  }, [date]);

  useEffect(() => { loadBoard(); }, [loadBoard]);
  useEffect(() => { const t = setInterval(() => setNowMs(Date.now()), 30000); return () => clearInterval(t); }, []);

  const onFinish = useCallback(async (r: TypingResult) => {
    // Local record and streak
    const prev = readLocal(date);
    const next: LocalDaily = {
      best: Math.max(prev?.best ?? 0, r.wpm),
      acc: r.wpm >= (prev?.best ?? 0) ? r.accuracy : prev?.acc ?? r.accuracy,
      attempts: (prev?.attempts ?? 0) + 1,
    };
    try {
      localStorage.setItem(`typeblitz_daily_${date}`, JSON.stringify(next));
      const days: string[] = JSON.parse(localStorage.getItem('typeblitz_daily_days') || '[]');
      if (!days.includes(date)) localStorage.setItem('typeblitz_daily_days', JSON.stringify([...days, date].slice(-400)));
    } catch { /* ignore */ }
    setLocal(next);
    setStreak(readStreak(date));

    if (!auth) { setSaveNote('Sign in to put your score on the daily board.'); return; }
    if (r.wpm <= 0) return;
    setSaveNote('Saving…');
    try {
      const token = await auth.getToken();
      const res = await fetch(`${API_URL}/api/daily`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ date, wpm: r.wpm, accuracy: r.accuracy }),
      });
      setSaveNote(res.ok ? 'Saved to today\'s board.' : 'Could not save this run.');
      if (res.ok) loadBoard();
    } catch {
      setSaveNote('Could not reach the server to save this run.');
    }
  }, [auth, date, loadBoard]);

  const engine = useTypingEngine(words, { active: true, onFinish });
  const pretty = new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

  return (
    <div className="mode-tool daily">
      <div className="daily-strip">
        <div><span className="daily-k">Challenge</span><span className="daily-v">{pretty}</span></div>
        <div><span className="daily-k">Your best today</span><span className="daily-v">{local ? `${local.best} WPM` : '·'}</span></div>
        <div><span className="daily-k">Streak</span><span className="daily-v">{streak} {streak === 1 ? 'day' : 'days'}</span></div>
        <div><span className="daily-k">Next passage in</span><span className="daily-v">{untilMidnightUtc(nowMs)}</span></div>
      </div>

      <TypingBox words={words} engine={engine} />

      {!engine.result && (
        <p className="race-hint">{engine.startedAt ? `${engine.liveWpm} WPM` : 'Start typing whenever you are ready. The clock starts on your first key.'}</p>
      )}

      {engine.result && (
        <>
          <div className="race-result">
            <div><span>{engine.result.wpm}</span><small>WPM</small></div>
            <div><span>{engine.result.accuracy}%</span><small>accuracy</small></div>
            <div><span>{(engine.result.timeMs / 1000).toFixed(1)}s</span><small>time</small></div>
          </div>
          <p className="race-hint">
            {saveNote} <button className="race-link-btn" onClick={engine.reset}>Try again</button>
          </p>
        </>
      )}

      <section className="daily-board">
        <h2 className="home-h2">Today's board</h2>
        {boardError && <p className="race-hint">{boardError}</p>}
        {!boardError && rows === null && <p className="race-hint">Loading…</p>}
        {rows && rows.length === 0 && <p className="race-hint">Nobody has set a score yet today. Be the first.</p>}
        {rows && rows.length > 0 && (
          <ol className="daily-rows">
            {rows.map((r) => (
              <li key={r.rank}>
                <span className="ledger-num">{String(r.rank).padStart(2, '0')}</span>
                <span className="daily-name">{r.displayName}</span>
                <span className="daily-wpm">{r.wpm} WPM</span>
                <span className="daily-acc">{r.accuracy}%</span>
              </li>
            ))}
          </ol>
        )}
        {!auth && <p className="race-hint"><Link href="/account">Sign in</Link> to appear on the board. You can still play without an account.</p>}
      </section>
    </div>
  );
}

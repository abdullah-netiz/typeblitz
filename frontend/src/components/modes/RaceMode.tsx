import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TypingBox } from './TypingBox';
import { useTypingEngine } from './typingEngine';
import { API_URL, useAuthSnapshot } from '../../authStore';

interface RacePlayer { id: string; name: string; bot: boolean; progress: number; wpm: number; accuracy: number; place: number | null; left: boolean }
interface RaceRoom { id: string; kind: 'quick' | 'private'; code: string | null; hostId: string | null; state: 'waiting' | 'countdown' | 'racing' | 'finished'; text: string; startAt: number | null; players: RacePlayer[] }

type Conn = 'idle' | 'connecting' | 'open' | 'closed';

const HANDLE_KEY = 'typeblitz_race_handle';

function defaultHandle() {
  try {
    const saved = localStorage.getItem(HANDLE_KEY);
    if (saved) return saved;
  } catch { /* ignore */ }
  return `typist-${Math.floor(1000 + Math.random() * 9000)}`;
}

function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export default function RaceMode() {
  const auth = useAuthSnapshot();
  const [typedName, setTypedName] = useState<string | null>(null);
  const [fallbackName] = useState(defaultHandle);
  // Signed-in players race under their display name unless they type another
  const name = typedName ?? (auth?.name ? auth.name.slice(0, 20) : fallbackName);
  const [conn, setConn] = useState<Conn>('idle');
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');
  const [room, setRoom] = useState<RaceRoom | null>(null);
  const [me, setMe] = useState('');
  // Pre-fill a room code from an invite link (?room=CODE)
  const [codeInput, setCodeInput] = useState(() =>
    typeof window === 'undefined' ? '' : (new URLSearchParams(window.location.search).get('room') ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5),
  );
  const [withBots, setWithBots] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const [offset, setOffset] = useState(0);
  const [copied, setCopied] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const pendingRef = useRef<object | null>(null);
  const lastSentRef = useRef(0);

  const send = useCallback((msg: object) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
  }, []);

  const connectThen = useCallback((first: object) => {
    try { localStorage.setItem(HANDLE_KEY, name); } catch { /* ignore */ }
    setError('');
    const existing = wsRef.current;
    if (existing && existing.readyState === WebSocket.OPEN) { existing.send(JSON.stringify(first)); return; }
    if (!API_URL) { setError('The race server address is not configured for this build.'); return; }

    pendingRef.current = first;
    setConn('connecting');
    setSlow(false);
    const slowTimer = setTimeout(() => setSlow(true), 2500);
    const ws = new WebSocket(`${API_URL.replace(/^http/, 'ws').replace(/\/$/, '')}/ws/race`);
    wsRef.current = ws;
    ws.onopen = () => {
      clearTimeout(slowTimer);
      setConn('open');
      if (pendingRef.current) ws.send(JSON.stringify(pendingRef.current));
      pendingRef.current = null;
    };
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.t === 'you') setMe(msg.id);
      else if (msg.t === 'error') setError(msg.message);
      else if (msg.t === 'state') {
        setOffset(msg.now - Date.now());
        setRoom(msg.room);
      }
    };
    ws.onclose = () => {
      clearTimeout(slowTimer);
      setConn('closed');
      wsRef.current = null;
    };
    ws.onerror = () => setError('Could not reach the race server. It may be starting up; try again in a moment.');
  }, [name]);

  useEffect(() => () => { wsRef.current?.close(); }, []);

  // Clock for the countdown
  useEffect(() => {
    if (!room || (room.state !== 'countdown' && room.state !== 'racing')) return;
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, [room]);

  const roomText = room?.text ?? '';
  const words = useMemo(() => (roomText ? roomText.split(' ') : []), [roomText]);
  const mine = room?.players.find((p) => p.id === me);
  const racing = room?.state === 'racing' && !mine?.place;

  const engine = useTypingEngine(words, {
    active: Boolean(racing),
    onProgress: (p) => {
      const t = Date.now();
      if (t - lastSentRef.current > 120) {
        lastSentRef.current = t;
        send({ t: 'progress', p });
      }
    },
    onFinish: (r) => {
      send({ t: 'progress', p: room?.text.length ?? 0 });
      send({ t: 'finish', wpm: r.wpm, acc: r.accuracy });
    },
  });

  const serverNow = now + offset;
  const countdown = room?.state === 'countdown' && room.startAt ? Math.max(0, Math.ceil((room.startAt - serverNow) / 1000)) : null;
  const isHost = room?.hostId === me;

  const leave = () => {
    send({ t: 'leave' });
    setRoom(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    window.history.replaceState(null, '', url.pathname + url.search);
  };

  const inviteLink = room?.code ? `${window.location.origin}/multiplayer?room=${room.code}` : '';
  const copyInvite = async () => {
    try { await navigator.clipboard.writeText(inviteLink); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };

  /* ---------------- Lobby ---------------- */
  if (!room) {
    return (
      <div className="mode-tool race-lobby">
        <label className="race-name">
          <span>Race as</span>
          <input value={name} maxLength={20} onChange={(e) => setTypedName(e.target.value)} aria-label="Your race name" />
        </label>

        <div className="race-choices">
          <button className="race-choice" onClick={() => connectThen({ t: 'quick', name })} disabled={conn === 'connecting'}>
            <span className="race-choice-k">A</span>
            <span className="race-choice-title">Quick race</span>
            <span className="race-choice-sub">Join whoever is online now. If nobody shows up within a few seconds, practice bots fill the lanes.</span>
          </button>
          <button className="race-choice" onClick={() => connectThen({ t: 'create', name })} disabled={conn === 'connecting'}>
            <span className="race-choice-k">B</span>
            <span className="race-choice-title">Race friends</span>
            <span className="race-choice-sub">Open a private room and send the invite link. You decide when each race starts.</span>
          </button>
          <form
            className="race-choice race-join"
            onSubmit={(e) => { e.preventDefault(); if (codeInput.length === 5) connectThen({ t: 'join', code: codeInput, name }); }}
          >
            <span className="race-choice-k">C</span>
            <span className="race-choice-title">Have a code?</span>
            <span className="race-join-row">
              <input value={codeInput} onChange={(e) => setCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))} placeholder="ABCDE" aria-label="Room code" />
              <button type="submit" disabled={codeInput.length !== 5 || conn === 'connecting'}>Join</button>
            </span>
          </form>
        </div>

        {conn === 'connecting' && (
          <p className="race-status">
            <span className="race-pulse" /> Connecting to the race server{slow ? '. It sleeps when nobody is racing, so the first connection can take up to a minute.' : '…'}
          </p>
        )}
        {error && <p className="race-error">{error}</p>}
      </div>
    );
  }

  /* ---------------- Room ---------------- */
  const sorted = [...room.players].sort((a, b) => (a.place ?? 99) - (b.place ?? 99) || b.progress - a.progress);
  const len = room.text.length || 1;

  return (
    <div className="mode-tool race-room">
      <div className="race-topline">
        <span className="race-kind">{room.kind === 'quick' ? 'Quick race' : `Private room · ${room.code}`}</span>
        <span className="race-state">
          {room.state === 'waiting' && (room.kind === 'quick' ? 'Looking for opponents…' : isHost ? 'Waiting for you to start' : 'Waiting for the host to start')}
          {room.state === 'countdown' && `Starting in ${countdown}`}
          {room.state === 'racing' && (mine?.place ? `You finished ${ordinal(mine.place)}` : 'Go!')}
          {room.state === 'finished' && 'Race over'}
        </span>
        <button className="race-link-btn" onClick={leave}>leave</button>
      </div>

      {room.kind === 'private' && room.state === 'waiting' && (
        <div className="race-invite">
          <code>{inviteLink}</code>
          <button onClick={copyInvite}>{copied ? 'copied' : 'copy invite'}</button>
          {isHost && (
            <>
              <label className="race-bots"><input type="checkbox" checked={withBots} onChange={(e) => setWithBots(e.target.checked)} /> fill empty lanes with practice bots</label>
              <button className="race-start" onClick={() => send({ t: 'start', bots: withBots })}>Start race</button>
            </>
          )}
        </div>
      )}

      <ol className="race-track" aria-label="Race positions">
        {sorted.map((p) => {
          const pct = Math.min(100, (p.progress / len) * 100);
          return (
            <li key={p.id} className={`race-lane ${p.id === me ? 'is-me' : ''} ${p.left ? 'is-left' : ''}`}>
              <span className="race-lane-name">
                {p.place ? <b>{ordinal(p.place)}</b> : null}
                {p.name}{p.id === me ? ' (you)' : ''}{p.bot ? <em> bot</em> : null}{p.left ? <em> left</em> : null}
              </span>
              <span className="race-rail">
                <span className="race-fill" style={{ width: `${pct}%` }} />
                <span className="race-marker" style={{ left: `${pct}%` }} />
              </span>
              <span className="race-lane-wpm">{p.wpm ? `${p.wpm}` : '·'}</span>
            </li>
          );
        })}
      </ol>

      {room.state === 'countdown' && <div className="race-countdown" aria-live="assertive">{countdown}</div>}

      {(room.state === 'racing' || room.state === 'finished' || room.state === 'countdown') && words.length > 0 && (
        <>
          <TypingBox words={words} engine={engine} dim={room.state === 'countdown'} />
          <p className="race-hint">
            {room.state === 'countdown' ? 'Get your hands on the home row. The passage unlocks when the countdown ends.' : racing ? `${engine.liveWpm} WPM` : ''}
          </p>
        </>
      )}

      {(mine?.place || room.state === 'finished') && engine.result && (
        <div className="race-result">
          <div><span>{mine?.wpm || engine.result.wpm}</span><small>WPM from the start signal</small></div>
          <div><span>{engine.result.accuracy}%</span><small>accuracy</small></div>
          <div><span>{(engine.result.timeMs / 1000).toFixed(1)}s</span><small>typing time</small></div>
        </div>
      )}

      {room.state === 'finished' && (
        <div className="race-again">
          {room.kind === 'quick' && <button className="race-start" onClick={() => send({ t: 'quick', name })}>Race again</button>}
          {room.kind === 'private' && isHost && <button className="race-start" onClick={() => send({ t: 'start', bots: withBots })}>Rematch</button>}
          {room.kind === 'private' && !isHost && <span className="race-state">Waiting for the host to start a rematch…</span>}
        </div>
      )}

      {conn === 'closed' && <p className="race-error">Disconnected from the race server. <button className="race-link-btn" onClick={() => { setRoom(null); }}>Back to lobby</button></p>}
      {error && <p className="race-error">{error}</p>}
    </div>
  );
}

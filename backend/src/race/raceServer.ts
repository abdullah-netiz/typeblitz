/**
 * Live typing races over WebSocket.
 *
 * Rooms live in memory on this single instance. Two kinds:
 *  - quick:   public matchmaking. Starts when 2+ people are waiting; if someone
 *             waits alone for a while, clearly-labelled practice bots join.
 *  - private: created with a 5-letter code that friends join by link; the host
 *             starts each race and can run rematches.
 *
 * Client → server messages
 *   { t: 'quick', name }                  join public matchmaking
 *   { t: 'create', name, bots }           create a private room
 *   { t: 'join', code, name }             join a private room
 *   { t: 'start', bots }                  host starts (or restarts) a private race
 *   { t: 'progress', p }                  characters completed so far
 *   { t: 'finish', wpm, acc }             finished the passage
 *   { t: 'leave' }
 * Server → client
 *   { t: 'you', id }                      your player id
 *   { t: 'state', room, now }             full room snapshot
 *   { t: 'error', message }
 */
import type { Server, IncomingMessage } from 'http';
import { randomBytes, randomInt } from 'crypto';
import { WebSocketServer, WebSocket, type RawData } from 'ws';
import { RACE_WORDS } from './words';

const MAX_PLAYERS = 6;
const QUICK_COUNTDOWN_MS = 8000;
const PRIVATE_COUNTDOWN_MS = 5000;
const LATE_JOIN_CUTOFF_MS = 3000;
const BOTS_AFTER_MS = 12000;
const RACE_LIMIT_MS = 120000;
const FINISHED_ROOM_TTL_MS = 5 * 60000;
const TICK_MS = 250;
const MAX_ROOMS = 300;
const PASSAGE_WORDS = 28;
const MAX_WPM = 300;

const BOT_NAMES = ['practice bot: ada', 'practice bot: linus', 'practice bot: grace', 'practice bot: ken', 'practice bot: margaret'];

type RoomState = 'waiting' | 'countdown' | 'racing' | 'finished';

interface Player {
  id: string;
  name: string;
  ws: WebSocket | null;
  bot: { wpm: number; wobble: number } | null;
  progress: number;
  wpm: number;
  accuracy: number;
  place: number | null;
  left: boolean;
}

interface Room {
  id: string;
  kind: 'quick' | 'private';
  code: string | null;
  hostId: string | null;
  players: Map<string, Player>;
  state: RoomState;
  text: string;
  startAt: number | null;
  endedAt: number | null;
  places: number;
  aloneSince: number;
  dirty: boolean;
}

const rooms = new Map<string, Room>();
const socketRoom = new WeakMap<WebSocket, { roomId: string; playerId: string }>();

function id() {
  return randomBytes(6).toString('hex');
}

function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = Array.from({ length: 5 }, () => alphabet[randomInt(alphabet.length)]).join('');
  } while ([...rooms.values()].some((r) => r.code === code));
  return code;
}

function makePassage() {
  const out: string[] = [];
  for (let i = 0; i < PASSAGE_WORDS; i++) {
    let w = RACE_WORDS[randomInt(RACE_WORDS.length)];
    if (w === out[out.length - 1]) w = RACE_WORDS[randomInt(RACE_WORDS.length)];
    out.push(w);
  }
  return out.join(' ');
}

function cleanName(raw: unknown) {
  const s = typeof raw === 'string' ? raw : '';
  const cleaned = s.replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 20);
  return cleaned || `typist-${randomInt(1000, 9999)}`;
}

function humans(room: Room) {
  return [...room.players.values()].filter((p) => !p.bot && !p.left);
}

function newRoom(kind: Room['kind']): Room {
  const room: Room = {
    id: id(),
    kind,
    code: kind === 'private' ? makeCode() : null,
    hostId: null,
    players: new Map(),
    state: 'waiting',
    text: makePassage(),
    startAt: null,
    endedAt: null,
    places: 0,
    aloneSince: Date.now(),
    dirty: true,
  };
  rooms.set(room.id, room);
  return room;
}

function addBots(room: Room, count: number) {
  const used = new Set([...room.players.values()].map((p) => p.name));
  const names = BOT_NAMES.filter((n) => !used.has(n));
  for (let i = 0; i < count && room.players.size < MAX_PLAYERS && names.length; i++) {
    const name = names.splice(randomInt(names.length), 1)[0];
    const pid = id();
    room.players.set(pid, {
      id: pid,
      name,
      ws: null,
      bot: { wpm: 32 + randomInt(45), wobble: Math.random() * Math.PI * 2 },
      progress: 0,
      wpm: 0,
      accuracy: 100,
      place: null,
      left: false,
    });
  }
  room.dirty = true;
}

function startCountdown(room: Room, ms: number) {
  room.state = 'countdown';
  room.startAt = Date.now() + ms;
  room.dirty = true;
}

function resetForRematch(room: Room) {
  for (const [pid, p] of room.players) {
    if (p.bot || p.left) room.players.delete(pid);
    else Object.assign(p, { progress: 0, wpm: 0, accuracy: 100, place: null });
  }
  room.text = makePassage();
  room.places = 0;
  room.startAt = null;
  room.endedAt = null;
  room.state = 'waiting';
  room.dirty = true;
}

function snapshot(room: Room) {
  return {
    id: room.id,
    kind: room.kind,
    code: room.code,
    hostId: room.hostId,
    state: room.state,
    text: room.text,
    startAt: room.startAt,
    players: [...room.players.values()]
      .filter((p) => !(p.left && room.state === 'waiting'))
      .map((p) => ({ id: p.id, name: p.name, bot: Boolean(p.bot), progress: p.progress, wpm: p.wpm, accuracy: p.accuracy, place: p.place, left: p.left })),
  };
}

function send(ws: WebSocket | null, msg: object) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}

function broadcast(room: Room) {
  const msg = JSON.stringify({ t: 'state', room: snapshot(room), now: Date.now() });
  for (const p of room.players.values()) {
    if (p.ws && p.ws.readyState === WebSocket.OPEN) p.ws.send(msg);
  }
  room.dirty = false;
}

function finishPlayer(room: Room, p: Player, wpm: number, accuracy: number) {
  p.progress = room.text.length;
  p.wpm = Math.max(0, Math.min(MAX_WPM, Math.round(wpm)));
  p.accuracy = Math.max(0, Math.min(100, Math.round(accuracy)));
  p.place = ++room.places;
  room.dirty = true;
}

function detach(ws: WebSocket) {
  const ref = socketRoom.get(ws);
  if (!ref) return;
  socketRoom.delete(ws);
  const room = rooms.get(ref.roomId);
  if (!room) return;
  const p = room.players.get(ref.playerId);
  if (!p) return;
  p.ws = null;
  if (room.state === 'waiting' || room.state === 'finished') room.players.delete(p.id);
  else p.left = true;
  if (room.hostId === p.id) room.hostId = humans(room)[0]?.id ?? null;
  if (room.kind === 'quick' && room.state === 'countdown' && humans(room).length === 0) room.state = 'waiting';
  if (humans(room).length === 1) room.aloneSince = Date.now();
  room.dirty = true;
  if (humans(room).length === 0) rooms.delete(room.id);
}

function attach(ws: WebSocket, room: Room, wanted: string) {
  detach(ws);
  const taken = new Set([...room.players.values()].filter((p) => !p.left).map((p) => p.name));
  let name = wanted;
  for (let n = 2; taken.has(name); n++) name = `${wanted.slice(0, 17)} ${n}`;
  const pid = id();
  room.players.set(pid, { id: pid, name, ws, bot: null, progress: 0, wpm: 0, accuracy: 100, place: null, left: false });
  if (!room.hostId) room.hostId = pid;
  socketRoom.set(ws, { roomId: room.id, playerId: pid });
  room.dirty = true;
  send(ws, { t: 'you', id: pid });
  return pid;
}

function joinQuick(ws: WebSocket, name: string) {
  const now = Date.now();
  let room = [...rooms.values()].find(
    (r) =>
      r.kind === 'quick' &&
      r.players.size < MAX_PLAYERS &&
      (r.state === 'waiting' || (r.state === 'countdown' && (r.startAt ?? 0) - now > LATE_JOIN_CUTOFF_MS)),
  );
  if (!room) {
    if (rooms.size >= MAX_ROOMS) return send(ws, { t: 'error', message: 'The race server is full right now. Please try again in a minute.' });
    room = newRoom('quick');
  }
  attach(ws, room, name);
  if (room.state === 'waiting' && humans(room).length >= 2) startCountdown(room, QUICK_COUNTDOWN_MS);
  if (humans(room).length === 1) room.aloneSince = now;
  broadcast(room);
}

function handle(ws: WebSocket, msg: any) {
  const ref = socketRoom.get(ws);
  const room = ref ? rooms.get(ref.roomId) : undefined;
  const me = room && ref ? room.players.get(ref.playerId) : undefined;

  switch (msg?.t) {
    case 'quick':
      return joinQuick(ws, cleanName(msg.name));

    case 'create': {
      if (rooms.size >= MAX_ROOMS) return send(ws, { t: 'error', message: 'The race server is full right now. Please try again in a minute.' });
      const r = newRoom('private');
      attach(ws, r, cleanName(msg.name));
      return broadcast(r);
    }

    case 'join': {
      const code = typeof msg.code === 'string' ? msg.code.toUpperCase().slice(0, 5) : '';
      const r = [...rooms.values()].find((x) => x.code === code);
      if (!r) return send(ws, { t: 'error', message: `No room with code ${code || '(empty)'}. It may have closed.` });
      if (r.players.size >= MAX_PLAYERS) return send(ws, { t: 'error', message: 'That room is full.' });
      if (r.state === 'racing' || r.state === 'countdown') return send(ws, { t: 'error', message: 'That race has already started. Ask the host for the next one.' });
      if (r.state === 'finished') resetForRematch(r);
      attach(ws, r, cleanName(msg.name));
      return broadcast(r);
    }

    case 'start': {
      if (!room || !me || room.kind !== 'private' || room.hostId !== me.id) return;
      if (room.state === 'finished') resetForRematch(room);
      if (room.state !== 'waiting') return;
      if (msg.bots) addBots(room, Math.max(0, Math.min(3, 3 - (humans(room).length - 1))));
      startCountdown(room, PRIVATE_COUNTDOWN_MS);
      return broadcast(room);
    }

    case 'progress': {
      if (!room || !me || room.state !== 'racing' || me.place || !room.startAt) return;
      const p = Number(msg.p);
      if (!Number.isFinite(p)) return;
      // Never accept more characters than a 300 WPM typist could have produced.
      const ceiling = Math.ceil(((Date.now() - room.startAt) / 60000) * MAX_WPM * 5) + 5;
      me.progress = Math.max(0, Math.min(room.text.length, Math.floor(p), ceiling));
      room.dirty = true;
      return;
    }

    case 'finish': {
      if (!room || !me || room.state !== 'racing' || me.place || !room.startAt) return;
      const elapsed = Math.max(1000, Date.now() - room.startAt);
      const serverRaw = room.text.length / 5 / (elapsed / 60000);
      const wpm = Math.min(Number(msg.wpm) || 0, serverRaw + 2);
      finishPlayer(room, me, wpm, Number(msg.acc) || 0);
      return;
    }

    case 'leave':
      return detach(ws);
  }
}

function tick() {
  const now = Date.now();
  for (const room of rooms.values()) {
    if (room.kind === 'quick' && room.state === 'waiting' && humans(room).length === 1 && now - room.aloneSince > BOTS_AFTER_MS) {
      addBots(room, 2 + randomInt(2));
      startCountdown(room, 4000);
    }
    if (room.state === 'countdown' && room.startAt && now >= room.startAt) {
      room.state = 'racing';
      room.dirty = true;
    }
    if (room.state === 'racing' && room.startAt) {
      const elapsed = now - room.startAt;
      for (const p of room.players.values()) {
        if (!p.bot || p.place) continue;
        const pace = p.bot.wpm * (1 + 0.12 * Math.sin(elapsed / 1700 + p.bot.wobble));
        p.progress = Math.min(room.text.length, Math.floor(p.progress + (pace * 5 * TICK_MS) / 60000));
        p.wpm = Math.round(pace);
        if (p.progress >= room.text.length) finishPlayer(room, p, p.bot.wpm, 94 + randomInt(6));
      }
      const racing = [...room.players.values()].filter((p) => !p.left && !p.place);
      // Keep going until everyone (bots included) is done, unless all humans have left.
      if (racing.length === 0 || humans(room).length === 0 || elapsed > RACE_LIMIT_MS) {
        room.state = 'finished';
        room.endedAt = now;
      }
      room.dirty = true;
    }
    if (room.state === 'finished' && room.endedAt && now - room.endedAt > FINISHED_ROOM_TTL_MS) {
      for (const p of room.players.values()) {
        if (p.ws) socketRoom.delete(p.ws);
      }
      rooms.delete(room.id);
      continue;
    }
    if (room.dirty) broadcast(room);
  }
}

export function attachRaceServer(server: Server, isAllowedOrigin: (origin: string | undefined) => boolean) {
  const wss = new WebSocketServer({
    server,
    path: '/ws/race',
    maxPayload: 2048,
    verifyClient: (info: { origin: string; req: IncomingMessage }) => isAllowedOrigin(info.origin),
  });

  wss.on('connection', (ws: WebSocket & { alive?: boolean }) => {
    ws.alive = true;
    let windowStart = Date.now();
    let count = 0;

    ws.on('pong', () => { ws.alive = true; });
    ws.on('message', (data: RawData) => {
      const now = Date.now();
      if (now - windowStart > 1000) { windowStart = now; count = 0; }
      if (++count > 40) return; // simple flood guard
      try {
        handle(ws, JSON.parse(data.toString()));
      } catch {
        // ignore malformed messages
      }
    });
    ws.on('close', () => detach(ws));
    ws.on('error', () => detach(ws));
  });

  const heartbeat = setInterval(() => {
    for (const client of wss.clients as Set<WebSocket & { alive?: boolean }>) {
      if (client.alive === false) { client.terminate(); continue; }
      client.alive = false;
      client.ping();
    }
  }, 30000);

  const loop = setInterval(tick, TICK_MS);
  wss.on('close', () => { clearInterval(heartbeat); clearInterval(loop); });
  console.log('Race server listening on /ws/race');
}

export function raceStats() {
  let players = 0;
  for (const r of rooms.values()) players += humans(r).length;
  return { rooms: rooms.size, players };
}

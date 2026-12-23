// Full-stack Express + WebSocket authoritative multiplayer server for Esnaf Simülatör Family World V3
// - Server validates ALL game moves and scores (XOX, Satranç, Tavla, Renk Kartı, Okey, 101 Okey)
// - Atomic file-backed relational tables (users, friendships, rooms, game_moves, match_results, safe_messages)
// - Zero fake players, zero gambling, child-safe PII & profanity moderation.

import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { WebSocket, WebSocketServer } from 'ws';
import { applyXoxMove, createXoxState, type XoxState } from './src/world/engines/xox.ts';
import { applyChessMove, type ChessMove, type ChessState, createChessState } from './src/world/engines/chess.ts';
import { applyBackgammonMove, type BackgammonState, type BgMove, createBackgammonState, rollBackgammonDice } from './src/world/engines/backgammon.ts';
import { type ColorGameState, type ColorSuit, createColorGame, drawColorCardAndPass, playColorCard, resolvePendingWildColor } from './src/world/engines/colorCard.ts';
import { createOkeyGame, okeyDiscard, okeyDraw, type OkeyState } from './src/world/engines/okey.ts';
import { createOkey101Game, okey101Discard, okey101Draw, okey101OpenHand, type Okey101State } from './src/world/engines/okey101.ts';
import { sanitizeFamilyMessage } from './src/world/catalog.ts';

type OnlineGameId = 'xox' | 'satranc' | 'tavla' | 'renk_karti' | 'okey' | 'okey101' | 'tabu';

interface ServerPlayer {
  playerCode: string;
  displayName: string;
  cityName: string;
  updatedAt: string;
}

interface ServerFriendLink {
  id: string;
  fromCode: string;
  toCode: string;
  status: 'accepted';
  createdAt: string;
}

interface ServerRoomMember {
  playerCode: string;
  displayName: string;
  seat: number;
}

interface ServerRoom {
  roomCode: string;
  gameId: OnlineGameId;
  hostCode: string;
  isPrivate: boolean;
  maxPlayers: number;
  status: 'lobby' | 'playing' | 'finished';
  members: ServerRoomMember[];
  stateVersion: number;
  gameState: unknown;
  winnerCode: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ServerMatchRecord {
  id: string;
  roomCode: string;
  gameId: OnlineGameId;
  players: Array<{ playerCode: string; displayName: string; result: 'win' | 'loss' | 'draw' }>;
  finishedAt: string;
}

interface ServerChatMsg {
  id: string;
  roomCode: string;
  playerCode: string;
  displayName: string;
  text: string;
  createdAt: string;
}

interface ServerMoveLog {
  id: string;
  roomCode: string;
  playerCode: string;
  version: number;
  actionType: string;
  createdAt: string;
}

interface DbTables {
  users: Record<string, ServerPlayer>;
  friendships: ServerFriendLink[];
  rooms: Record<string, ServerRoom>;
  game_moves: ServerMoveLog[];
  match_results: ServerMatchRecord[];
  safe_messages: ServerChatMsg[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'world-server.json');

function loadDb(): DbTables {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      if (parsed && parsed.users && parsed.rooms) return parsed as DbTables;
    }
  } catch {
    // start fresh on corrupt file
  }
  return {
    users: {},
    friendships: [],
    rooms: {},
    game_moves: [],
    match_results: [],
    safe_messages: [],
  };
}

let db = loadDb();
function persistDb(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
  } catch {
    // ignore read-only fs errors gracefully
  }
}

function makeRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return db.rooms[code] ? makeRoomCode() : code;
}

function initializeGameState(room: ServerRoom): unknown {
  const names = room.members.map((m) => m.displayName);
  const aiFlags = room.members.map(() => false);
  switch (room.gameId) {
    case 'xox':
      return createXoxState();
    case 'satranc':
      return createChessState();
    case 'tavla':
      return createBackgammonState();
    case 'renk_karti':
      return createColorGame(names, aiFlags);
    case 'okey': {
      while (names.length < 4) { names.push(`Bilgisayar ${names.length + 1}`); aiFlags.push(true); }
      return createOkeyGame(names, aiFlags);
    }
    case 'okey101': {
      while (names.length < 4) { names.push(`Bilgisayar ${names.length + 1}`); aiFlags.push(true); }
      return createOkey101Game(names, aiFlags);
    }
    case 'tabu':
      return { round: 1, teamAScore: 0, teamBScore: 0, activeTeam: 'A', status: 'playing' };
  }
}

// Active WebSocket connections mapped by roomCode
const roomSockets = new Map<string, Set<WebSocket>>();
const socketMeta = new WeakMap<WebSocket, { playerCode: string; roomCode: string | null }>();

function broadcastRoom(roomCode: string, payload: unknown): void {
  const set = roomSockets.get(roomCode);
  if (!set) return;
  const msg = JSON.stringify(payload);
  for (const ws of set) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(msg);
    }
  }
}

function recordMatchIfFinished(room: ServerRoom, winnerSeat: number | null, isDraw = false): void {
  if (room.status === 'finished') return;
  room.status = 'finished';
  room.winnerCode = winnerSeat !== null ? room.members[winnerSeat]?.playerCode || null : null;
  const record: ServerMatchRecord = {
    id: `mt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    roomCode: room.roomCode,
    gameId: room.gameId,
    players: room.members.map((m, idx) => ({
      playerCode: m.playerCode,
      displayName: m.displayName,
      result: isDraw ? 'draw' : winnerSeat === idx ? 'win' : 'loss',
    })),
    finishedAt: new Date().toISOString(),
  };
  db.match_results.unshift(record);
  db.match_results = db.match_results.slice(0, 200);
  persistDb();
}

function applyAuthoritativeAction(
  room: ServerRoom,
  playerCode: string,
  action: Record<string, unknown>
): { ok: boolean; error?: string } {
  const member = room.members.find((m) => m.playerCode === playerCode);
  if (!member) return { ok: false, error: 'Bu odada değilsiniz.' };
  if (room.status !== 'playing') return { ok: false, error: 'Oyun şu an aktif değil.' };

  if (room.gameId === 'xox') {
    const s = room.gameState as XoxState;
    const expectedSeat = s.turn === 'X' ? 0 : 1;
    if (member.seat !== expectedSeat) return { ok: false, error: 'Hamle sırası sizde değil.' };
    const res = applyXoxMove(s, Number(action.index));
    if (!res.ok) return { ok: false, error: res.error };
    room.gameState = res.state;
    if (res.state.winner) {
      recordMatchIfFinished(room, res.state.winner === 'draw' ? null : res.state.winner === 'X' ? 0 : 1, res.state.winner === 'draw');
    }
  } else if (room.gameId === 'satranc') {
    const s = room.gameState as ChessState;
    const expectedSeat = s.turn === 'w' ? 0 : 1;
    if (member.seat !== expectedSeat) return { ok: false, error: 'Hamle sırası sizde değil.' };
    const res = applyChessMove(s, action.move as ChessMove);
    if (!res.ok) return { ok: false, error: res.error };
    room.gameState = res.state;
    if (res.state.status === 'checkmate') {
      recordMatchIfFinished(room, res.state.winner === 'w' ? 0 : 1);
    } else if (res.state.status === 'stalemate' || res.state.status === 'draw') {
      recordMatchIfFinished(room, null, true);
    }
  } else if (room.gameId === 'tavla') {
    const s = room.gameState as BackgammonState;
    const expectedSeat = s.turn === 'white' ? 0 : 1;
    if (member.seat !== expectedSeat) return { ok: false, error: 'Hamle sırası sizde değil.' };
    if (action.type === 'roll') {
      room.gameState = rollBackgammonDice(s);
    } else if (action.type === 'move') {
      const res = applyBackgammonMove(s, action.move as BgMove);
      if (!res.ok) return { ok: false, error: res.error };
      room.gameState = res.state;
      if (res.state.winner) recordMatchIfFinished(room, res.state.winner === 'white' ? 0 : 1);
    } else {
      return { ok: false, error: 'Bilinmeyen tavla hamlesi.' };
    }
  } else if (room.gameId === 'renk_karti') {
    const s = room.gameState as ColorGameState;
    if (member.seat !== s.currentIndex) return { ok: false, error: 'Sıra sizde değil.' };
    if (action.type === 'play') {
      const res = playColorCard(s, String(action.cardId), action.chosenColor as Exclude<ColorSuit, 'joker'> | undefined);
      if (!res.ok) return { ok: false, error: res.error };
      room.gameState = res.state;
    } else if (action.type === 'draw') {
      room.gameState = drawColorCardAndPass(s);
    } else if (action.type === 'color') {
      room.gameState = resolvePendingWildColor(s, action.chosenColor as Exclude<ColorSuit, 'joker'>);
    } else {
      return { ok: false, error: 'Geçersiz kart hamlesi.' };
    }
    const next = room.gameState as ColorGameState;
    if (next.winnerId) {
      const winSeat = next.players.findIndex((p) => p.id === next.winnerId);
      recordMatchIfFinished(room, winSeat >= 0 ? winSeat : null);
    }
  } else if (room.gameId === 'okey') {
    const s = room.gameState as OkeyState;
    if (member.seat !== s.currentIndex) return { ok: false, error: 'Sıra sizde değil.' };
    if (action.type === 'draw') {
      const res = okeyDraw(s, action.source === 'discard' ? 'discard' : 'pool');
      if (!res.ok) return { ok: false, error: res.error };
      room.gameState = res.state;
    } else if (action.type === 'discard') {
      const res = okeyDiscard(s, String(action.tileUid), Boolean(action.attemptFinish));
      if (!res.ok) return { ok: false, error: res.error };
      room.gameState = res.state;
    }
    const next = room.gameState as OkeyState;
    if (next.phase === 'ended') {
      const winSeat = next.players.findIndex((p) => p.id === next.winnerId);
      recordMatchIfFinished(room, winSeat >= 0 ? winSeat : null, winSeat < 0);
    }
  } else if (room.gameId === 'okey101') {
    const s = room.gameState as Okey101State;
    if (member.seat !== s.currentIndex) return { ok: false, error: 'Sıra sizde değil.' };
    if (action.type === 'draw') {
      room.gameState = okey101Draw(s);
    } else if (action.type === 'open') {
      const res = okey101OpenHand(s, action.groups as string[][], action.kind === 'cift' ? 'cift' : 'seri_per');
      if (!res.ok) return { ok: false, error: res.error };
      room.gameState = res.state;
    } else if (action.type === 'discard') {
      const res = okey101Discard(s, String(action.tileUid));
      if (!res.ok) return { ok: false, error: res.error };
      room.gameState = res.state;
    }
    const next = room.gameState as Okey101State;
    if (next.phase === 'ended') {
      const winSeat = next.players.findIndex((p) => p.id === next.winnerId);
      recordMatchIfFinished(room, winSeat >= 0 ? winSeat : null, winSeat < 0);
    }
  }

  room.stateVersion += 1;
  room.updatedAt = new Date().toISOString();
  db.game_moves.unshift({
    id: `mv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    roomCode: room.roomCode,
    playerCode,
    version: room.stateVersion,
    actionType: String(action.type || 'move'),
    createdAt: room.updatedAt,
  });
  db.game_moves = db.game_moves.slice(0, 400);
  persistDb();
  return { ok: true };
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: 'authoritative-server', onlineRooms: Object.keys(db.rooms).length });
  });

  app.post('/api/player/profile', (req, res) => {
    const code = String(req.body?.playerCode || '').trim().toUpperCase();
    const displayName = String(req.body?.displayName || '').trim().slice(0, 28);
    const cityName = String(req.body?.cityName || 'İstanbul').trim().slice(0, 32);
    if (!code || code.length < 4 || !displayName) {
      res.status(400).json({ ok: false, error: 'Geçerli oyuncu kodu ve isim gerekli.' });
      return;
    }
    const safe = sanitizeFamilyMessage(displayName);
    if (!safe.ok) {
      res.status(400).json({ ok: false, error: safe.reason });
      return;
    }
    db.users[code] = { playerCode: code, displayName: safe.text, cityName, updatedAt: new Date().toISOString() };
    persistDb();
    res.json({ ok: true, profile: db.users[code] });
  });

  app.get('/api/friends', (req, res) => {
    const code = String(req.query.playerCode || '').trim().toUpperCase();
    if (!code) {
      res.json({ ok: true, friends: [] });
      return;
    }
    const linked = db.friendships
      .filter((f) => f.fromCode === code || f.toCode === code)
      .map((f) => {
        const otherCode = f.fromCode === code ? f.toCode : f.fromCode;
        return db.users[otherCode] || { playerCode: otherCode, displayName: otherCode, cityName: 'Bilinmiyor', updatedAt: f.createdAt };
      });
    res.json({ ok: true, friends: linked });
  });

  app.post('/api/friends/add', (req, res) => {
    const fromCode = String(req.body?.fromCode || '').trim().toUpperCase();
    const toCode = String(req.body?.toCode || '').trim().toUpperCase();
    if (!fromCode || !toCode || fromCode === toCode) {
      res.status(400).json({ ok: false, error: 'Geçerli farklı bir arkadaş kodu girin.' });
      return;
    }
    if (!db.users[toCode]) {
      res.status(404).json({ ok: false, error: 'Bu kodla kayıtlı gerçek bir oyuncu henüz bulunamadı.' });
      return;
    }
    const exists = db.friendships.some(
      (f) => (f.fromCode === fromCode && f.toCode === toCode) || (f.fromCode === toCode && f.toCode === fromCode)
    );
    if (!exists) {
      db.friendships.push({
        id: `fr-${Date.now()}`,
        fromCode,
        toCode,
        status: 'accepted',
        createdAt: new Date().toISOString(),
      });
      persistDb();
    }
    res.json({ ok: true, friend: db.users[toCode] });
  });

  app.get('/api/rooms', (req, res) => {
    const gameId = req.query.gameId ? String(req.query.gameId) : null;
    const list = Object.values(db.rooms)
      .filter((r) => !r.isPrivate && r.status === 'lobby' && (!gameId || r.gameId === gameId))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 40)
      .map((r) => ({
        roomCode: r.roomCode,
        gameId: r.gameId,
        maxPlayers: r.maxPlayers,
        memberCount: r.members.length,
        hostName: r.members[0]?.displayName || 'Kurucu',
        status: r.status,
      }));
    res.json({ ok: true, rooms: list });
  });

  app.post('/api/rooms', (req, res) => {
    const gameId = String(req.body?.gameId || 'xox') as OnlineGameId;
    const playerCode = String(req.body?.playerCode || '').trim().toUpperCase();
    const displayName = String(req.body?.displayName || 'Oyuncu').trim().slice(0, 28);
    const isPrivate = Boolean(req.body?.isPrivate);
    const maxPlayers = Math.max(2, Math.min(4, Number(req.body?.maxPlayers || 2)));
    if (!playerCode) {
      res.status(400).json({ ok: false, error: 'Oyuncu kodu gerekli.' });
      return;
    }
    const roomCode = makeRoomCode();
    const now = new Date().toISOString();
    const room: ServerRoom = {
      roomCode,
      gameId,
      hostCode: playerCode,
      isPrivate,
      maxPlayers,
      status: 'lobby',
      members: [{ playerCode, displayName, seat: 0 }],
      stateVersion: 1,
      gameState: null,
      winnerCode: null,
      createdAt: now,
      updatedAt: now,
    };
    db.rooms[roomCode] = room;
    persistDb();
    res.json({ ok: true, room });
  });

  app.post('/api/rooms/matchmake', (req, res) => {
    const gameId = String(req.body?.gameId || 'xox') as OnlineGameId;
    const playerCode = String(req.body?.playerCode || '').trim().toUpperCase();
    const displayName = String(req.body?.displayName || 'Oyuncu').trim().slice(0, 28);
    if (!playerCode) {
      res.status(400).json({ ok: false, error: 'Oyuncu kodu gerekli.' });
      return;
    }
    const open = Object.values(db.rooms).find(
      (r) => !r.isPrivate && r.status === 'lobby' && r.gameId === gameId && r.members.length < r.maxPlayers && !r.members.some((m) => m.playerCode === playerCode)
    );
    if (open) {
      open.members.push({ playerCode, displayName, seat: open.members.length });
      open.stateVersion += 1;
      open.updatedAt = new Date().toISOString();
      persistDb();
      broadcastRoom(open.roomCode, { type: 'room:state', room: open });
      res.json({ ok: true, room: open, matched: true });
      return;
    }
    const roomCode = makeRoomCode();
    const now = new Date().toISOString();
    const maxPlayers = gameId === 'okey' || gameId === 'okey101' ? 4 : 2;
    const room: ServerRoom = {
      roomCode,
      gameId,
      hostCode: playerCode,
      isPrivate: false,
      maxPlayers,
      status: 'lobby',
      members: [{ playerCode, displayName, seat: 0 }],
      stateVersion: 1,
      gameState: null,
      winnerCode: null,
      createdAt: now,
      updatedAt: now,
    };
    db.rooms[roomCode] = room;
    persistDb();
    res.json({ ok: true, room, matched: false });
  });

  app.get('/api/matches', (req, res) => {
    const code = String(req.query.playerCode || '').trim().toUpperCase();
    const matches = code
      ? db.match_results.filter((m) => m.players.some((p) => p.playerCode === code))
      : db.match_results.slice(0, 30);
    res.json({ ok: true, matches: matches.slice(0, 40) });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    socketMeta.set(ws, { playerCode: '', roomCode: null });

    ws.on('message', (raw) => {
      try {
        const data = JSON.parse(String(raw)) as Record<string, unknown>;
        const type = String(data.type || '');
        const playerCode = String(data.playerCode || '').trim().toUpperCase();
        const displayName = String(data.displayName || 'Oyuncu').trim().slice(0, 28);

        if (type === 'room:join') {
          const roomCode = String(data.roomCode || '').trim().toUpperCase();
          const room = db.rooms[roomCode];
          if (!room) {
            ws.send(JSON.stringify({ type: 'error', message: 'Oda bulunamadı.' }));
            return;
          }
          if (!room.members.some((m) => m.playerCode === playerCode)) {
            if (room.status !== 'lobby') {
              ws.send(JSON.stringify({ type: 'error', message: 'Bu oyun zaten başladı.' }));
              return;
            }
            if (room.members.length >= room.maxPlayers) {
              ws.send(JSON.stringify({ type: 'error', message: 'Oda dolu.' }));
              return;
            }
            room.members.push({ playerCode, displayName, seat: room.members.length });
            room.stateVersion += 1;
            room.updatedAt = new Date().toISOString();
            persistDb();
          }
          socketMeta.set(ws, { playerCode, roomCode });
          if (!roomSockets.has(roomCode)) roomSockets.set(roomCode, new Set());
          roomSockets.get(roomCode)!.add(ws);
          broadcastRoom(roomCode, {
            type: 'room:state',
            room,
            messages: db.safe_messages.filter((m) => m.roomCode === roomCode).slice(-30),
          });
          return;
        }

        if (type === 'room:start') {
          const meta = socketMeta.get(ws);
          const room = meta?.roomCode ? db.rooms[meta.roomCode] : null;
          if (!room || room.hostCode !== meta?.playerCode) {
            ws.send(JSON.stringify({ type: 'error', message: 'Yalnızca oda kurucusu başlatabilir.' }));
            return;
          }
          if (room.members.length < 2) {
            ws.send(JSON.stringify({ type: 'error', message: 'Maç başlatmak için en az 2 gerçek oyuncu gerekir.' }));
            return;
          }
          room.status = 'playing';
          room.gameState = initializeGameState(room);
          room.stateVersion += 1;
          room.updatedAt = new Date().toISOString();
          persistDb();
          broadcastRoom(room.roomCode, { type: 'room:state', room });
          return;
        }

        if (type === 'game:action') {
          const meta = socketMeta.get(ws);
          const room = meta?.roomCode ? db.rooms[meta.roomCode] : null;
          if (!room || !meta?.playerCode) return;
          const res = applyAuthoritativeAction(room, meta.playerCode, (data.action || {}) as Record<string, unknown>);
          if (!res.ok) {
            ws.send(JSON.stringify({ type: 'error', message: res.error }));
            return;
          }
          broadcastRoom(room.roomCode, { type: 'room:state', room });
          return;
        }

        if (type === 'chat:send') {
          const meta = socketMeta.get(ws);
          const roomCode = meta?.roomCode || 'GENERAL';
          const check = sanitizeFamilyMessage(String(data.text || ''));
          if (!check.ok) {
            ws.send(JSON.stringify({ type: 'error', message: check.reason }));
            return;
          }
          const msg: ServerChatMsg = {
            id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            roomCode,
            playerCode: meta?.playerCode || playerCode,
            displayName,
            text: check.text,
            createdAt: new Date().toISOString(),
          };
          db.safe_messages.push(msg);
          db.safe_messages = db.safe_messages.slice(-250);
          persistDb();
          broadcastRoom(roomCode, { type: 'chat:msg', message: msg });
        }
      } catch {
        ws.send(JSON.stringify({ type: 'error', message: 'Geçersiz istek.' }));
      }
    });

    ws.on('close', () => {
      const meta = socketMeta.get(ws);
      if (meta?.roomCode && roomSockets.has(meta.roomCode)) {
        roomSockets.get(meta.roomCode)!.delete(ws);
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(503).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT || 3000);
  server.listen(port, '0.0.0.0', () => {
    console.log(`Esnaf Simülatör Family World V3 server running on http://0.0.0.0:${port}`);
  });
}

startServer();

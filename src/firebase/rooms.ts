import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  deleteDoc,
  Unsubscribe,
} from 'firebase/firestore';
import {
  db,
  firebaseConfigured,
  handleFirestoreError,
  OperationType,
} from './config';
import { CHANCE_CARDS, COMMUNITY_CARDS, PLAYER_COLORS, shuffleIds } from '../game/boardData';
import { AIDifficulty, Player, RoomStateDoc, TokenId } from '../game/types';
import { createInitialProperties } from '../game/rules';

const SESSION_ROOM_KEY = 'emlak_krali_active_room';
const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function sanitizeRoomCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
  }
  return code;
}

export function saveSessionRoomCode(code: string): void {
  try {
    localStorage.setItem(SESSION_ROOM_KEY, sanitizeRoomCode(code));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSessionRoomCode(): string | null {
  try {
    const val = localStorage.getItem(SESSION_ROOM_KEY);
    if (!val) return null;
    const clean = sanitizeRoomCode(val);
    return clean.length >= 4 && clean.length <= 6 ? clean : null;
  } catch {
    return null;
  }
}

export function clearSessionRoomCode(): void {
  try {
    localStorage.removeItem(SESSION_ROOM_KEY);
  } catch {
    // ignore
  }
}

export function toStringKeyedProperties(
  props: ReturnType<typeof createInitialProperties>
): Record<string, { ownerId: number | null; houses: number; mortgaged: boolean }> {
  const out: Record<string, { ownerId: number | null; houses: number; mortgaged: boolean }> = {};
  for (const [k, v] of Object.entries(props)) {
    out[String(k)] = {
      ownerId: v.ownerId,
      houses: v.houses,
      mortgaged: v.mortgaged,
    };
  }
  return out;
}

function assertDb() {
  if (!firebaseConfigured || !db) {
    throw new Error('Firebase yapılandırması eksik');
  }
  return db;
}

export async function createOnlineRoom(params: {
  hostUid: string;
  hostName: string;
  hostToken: TokenId;
  startingCash: number;
  houseRulesFreeParking: boolean;
}): Promise<string> {
  const firestore = assertDb();
  let roomCode = generateRoomCode();

  // Retry once or twice on rare collision
  for (let attempt = 0; attempt < 5; attempt++) {
    const ref = doc(firestore, 'rooms', roomCode);
    const snap = await getDoc(ref);
    if (!snap.exists()) break;
    roomCode = generateRoomCode();
  }

  const hostPlayer: Player = {
    id: 0,
    uid: params.hostUid,
    name: params.hostName.trim().slice(0, 20) || 'Ev Sahibi',
    isAI: false,
    difficulty: 'medium',
    token: params.hostToken,
    color: PLAYER_COLORS[0],
    cash: params.startingCash,
    position: 0,
    inJail: false,
    jailTurns: 0,
    jailFreeCards: 0,
    bankrupt: false,
    doublesCount: 0,
  };

  const payload: RoomStateDoc = {
    roomCode,
    hostUid: params.hostUid,
    memberUids: [params.hostUid],
    status: 'lobby',
    startingCash: params.startingCash,
    houseRulesFreeParking: params.houseRulesFreeParking,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    turnCount: 1,
    currentPlayerIndex: 0,
    players: [hostPlayer],
    properties: toStringKeyedProperties(createInitialProperties()),
    dice: [1, 1],
    hasRolledThisTurn: false,
    lastRollWasDouble: false,
    phase: 'ROLL',
    pendingBuy: null,
    pendingDebt: null,
    activeCardId: null,
    auction: null,
    pendingTrade: null,
    chanceDeck: shuffleIds(CHANCE_CARDS.map((c) => c.id)),
    communityDeck: shuffleIds(COMMUNITY_CARDS.map((c) => c.id)),
    freeParkingPot: 0,
    logs: [
      {
        id: Date.now(),
        turn: 1,
        text: `${hostPlayer.name} odayı kurdu (${roomCode}).`,
        tone: 'neutral',
        playerColor: hostPlayer.color,
      },
    ],
    winnerId: null,
    stateVersion: 1,
  };

  const path = `rooms/${roomCode}`;
  try {
    await setDoc(doc(firestore, 'rooms', roomCode), payload);
    saveSessionRoomCode(roomCode);
    return roomCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinOnlineRoom(params: {
  roomCodeRaw: string;
  uid: string;
  name: string;
  preferredToken: TokenId;
}): Promise<{ roomCode: string; status: RoomStateDoc['status'] }> {
  const firestore = assertDb();
  const roomCode = sanitizeRoomCode(params.roomCodeRaw);
  if (roomCode.length < 4 || roomCode.length > 6) {
    throw new Error('Lütfen 6 karakterli geçerli bir oda kodu girin.');
  }

  const ref = doc(firestore, 'rooms', roomCode);
  const path = `rooms/${roomCode}`;

  try {
    const result = await runTransaction(firestore, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        throw new Error(`"${roomCode}" kodlu oda bulunamadı.`);
      }
      const data = snap.data() as RoomStateDoc;

      // Reconnecting existing member
      if (data.memberUids.includes(params.uid)) {
        return { roomCode, status: data.status };
      }

      if (data.status !== 'lobby') {
        throw new Error('Bu odada oyun zaten başlamış.');
      }
      if (data.memberUids.length >= 4 || data.players.length >= 4) {
        throw new Error('Bu oda dolu (en fazla 4 oyuncu).');
      }

      const usedTokens = new Set(data.players.map((p) => p.token));
      const allTokens: TokenId[] = ['cay', 'taka', 'kemence', 'kasket', 'findik', 'jip'];
      const chosenToken = usedTokens.has(params.preferredToken)
        ? allTokens.find((t) => !usedTokens.has(t)) ?? 'cay'
        : params.preferredToken;

      const nextId = data.players.length;
      const newPlayer: Player = {
        id: nextId,
        uid: params.uid,
        name: params.name.trim().slice(0, 20) || `Oyuncu ${nextId + 1}`,
        isAI: false,
        difficulty: 'medium',
        token: chosenToken,
        color: PLAYER_COLORS[nextId % PLAYER_COLORS.length],
        cash: data.startingCash,
        position: 0,
        inJail: false,
        jailTurns: 0,
        jailFreeCards: 0,
        bankrupt: false,
        doublesCount: 0,
      };

      const updatedLogs = [
        ...data.logs,
        {
          id: Date.now(),
          turn: 1,
          text: `${newPlayer.name} odaya katıldı.`,
          tone: 'neutral' as const,
          playerColor: newPlayer.color,
        },
      ].slice(-40);

      tx.update(ref, {
        memberUids: [...data.memberUids, params.uid],
        players: [...data.players, newPlayer],
        logs: updatedLogs,
        updatedAt: serverTimestamp(),
        stateVersion: (data.stateVersion ?? 1) + 1,
      });

      return { roomCode, status: data.status };
    });

    saveSessionRoomCode(result.roomCode);
    return result;
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('bulunamadı') ||
        error.message.includes('başlamış') ||
        error.message.includes('dolu') ||
        error.message.includes('geçerli bir oda kodu'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addBotToLobby(roomCode: string, difficulty: AIDifficulty): Promise<void> {
  const firestore = assertDb();
  const ref = doc(firestore, 'rooms', roomCode);
  const botNames = ['Temel', 'Fadime', 'İdris', 'Dursun'];
  const allTokens: TokenId[] = ['cay', 'taka', 'kemence', 'kasket', 'findik', 'jip'];
  try {
    await runTransaction(firestore, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const data = snap.data() as RoomStateDoc;
      if (data.status !== 'lobby' || data.players.length >= 4) return;
      const usedTokens = new Set(data.players.map((p) => p.token));
      const token = allTokens.find((t) => !usedTokens.has(t)) ?? 'kasket';
      const idx = data.players.length;
      const bot: Player = {
        id: idx,
        uid: null,
        name: `${botNames[idx % botNames.length]} (Bot)`,
        isAI: true,
        difficulty,
        token,
        color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
        cash: data.startingCash,
        position: 0,
        inJail: false,
        jailTurns: 0,
        jailFreeCards: 0,
        bankrupt: false,
        doublesCount: 0,
      };
      tx.update(ref, {
        players: [...data.players, bot],
        logs: [
          ...data.logs,
          {
            id: Date.now(),
            turn: 1,
            text: `${bot.name} lobiye eklendi.`,
            tone: 'neutral',
            playerColor: bot.color,
          },
        ].slice(-40),
        updatedAt: serverTimestamp(),
        stateVersion: (data.stateVersion ?? 1) + 1,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomCode}`);
  }
}

export async function startOnlineGame(roomCode: string): Promise<void> {
  const firestore = assertDb();
  const ref = doc(firestore, 'rooms', roomCode);
  try {
    await runTransaction(firestore, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const data = snap.data() as RoomStateDoc;
      if (data.status !== 'lobby' || data.players.length < 2) return;
      const normalizedPlayers = data.players.map((p, i) => ({
        ...p,
        id: i,
        cash: data.startingCash,
        position: 0,
        inJail: false,
        jailTurns: 0,
        jailFreeCards: 0,
        bankrupt: false,
        doublesCount: 0,
      }));
      tx.update(ref, {
        status: 'playing',
        players: normalizedPlayers,
        startedAt: serverTimestamp(),
        logs: [
          ...data.logs,
          {
            id: Date.now(),
            turn: 1,
            text: `Oyun başladı! İlk sıra: ${normalizedPlayers[0].name}.`,
            tone: 'win',
            playerColor: normalizedPlayers[0].color,
          },
        ].slice(-40),
        updatedAt: serverTimestamp(),
        stateVersion: (data.stateVersion ?? 1) + 1,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomCode}`);
  }
}

export async function mutateOnlineRoom(
  roomCode: string,
  updater: (current: RoomStateDoc) => Partial<RoomStateDoc> | null
): Promise<void> {
  const firestore = assertDb();
  const ref = doc(firestore, 'rooms', roomCode);
  try {
    await runTransaction(firestore, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const data = snap.data() as RoomStateDoc;
      const patch = updater(data);
      if (!patch) return;
      const safeLogs = patch.logs ? patch.logs.slice(-40) : undefined;
      const normalizedPatch: Record<string, unknown> = { ...patch };
      if (typeof normalizedPatch.startedAt === 'number') {
        normalizedPatch.startedAt = serverTimestamp();
      }
      if (typeof normalizedPatch.finishedAt === 'number') {
        normalizedPatch.finishedAt = serverTimestamp();
      }
      tx.update(ref, {
        ...normalizedPatch,
        ...(safeLogs ? { logs: safeLogs } : {}),
        updatedAt: serverTimestamp(),
        stateVersion: (data.stateVersion ?? 1) + 1,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomCode}`);
  }
}

export async function leaveOnlineRoom(
  roomCode: string,
  uid: string,
  isHost: boolean,
  status: RoomStateDoc['status']
): Promise<void> {
  clearSessionRoomCode();
  if (!db) return;
  const ref = doc(db, 'rooms', roomCode);
  if (status !== 'lobby') return; // active games stay intact for other players
  try {
    if (isHost) {
      await deleteDoc(ref);
    } else {
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) return;
        const data = snap.data() as RoomStateDoc;
        if (data.status !== 'lobby') return;
        const leaving = data.players.find((p) => p.uid === uid);
        tx.update(ref, {
          memberUids: data.memberUids.filter((m) => m !== uid),
          players: data.players.filter((p) => p.uid !== uid).map((p, idx) => ({ ...p, id: idx })),
          logs: [
            ...data.logs,
            {
              id: Date.now(),
              turn: 1,
              text: `${leaving?.name ?? 'Bir oyuncu'} lobiden ayrıldı.`,
              tone: 'warn',
            },
          ].slice(-40),
          updatedAt: serverTimestamp(),
          stateVersion: (data.stateVersion ?? 1) + 1,
        });
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `rooms/${roomCode}`);
  }
}

export function subscribeToRoom(
  roomCode: string,
  onData: (room: RoomStateDoc | null) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const firestore = assertDb();
  const ref = doc(firestore, 'rooms', roomCode);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as RoomStateDoc);
    },
    (error) => {
      console.error('onSnapshot error:', error);
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  );
}

export type ColorGroup =
  | 'brown'
  | 'lightBlue'
  | 'pink'
  | 'orange'
  | 'red'
  | 'yellow'
  | 'green'
  | 'darkBlue';

export type SquareType =
  | 'GO'
  | 'PROPERTY'
  | 'CHANCE'
  | 'COMMUNITY'
  | 'TAX'
  | 'STATION'
  | 'UTILITY'
  | 'JAIL'
  | 'FREE_PARKING'
  | 'GO_TO_JAIL';

export interface SquareData {
  id: number;
  name: string;
  shortName: string;
  region?: string;
  type: SquareType;
  price?: number;
  rent?: number[]; // [base, 1H, 2H, 3H, 4H, Hotel]
  houseCost?: number;
  mortgage?: number;
  colorGroup?: ColorGroup;
  taxAmount?: number;
  stationGroup?: boolean;
  utilityGroup?: boolean;
}

export type TokenId = 'kasket' | 'taka' | 'cay' | 'findik' | 'jip' | 'kemence';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export interface Player {
  id: number;
  uid?: string | null;
  name: string;
  isAI: boolean;
  difficulty: AIDifficulty;
  token: TokenId;
  color: string;
  cash: number;
  position: number;
  inJail: boolean;
  jailTurns: number;
  jailFreeCards: number;
  bankrupt: boolean;
  doublesCount: number;
}

export interface PropertyState {
  ownerId: number | null;
  houses: number; // 0..4 houses, 5 = hotel
  mortgaged: boolean;
}

export type CardDeckType = 'CHANCE' | 'COMMUNITY';

export type CardAction =
  | { kind: 'CASH'; amount: number }
  | { kind: 'MOVE_TO'; target: number; collectGo?: boolean }
  | { kind: 'MOVE_RELATIVE'; steps: number }
  | { kind: 'NEAREST_STATION' }
  | { kind: 'NEAREST_UTILITY' }
  | { kind: 'GO_TO_JAIL' }
  | { kind: 'JAIL_FREE' }
  | { kind: 'REPAIRS'; houseCost: number; hotelCost: number }
  | { kind: 'COLLECT_FROM_ALL'; amount: number }
  | { kind: 'PAY_ALL'; amount: number };

export interface GameCard {
  id: string;
  deck: CardDeckType;
  title: string;
  text: string;
  action: CardAction;
}

export interface PendingBuy {
  squareId: number;
  playerId: number;
}

export interface PendingDebt {
  debtorId: number;
  creditorId: number | null; // null = bank
  amount: number;
  reason: string;
}

export interface AuctionState {
  squareId: number;
  currentBid: number;
  highestBidderId: number | null;
  activeBidderIds: number[];
  turnIndex: number;
  lastActionText: string;
}

export interface TradeOffer {
  id: string;
  fromPlayerId: number;
  toPlayerId: number;
  offerCash: number;
  requestCash: number;
  offerPropertyIds: number[];
  requestPropertyIds: number[];
  offerJailCards: number;
  requestJailCards: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

export interface LogEntry {
  id: number;
  turn: number;
  text: string;
  tone: 'neutral' | 'money' | 'buy' | 'warn' | 'card' | 'jail' | 'win';
  playerColor?: string;
}

export type TurnPhase =
  | 'ROLL'
  | 'BUY_DECISION'
  | 'AUCTION'
  | 'CARD_REVEAL'
  | 'DEBT'
  | 'END_TURN';

export type RoomStatus = 'lobby' | 'playing' | 'finished';

export type GameMode = 'online' | 'local';

export type ScreenState = 'LOBBY' | 'ONLINE_WAITING' | 'PLAYING' | 'GAME_OVER';

export interface PlayerSetupConfig {
  name: string;
  isAI: boolean;
  difficulty: AIDifficulty;
  token: TokenId;
}

export interface RoomStateDoc {
  roomCode: string;
  hostUid: string;
  memberUids: string[];
  status: RoomStatus;
  startingCash: number;
  houseRulesFreeParking: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  startedAt?: unknown;
  finishedAt?: unknown;
  turnCount: number;
  currentPlayerIndex: number;
  players: Player[];
  properties: Record<string, PropertyState>;
  dice: [number, number];
  hasRolledThisTurn: boolean;
  lastRollWasDouble: boolean;
  phase: TurnPhase;
  pendingBuy: PendingBuy | null;
  pendingDebt: PendingDebt | null;
  activeCardId: string | null;
  auction: AuctionState | null;
  pendingTrade: TradeOffer | null;
  chanceDeck: string[];
  communityDeck: string[];
  freeParkingPot: number;
  logs: LogEntry[];
  winnerId: number | null;
  stateVersion: number;
}

// Pure TypeScript Domain Types for Neon Pong

export type GameMode = 'AI_EASY' | 'AI_NORMAL' | 'AI_HARD' | 'LOCAL_PVP';

export type GameState = 'LOBBY' | 'COUNTDOWN' | 'IN_PLAY' | 'POINT_SCORED' | 'PAUSED' | 'GAME_OVER';

export type ItemCategory = 'PADDLE' | 'TABLE' | 'BALL_TRAIL';
export type ItemRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export interface SkinStyle {
  primaryColor: string;
  secondaryColor?: string;
  glowColor: string;
  glowStrength: number;
  trailLength?: number;
  particleColor?: string;
}

export interface ShopItem {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  price: number;
  style: SkinStyle;
  description: string;
}

export interface UserProfile {
  id: string;
  username: string;
  coins: number;
  totalWins: number;
  totalLosses: number;
  inventory: string[]; // item ids
  equipped: {
    paddle: string;
    table: string;
    trail: string;
  };
}

export interface MatchStats {
  p1Score: number;
  p2Score: number;
  winningScore: number;
  rallyCount: number;
  maxRallyCount: number;
  gameMode: GameMode;
  winner: 'P1' | 'P2' | null;
  coinsEarned: number;
}

export interface BallState {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  speed: number;
  trail: Array<{ x: number; y: number; alpha: number; radius: number }>;
}

export interface PaddleState {
  x: number;
  y: number;
  width: number;
  height: number;
  vy: number;
  speed: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  isStar?: boolean;
}

export interface AudioSettings {
  bgmVolume: number;
  sfxVolume: number;
  bgmEnabled: boolean;
  sfxEnabled: boolean;
}

export type AIDifficulty = 'EASY' | 'NORMAL' | 'HARD';

export interface AppSettings extends AudioSettings {
  crtEnabled: boolean;
  aiDifficulty: AIDifficulty;
}

export interface MatchLog {
  id: string;
  mode: GameMode;
  p1Score: number;
  p2Score: number;
  winner: 'P1' | 'P2';
  coinsRewarded: number;
  maxRally: number;
  durationSeconds: number;
  playedAt: string;
}

export interface LocalCacheStats {
  mode: 'LOCAL_CACHE_ONLY';
  indexedDbMirrorActive: boolean;
  matchHistoryCount: number;
  estimatedBytes: number;
  lastSyncedAt: string | null;
}

export interface LocalCacheBackup {
  schemaVersion: number;
  exportedAt: string;
  userProfile: UserProfile;
  settings: AppSettings;
  matchHistory: MatchLog[];
}

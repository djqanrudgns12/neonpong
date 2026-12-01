import type {
  AppSettings,
  GameMode,
  LocalCacheBackup,
  LocalCacheStats,
  MatchLog,
  UserProfile
} from '../domain/types';
import { SHOP_CATALOG } from './catalog';
import { LocalCacheDatabase } from './LocalCacheDatabase';

const STORAGE_KEYS = {
  USER_PROFILE: 'neon_pong_user_profile',
  SETTINGS: 'neon_pong_settings',
  MATCH_HISTORY: 'neon_pong_match_history'
} as const;

const MAX_MATCH_HISTORY = 50;
const SCHEMA_VERSION = 1;

const DEFAULT_PADDLE_ID =
  SHOP_CATALOG.find(item => item.category === 'PADDLE')?.id ?? 'paddle_cyber_cyan';
const DEFAULT_TABLE_ID =
  SHOP_CATALOG.find(item => item.category === 'TABLE')?.id ?? 'table_deep_abyss';
const DEFAULT_TRAIL_ID =
  SHOP_CATALOG.find(item => item.category === 'BALL_TRAIL')?.id ?? 'trail_plasma_cyan';

const VALID_ITEM_IDS = new Set(SHOP_CATALOG.map(item => item.id));

const createDefaultProfile = (): UserProfile => ({
  id: 'guest_user',
  username: 'CYBER_RACER',
  coins: 500,
  totalWins: 0,
  totalLosses: 0,
  inventory: [DEFAULT_PADDLE_ID, DEFAULT_TABLE_ID, DEFAULT_TRAIL_ID],
  equipped: {
    paddle: DEFAULT_PADDLE_ID,
    table: DEFAULT_TABLE_ID,
    trail: DEFAULT_TRAIL_ID
  }
});

const createDefaultSettings = (): AppSettings => ({
  bgmVolume: 0.5,
  sfxVolume: 0.8,
  bgmEnabled: true,
  sfxEnabled: true,
  crtEnabled: true,
  aiDifficulty: 'NORMAL'
});

const cacheDb = new LocalCacheDatabase([
  STORAGE_KEYS.USER_PROFILE,
  STORAGE_KEYS.SETTINGS,
  STORAGE_KEYS.MATCH_HISTORY
]);

function normalizeProfile(raw: Partial<UserProfile> | null | undefined): UserProfile {
  const base = createDefaultProfile();
  if (!raw || typeof raw !== 'object') return base;

  const validInventory = Array.isArray(raw.inventory)
    ? Array.from(
        new Set([
          ...base.inventory,
          ...raw.inventory.filter((id): id is string => typeof id === 'string' && VALID_ITEM_IDS.has(id))
        ])
      )
    : base.inventory;

  const rawEquipped = raw.equipped ?? base.equipped;
  const pickEquipped = (candidate: unknown, category: 'PADDLE' | 'TABLE' | 'BALL_TRAIL', fallback: string) => {
    if (typeof candidate !== 'string' || !validInventory.includes(candidate)) return fallback;
    const item = SHOP_CATALOG.find(i => i.id === candidate);
    return item && item.category === category ? candidate : fallback;
  };

  const sanitizedName =
    typeof raw.username === 'string' && raw.username.trim().length > 0
      ? raw.username.trim().slice(0, 16)
      : base.username;

  return {
    id: typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : base.id,
    username: sanitizedName,
    coins: typeof raw.coins === 'number' && Number.isFinite(raw.coins) ? Math.max(0, Math.floor(raw.coins)) : base.coins,
    totalWins:
      typeof raw.totalWins === 'number' && Number.isFinite(raw.totalWins)
        ? Math.max(0, Math.floor(raw.totalWins))
        : base.totalWins,
    totalLosses:
      typeof raw.totalLosses === 'number' && Number.isFinite(raw.totalLosses)
        ? Math.max(0, Math.floor(raw.totalLosses))
        : base.totalLosses,
    inventory: validInventory,
    equipped: {
      paddle: pickEquipped(rawEquipped.paddle, 'PADDLE', DEFAULT_PADDLE_ID),
      table: pickEquipped(rawEquipped.table, 'TABLE', DEFAULT_TABLE_ID),
      trail: pickEquipped(rawEquipped.trail, 'BALL_TRAIL', DEFAULT_TRAIL_ID)
    }
  };
}

function normalizeSettings(raw: Partial<AppSettings> | null | undefined): AppSettings {
  const base = createDefaultSettings();
  if (!raw || typeof raw !== 'object') return base;

  const clampVol = (v: unknown, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;

  const difficulty =
    raw.aiDifficulty === 'EASY' || raw.aiDifficulty === 'NORMAL' || raw.aiDifficulty === 'HARD'
      ? raw.aiDifficulty
      : base.aiDifficulty;

  return {
    bgmVolume: clampVol(raw.bgmVolume, base.bgmVolume),
    sfxVolume: clampVol(raw.sfxVolume, base.sfxVolume),
    bgmEnabled: typeof raw.bgmEnabled === 'boolean' ? raw.bgmEnabled : base.bgmEnabled,
    sfxEnabled: typeof raw.sfxEnabled === 'boolean' ? raw.sfxEnabled : base.sfxEnabled,
    crtEnabled: typeof raw.crtEnabled === 'boolean' ? raw.crtEnabled : base.crtEnabled,
    aiDifficulty: difficulty
  };
}

function normalizeMatchHistory(raw: unknown): MatchLog[] {
  if (!Array.isArray(raw)) return [];
  const validModes = new Set<GameMode>(['AI_EASY', 'AI_NORMAL', 'AI_HARD', 'LOCAL_PVP']);

  return raw
    .filter((entry): entry is MatchLog => {
      if (!entry || typeof entry !== 'object') return false;
      const item = entry as Partial<MatchLog>;
      return (
        typeof item.id === 'string' &&
        typeof item.mode === 'string' &&
        validModes.has(item.mode as GameMode) &&
        typeof item.p1Score === 'number' &&
        typeof item.p2Score === 'number' &&
        (item.winner === 'P1' || item.winner === 'P2') &&
        typeof item.playedAt === 'string'
      );
    })
    .slice(0, MAX_MATCH_HISTORY);
}

export class StorageService {
  static subscribe(listener: () => void): () => void {
    return cacheDb.subscribe(() => listener());
  }

  static async initializeLocalCache(): Promise<boolean> {
    const restored = await cacheDb.hydrateFromMirror();
    // Ensure default entries exist in local cache on first launch
    if (!cacheDb.get<UserProfile>(STORAGE_KEYS.USER_PROFILE)) {
      cacheDb.set(STORAGE_KEYS.USER_PROFILE, createDefaultProfile());
    }
    if (!cacheDb.get<AppSettings>(STORAGE_KEYS.SETTINGS)) {
      cacheDb.set(STORAGE_KEYS.SETTINGS, createDefaultSettings());
    }
    if (!cacheDb.get<MatchLog[]>(STORAGE_KEYS.MATCH_HISTORY)) {
      cacheDb.set(STORAGE_KEYS.MATCH_HISTORY, []);
    }
    return restored;
  }

  static getUserProfile(): UserProfile {
    const cached = cacheDb.get<Partial<UserProfile>>(STORAGE_KEYS.USER_PROFILE);
    return normalizeProfile(cached);
  }

  static saveUserProfile(profile: UserProfile): void {
    cacheDb.set(STORAGE_KEYS.USER_PROFILE, normalizeProfile(profile));
  }

  static updateUsername(username: string): UserProfile {
    const profile = this.getUserProfile();
    const trimmed = username.trim().slice(0, 16);
    if (trimmed.length > 0) {
      profile.username = trimmed;
      this.saveUserProfile(profile);
    }
    return this.getUserProfile();
  }

  static addCoins(amount: number): UserProfile {
    const profile = this.getUserProfile();
    profile.coins = Math.max(0, profile.coins + Math.floor(amount));
    this.saveUserProfile(profile);
    return profile;
  }

  static recordMatchResult(
    isWin: boolean,
    coinsReward: number,
    details?: {
      mode: GameMode;
      p1Score: number;
      p2Score: number;
      winner: 'P1' | 'P2';
      maxRally: number;
      durationSeconds: number;
    }
  ): UserProfile {
    const profile = this.getUserProfile();
    if (details?.mode !== 'LOCAL_PVP') {
      if (isWin) {
        profile.totalWins += 1;
      } else {
        profile.totalLosses += 1;
      }
    }
    profile.coins = Math.max(0, profile.coins + Math.max(0, Math.floor(coinsReward)));
    this.saveUserProfile(profile);

    if (details) {
      this.appendMatchLog({
        id:
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `match_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        mode: details.mode,
        p1Score: details.p1Score,
        p2Score: details.p2Score,
        winner: details.winner,
        coinsRewarded: Math.max(0, Math.floor(coinsReward)),
        maxRally: Math.max(0, Math.floor(details.maxRally)),
        durationSeconds: Math.max(1, Math.round(details.durationSeconds)),
        playedAt: new Date().toISOString()
      });
    }

    return profile;
  }

  static getMatchHistory(): MatchLog[] {
    const cached = cacheDb.get<unknown>(STORAGE_KEYS.MATCH_HISTORY);
    return normalizeMatchHistory(cached);
  }

  static appendMatchLog(log: MatchLog): MatchLog[] {
    const current = this.getMatchHistory();
    const updated = [log, ...current].slice(0, MAX_MATCH_HISTORY);
    cacheDb.set(STORAGE_KEYS.MATCH_HISTORY, updated);
    return updated;
  }

  static clearMatchHistory(): void {
    cacheDb.set(STORAGE_KEYS.MATCH_HISTORY, []);
  }

  static buyItem(itemId: string): { success: boolean; message: string; profile: UserProfile } {
    const profile = this.getUserProfile();
    const item = SHOP_CATALOG.find(i => i.id === itemId);

    if (!item) {
      return { success: false, message: '아이템을 찾을 수 없습니다.', profile };
    }

    if (profile.inventory.includes(itemId)) {
      return { success: false, message: '이미 보유 중인 아이템입니다.', profile };
    }

    if (profile.coins < item.price) {
      return {
        success: false,
        message: `코인이 부족합니다! (필요: ${item.price}, 보유: ${profile.coins})`,
        profile
      };
    }

    profile.coins -= item.price;
    profile.inventory.push(itemId);
    this.saveUserProfile(profile);

    return { success: true, message: `[${item.name}] 구매 완료!`, profile };
  }

  static equipItem(itemId: string): UserProfile {
    const profile = this.getUserProfile();
    const item = SHOP_CATALOG.find(i => i.id === itemId);

    if (!item || !profile.inventory.includes(itemId)) {
      return profile;
    }

    if (item.category === 'PADDLE') {
      profile.equipped.paddle = itemId;
    } else if (item.category === 'TABLE') {
      profile.equipped.table = itemId;
    } else if (item.category === 'BALL_TRAIL') {
      profile.equipped.trail = itemId;
    }

    this.saveUserProfile(profile);
    return profile;
  }

  static getSettings(): AppSettings {
    const cached = cacheDb.get<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS);
    return normalizeSettings(cached);
  }

  static saveSettings(settings: AppSettings): void {
    cacheDb.set(STORAGE_KEYS.SETTINGS, normalizeSettings(settings));
  }

  static getCacheStats(): LocalCacheStats {
    return cacheDb.getStats(this.getMatchHistory().length);
  }

  static exportBackup(): LocalCacheBackup {
    return {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      userProfile: this.getUserProfile(),
      settings: this.getSettings(),
      matchHistory: this.getMatchHistory()
    };
  }

  static importBackup(rawJson: string): {
    success: boolean;
    message: string;
    profile: UserProfile;
    settings: AppSettings;
  } {
    try {
      const parsed = JSON.parse(rawJson) as Partial<LocalCacheBackup>;
      if (!parsed || typeof parsed !== 'object' || !parsed.userProfile) {
        return {
          success: false,
          message: '올바른 NEON PONG 백업 파일 형식이 아닙니다.',
          profile: this.getUserProfile(),
          settings: this.getSettings()
        };
      }

      const nextProfile = normalizeProfile(parsed.userProfile);
      const nextSettings = normalizeSettings(parsed.settings);
      const nextHistory = normalizeMatchHistory(parsed.matchHistory);

      cacheDb.set(STORAGE_KEYS.USER_PROFILE, nextProfile);
      cacheDb.set(STORAGE_KEYS.SETTINGS, nextSettings);
      cacheDb.set(STORAGE_KEYS.MATCH_HISTORY, nextHistory);

      return {
        success: true,
        message: `로컬 캐시 복원 완료! (전적 ${nextHistory.length}건, 보유 코인 ${nextProfile.coins})`,
        profile: nextProfile,
        settings: nextSettings
      };
    } catch {
      return {
        success: false,
        message: 'JSON 파싱 오류: 백업 파일을 읽을 수 없습니다.',
        profile: this.getUserProfile(),
        settings: this.getSettings()
      };
    }
  }

  static resetAllData(): UserProfile {
    cacheDb.clearAll();
    const freshProfile = createDefaultProfile();
    const freshSettings = createDefaultSettings();
    cacheDb.set(STORAGE_KEYS.USER_PROFILE, freshProfile);
    cacheDb.set(STORAGE_KEYS.SETTINGS, freshSettings);
    cacheDb.set(STORAGE_KEYS.MATCH_HISTORY, []);
    return freshProfile;
  }
}

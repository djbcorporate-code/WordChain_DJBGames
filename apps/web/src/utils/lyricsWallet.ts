import {
  getLyricsDailyDateKey,
  LYRICS_SHOP_ITEMS,
  LyricsShopItem,
  LyricsWaveformThemeId,
} from '@wordchain/shared';

export interface LyricsWalletState {
  coins: number;
  hints5050: number;
  ownedItemIds: string[];
  equippedTheme: LyricsWaveformThemeId;
  equippedBadge?: string;
  dailyCompletedDate?: string;
  dailyStreak: number;
  bestStreak: number;
  totalPlayed: number;
  totalCorrect: number;
  totalAnswered: number;
  highScore: number;
}

const DEFAULT_WALLET: LyricsWalletState = {
  coins: 250,
  hints5050: 3,
  ownedItemIds: ['theme_neon_pulse'],
  equippedTheme: 'NEON_PULSE',
  equippedBadge: undefined,
  dailyCompletedDate: undefined,
  dailyStreak: 0,
  bestStreak: 0,
  totalPlayed: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  highScore: 0,
};

function storageKey(userId?: string): string {
  return `djb_lyrics_wallet_v1:${userId || 'guest'}`;
}

export function loadLyricsWallet(userId?: string): LyricsWalletState {
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return { ...DEFAULT_WALLET };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_WALLET,
      ...parsed,
      ownedItemIds: Array.isArray(parsed.ownedItemIds)
        ? Array.from(new Set(['theme_neon_pulse', ...parsed.ownedItemIds]))
        : ['theme_neon_pulse'],
    };
  } catch {
    return { ...DEFAULT_WALLET };
  }
}

export function saveLyricsWallet(wallet: LyricsWalletState, userId?: string): void {
  try {
    window.localStorage.setItem(storageKey(userId), JSON.stringify(wallet));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLyricsRunRewards(
  userId: string | undefined,
  params: {
    coinsEarned: number;
    score: number;
    correctCount: number;
    answeredCount: number;
    bestStreak: number;
    isDaily?: boolean;
  }
): LyricsWalletState {
  const current = loadLyricsWallet(userId);
  const todayKey = getLyricsDailyDateKey();
  let dailyStreak = current.dailyStreak;
  let dailyCompletedDate = current.dailyCompletedDate;

  if (params.isDaily && current.dailyCompletedDate !== todayKey) {
    // Check if yesterday was completed for streak continuity
    const yesterday = new Date(Date.now() - 86400 * 1000);
    const yesterdayKey = getLyricsDailyDateKey(yesterday);
    dailyStreak = current.dailyCompletedDate === yesterdayKey ? current.dailyStreak + 1 : 1;
    dailyCompletedDate = todayKey;
  }

  const next: LyricsWalletState = {
    ...current,
    coins: current.coins + Math.max(0, params.coinsEarned),
    bestStreak: Math.max(current.bestStreak, params.bestStreak),
    totalPlayed: current.totalPlayed + 1,
    totalCorrect: current.totalCorrect + params.correctCount,
    totalAnswered: current.totalAnswered + params.answeredCount,
    highScore: Math.max(current.highScore, params.score),
    dailyCompletedDate,
    dailyStreak,
  };

  saveLyricsWallet(next, userId);
  return next;
}

export function consumeLyricsHint(userId: string | undefined): LyricsWalletState | null {
  const current = loadLyricsWallet(userId);
  if (current.hints5050 <= 0) return null;
  const next = { ...current, hints5050: current.hints5050 - 1 };
  saveLyricsWallet(next, userId);
  return next;
}

export function purchaseLyricsShopItem(
  userId: string | undefined,
  itemId: string
): { ok: boolean; wallet: LyricsWalletState; error?: string } {
  const current = loadLyricsWallet(userId);
  const item: LyricsShopItem | undefined = LYRICS_SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, wallet: current, error: 'Item not found.' };

  if (item.kind !== 'HINT_PACK' && current.ownedItemIds.includes(item.id)) {
    // Already owned — equip immediately!
    const equipped: LyricsWalletState = {
      ...current,
      equippedTheme: item.kind === 'THEME' && item.themeId ? item.themeId : current.equippedTheme,
      equippedBadge: item.kind === 'BADGE' ? item.badgeText : current.equippedBadge,
    };
    saveLyricsWallet(equipped, userId);
    return { ok: true, wallet: equipped };
  }

  if (current.coins < item.priceCoins) {
    return { ok: false, wallet: current, error: 'Not enough coins yet. Play songs or Daily Challenge!' };
  }

  const next: LyricsWalletState = {
    ...current,
    coins: current.coins - item.priceCoins,
    hints5050: current.hints5050 + (item.hintQuantity || 0),
    ownedItemIds:
      item.kind === 'HINT_PACK'
        ? current.ownedItemIds
        : Array.from(new Set([...current.ownedItemIds, item.id])),
    equippedTheme: item.kind === 'THEME' && item.themeId ? item.themeId : current.equippedTheme,
    equippedBadge: item.kind === 'BADGE' ? item.badgeText : current.equippedBadge,
  };

  saveLyricsWallet(next, userId);
  return { ok: true, wallet: next };
}

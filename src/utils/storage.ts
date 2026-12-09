import { ACHIEVEMENTS, GAMES_CATALOG, getDailyChallenges, getTodayDateKey } from '../data/gamesCatalog';
import { GameId, GameProgress, PlatformSaveState, PlatformSettings, PlayerProfile } from '../types/platform';

const STORAGE_KEY = 'nexora_play_save_v1';

function createInitialProgress(): Record<GameId, GameProgress> {
  const map = {} as Record<GameId, GameProgress>;
  for (const g of GAMES_CATALOG) {
    map[g.id] = {
      bestScore: 0,
      highestLevel: 1,
      starsByLevel: {},
      playsCount: 0
    };
  }
  return map;
}

export function createDefaultSaveState(): PlatformSaveState {
  const today = getTodayDateKey();
  return {
    profile: {
      name: 'Player One',
      avatarId: 0,
      coins: 120,
      xp: 0,
      joinedAt: Date.now()
    },
    settings: {
      muted: false,
      volume: 0.65,
      reducedMotion: false,
      showTouchControls: true
    },
    progress: createInitialProgress(),
    favorites: ['brick-breaker', 'match-3'],
    recentlyPlayed: [],
    unlockedAchievements: [],
    completedDailyIds: {},
    dailyStreak: 1,
    lastActiveDate: today
  };
}

export function loadSaveState(): PlatformSaveState {
  const fallback = createDefaultSaveState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlatformSaveState>;
    const mergedProgress = createInitialProgress();
    if (parsed.progress) {
      for (const g of GAMES_CATALOG) {
        if (parsed.progress[g.id]) {
          mergedProgress[g.id] = {
            ...mergedProgress[g.id],
            ...parsed.progress[g.id],
            starsByLevel: parsed.progress[g.id].starsByLevel || {}
          };
        }
      }
    }
    const today = getTodayDateKey();
    let streak = parsed.dailyStreak ?? 1;
    const lastDate = parsed.lastActiveDate || today;
    if (lastDate !== today) {
      const prev = new Date(lastDate);
      const curr = new Date(today);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        streak += 1;
      } else if (diffDays > 1) {
        streak = 1;
      }
    }

    return {
      profile: { ...fallback.profile, ...(parsed.profile || {}) },
      settings: { ...fallback.settings, ...(parsed.settings || {}) },
      progress: mergedProgress,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : fallback.favorites,
      recentlyPlayed: Array.isArray(parsed.recentlyPlayed) ? parsed.recentlyPlayed : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
      completedDailyIds: parsed.completedDailyIds || {},
      dailyStreak: streak,
      lastActiveDate: today
    };
  } catch {
    return fallback;
  }
}

export function persistSaveState(state: PlatformSaveState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function getTotalStars(state: PlatformSaveState): number {
  let total = 0;
  for (const g of GAMES_CATALOG) {
    const starsMap = state.progress[g.id]?.starsByLevel || {};
    for (const s of Object.values(starsMap)) {
      total += s;
    }
  }
  return total;
}

export function getMaxPossibleStars(): number {
  return GAMES_CATALOG.reduce((sum, g) => sum + g.totalLevels * 3, 0);
}

export function getTotalPlays(state: PlatformSaveState): number {
  return GAMES_CATALOG.reduce((sum, g) => sum + (state.progress[g.id]?.playsCount || 0), 0);
}

export function evaluateAchievementsAndDailies(
  state: PlatformSaveState,
  event: {
    gameId: GameId;
    score?: number;
    levelCompleted?: number;
    starsEarned?: number;
    directAchievementId?: string;
  }
): {
  nextState: PlatformSaveState;
  newlyUnlockedAchievements: string[];
  newlyCompletedDailies: string[];
  bonusCoins: number;
} {
  const next: PlatformSaveState = {
    ...state,
    profile: { ...state.profile },
    unlockedAchievements: [...state.unlockedAchievements],
    completedDailyIds: { ...state.completedDailyIds }
  };

  const newlyUnlockedAchievements: string[] = [];
  const newlyCompletedDailies: string[] = [];
  let bonusCoins = 0;

  const unlock = (id: string) => {
    if (!next.unlockedAchievements.includes(id)) {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def) {
        next.unlockedAchievements.push(id);
        newlyUnlockedAchievements.push(id);
        bonusCoins += def.rewardCoins;
      }
    }
  };

  if (event.directAchievementId) {
    unlock(event.directAchievementId);
  }

  if (event.levelCompleted) {
    unlock('first_victory');
  }
  if ((event.starsEarned || 0) >= 3) {
    unlock('triple_crown');
  }

  const playedUnique = GAMES_CATALOG.filter((g) => (next.progress[g.id]?.playsCount || 0) > 0).length;
  if (playedUnique >= 5) unlock('explorer_5');
  if (playedUnique >= 10) unlock('explorer_10');

  if (event.gameId === 'brick-breaker' && (event.score || 0) >= 1500) unlock('brick_master');
  if (event.gameId === 'match-3' && (event.score || 0) >= 1200) unlock('gem_cascade');
  if (event.gameId === 'water-sort' && (event.levelCompleted || 0) >= 3) unlock('pure_chemist');
  if (event.gameId === 'bubble-shooter' && (event.score || 0) >= 1000) unlock('bubble_drop');
  if (event.gameId === 'spot-the-difference' && (event.starsEarned || 0) >= 3) unlock('sharp_observer');
  if (event.gameId === 'maze-escape' && (event.levelCompleted || 0) >= 3) unlock('maze_runner');
  if (event.gameId === 'physics-puzzle' && (event.starsEarned || 0) >= 3) unlock('gravity_architect');

  // Check daily challenges
  const today = getTodayDateKey();
  const todaysCompleted = [...(next.completedDailyIds[today] || [])];
  const challenges = getDailyChallenges(today);
  for (const ch of challenges) {
    if (ch.gameId !== event.gameId) continue;
    if (todaysCompleted.includes(ch.id)) continue;

    let hit = false;
    if (ch.targetType === 'score' && (event.score || 0) >= ch.targetValue) hit = true;
    if (ch.targetType === 'level' && (event.levelCompleted || 0) >= ch.targetValue) hit = true;
    if (ch.targetType === 'plays') hit = true;

    if (hit) {
      todaysCompleted.push(ch.id);
      newlyCompletedDailies.push(ch.id);
      bonusCoins += ch.rewardCoins;
    }
  }
  next.completedDailyIds[today] = todaysCompleted;
  next.profile.coins += bonusCoins;

  if (next.profile.coins >= 500) {
    unlock('coin_collector');
  }

  return {
    nextState: next,
    newlyUnlockedAchievements,
    newlyCompletedDailies,
    bonusCoins
  };
}

export function updateProfile(
  state: PlatformSaveState,
  patch: Partial<PlayerProfile>
): PlatformSaveState {
  return {
    ...state,
    profile: { ...state.profile, ...patch }
  };
}

export function updateSettings(
  state: PlatformSaveState,
  patch: Partial<PlatformSettings>
): PlatformSaveState {
  return {
    ...state,
    settings: { ...state.settings, ...patch }
  };
}

export type GameId =
  | 'brick-breaker'
  | 'hidden-object'
  | 'match-3'
  | 'number-merge-2048'
  | 'water-sort'
  | 'bubble-shooter'
  | 'spot-the-difference'
  | 'maze-escape'
  | 'memory-match'
  | 'physics-puzzle';

export type GameCategory = 'arcade' | 'puzzle' | 'logic' | 'visual';

export interface GameMeta {
  id: GameId;
  title: string;
  subtitle: string;
  category: GameCategory;
  totalLevels: number;
  accentColor: string;
  thumbnailImage?: string;
  controlsDesktop: string;
  controlsMobile: string;
  instructions: string[];
  estimatedTime: string;
}

export interface LevelResult {
  score: number;
  stars: 1 | 2 | 3;
  coinsEarned: number;
  summaryText?: string;
}

export interface GameModuleProps {
  level: number;
  maxLevels: number;
  isPaused: boolean;
  restartSeed: number;
  onScoreChange: (score: number) => void;
  onLevelComplete: (result: LevelResult) => void;
  onGameOver: (finalScore: number, reason?: string) => void;
  onUnlockAchievement?: (achievementId: string) => void;
}

export interface GameProgress {
  bestScore: number;
  highestLevel: number;
  starsByLevel: Record<number, number>;
  playsCount: number;
  lastPlayedAt?: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  iconName: string;
  gameId?: GameId;
}

export interface DailyChallengeDef {
  id: string;
  gameId: GameId;
  title: string;
  description: string;
  targetType: 'score' | 'level' | 'plays';
  targetValue: number;
  rewardCoins: number;
}

export interface PlayerProfile {
  name: string;
  avatarId: number;
  coins: number;
  xp: number;
  joinedAt: number;
}

export interface PlatformSettings {
  muted: boolean;
  volume: number;
  reducedMotion: boolean;
  showTouchControls: boolean;
}

export interface PlatformSaveState {
  profile: PlayerProfile;
  settings: PlatformSettings;
  progress: Record<GameId, GameProgress>;
  favorites: GameId[];
  recentlyPlayed: GameId[];
  unlockedAchievements: string[];
  completedDailyIds: Record<string, string[]>; // dateKey -> challengeIds
  dailyStreak: number;
  lastActiveDate: string;
}

export type PlatformRoute = 'home' | 'games' | 'challenges' | 'profile';

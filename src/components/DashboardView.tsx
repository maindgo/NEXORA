import React, { useMemo, useState } from 'react';
import { ArrowRight, Flame, Heart, Play, Search, Sparkles, Star, Trophy, Volume2, VolumeX } from 'lucide-react';
import { ACHIEVEMENTS, GAMES_CATALOG, HERO_ARTWORK_URL, getDailyChallenges, getGameById, getTodayDateKey } from '../data/gamesCatalog';
import { GameCategory, GameId, PlatformRoute, PlatformSaveState } from '../types/platform';
import { getMaxPossibleStars, getTotalPlays, getTotalStars } from '../utils/storage';
import { GameCard } from './GameCard';
import { sound } from '../utils/sound';

interface DashboardViewProps {
  saveState: PlatformSaveState;
  onPlayGame: (gameId: GameId) => void;
  onToggleFavorite: (gameId: GameId) => void;
  onNavigate: (route: PlatformRoute) => void;
  onToggleMute: () => void;
}

const CATEGORIES: { id: 'all' | GameCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'puzzle', label: 'Puzzle' },
  { id: 'logic', label: 'Logic' },
  { id: 'visual', label: 'Visual' }
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  saveState,
  onPlayGame,
  onToggleFavorite,
  onNavigate,
  onToggleMute
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | GameCategory>('all');
  const [heroImgError, setHeroImgError] = useState(false);

  const totalStars = getTotalStars(saveState);
  const maxStars = getMaxPossibleStars();
  const totalPlays = getTotalPlays(saveState);
  const todayKey = getTodayDateKey();
  const dailyChallenges = useMemo(() => getDailyChallenges(todayKey), [todayKey]);
  const completedToday = saveState.completedDailyIds[todayKey] || [];

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GAMES_CATALOG.filter((game) => {
      const catMatch = selectedCategory === 'all' || game.category === selectedCategory;
      const textMatch =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.subtitle.toLowerCase().includes(q) ||
        game.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [searchQuery, selectedCategory]);

  const recentGames = useMemo(
    () => saveState.recentlyPlayed.map((id) => getGameById(id)).slice(0, 4),
    [saveState.recentlyPlayed]
  );

  const favoriteGames = useMemo(
    () => saveState.favorites.map((id) => getGameById(id)).slice(0, 4),
    [saveState.favorites]
  );

  const featuredChallenge = dailyChallenges.find((c) => !completedToday.includes(c.id)) || dailyChallenges[0];
  const featuredGame = getGameById(featuredChallenge.gameId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* 2-Column Balanced Hero Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-[#0F1532] border border-white/8 rounded-3xl p-7 sm:p-9">
          <div>
            <p className="text-sm font-semibold text-violet-300 mb-3">
              Play. Think. Discover. Repeat.
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.08] text-balance mb-4">
              Ten handcrafted arcade &amp; puzzle worlds.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-xl mb-7">
              Jump straight into responsive canvas arcade hits, spatial physics contraptions, and crisp logic puzzles—each with progressive levels, star ratings, and instant local save.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onPlayGame(featuredGame.id);
              }}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-300"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play {featuredGame.title}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onNavigate('challenges');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-slate-200 bg-white/6 hover:bg-white/12 border border-white/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Daily Challenges ({completedToday.length}/{dailyChallenges.length})</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative rounded-3xl overflow-hidden border border-white/8 bg-[#12183A] min-h-[260px] lg:min-h-full">
          {!heroImgError ? (
            <img
              src={HERO_ARTWORK_URL}
              alt="NEXORA PLAY arcade showcase"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-violet-900/50 via-[#0F1532] to-cyan-900/40 flex items-center justify-center p-8">
              <Sparkles className="w-16 h-16 text-violet-400" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080B1A] via-[#080B1A]/35 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-amber-300 mb-1">
                Today’s Featured Challenge · +{featuredChallenge.rewardCoins} Coins
              </div>
              <div className="font-display text-xl font-bold text-white">
                {featuredChallenge.title}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">{featuredChallenge.description}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onPlayGame(featuredGame.id);
              }}
              className="px-4 py-2 rounded-lg text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Launch Stage
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Player Stats Strip */}
      <section aria-label="Player Progress Summary" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0F1532] border border-white/8 rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-400 mb-1">Coins Treasury</div>
            <div className="font-mono text-2xl font-bold tabular-nums text-amber-400">
              {saveState.profile.coins.toLocaleString()}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/12 flex items-center justify-center text-amber-400 font-display font-bold text-lg">
            C
          </div>
        </div>

        <div className="bg-[#0F1532] border border-white/8 rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-400 mb-1">Stars Collected</div>
            <div className="font-mono text-2xl font-bold tabular-nums text-white">
              {totalStars} <span className="text-sm font-normal text-slate-400">/ {maxStars}</span>
            </div>
          </div>
          <Star className="w-6 h-6 text-amber-400 fill-amber-400 shrink-0" />
        </div>

        <div className="bg-[#0F1532] border border-white/8 rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-400 mb-1">Achievements</div>
            <div className="font-mono text-2xl font-bold tabular-nums text-white">
              {saveState.unlockedAchievements.length}{' '}
              <span className="text-sm font-normal text-slate-400">/ {ACHIEVEMENTS.length}</span>
            </div>
          </div>
          <Trophy className="w-6 h-6 text-violet-400 shrink-0" />
        </div>

        <div className="bg-[#0F1532] border border-white/8 rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-400 mb-1">Sessions Played</div>
            <div className="font-mono text-2xl font-bold tabular-nums text-cyan-300">
              {totalPlays}
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={saveState.settings.muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="w-10 h-10 rounded-xl bg-white/6 hover:bg-white/12 flex items-center justify-center text-slate-200 transition-colors cursor-pointer"
          >
            {saveState.settings.muted ? <VolumeX className="w-5 h-5 text-slate-400" /> : <Volume2 className="w-5 h-5 text-cyan-300" />}
          </button>
        </div>
      </section>

      {/* Recently Played & Favorites Quick Access */}
      {(recentGames.length > 0 || favoriteGames.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {recentGames.length > 0 && (
            <div className="bg-[#0F1532] border border-white/8 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold text-white">Recently Played</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('games')}
                  className="text-xs font-semibold text-violet-300 hover:text-violet-200 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Browse All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-2.5">
                {recentGames.map((g) => {
                  const p = saveState.progress[g.id];
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onPlayGame(g.id);
                      }}
                      className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white/4 hover:bg-white/8 transition-colors text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{g.title}</div>
                        <div className="text-xs text-slate-400 font-mono tabular-nums">
                          Best {p.bestScore.toLocaleString()} · Stage {Math.min(p.highestLevel, g.totalLevels)}/{g.totalLevels}
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-600/25 text-violet-200 whitespace-nowrap shrink-0">
                        Resume
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {favoriteGames.length > 0 && (
            <div className="bg-[#0F1532] border border-white/8 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
                  <span>Favorite Games</span>
                </h2>
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {saveState.favorites.length} saved
                </span>
              </div>
              <div className="space-y-2.5">
                {favoriteGames.map((g) => {
                  const p = saveState.progress[g.id];
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onPlayGame(g.id);
                      }}
                      className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white/4 hover:bg-white/8 transition-colors text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{g.title}</div>
                        <div className="text-xs text-slate-400">
                          {g.category.charAt(0).toUpperCase() + g.category.slice(1)} · {p.playsCount} plays
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/20 text-cyan-200 whitespace-nowrap shrink-0">
                        Play
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Search & Category Filter + 10-Game Library */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Game Library</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              10 complete casual titles with progressive levels and instant save.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search games..."
                aria-label="Search games"
                className="w-full sm:w-56 pl-10 pr-4 py-2 text-sm bg-[#0F1532] border border-white/10 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#0F1532] border border-white/8 rounded-xl overflow-x-auto">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setSelectedCategory(cat.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filteredGames.length === 0 ? (
          <div className="bg-[#0F1532] border border-white/8 rounded-2xl p-12 text-center">
            <p className="text-slate-300 font-medium mb-3">No games match “{searchQuery}”.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-500 cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                progress={saveState.progress[game.id]}
                isFavorite={saveState.favorites.includes(game.id)}
                onToggleFavorite={onToggleFavorite}
                onPlay={onPlayGame}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Heart, Search } from 'lucide-react';
import { GAMES_CATALOG } from '../data/gamesCatalog';
import { GameCategory, GameId, PlatformSaveState } from '../types/platform';
import { GameCard } from './GameCard';
import { sound } from '../utils/sound';

interface AllGamesViewProps {
  saveState: PlatformSaveState;
  onPlayGame: (gameId: GameId) => void;
  onToggleFavorite: (gameId: GameId) => void;
}

type FilterMode = 'all' | GameCategory | 'favorites';
type SortMode = 'featured' | 'alphabetical' | 'most-played' | 'highest-score';

export const AllGamesView: React.FC<AllGamesViewProps> = ({
  saveState,
  onPlayGame,
  onToggleFavorite
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [sort, setSort] = useState<SortMode>('featured');

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = GAMES_CATALOG.filter((g) => {
      const matchFilter =
        filter === 'all' ||
        (filter === 'favorites' ? saveState.favorites.includes(g.id) : g.category === filter);
      const matchSearch =
        !q || g.title.toLowerCase().includes(q) || g.subtitle.toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });

    if (sort === 'alphabetical') {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sort === 'most-played') {
      return [...filtered].sort(
        (a, b) => saveState.progress[b.id].playsCount - saveState.progress[a.id].playsCount
      );
    }
    if (sort === 'highest-score') {
      return [...filtered].sort(
        (a, b) => saveState.progress[b.id].bestScore - saveState.progress[a.id].bestScore
      );
    }
    return filtered;
  }, [search, filter, sort, saveState]);

  const filterButtons: { id: FilterMode; label: string }[] = [
    { id: 'all', label: 'All (10)' },
    { id: 'arcade', label: 'Arcade' },
    { id: 'puzzle', label: 'Puzzle' },
    { id: 'logic', label: 'Logic' },
    { id: 'visual', label: 'Visual' },
    { id: 'favorites', label: 'Favorites' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">All Games</h1>
          <p className="text-sm text-slate-400 mt-1">
            Filter by genre, search by title, or jump back into your favorites.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find a title..."
              className="w-full sm:w-60 pl-10 pr-4 py-2 text-sm bg-[#0F1532] border border-white/10 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            aria-label="Sort games"
            className="px-3.5 py-2 text-sm bg-[#0F1532] border border-white/10 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500 cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="alphabetical">Sort: A – Z</option>
            <option value="most-played">Sort: Most Played</option>
            <option value="highest-score">Sort: Best Score</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-1.5 p-1.5 bg-[#0F1532] border border-white/8 rounded-xl overflow-x-auto w-fit max-w-full">
        {filterButtons.map((btn) => {
          const active = filter === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setFilter(btn.id);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {btn.id === 'favorites' && <Heart className="w-3.5 h-3.5" />}
              <span>{btn.label}</span>
            </button>
          );
        })}
      </div>

      {list.length === 0 ? (
        <div className="bg-[#0F1532] border border-white/8 rounded-2xl p-12 text-center">
          <p className="text-slate-300 mb-4">No games found for this filter.</p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearch('');
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-500 cursor-pointer"
          >
            Show All Games
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((g) => (
            <GameCard
              key={g.id}
              game={g}
              progress={saveState.progress[g.id]}
              isFavorite={saveState.favorites.includes(g.id)}
              onToggleFavorite={onToggleFavorite}
              onPlay={onPlayGame}
            />
          ))}
        </div>
      )}
    </div>
  );
};

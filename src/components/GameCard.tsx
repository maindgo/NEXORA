import React from 'react';
import { Heart, Play, Star } from 'lucide-react';
import { GameMeta, GameProgress } from '../types/platform';
import { GameThumbnail } from './GameThumbnail';
import { sound } from '../utils/sound';

interface GameCardProps {
  game: GameMeta;
  progress: GameProgress;
  isFavorite: boolean;
  onToggleFavorite: (gameId: GameMeta['id']) => void;
  onPlay: (gameId: GameMeta['id']) => void;
}

const CATEGORY_LABEL: Record<GameMeta['category'], string> = {
  arcade: 'Arcade',
  puzzle: 'Puzzle',
  logic: 'Logic',
  visual: 'Visual'
};

export const GameCard: React.FC<GameCardProps> = ({
  game,
  progress,
  isFavorite,
  onToggleFavorite,
  onPlay
}) => {
  const earnedStars = Object.values(progress.starsByLevel).reduce((sum, s) => sum + s, 0);
  const maxStars = game.totalLevels * 3;

  return (
    <article className="group flex flex-col bg-[#0F1532] border border-white/8 rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-1 hover:border-violet-400/35">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <GameThumbnail
          gameId={game.id}
          title={game.title}
          thumbnailImage={game.thumbnailImage}
          accentColor={game.accentColor}
          className="w-full h-full"
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sound.playClick();
            onToggleFavorite(game.id);
          }}
          aria-label={isFavorite ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
          className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
            isFavorite
              ? 'bg-rose-500/90 text-white'
              : 'bg-[#080B1A]/70 text-slate-300 hover:text-white hover:bg-[#080B1A]/90'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-medium text-slate-200">
          <span className="font-mono tabular-nums flex items-center gap-1 bg-[#080B1A]/75 backdrop-blur-sm px-2.5 py-1 rounded-md">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            {earnedStars}/{maxStars}
          </span>
          {progress.bestScore > 0 && (
            <span className="font-mono tabular-nums bg-[#080B1A]/75 backdrop-blur-sm px-2.5 py-1 rounded-md text-slate-200">
              Best {progress.bestScore.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
          <span>{CATEGORY_LABEL[game.category]}</span>
          <span aria-hidden="true">·</span>
          <span>{game.totalLevels} Levels</span>
          <span aria-hidden="true">·</span>
          <span>{game.estimatedTime}</span>
        </div>

        <h3 className="font-display text-lg font-bold text-white leading-snug mb-2">
          {game.title}
        </h3>

        <p className="text-sm text-slate-300/90 leading-relaxed line-clamp-2 mb-5 flex-1">
          {game.subtitle}
        </p>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/6">
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Stage {Math.min(progress.highestLevel, game.totalLevels)} of {game.totalLevels}
          </span>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onPlay(game.id);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-300"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play</span>
          </button>
        </div>
      </div>
    </article>
  );
};

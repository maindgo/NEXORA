import React, { useState } from 'react';
import { Check, Edit3, Play, Star, Trophy } from 'lucide-react';
import { ACHIEVEMENTS, GAMES_CATALOG } from '../data/gamesCatalog';
import { GameId, PlatformSaveState } from '../types/platform';
import { getMaxPossibleStars, getTotalPlays, getTotalStars } from '../utils/storage';
import { sound } from '../utils/sound';

interface ProfileViewProps {
  saveState: PlatformSaveState;
  onUpdateProfileName: (name: string) => void;
  onUpdateAvatar: (avatarId: number) => void;
  onPlayGame: (gameId: GameId) => void;
}

const AVATARS = [
  { id: 0, label: 'Nebula', bg: 'from-violet-600 to-indigo-600', glyph: 'N' },
  { id: 1, label: 'Cyan Pulse', bg: 'from-cyan-500 to-blue-600', glyph: 'C' },
  { id: 2, label: 'Solar', bg: 'from-amber-500 to-orange-600', glyph: 'S' },
  { id: 3, label: 'Emerald', bg: 'from-emerald-500 to-teal-600', glyph: 'E' },
  { id: 4, label: 'Crimson', bg: 'from-rose-500 to-pink-600', glyph: 'R' }
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  saveState,
  onUpdateProfileName,
  onUpdateAvatar,
  onPlayGame
}) => {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(saveState.profile.name);

  const totalStars = getTotalStars(saveState);
  const maxStars = getMaxPossibleStars();
  const totalPlays = getTotalPlays(saveState);
  const playerLevel = Math.floor(saveState.profile.xp / 250) + 1;
  const xpIntoLevel = saveState.profile.xp % 250;
  const activeAvatar = AVATARS[saveState.profile.avatarId] || AVATARS[0];

  const handleSaveName = () => {
    const trimmed = draftName.trim();
    if (trimmed) {
      onUpdateProfileName(trimmed.slice(0, 24));
    }
    setEditing(false);
    sound.playClick();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Player Identity Header */}
      <section className="bg-[#0F1532] border border-white/8 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div
            className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${activeAvatar.bg} flex items-center justify-center font-display text-3xl font-extrabold text-white shrink-0`}
          >
            {saveState.profile.name.charAt(0).toUpperCase() || activeAvatar.glyph}
          </div>

          <div>
            {editing ? (
              <div className="flex items-center gap-2 mb-1.5">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  maxLength={24}
                  autoFocus
                  className="px-3 py-1.5 rounded-lg bg-[#080B1A] border border-violet-500 text-white text-base font-bold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveName}
                  className="p-2 rounded-lg bg-violet-600 text-white hover:bg-violet-500 cursor-pointer"
                  aria-label="Save player name"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 mb-1">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {saveState.profile.name}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(saveState.profile.name);
                    setEditing(true);
                  }}
                  aria-label="Edit player name"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/6 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="text-sm text-slate-400">
              Rank Level {playerLevel} · {saveState.profile.xp.toLocaleString()} XP · {totalPlays} Games Played
            </div>

            <div className="mt-3 max-w-xs">
              <div className="flex justify-between text-xs text-slate-400 mb-1 font-mono tabular-nums">
                <span>Next Rank</span>
                <span>{xpIntoLevel} / 250 XP</span>
              </div>
              <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                <div
                  className="h-full bg-violet-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.round((xpIntoLevel / 250) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Avatar Picker + Quick Summary */}
        <div className="flex flex-col sm:items-end gap-3">
          <div className="text-xs font-medium text-slate-400">Avatar Emblem</div>
          <div className="flex items-center gap-2">
            {AVATARS.map((av) => (
              <button
                key={av.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onUpdateAvatar(av.id);
                }}
                aria-label={`Select ${av.label} avatar`}
                className={`w-9 h-9 rounded-xl bg-gradient-to-br ${av.bg} font-display font-bold text-sm text-white transition-transform cursor-pointer ${
                  saveState.profile.avatarId === av.id
                    ? 'ring-2 ring-white scale-110'
                    : 'opacity-65 hover:opacity-100'
                }`}
              >
                {av.glyph}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-5 text-sm pt-1">
            <span className="font-mono tabular-nums text-amber-400 font-bold">
              {saveState.profile.coins.toLocaleString()} Coins
            </span>
            <span className="font-mono tabular-nums text-white font-semibold flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              {totalStars}/{maxStars}
            </span>
            <span className="font-mono tabular-nums text-violet-300 font-semibold flex items-center gap-1">
              <Trophy className="w-4 h-4" />
              {saveState.unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </span>
          </div>
        </div>
      </section>

      {/* Per-Game Mastery Breakdown */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">Game Mastery Breakdown</h2>
        <div className="bg-[#0F1532] border border-white/8 rounded-2xl divide-y divide-white/6 overflow-hidden">
          {GAMES_CATALOG.map((game) => {
            const p = saveState.progress[game.id];
            const stars = Object.values(p.starsByLevel).reduce((s, v) => s + v, 0);
            const max = game.totalLevels * 3;
            const pct = Math.round((stars / max) * 100);
            return (
              <div
                key={game.id}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-display font-bold text-white text-base">{game.title}</span>
                    <span className="text-xs text-slate-400">
                      {game.category.charAt(0).toUpperCase() + game.category.slice(1)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400 font-mono tabular-nums">
                    <span>Best: {p.bestScore.toLocaleString()}</span>
                    <span>Plays: {p.playsCount}</span>
                    <span>
                      Stars: {stars}/{max}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-32 h-2 rounded-full bg-white/8 overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onPlayGame(game.id);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors cursor-pointer shrink-0"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Play</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

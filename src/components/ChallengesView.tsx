import React from 'react';
import { CheckCircle2, Flame, Lock, Play, Trophy } from 'lucide-react';
import { ACHIEVEMENTS, getDailyChallenges, getGameById, getTodayDateKey } from '../data/gamesCatalog';
import { GameId, PlatformSaveState } from '../types/platform';
import { sound } from '../utils/sound';

interface ChallengesViewProps {
  saveState: PlatformSaveState;
  onPlayGame: (gameId: GameId) => void;
}

export const ChallengesView: React.FC<ChallengesViewProps> = ({ saveState, onPlayGame }) => {
  const today = getTodayDateKey();
  const dailies = getDailyChallenges(today);
  const completedIds = saveState.completedDailyIds[today] || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Daily Challenges Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-white">Daily Challenges</h1>
            <p className="text-sm text-slate-400 mt-1">
              Fresh goals rotate daily. Complete them during normal play to claim bonus coins.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-[#0F1532] border border-white/8 rounded-xl px-4 py-2.5 self-start sm:self-auto">
            <Flame className="w-5 h-5 text-amber-400" />
            <div className="text-sm">
              <span className="font-mono font-bold tabular-nums text-white">{saveState.dailyStreak}</span>{' '}
              <span className="text-slate-400">day streak</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {dailies.map((ch) => {
            const game = getGameById(ch.gameId);
            const done = completedIds.includes(ch.id);
            return (
              <div
                key={ch.id}
                className={`flex flex-col justify-between rounded-2xl p-6 border ${
                  done
                    ? 'bg-emerald-950/25 border-emerald-500/30'
                    : 'bg-[#0F1532] border-white/8'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-2">
                    <span>{game.title}</span>
                    <span className="font-mono tabular-nums text-amber-400 font-semibold">
                      +{ch.rewardCoins} Coins
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-white mb-2">{ch.title}</h2>
                  <p className="text-sm text-slate-300 leading-relaxed mb-6">{ch.description}</p>
                </div>

                {done ? (
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Completed Today</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onPlayGame(ch.gameId);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play {game.title}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Achievements</h2>
            <p className="text-sm text-slate-400 mt-1">
              Unlocked milestones automatically grant coin rewards to your profile.
            </p>
          </div>
          <div className="font-mono text-sm tabular-nums text-slate-300">
            {saveState.unlockedAchievements.length} / {ACHIEVEMENTS.length} Unlocked
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = saveState.unlockedAchievements.includes(ach.id);
            const linkedGame = ach.gameId ? getGameById(ach.gameId) : null;
            return (
              <div
                key={ach.id}
                className={`rounded-2xl p-5 border flex items-start gap-4 ${
                  unlocked
                    ? 'bg-[#131B3E] border-amber-400/35'
                    : 'bg-[#0F1532]/75 border-white/6 opacity-80'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    unlocked
                      ? 'bg-amber-400/18 text-amber-300'
                      : 'bg-white/5 text-slate-500'
                  }`}
                >
                  {unlocked ? <Trophy className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-display text-base font-bold text-white truncate">
                      {ach.title}
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-amber-400 shrink-0">
                      +{ach.rewardCoins}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed mb-2">{ach.description}</p>
                  <div className="text-xs text-slate-500">
                    {linkedGame ? linkedGame.title : 'Platform Milestone'} ·{' '}
                    <span className={unlocked ? 'text-emerald-400 font-medium' : 'text-slate-500'}>
                      {unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

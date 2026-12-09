import React, { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { ACHIEVEMENTS, getDailyChallenges, getGameById } from './data/gamesCatalog';
import { GameId, GameModuleProps, LevelResult, PlatformRoute, PlatformSaveState } from './types/platform';
import {
  createDefaultSaveState,
  evaluateAchievementsAndDailies,
  loadSaveState,
  persistSaveState,
  updateProfile,
  updateSettings
} from './utils/storage';
import { sound } from './utils/sound';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { AllGamesView } from './components/AllGamesView';
import { ChallengesView } from './components/ChallengesView';
import { ProfileView } from './components/ProfileView';
import { SettingsModal } from './components/SettingsModal';
import { GameShell } from './components/GameShell';

import { BrickBreakerGame } from './games/BrickBreakerGame';
import { HiddenObjectGame } from './games/HiddenObjectGame';
import { Match3Game } from './games/Match3Game';
import { NumberMerge2048Game } from './games/NumberMerge2048Game';
import { WaterSortGame } from './games/WaterSortGame';
import { BubbleShooterGame } from './games/BubbleShooterGame';
import { SpotDifferenceGame } from './games/SpotDifferenceGame';
import { MazeEscapeGame } from './games/MazeEscapeGame';
import { MemoryMatchGame } from './games/MemoryMatchGame';
import { PhysicsPuzzleGame } from './games/PhysicsPuzzleGame';

function renderGameModule(gameId: GameId, props: GameModuleProps) {
  switch (gameId) {
    case 'brick-breaker':
      return <BrickBreakerGame {...props} />;
    case 'hidden-object':
      return <HiddenObjectGame {...props} />;
    case 'match-3':
      return <Match3Game {...props} />;
    case 'number-merge-2048':
      return <NumberMerge2048Game {...props} />;
    case 'water-sort':
      return <WaterSortGame {...props} />;
    case 'bubble-shooter':
      return <BubbleShooterGame {...props} />;
    case 'spot-the-difference':
      return <SpotDifferenceGame {...props} />;
    case 'maze-escape':
      return <MazeEscapeGame {...props} />;
    case 'memory-match':
      return <MemoryMatchGame {...props} />;
    case 'physics-puzzle':
      return <PhysicsPuzzleGame {...props} />;
  }
}

export default function App() {
  const [saveState, setSaveState] = useState<PlatformSaveState>(() => loadSaveState());
  const [route, setRoute] = useState<PlatformRoute>('home');
  const [activeGameId, setActiveGameId] = useState<GameId | null>(null);
  const [activeLevel, setActiveLevel] = useState(1);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<{ title: string; subtitle: string } | null>(null);

  useEffect(() => {
    persistSaveState(saveState);
    sound.configure(saveState.settings.muted, saveState.settings.volume);
  }, [saveState]);

  const showToast = (title: string, subtitle: string) => {
    setToast({ title, subtitle });
    window.setTimeout(() => setToast(null), 4000);
  };

  const handlePlayGame = (gameId: GameId) => {
    const meta = getGameById(gameId);
    const prog = saveState.progress[gameId];
    const startLvl = Math.min(prog.highestLevel || 1, meta.totalLevels);

    setSaveState((prev) => {
      const nextRecent = [gameId, ...prev.recentlyPlayed.filter((id) => id !== gameId)].slice(0, 6);
      const nextProgress = {
        ...prev.progress,
        [gameId]: {
          ...prev.progress[gameId],
          playsCount: prev.progress[gameId].playsCount + 1,
          lastPlayedAt: Date.now()
        }
      };
      const base: PlatformSaveState = {
        ...prev,
        recentlyPlayed: nextRecent,
        progress: nextProgress
      };
      const evaluated = evaluateAchievementsAndDailies(base, { gameId });
      if (evaluated.newlyUnlockedAchievements.length > 0) {
        const ach = ACHIEVEMENTS.find((a) => a.id === evaluated.newlyUnlockedAchievements[0]);
        if (ach) {
          sound.playAchievement();
          showToast(`Achievement Unlocked: ${ach.title}`, `+${ach.rewardCoins} Coins`);
        }
      }
      return evaluated.nextState;
    });

    setActiveLevel(startLvl);
    setActiveGameId(gameId);
  };

  const handleToggleFavorite = (gameId: GameId) => {
    setSaveState((prev) => {
      const exists = prev.favorites.includes(gameId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== gameId)
        : [gameId, ...prev.favorites];
      return { ...prev, favorites };
    });
  };

  const handleCommitScore = (gameId: GameId, score: number) => {
    setSaveState((prev) => {
      const cur = prev.progress[gameId];
      if (score <= cur.bestScore) return prev;
      const updated: PlatformSaveState = {
        ...prev,
        progress: {
          ...prev.progress,
          [gameId]: { ...cur, bestScore: score }
        }
      };
      const evaluated = evaluateAchievementsAndDailies(updated, { gameId, score });
      if (evaluated.newlyUnlockedAchievements.length > 0) {
        const ach = ACHIEVEMENTS.find((a) => a.id === evaluated.newlyUnlockedAchievements[0]);
        if (ach) {
          sound.playAchievement();
          showToast(`Achievement Unlocked: ${ach.title}`, `+${ach.rewardCoins} Coins`);
        }
      }
      if (evaluated.newlyCompletedDailies.length > 0) {
        const daily = getDailyChallenges().find((d) => d.id === evaluated.newlyCompletedDailies[0]);
        if (daily) {
          sound.playAchievement();
          showToast(`Daily Challenge Complete: ${daily.title}`, `+${daily.rewardCoins} Coins`);
        }
      }
      return evaluated.nextState;
    });
  };

  const handleCommitLevelComplete = (gameId: GameId, completedLvl: number, result: LevelResult) => {
    const meta = getGameById(gameId);
    setSaveState((prev) => {
      const cur = prev.progress[gameId];
      const prevStars = cur.starsByLevel[completedLvl] || 0;
      const nextHighest = Math.min(meta.totalLevels, Math.max(cur.highestLevel, completedLvl + 1));

      const updated: PlatformSaveState = {
        ...prev,
        profile: {
          ...prev.profile,
          coins: prev.profile.coins + result.coinsEarned,
          xp: prev.profile.xp + 60 + result.stars * 25
        },
        progress: {
          ...prev.progress,
          [gameId]: {
            ...cur,
            bestScore: Math.max(cur.bestScore, result.score),
            highestLevel: nextHighest,
            starsByLevel: {
              ...cur.starsByLevel,
              [completedLvl]: Math.max(prevStars, result.stars)
            }
          }
        }
      };

      const evaluated = evaluateAchievementsAndDailies(updated, {
        gameId,
        score: result.score,
        levelCompleted: completedLvl,
        starsEarned: result.stars
      });

      if (evaluated.newlyUnlockedAchievements.length > 0) {
        const ach = ACHIEVEMENTS.find((a) => a.id === evaluated.newlyUnlockedAchievements[0]);
        if (ach) {
          sound.playAchievement();
          showToast(`Achievement Unlocked: ${ach.title}`, `+${ach.rewardCoins} Coins`);
        }
      } else if (evaluated.newlyCompletedDailies.length > 0) {
        const daily = getDailyChallenges().find((d) => d.id === evaluated.newlyCompletedDailies[0]);
        if (daily) {
          sound.playAchievement();
          showToast(`Daily Challenge Complete: ${daily.title}`, `+${daily.rewardCoins} Coins`);
        }
      }
      return evaluated.nextState;
    });
  };

  const handleDirectAchievement = (gameId: GameId, achievementId: string) => {
    setSaveState((prev) => {
      const evaluated = evaluateAchievementsAndDailies(prev, {
        gameId,
        directAchievementId: achievementId
      });
      if (evaluated.newlyUnlockedAchievements.length > 0) {
        const ach = ACHIEVEMENTS.find((a) => a.id === evaluated.newlyUnlockedAchievements[0]);
        if (ach) {
          sound.playAchievement();
          showToast(`Achievement Unlocked: ${ach.title}`, `+${ach.rewardCoins} Coins`);
        }
      }
      return evaluated.nextState;
    });
  };

  const handleToggleMute = () => {
    setSaveState((prev) => {
      const nextMuted = !prev.settings.muted;
      sound.configure(nextMuted, prev.settings.volume);
      if (!nextMuted) sound.playClick();
      return updateSettings(prev, { muted: nextMuted });
    });
  };

  if (activeGameId) {
    const activeMeta = getGameById(activeGameId);
    return (
      <>
        <GameShell
          game={activeMeta}
          progress={saveState.progress[activeGameId]}
          coins={saveState.profile.coins}
          muted={saveState.settings.muted}
          level={activeLevel}
          onChangeLevel={setActiveLevel}
          onToggleMute={handleToggleMute}
          onExit={() => setActiveGameId(null)}
          onCommitScore={(s) => handleCommitScore(activeGameId, s)}
          onCommitLevelComplete={(lvl, res) => handleCommitLevelComplete(activeGameId, lvl, res)}
        >
          {(shellProps) =>
            renderGameModule(activeGameId, {
              ...shellProps,
              maxLevels: activeMeta.totalLevels,
              onUnlockAchievement: (id) => handleDirectAchievement(activeGameId, id)
            })
          }
        </GameShell>

        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#141D44] border border-amber-400/40 rounded-2xl px-4 py-3 shadow-2xl flex items-center gap-3 animate-pop-in">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-white">{toast.title}</div>
              <div className="text-xs text-amber-300 font-mono">{toast.subtitle}</div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#080B1A] text-slate-100">
      <Navbar
        activeRoute={route}
        onNavigate={setRoute}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="flex-1">
        {route === 'home' && (
          <DashboardView
            saveState={saveState}
            onPlayGame={handlePlayGame}
            onToggleFavorite={handleToggleFavorite}
            onNavigate={setRoute}
            onToggleMute={handleToggleMute}
          />
        )}
        {route === 'games' && (
          <AllGamesView
            saveState={saveState}
            onPlayGame={handlePlayGame}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
        {route === 'challenges' && (
          <ChallengesView saveState={saveState} onPlayGame={handlePlayGame} />
        )}
        {route === 'profile' && (
          <ProfileView
            saveState={saveState}
            onUpdateProfileName={(name) =>
              setSaveState((prev) => updateProfile(prev, { name }))
            }
            onUpdateAvatar={(avatarId) =>
              setSaveState((prev) => updateProfile(prev, { avatarId }))
            }
            onPlayGame={handlePlayGame}
          />
        )}
      </main>

      <footer className="border-t border-white/6 py-6 px-4 sm:px-6 lg:px-8 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>NEXORA PLAY · Play. Think. Discover. Repeat.</span>
          <span>10 Original Casual Games · Progress Saved Locally</span>
        </div>
      </footer>

      <SettingsModal
        open={settingsOpen}
        settings={saveState.settings}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={(patch) =>
          setSaveState((prev) => updateSettings(prev, patch))
        }
        onResetProgress={() => setSaveState(createDefaultSaveState())}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#141D44] border border-amber-400/40 rounded-2xl px-4 py-3 shadow-2xl flex items-center gap-3 animate-pop-in">
          <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <div className="text-xs font-bold text-white">{toast.title}</div>
            <div className="text-xs text-amber-300 font-mono">{toast.subtitle}</div>
          </div>
        </div>
      )}
    </div>
  );
}

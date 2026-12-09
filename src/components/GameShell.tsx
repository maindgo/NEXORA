import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  HelpCircle,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { GameMeta, GameProgress, LevelResult } from '../types/platform';
import { sound } from '../utils/sound';

interface GameShellProps {
  game: GameMeta;
  progress: GameProgress;
  coins: number;
  muted: boolean;
  level: number;
  onChangeLevel: (lvl: number) => void;
  onToggleMute: () => void;
  onExit: () => void;
  children: (props: {
    level: number;
    isPaused: boolean;
    restartSeed: number;
    onScoreChange: (score: number) => void;
    onLevelComplete: (result: LevelResult) => void;
    onGameOver: (finalScore: number, reason?: string) => void;
  }) => React.ReactNode;
  onCommitScore: (score: number) => void;
  onCommitLevelComplete: (level: number, result: LevelResult) => void;
}

function ConfettiBurst() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const colors = ['#7C3AED', '#06B6D4', '#F59E0B', '#EC4899', '#10B981', '#F8FAFC'];
    const particles = Array.from({ length: 75 }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
      const speed = 4 + Math.random() * 7;
      return {
        x: canvas.width / 2,
        y: canvas.height * 0.55,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 4 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        alpha: 1
      };
    });

    let animId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.vx *= 0.99;
        p.rot += p.vRot;
        p.alpha -= 0.0085;
        if (p.alpha > 0.02 && p.y < canvas.height + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      }
      if (alive) {
        animId = requestAnimationFrame(render);
      }
    };
    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full z-10"
    />
  );
}

export const GameShell: React.FC<GameShellProps> = ({
  game,
  progress,
  coins,
  muted,
  level,
  onChangeLevel,
  onToggleMute,
  onExit,
  children,
  onCommitScore,
  onCommitLevelComplete
}) => {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [restartSeed, setRestartSeed] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [transitioning, setTransitioning] = useState(true);
  const [levelResult, setLevelResult] = useState<LevelResult | null>(null);
  const [gameOverState, setGameOverState] = useState<{ score: number; reason?: string } | null>(null);

  useEffect(() => {
    setTransitioning(true);
    const t = window.setTimeout(() => setTransitioning(false), 320);
    return () => window.clearTimeout(t);
  }, [game.id, level, restartSeed]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = async () => {
    sound.playClick();
    try {
      if (!document.fullscreenElement && shellRef.current?.requestFullscreen) {
        await shellRef.current.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        setIsFullscreen((v) => !v);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const handleRestart = () => {
    sound.playClick();
    setScore(0);
    setLevelResult(null);
    setGameOverState(null);
    setIsPaused(false);
    setRestartSeed((s) => s + 1);
  };

  const handleScoreChange = (nextScore: number) => {
    setScore(nextScore);
    onCommitScore(nextScore);
  };

  const handleLevelComplete = (res: LevelResult) => {
    sound.playLevelWin();
    setLevelResult(res);
    onCommitLevelComplete(level, res);
  };

  const handleGameOver = (finalScore: number, reason?: string) => {
    sound.playError();
    onCommitScore(finalScore);
    setGameOverState({ score: finalScore, reason });
  };

  const effectivePaused = isPaused || showHelp || Boolean(levelResult) || Boolean(gameOverState);

  return (
    <div
      ref={shellRef}
      className={`min-h-screen bg-[#080B1A] text-slate-100 flex flex-col ${
        isFullscreen ? 'fixed inset-0 z-50 overflow-y-auto' : ''
      }`}
    >
      {/* Compact Game Arena Header */}
      <header className="sticky top-0 z-30 bg-[#0B1026]/95 backdrop-blur-md border-b border-white/8">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                if (document.fullscreenElement) {
                  void document.exitFullscreen().catch(() => {});
                }
                onExit();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-200 bg-white/6 hover:bg-white/12 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Library</span>
            </button>

            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-white truncate">
                {game.title}
              </h1>
            </div>

            <select
              aria-label="Select Stage"
              value={level}
              onChange={(e) => {
                const nextLvl = Number(e.target.value);
                sound.playClick();
                setScore(0);
                setLevelResult(null);
                setGameOverState(null);
                setIsPaused(false);
                onChangeLevel(nextLvl);
              }}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#131B3E] border border-white/12 text-slate-100 cursor-pointer focus:outline-none focus:border-violet-500"
            >
              {Array.from({ length: game.totalLevels }, (_, i) => i + 1).map((lvl) => {
                const unlocked = lvl <= Math.max(1, progress.highestLevel);
                const stars = progress.starsByLevel[lvl] || 0;
                return (
                  <option key={lvl} value={lvl} disabled={!unlocked}>
                    Stage {lvl} {stars > 0 ? `(${stars}★)` : unlocked ? '' : '(Locked)'}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Live HUD Meters */}
          <div className="flex items-center gap-4 sm:gap-5 text-xs sm:text-sm font-mono tabular-nums">
            <div>
              <span className="text-slate-400 mr-1.5">Score</span>
              <span className="font-bold text-white">{score.toLocaleString()}</span>
            </div>
            <div className="hidden sm:block">
              <span className="text-slate-400 mr-1.5">Best</span>
              <span className="font-bold text-cyan-300">
                {Math.max(progress.bestScore, score).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-slate-400 mr-1.5">Coins</span>
              <span className="font-bold text-amber-400">{coins.toLocaleString()}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-white bg-white/6 hover:bg-white/12 transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowHelp(true);
              }}
              aria-label="How to play"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-white bg-white/6 hover:bg-white/12 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-white bg-white/6 hover:bg-white/12 transition-colors cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              aria-label="Restart level"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-white bg-white/6 hover:bg-white/12 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setIsPaused((p) => !p);
              }}
              aria-label={isPaused ? 'Resume game' : 'Pause game'}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Play Viewport */}
      <main className="relative flex-1 flex flex-col items-center justify-center p-3 sm:p-6">
        {transitioning && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#080B1A] transition-opacity duration-200">
            <div className="w-10 h-10 rounded-full border-3 border-violet-500/30 border-t-violet-400 animate-spin mb-3" />
            <div className="font-display text-lg font-bold text-white">{game.title}</div>
            <div className="text-xs text-slate-400 mt-1">Loading Stage {level}</div>
          </div>
        )}

        <div className="w-full max-w-5xl flex flex-col items-center">
          {children({
            level,
            isPaused: effectivePaused,
            restartSeed,
            onScoreChange: handleScoreChange,
            onLevelComplete: handleLevelComplete,
            onGameOver: handleGameOver
          })}
        </div>

        {/* Pause Overlay */}
        {isPaused && !showHelp && !levelResult && !gameOverState && (
          <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#050712]/80 backdrop-blur-sm">
            <div className="w-full max-w-sm bg-[#0F1532] border border-white/10 rounded-2xl p-6 text-center animate-pop-in space-y-5">
              <h2 className="font-display text-2xl font-bold text-white">Game Paused</h2>
              <p className="text-sm text-slate-400">
                {game.title} · Stage {level}
              </p>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setIsPaused(false);
                  }}
                  className="w-full py-3 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 cursor-pointer"
                >
                  Resume Game
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-full py-3 rounded-xl text-sm font-semibold text-slate-200 bg-white/6 hover:bg-white/12 cursor-pointer"
                >
                  Restart Stage
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowHelp(true);
                  }}
                  className="w-full py-3 rounded-xl text-sm font-semibold text-slate-200 bg-white/6 hover:bg-white/12 cursor-pointer"
                >
                  How to Play
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onExit();
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                >
                  Exit to Library
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tutorial / Instructions Modal */}
        {showHelp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050712]/80 backdrop-blur-sm">
            <div className="w-full max-w-lg bg-[#0F1532] border border-white/10 rounded-2xl p-6 animate-pop-in">
              <div className="flex items-center justify-between pb-4 border-b border-white/8">
                <h2 className="font-display text-xl font-bold text-white">
                  How to Play · {game.title}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowHelp(false);
                  }}
                  aria-label="Close instructions"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/6 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-5 space-y-5">
                <ol className="space-y-2.5 text-sm text-slate-200">
                  {game.instructions.map((step, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="font-mono text-xs font-bold text-violet-400 pt-0.5">
                        0{i + 1}.
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/8 text-xs">
                  <div className="p-3 rounded-xl bg-white/4">
                    <div className="font-semibold text-cyan-300 mb-1">Desktop Controls</div>
                    <p className="text-slate-300 leading-relaxed">{game.controlsDesktop}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/4">
                    <div className="font-semibold text-amber-300 mb-1">Mobile Touch</div>
                    <p className="text-slate-300 leading-relaxed">{game.controlsMobile}</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowHelp(false);
                }}
                className="w-full py-3 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 cursor-pointer"
              >
                Back to Game
              </button>
            </div>
          </div>
        )}

        {/* Level Complete Reward Modal */}
        {levelResult && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050712]/85 backdrop-blur-sm">
            <div className="relative w-full max-w-md bg-[#0F1532] border border-violet-400/30 rounded-3xl p-7 text-center overflow-hidden animate-pop-in">
              <ConfettiBurst />
              <div className="relative z-20 space-y-5">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-400/15 text-amber-300 mx-auto">
                  <Trophy className="w-7 h-7" />
                </div>

                <div>
                  <h2 className="font-display text-2xl font-extrabold text-white">
                    Stage {level} Complete
                  </h2>
                  {levelResult.summaryText && (
                    <p className="text-sm text-slate-300 mt-1">{levelResult.summaryText}</p>
                  )}
                </div>

                {/* Animated Stars */}
                <div className="flex items-center justify-center gap-3 py-2">
                  {[1, 2, 3].map((idx) => {
                    const earned = idx <= levelResult.stars;
                    return (
                      <Star
                        key={idx}
                        style={{ animationDelay: `${idx * 110}ms` }}
                        className={`w-10 h-10 ${
                          earned
                            ? 'text-amber-400 fill-amber-400 animate-star-reveal'
                            : 'text-slate-700'
                        }`}
                      />
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3 bg-white/4 rounded-2xl p-4 font-mono tabular-nums">
                  <div>
                    <div className="text-xs text-slate-400">Stage Score</div>
                    <div className="text-xl font-bold text-white mt-0.5">
                      {levelResult.score.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Coins Earned</div>
                    <div className="text-xl font-bold text-amber-400 mt-0.5">
                      +{levelResult.coinsEarned}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  {level < game.totalLevels ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setLevelResult(null);
                        setScore(0);
                        onChangeLevel(level + 1);
                      }}
                      className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 cursor-pointer"
                    >
                      Next Stage
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onExit();
                      }}
                      className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 cursor-pointer"
                    >
                      All Stages Cleared!
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="flex-1 py-3 px-4 rounded-xl text-sm font-semibold text-slate-200 bg-white/8 hover:bg-white/14 cursor-pointer"
                  >
                    Replay Stage
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Modal */}
        {gameOverState && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050712]/85 backdrop-blur-sm">
            <div className="w-full max-w-sm bg-[#0F1532] border border-rose-500/30 rounded-3xl p-7 text-center animate-pop-in space-y-5">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-white">Round Over</h2>
                <p className="text-sm text-slate-300 mt-1">
                  {gameOverState.reason || 'Give this stage another shot!'}
                </p>
              </div>

              <div className="bg-white/4 rounded-2xl p-4 font-mono tabular-nums">
                <div className="text-xs text-slate-400">Final Score</div>
                <div className="text-3xl font-bold text-white mt-1">
                  {gameOverState.score.toLocaleString()}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-full py-3 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 cursor-pointer"
                >
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onExit();
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Back to Library
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

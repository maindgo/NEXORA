import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, KeyRound } from 'lucide-react';
import { GameModuleProps } from '../types/platform';
import { sound } from '../utils/sound';

interface Cell {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

interface MazeLevelData {
  size: number;
  grid: Cell[][];
  player: { r: number; c: number };
  exit: { r: number; c: number };
  keyPos: { r: number; c: number } | null;
  gatePos: { r: number; c: number } | null;
  teleporters: [{ r: number; c: number }, { r: number; c: number }] | null;
  fogRadius: number; // 0 = no fog
}

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function generateMaze(level: number, extraSeed: number): MazeLevelData {
  const size = Math.min(19, 7 + level * 2);
  const rand = seededRand(level * 9973 + extraSeed * 131);
  const grid: Cell[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({ top: true, right: true, bottom: true, left: true }))
  );
  const visited = Array.from({ length: size }, () => Array(size).fill(false));

  const stack: [number, number][] = [[0, 0]];
  visited[0][0] = true;

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const neighbors: { nr: number; nc: number; dir: 'top' | 'right' | 'bottom' | 'left' }[] = [];
    if (r > 0 && !visited[r - 1][c]) neighbors.push({ nr: r - 1, nc: c, dir: 'top' });
    if (c < size - 1 && !visited[r][c + 1]) neighbors.push({ nr: r, nc: c + 1, dir: 'right' });
    if (r < size - 1 && !visited[r + 1][c]) neighbors.push({ nr: r + 1, nc: c, dir: 'bottom' });
    if (c > 0 && !visited[r][c - 1]) neighbors.push({ nr: r, nc: c - 1, dir: 'left' });

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const pick = neighbors[Math.floor(rand() * neighbors.length)];
      if (pick.dir === 'top') {
        grid[r][c].top = false;
        grid[pick.nr][pick.nc].bottom = false;
      } else if (pick.dir === 'right') {
        grid[r][c].right = false;
        grid[pick.nr][pick.nc].left = false;
      } else if (pick.dir === 'bottom') {
        grid[r][c].bottom = false;
        grid[pick.nr][pick.nc].top = false;
      } else {
        grid[r][c].left = false;
        grid[pick.nr][pick.nc].right = false;
      }
      visited[pick.nr][pick.nc] = true;
      stack.push([pick.nr, pick.nc]);
    }
  }

  // Braid a few extra loops on larger mazes for multiple routes
  for (let i = 0; i < Math.floor(size / 2); i++) {
    const rr = 1 + Math.floor(rand() * (size - 2));
    const cc = 1 + Math.floor(rand() * (size - 2));
    grid[rr][cc].right = false;
    grid[rr][cc + 1].left = false;
  }

  const exit = { r: size - 1, c: size - 1 };
  const hasKey = level >= 2;
  const keyPos = hasKey ? { r: 0, c: size - 1 } : null;
  const gatePos = hasKey ? { r: size - 1, c: size - 2 } : null;
  // Make sure gate tile connects to exit
  if (gatePos) {
    grid[gatePos.r][gatePos.c].right = false;
    grid[exit.r][exit.c].left = false;
  }

  const teleporters: [{ r: number; c: number }, { r: number; c: number }] | null =
    level >= 4
      ? [
          { r: size - 1, c: 0 },
          { r: Math.floor(size / 2), c: Math.floor(size / 2) }
        ]
      : null;

  return {
    size,
    grid,
    player: { r: 0, c: 0 },
    exit,
    keyPos,
    gatePos,
    teleporters,
    fogRadius: level >= 5 ? 3.2 : 0
  };
}

export const MazeEscapeGame: React.FC<GameModuleProps> = ({
  level,
  isPaused,
  restartSeed,
  onScoreChange,
  onLevelComplete
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;
  const callbacksRef = useRef({ onScoreChange, onLevelComplete });
  callbacksRef.current = { onScoreChange, onLevelComplete };

  const stateRef = useRef<{
    maze: MazeLevelData;
    hasKey: boolean;
    steps: number;
    elapsed: number;
    finished: boolean;
    teleportCooldown: boolean;
  } | null>(null);

  const [hud, setHud] = useState({ steps: 0, elapsed: 0, hasKey: false, needsKey: false });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const maze = generateMaze(level, restartSeed);
    stateRef.current = {
      maze,
      hasKey: !maze.keyPos,
      steps: 0,
      elapsed: 0,
      finished: false,
      teleportCooldown: false
    };
    setHud({ steps: 0, elapsed: 0, hasKey: !maze.keyPos, needsKey: Boolean(maze.keyPos) });
    callbacksRef.current.onScoreChange(0);
  }, [level, restartSeed]);

  const movePlayer = (dr: number, dc: number) => {
    const st = stateRef.current;
    if (!st || pausedRef.current || st.finished) return;
    const { maze } = st;
    const { r, c } = maze.player;
    const cell = maze.grid[r][c];

    if (dr === -1 && cell.top) return sound.playError();
    if (dr === 1 && cell.bottom) return sound.playError();
    if (dc === -1 && cell.left) return sound.playError();
    if (dc === 1 && cell.right) return sound.playError();

    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= maze.size || nc < 0 || nc >= maze.size) return;

    // Gate lock check
    if (maze.gatePos && nr === maze.gatePos.r && nc === maze.gatePos.c && !st.hasKey) {
      sound.playError();
      return;
    }

    maze.player = { r: nr, c: nc };
    st.steps += 1;
    sound.playClick();

    // Key pickup
    if (maze.keyPos && nr === maze.keyPos.r && nc === maze.keyPos.c && !st.hasKey) {
      st.hasKey = true;
      sound.playCoin();
    }

    // Teleporter check
    if (maze.teleporters && !st.teleportCooldown) {
      const [tA, tB] = maze.teleporters;
      if (nr === tA.r && nc === tA.c) {
        maze.player = { ...tB };
        st.teleportCooldown = true;
        sound.playPop(2);
      } else if (nr === tB.r && nc === tB.c) {
        maze.player = { ...tA };
        st.teleportCooldown = true;
        sound.playPop(2);
      }
    } else {
      st.teleportCooldown = false;
    }

    setHud({
      steps: st.steps,
      elapsed: Math.floor(st.elapsed),
      hasKey: st.hasKey,
      needsKey: Boolean(maze.keyPos)
    });

    // Exit check
    if (maze.player.r === maze.exit.r && maze.player.c === maze.exit.c) {
      st.finished = true;
      const parTime = maze.size * 3.5;
      const stars: 1 | 2 | 3 = st.elapsed <= parTime ? 3 : st.elapsed <= parTime * 1.6 ? 2 : 1;
      const score = Math.max(200, Math.round(1200 + level * 200 - st.elapsed * 12 - st.steps * 2));
      callbacksRef.current.onScoreChange(score);
      callbacksRef.current.onLevelComplete({
        score,
        stars,
        coinsEarned: 30 + stars * 15 + level * 5,
        summaryText: `Escaped in ${Math.floor(st.elapsed)}s (${st.steps} steps)`
      });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') movePlayer(-1, 0);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') movePlayer(1, 0);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') movePlayer(0, -1);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') movePlayer(0, 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      const st = stateRef.current;
      if (!st || pausedRef.current || st.finished) return;
      st.elapsed += 0.25;
      setHud((h) => ({ ...h, elapsed: Math.floor(st.elapsed) }));
    }, 250);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const S = 520;
    let animId = 0;

    const render = () => {
      const st = stateRef.current;
      if (st) {
        const { maze, hasKey } = st;
        const pad = 20;
        const cellSize = (S - pad * 2) / maze.size;

        ctx.fillStyle = '#080F24';
        ctx.fillRect(0, 0, S, S);

        // Draw cells
        for (let r = 0; r < maze.size; r++) {
          for (let c = 0; c < maze.size; c++) {
            const x = pad + c * cellSize;
            const y = pad + r * cellSize;
            const dist = Math.hypot(r - maze.player.r, c - maze.player.c);
            const hidden = maze.fogRadius > 0 && dist > maze.fogRadius;

            if (hidden) {
              ctx.fillStyle = '#050814';
              ctx.fillRect(x, y, cellSize, cellSize);
              continue;
            }

            ctx.fillStyle = '#0E1838';
            ctx.fillRect(x, y, cellSize, cellSize);

            const cell = maze.grid[r][c];
            ctx.strokeStyle = '#2DD4BF';
            ctx.lineWidth = Math.max(2, cellSize * 0.1);
            ctx.lineCap = 'round';
            ctx.beginPath();
            if (cell.top) {
              ctx.moveTo(x, y);
              ctx.lineTo(x + cellSize, y);
            }
            if (cell.right) {
              ctx.moveTo(x + cellSize, y);
              ctx.lineTo(x + cellSize, y + cellSize);
            }
            if (cell.bottom) {
              ctx.moveTo(x, y + cellSize);
              ctx.lineTo(x + cellSize, y + cellSize);
            }
            if (cell.left) {
              ctx.moveTo(x, y);
              ctx.lineTo(x, y + cellSize);
            }
            ctx.stroke();
          }
        }

        const centerOf = (pos: { r: number; c: number }) => ({
          x: pad + (pos.c + 0.5) * cellSize,
          y: pad + (pos.r + 0.5) * cellSize
        });

        const isVisible = (pos: { r: number; c: number }) =>
          maze.fogRadius === 0 ||
          Math.hypot(pos.r - maze.player.r, pos.c - maze.player.c) <= maze.fogRadius;

        // Teleporters
        if (maze.teleporters) {
          for (const tp of maze.teleporters) {
            if (!isVisible(tp)) continue;
            const pt = centerOf(tp);
            ctx.strokeStyle = '#A855F7';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, cellSize * 0.28, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Gate
        if (maze.gatePos && !hasKey && isVisible(maze.gatePos)) {
          const gp = centerOf(maze.gatePos);
          ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
          ctx.fillRect(gp.x - cellSize * 0.35, gp.y - cellSize * 0.35, cellSize * 0.7, cellSize * 0.7);
          ctx.strokeStyle = '#F43F5E';
          ctx.lineWidth = 2;
          ctx.strokeRect(gp.x - cellSize * 0.35, gp.y - cellSize * 0.35, cellSize * 0.7, cellSize * 0.7);
        }

        // Key
        if (maze.keyPos && !hasKey && isVisible(maze.keyPos)) {
          const kp = centerOf(maze.keyPos);
          ctx.fillStyle = '#FBBF24';
          ctx.beginPath();
          ctx.arc(kp.x, kp.y, cellSize * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }

        // Exit portal (always show faint beacon even in fog)
        const ep = centerOf(maze.exit);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, cellSize * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#34D399';
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, cellSize * 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Player orb
        const pp = centerOf(maze.player);
        ctx.fillStyle = '#06B6D4';
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, cellSize * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ECFEFF';
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, cellSize * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="w-full max-w-lg flex flex-col items-center gap-3">
      <div className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0F1532] border border-white/8 text-xs sm:text-sm font-mono tabular-nums">
        <div className="text-slate-300">
          Time: <strong className="text-white">{hud.elapsed}s</strong>
        </div>
        <div className="text-slate-300">
          Steps: <strong className="text-cyan-300">{hud.steps}</strong>
        </div>
        {hud.needsKey && (
          <div className={`inline-flex items-center gap-1.5 font-sans font-semibold ${hud.hasKey ? 'text-emerald-400' : 'text-amber-300'}`}>
            <KeyRound className="w-4 h-4" />
            <span>{hud.hasKey ? 'Gate Unlocked' : 'Find Key'}</span>
          </div>
        )}
      </div>

      <div
        className="w-full rounded-2xl overflow-hidden border border-white/10 bg-[#080F24] shadow-2xl touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStartRef.current.x;
          const dy = t.clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
          if (Math.abs(dx) > Math.abs(dy)) {
            movePlayer(0, dx > 0 ? 1 : -1);
          } else {
            movePlayer(dy > 0 ? 1 : -1, 0);
          }
        }}
      >
        <canvas ref={canvasRef} width={520} height={520} className="w-full h-auto block" />
      </div>

      {/* Tactile D-Pad for mobile & click play */}
      <div className="grid grid-cols-3 gap-2 w-44 pt-1">
        <div />
        <button
          type="button"
          onClick={() => movePlayer(-1, 0)}
          aria-label="Move Up"
          className="h-12 rounded-xl bg-[#0F1532] hover:bg-violet-600 border border-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button
          type="button"
          onClick={() => movePlayer(0, -1)}
          aria-label="Move Left"
          className="h-12 rounded-xl bg-[#0F1532] hover:bg-violet-600 border border-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => movePlayer(1, 0)}
          aria-label="Move Down"
          className="h-12 rounded-xl bg-[#0F1532] hover:bg-violet-600 border border-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => movePlayer(0, 1)}
          aria-label="Move Right"
          className="h-12 rounded-xl bg-[#0F1532] hover:bg-violet-600 border border-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

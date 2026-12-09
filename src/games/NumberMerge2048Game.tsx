import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Undo2 } from 'lucide-react';
import { GameModuleProps } from '../types/platform';
import { sound } from '../utils/sound';

type CellValue = number; // 0 = empty, -1 = stone obstacle, >=2 = tile

interface StageConfig {
  size: number;
  goalTile: number;
  obstacles: [number, number][];
}

const STAGES: StageConfig[] = [
  { size: 4, goalTile: 256, obstacles: [] },
  { size: 4, goalTile: 512, obstacles: [] },
  { size: 4, goalTile: 512, obstacles: [[1, 1], [2, 2]] },
  { size: 5, goalTile: 1024, obstacles: [[2, 2]] },
  { size: 4, goalTile: 2048, obstacles: [] }
];

const TILE_STYLES: Record<number, string> = {
  0: 'bg-[#131A3B] text-transparent',
  [-1]: 'bg-[#2A335C] text-slate-400 border border-white/10',
  2: 'bg-[#1E293B] text-slate-100',
  4: 'bg-[#312E81] text-indigo-100',
  8: 'bg-[#0284C7] text-white',
  16: 'bg-[#0891B2] text-white',
  32: 'bg-[#059669] text-white',
  64: 'bg-[#7C3AED] text-white',
  128: 'bg-[#C026D3] text-white',
  256: 'bg-[#DB2777] text-white',
  512: 'bg-[#EA580C] text-white',
  1024: 'bg-[#D97706] text-white',
  2048: 'bg-gradient-to-br from-amber-400 to-rose-500 text-white'
};

function spawnRandomTile(grid: CellValue[][]): CellValue[][] {
  const empty: [number, number][] = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid.length; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return grid;
  const [rr, cc] = empty[Math.floor(Math.random() * empty.length)];
  const next = grid.map((row) => [...row]);
  next[rr][cc] = Math.random() < 0.85 ? 2 : 4;
  return next;
}

function initBoard(cfg: StageConfig): CellValue[][] {
  let g: CellValue[][] = Array.from({ length: cfg.size }, () => Array(cfg.size).fill(0));
  for (const [r, c] of cfg.obstacles) {
    if (r < cfg.size && c < cfg.size) g[r][c] = -1;
  }
  g = spawnRandomTile(g);
  g = spawnRandomTile(g);
  return g;
}

function slideLine(line: CellValue[]): { out: CellValue[]; gained: number; maxMerged: number } {
  // Split by -1 obstacles
  const out = [...line];
  let gained = 0;
  let maxMerged = 0;
  let segStart = 0;

  const processSegment = (start: number, end: number) => {
    const nums: number[] = [];
    for (let i = start; i < end; i++) {
      if (out[i] > 0) nums.push(out[i]);
    }
    const merged: number[] = [];
    for (let i = 0; i < nums.length; i++) {
      if (i + 1 < nums.length && nums[i] === nums[i + 1]) {
        const val = nums[i] * 2;
        merged.push(val);
        gained += val;
        if (val > maxMerged) maxMerged = val;
        i++;
      } else {
        merged.push(nums[i]);
      }
    }
    for (let i = start; i < end; i++) {
      out[i] = merged[i - start] ?? 0;
    }
  };

  for (let i = 0; i <= line.length; i++) {
    if (i === line.length || line[i] === -1) {
      if (i > segStart) processSegment(segStart, i);
      segStart = i + 1;
    }
  }
  return { out, gained, maxMerged };
}

function moveGrid(grid: CellValue[][], dir: 'left' | 'right' | 'up' | 'down') {
  const n = grid.length;
  const next = grid.map((r) => [...r]);
  let moved = false;
  let gained = 0;
  let maxMerged = 0;

  for (let i = 0; i < n; i++) {
    const line: CellValue[] = [];
    for (let j = 0; j < n; j++) {
      if (dir === 'left') line.push(grid[i][j]);
      else if (dir === 'right') line.push(grid[i][n - 1 - j]);
      else if (dir === 'up') line.push(grid[j][i]);
      else line.push(grid[n - 1 - j][i]);
    }

    const res = slideLine(line);
    gained += res.gained;
    maxMerged = Math.max(maxMerged, res.maxMerged);

    for (let j = 0; j < n; j++) {
      const val = res.out[j];
      if (dir === 'left') {
        if (next[i][j] !== val) moved = true;
        next[i][j] = val;
      } else if (dir === 'right') {
        if (next[i][n - 1 - j] !== val) moved = true;
        next[i][n - 1 - j] = val;
      } else if (dir === 'up') {
        if (next[j][i] !== val) moved = true;
        next[j][i] = val;
      } else {
        if (next[n - 1 - j][i] !== val) moved = true;
        next[n - 1 - j][i] = val;
      }
    }
  }

  return { next, moved, gained, maxMerged };
}

function hasAnyMoves(grid: CellValue[][]): boolean {
  const n = grid.length;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const v = grid[r][c];
      if (v === 0) return true;
      if (v > 0) {
        if (r + 1 < n && grid[r + 1][c] === v) return true;
        if (c + 1 < n && grid[r][c + 1] === v) return true;
      }
    }
  }
  return false;
}

export const NumberMerge2048Game: React.FC<GameModuleProps> = ({
  level,
  isPaused,
  restartSeed,
  onScoreChange,
  onLevelComplete,
  onGameOver,
  onUnlockAchievement
}) => {
  const cfg = STAGES[Math.min(level - 1, STAGES.length - 1)];

  const [grid, setGrid] = useState<CellValue[][]>(() => initBoard(cfg));
  const [history, setHistory] = useState<{ grid: CellValue[][]; score: number } | null>(null);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const finishedRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    finishedRef.current = false;
    setGrid(initBoard(cfg));
    setHistory(null);
    setScore(0);
    setMoves(0);
    onScoreChange(0);
  }, [level, restartSeed, cfg]);

  const applyMove = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      if (isPaused || finishedRef.current) return;
      const { next, moved, gained, maxMerged } = moveGrid(grid, dir);
      if (!moved) {
        sound.playError();
        return;
      }

      setHistory({ grid: grid.map((r) => [...r]), score });
      const withSpawn = spawnRandomTile(next);
      const nextScore = score + gained;
      const nextMoves = moves + 1;
      setGrid(withSpawn);
      setScore(nextScore);
      setMoves(nextMoves);
      onScoreChange(nextScore);

      if (maxMerged > 0) {
        sound.playMerge(maxMerged);
        if (maxMerged >= 512) {
          onUnlockAchievement?.('tile_1024');
        }
      } else {
        sound.playClick();
      }

      const maxTile = withSpawn.flat().reduce((m, v) => Math.max(m, v), 0);
      if (maxTile >= cfg.goalTile) {
        finishedRef.current = true;
        const stars: 1 | 2 | 3 = nextMoves <= 120 ? 3 : nextMoves <= 200 ? 2 : 1;
        onLevelComplete({
          score: nextScore,
          stars,
          coinsEarned: 40 + stars * 15 + level * 5,
          summaryText: `Forged the ${cfg.goalTile} tile in ${nextMoves} slides`
        });
        return;
      }

      if (!hasAnyMoves(withSpawn)) {
        finishedRef.current = true;
        onGameOver(nextScore, 'No legal merges remaining on the board.');
      }
    },
    [grid, score, moves, isPaused, cfg.goalTile, level, onScoreChange, onLevelComplete, onGameOver, onUnlockAchievement]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') applyMove('left');
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') applyMove('right');
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') applyMove('up');
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') applyMove('down');
      if ((e.key === 'z' || e.key === 'Z') && history && !isPaused) {
        setGrid(history.grid);
        setScore(history.score);
        setHistory(null);
        onScoreChange(history.score);
        sound.playClick();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyMove, history, isPaused, onScoreChange]);

  const maxOnBoard = grid.flat().reduce((m, v) => Math.max(m, v), 0);

  return (
    <div className="w-full max-w-md flex flex-col items-center gap-4">
      <div className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0F1532] border border-white/8 text-xs sm:text-sm">
        <div className="font-mono tabular-nums text-slate-300">
          Target Tile: <strong className="text-amber-300">{cfg.goalTile}</strong>
        </div>
        <div className="font-mono tabular-nums text-slate-300">
          Highest: <strong className="text-cyan-300">{maxOnBoard}</strong>
        </div>
        <button
          type="button"
          disabled={!history}
          onClick={() => {
            if (!history) return;
            setGrid(history.grid);
            setScore(history.score);
            setHistory(null);
            onScoreChange(history.score);
            sound.playClick();
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span>Undo</span>
        </button>
      </div>

      <div
        className="w-full aspect-square bg-[#0C122B] border border-white/10 rounded-2xl p-2.5 sm:p-3.5 grid gap-2 sm:gap-2.5 touch-none select-none shadow-2xl"
        style={{ gridTemplateColumns: `repeat(${cfg.size}, minmax(0, 1fr))` }}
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
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) applyMove(dx > 0 ? 'right' : 'left');
          else applyMove(dy > 0 ? 'down' : 'up');
        }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => {
            const cls = TILE_STYLES[val] || 'bg-amber-500 text-white';
            return (
              <div
                key={`${r}-${c}`}
                className={`rounded-xl flex items-center justify-center font-display font-extrabold transition-all duration-150 ${cls} ${
                  val >= 1024 ? 'text-xl sm:text-2xl' : val >= 128 ? 'text-2xl sm:text-3xl' : 'text-2xl sm:text-4xl'
                }`}
              >
                {val === -1 ? '■' : val > 0 ? val : ''}
              </div>
            );
          })
        )}
      </div>

      {/* Directional Controls for touch/click convenience */}
      <div className="grid grid-cols-3 gap-2 w-44">
        <div />
        <button
          type="button"
          onClick={() => applyMove('up')}
          aria-label="Slide Up"
          className="h-11 rounded-xl bg-[#0F1532] hover:bg-violet-600 border border-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button
          type="button"
          onClick={() => applyMove('left')}
          aria-label="Slide Left"
          className="h-11 rounded-xl bg-[#0F1532] hover:bg-violet-600 border border-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => applyMove('down')}
          aria-label="Slide Down"
          className="h-11 rounded-xl bg-[#0F1532] hover:bg-violet-600 border border-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => applyMove('right')}
          aria-label="Slide Right"
          className="h-11 rounded-xl bg-[#0F1532] hover:bg-violet-600 border border-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

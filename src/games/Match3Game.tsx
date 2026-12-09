import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { GameModuleProps } from '../types/platform';
import { sound } from '../utils/sound';

const SIZE = 8;
const GEM_TYPES = [
  { id: 0, name: 'Ruby', color: '#F43F5E', bg: 'from-rose-500 to-red-600', shape: '♥' },
  { id: 1, name: 'Emerald', color: '#10B981', bg: 'from-emerald-400 to-teal-600', shape: '◆' },
  { id: 2, name: 'Sapphire', color: '#06B6D4', bg: 'from-cyan-400 to-blue-600', shape: '▲' },
  { id: 3, name: 'Amber', color: '#F59E0B', bg: 'from-amber-400 to-orange-600', shape: '★' },
  { id: 4, name: 'Amethyst', color: '#A855F7', bg: 'from-purple-400 to-violet-600', shape: '●' },
  { id: 5, name: 'Gold', color: '#FACC15', bg: 'from-yellow-300 to-amber-500', shape: '✦' }
];

interface GemTile {
  key: number;
  type: number;
  special?: 'burst';
}

let uid = 1;
const nextUid = () => uid++;

function createBoard(numTypes: number): (GemTile | null)[][] {
  const board: (GemTile | null)[][] = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => null)
  );
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      let type = Math.floor(Math.random() * numTypes);
      while (
        (c >= 2 && board[r][c - 1]?.type === type && board[r][c - 2]?.type === type) ||
        (r >= 2 && board[r - 1][c]?.type === type && board[r - 2][c]?.type === type)
      ) {
        type = (type + 1) % numTypes;
      }
      board[r][c] = { key: nextUid(), type };
    }
  }
  return board;
}

function findMatches(board: (GemTile | null)[][]): { coords: Set<string>; bigRuns: [number, number][] } {
  const coords = new Set<string>();
  const bigRuns: [number, number][] = [];

  // Horizontal
  for (let r = 0; r < SIZE; r++) {
    let runStart = 0;
    for (let c = 1; c <= SIZE; c++) {
      const curr = c < SIZE ? board[r][c]?.type : -1;
      const prev = board[r][c - 1]?.type ?? -2;
      if (curr === prev && curr >= 0) continue;
      const len = c - runStart;
      if (len >= 3 && prev >= 0) {
        for (let k = runStart; k < c; k++) coords.add(`${r},${k}`);
        if (len >= 4) bigRuns.push([r, runStart + 1]);
      }
      runStart = c;
    }
  }

  // Vertical
  for (let c = 0; c < SIZE; c++) {
    let runStart = 0;
    for (let r = 1; r <= SIZE; r++) {
      const curr = r < SIZE ? board[r][c]?.type : -1;
      const prev = board[r - 1][c]?.type ?? -2;
      if (curr === prev && curr >= 0) continue;
      const len = r - runStart;
      if (len >= 3 && prev >= 0) {
        for (let k = runStart; k < r; k++) coords.add(`${k},${c}`);
        if (len >= 4) bigRuns.push([runStart + 1, c]);
      }
      runStart = r;
    }
  }

  return { coords, bigRuns };
}

export const Match3Game: React.FC<GameModuleProps> = ({
  level,
  isPaused,
  restartSeed,
  onScoreChange,
  onLevelComplete,
  onGameOver
}) => {
  const numTypes = Math.min(6, 4 + Math.floor(level / 2));
  const targetScore = 700 + level * 450;
  const startMoves = Math.max(16, 26 - level);

  const [board, setBoard] = useState<(GemTile | null)[][]>(() => createBoard(numTypes));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(startMoves);
  const [busy, setBusy] = useState(false);
  const [comboText, setComboText] = useState('');
  const finishedRef = useRef(false);
  const touchStartRef = useRef<{ r: number; c: number; x: number; y: number } | null>(null);

  useEffect(() => {
    finishedRef.current = false;
    setBoard(createBoard(numTypes));
    setSelected(null);
    setScore(0);
    setMovesLeft(startMoves);
    setBusy(false);
    setComboText('');
    onScoreChange(0);
  }, [level, restartSeed, numTypes, startMoves]);

  const resolveBoard = useCallback(
    async (
      initialBoard: (GemTile | null)[][],
      initialScore: number,
      remainingMoves: number
    ) => {
      setBusy(true);
      let curr = initialBoard.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
      let runningScore = initialScore;
      let cascade = 1;

      while (true) {
        const { coords, bigRuns } = findMatches(curr);
        if (coords.size === 0) break;

        // Expand any burst gems included in matches
        const toClear = new Set(coords);
        for (const key of coords) {
          const [rr, cc] = key.split(',').map(Number);
          if (curr[rr][cc]?.special === 'burst') {
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                const nr = rr + dr;
                const nc = cc + dc;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
                  toClear.add(`${nr},${nc}`);
                }
              }
            }
          }
        }

        const gained = toClear.size * 25 * cascade;
        runningScore += gained;
        setScore(runningScore);
        onScoreChange(runningScore);
        sound.playMatch(cascade);
        if (cascade > 1) setComboText(`${cascade}x Cascade!`);

        // Clear matched gems, optionally leave a burst gem on 4+ matches
        const burstSpot = bigRuns[0];
        const burstType = burstSpot ? curr[burstSpot[0]][burstSpot[1]]?.type ?? 0 : 0;

        for (const k of toClear) {
          const [rr, cc] = k.split(',').map(Number);
          curr[rr][cc] = null;
        }
        if (burstSpot) {
          curr[burstSpot[0]][burstSpot[1]] = {
            key: nextUid(),
            type: burstType,
            special: 'burst'
          };
        }

        setBoard(curr.map((r) => [...r]));
        await new Promise((res) => setTimeout(res, 180));

        // Gravity drop
        for (let c = 0; c < SIZE; c++) {
          let writeRow = SIZE - 1;
          for (let r = SIZE - 1; r >= 0; r--) {
            if (curr[r][c] !== null) {
              curr[writeRow][c] = curr[r][c];
              if (writeRow !== r) curr[r][c] = null;
              writeRow--;
            }
          }
          for (let r = writeRow; r >= 0; r--) {
            curr[r][c] = { key: nextUid(), type: Math.floor(Math.random() * numTypes) };
          }
        }

        setBoard(curr.map((r) => [...r]));
        await new Promise((res) => setTimeout(res, 170));
        cascade += 1;
      }

      setComboText('');
      setBusy(false);

      if (!finishedRef.current) {
        if (runningScore >= targetScore) {
          finishedRef.current = true;
          const moveBonus = remainingMoves * 45;
          const total = runningScore + moveBonus;
          setScore(total);
          onScoreChange(total);
          const stars: 1 | 2 | 3 = remainingMoves >= 6 ? 3 : remainingMoves >= 2 ? 2 : 1;
          onLevelComplete({
            score: total,
            stars,
            coinsEarned: 35 + stars * 15 + level * 5,
            summaryText: `Target cleared with ${remainingMoves} moves left (+${moveBonus} bonus)`
          });
        } else if (remainingMoves <= 0) {
          finishedRef.current = true;
          onGameOver(runningScore, `Reached ${runningScore.toLocaleString()} of ${targetScore.toLocaleString()} target points.`);
        }
      }
    },
    [level, numTypes, targetScore, onScoreChange, onLevelComplete, onGameOver]
  );

  const attemptSwap = async (r1: number, c1: number, r2: number, c2: number) => {
    if (busy || isPaused || finishedRef.current) return;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    const cloned = board.map((row) => [...row]);
    const tmp = cloned[r1][c1];
    cloned[r1][c1] = cloned[r2][c2];
    cloned[r2][c2] = tmp;

    const { coords } = findMatches(cloned);
    if (coords.size === 0) {
      sound.playError();
      setSelected(null);
      return;
    }

    const nextMoves = movesLeft - 1;
    setSelected(null);
    setMovesLeft(nextMoves);
    setBoard(cloned);
    await resolveBoard(cloned, score, nextMoves);
  };

  const handleTileClick = (r: number, c: number) => {
    if (busy || isPaused || finishedRef.current) return;
    if (!selected) {
      sound.playClick();
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
      void attemptSwap(sr, sc, r, c);
    } else {
      sound.playClick();
      setSelected([r, c]);
    }
  };

  const pct = Math.min(100, Math.round((score / targetScore) * 100));

  return (
    <div className="w-full max-w-lg flex flex-col items-center gap-4">
      <div className="w-full bg-[#0F1532] border border-white/8 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <div className="font-mono tabular-nums text-slate-300">
            Goal: <strong className="text-white">{score.toLocaleString()}</strong> / {targetScore.toLocaleString()}
          </div>
          <div className="text-amber-300 font-semibold min-h-[20px]">{comboText}</div>
          <div className="font-mono tabular-nums text-cyan-300">
            Moves: <strong>{movesLeft}</strong>
          </div>
        </div>
        <div className="h-2 rounded-full bg-white/8 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-pink-500 to-violet-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="w-full aspect-square bg-[#0C122B] border border-white/10 rounded-2xl p-2 sm:p-3 grid grid-cols-8 gap-1.5 sm:gap-2 shadow-2xl select-none touch-none">
        {board.map((row, r) =>
          row.map((tile, c) => {
            const gem = tile ? GEM_TYPES[tile.type] : null;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            return (
              <button
                key={`${r}-${c}-${tile?.key ?? 'empty'}`}
                type="button"
                onClick={() => handleTileClick(r, c)}
                onPointerDown={(e) => {
                  touchStartRef.current = { r, c, x: e.clientX, y: e.clientY };
                }}
                onPointerUp={(e) => {
                  const st = touchStartRef.current;
                  touchStartRef.current = null;
                  if (!st) return;
                  const dx = e.clientX - st.x;
                  const dy = e.clientY - st.y;
                  if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) {
                    if (Math.abs(dx) > Math.abs(dy)) {
                      void attemptSwap(st.r, st.c, st.r, st.c + (dx > 0 ? 1 : -1));
                    } else {
                      void attemptSwap(st.r, st.c, st.r + (dy > 0 ? 1 : -1), st.c);
                    }
                  }
                }}
                aria-label={gem ? `${gem.name} gem at row ${r + 1} column ${c + 1}` : 'Empty tile'}
                className={`relative rounded-xl flex items-center justify-center transition-transform duration-150 cursor-pointer ${
                  gem ? `bg-gradient-to-br ${gem.bg}` : 'bg-white/4'
                } ${isSel ? 'ring-3 ring-white scale-105 z-10' : 'hover:scale-[1.03]'}`}
              >
                {gem && (
                  <span className="text-lg sm:text-2xl text-white drop-shadow-sm leading-none">
                    {gem.shape}
                  </span>
                )}
                {tile?.special === 'burst' && (
                  <Sparkles className="w-3.5 h-3.5 text-white absolute top-0.5 right-0.5" />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { FlaskConical, Undo2 } from 'lucide-react';
import { GameModuleProps } from '../types/platform';
import { sound } from '../utils/sound';

const TUBE_CAP = 4;
const LIQUID_COLORS = [
  '#EC4899', // Magenta
  '#06B6D4', // Cyan
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#8B5CF6', // Violet
  '#F43F5E', // Coral
  '#3B82F6', // Royal Blue
  '#84CC16'  // Lime
];

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function generateTubes(level: number, extraSeed: number): number[][] {
  const colorCount = Math.min(8, 2 + level); // Level 1 = 3 colors, Level 8 = 8 colors
  const emptyCount = 2;

  // Build pool of 4 units per color, shuffle deterministically until no tube starts already solved
  let tubes: number[][] = [];
  for (let attempt = 0; attempt < 10; attempt++) {
    const pool: number[] = [];
    for (let c = 0; c < colorCount; c++) {
      for (let k = 0; k < TUBE_CAP; k++) pool.push(c);
    }
    const mixed = seededShuffle(pool, level * 1009 + extraSeed * 97 + attempt * 31);
    tubes = [];
    for (let t = 0; t < colorCount; t++) {
      tubes.push(mixed.slice(t * TUBE_CAP, (t + 1) * TUBE_CAP));
    }
    const anySolved = tubes.some((tb) => tb.every((v) => v === tb[0]));
    if (!anySolved) break;
  }

  for (let e = 0; e < emptyCount; e++) {
    tubes.push([]);
  }
  return tubes;
}

function isTubeComplete(tube: number[]): boolean {
  return tube.length === TUBE_CAP && tube.every((c) => c === tube[0]);
}

function isSolved(tubes: number[][]): boolean {
  return tubes.every((t) => t.length === 0 || isTubeComplete(t));
}

export const WaterSortGame: React.FC<GameModuleProps> = ({
  level,
  isPaused,
  restartSeed,
  onScoreChange,
  onLevelComplete
}) => {
  const [tubes, setTubes] = useState<number[][]>(() => generateTubes(level, restartSeed));
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [history, setHistory] = useState<number[][][]>([]);
  const [pours, setPours] = useState(0);
  const [extraUsed, setExtraUsed] = useState(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    finishedRef.current = false;
    setTubes(generateTubes(level, restartSeed));
    setSelectedIdx(null);
    setHistory([]);
    setPours(0);
    setExtraUsed(false);
    onScoreChange(0);
  }, [level, restartSeed]);

  const handleTubeClick = (idx: number) => {
    if (isPaused || finishedRef.current) return;

    if (selectedIdx === null) {
      if (tubes[idx].length === 0) return;
      sound.playClick();
      setSelectedIdx(idx);
      return;
    }

    if (selectedIdx === idx) {
      sound.playClick();
      setSelectedIdx(null);
      return;
    }

    const src = tubes[selectedIdx];
    const dst = tubes[idx];
    const srcTop = src[src.length - 1];
    const canPour =
      src.length > 0 &&
      dst.length < TUBE_CAP &&
      (dst.length === 0 || dst[dst.length - 1] === srcTop);

    if (!canPour) {
      sound.playError();
      setSelectedIdx(tubes[idx].length > 0 ? idx : null);
      return;
    }

    // Pour all contiguous top layers of same color that fit
    const nextTubes = tubes.map((t) => [...t]);
    const sArr = nextTubes[selectedIdx];
    const dArr = nextTubes[idx];
    while (sArr.length > 0 && sArr[sArr.length - 1] === srcTop && dArr.length < TUBE_CAP) {
      dArr.push(sArr.pop()!);
    }

    setHistory((h) => [...h.slice(-25), tubes.map((t) => [...t])]);
    setTubes(nextTubes);
    setSelectedIdx(null);
    const nextPours = pours + 1;
    setPours(nextPours);
    sound.playPour();

    const completedCount = nextTubes.filter(isTubeComplete).length;
    const runningScore = completedCount * 150 + Math.max(0, 200 - nextPours * 5);
    onScoreChange(runningScore);

    if (isSolved(nextTubes)) {
      finishedRef.current = true;
      const par = Math.min(8, 2 + level) * 3.5;
      const stars: 1 | 2 | 3 = nextPours <= par && !extraUsed ? 3 : nextPours <= par * 1.45 ? 2 : 1;
      const finalScore = 500 + level * 150 + Math.max(50, Math.round((par * 2 - nextPours) * 15));
      onScoreChange(finalScore);
      onLevelComplete({
        score: finalScore,
        stars,
        coinsEarned: 30 + stars * 15 + level * 5,
        summaryText: `Sorted all vials in ${nextPours} pours`
      });
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || isPaused || finishedRef.current) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setTubes(prev);
    setSelectedIdx(null);
    sound.playClick();
  };

  const handleAddExtraTube = () => {
    if (extraUsed || isPaused || finishedRef.current) return;
    setExtraUsed(true);
    setTubes((prev) => [...prev, []]);
    sound.playCoin();
  };

  return (
    <div className="w-full max-w-2xl flex flex-col items-center gap-6">
      <div className="w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#0F1532] border border-white/8 text-xs sm:text-sm">
        <div className="font-mono tabular-nums text-slate-300">
          Pours: <strong className="text-white">{pours}</strong>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            disabled={extraUsed}
            onClick={handleAddExtraTube}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600/25 hover:bg-cyan-600/40 border border-cyan-400/30 disabled:opacity-40 text-cyan-200 text-xs font-semibold cursor-pointer"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>{extraUsed ? 'Extra Vial Added' : '+ Extra Vial'}</span>
          </button>
        </div>
      </div>

      <div className="w-full bg-[#0C122B] border border-white/8 rounded-3xl p-6 sm:p-10 flex flex-wrap items-end justify-center gap-5 sm:gap-7 shadow-2xl">
        {tubes.map((tube, idx) => {
          const isSel = selectedIdx === idx;
          const solved = isTubeComplete(tube);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleTubeClick(idx)}
              aria-label={`Vial ${idx + 1} with ${tube.length} layers`}
              className={`relative w-14 sm:w-16 h-40 sm:h-44 rounded-b-3xl rounded-t-lg border-2 flex flex-col-reverse overflow-hidden transition-transform duration-200 cursor-pointer ${
                isSel
                  ? '-translate-y-4 border-white shadow-[0_0_20px_rgba(124,58,237,0.45)]'
                  : solved
                  ? 'border-emerald-400/80'
                  : 'border-slate-400/45 hover:border-slate-200/75'
              } bg-[#090E23]/80`}
            >
              {/* Lip */}
              <div className="pointer-events-none absolute top-0 inset-x-0 h-1.5 bg-white/12" />
              {/* Vertical glass shine */}
              <div className="pointer-events-none absolute top-3 bottom-4 left-1.5 w-1 rounded-full bg-white/15 z-10" />

              {tube.map((colorIdx, li) => (
                <div
                  key={li}
                  className="w-full transition-all duration-200 border-t border-black/15"
                  style={{
                    height: '25%',
                    backgroundColor: LIQUID_COLORS[colorIdx % LIQUID_COLORS.length]
                  }}
                />
              ))}
            </button>
          );
        })}
      </div>
    </div>
  );
};

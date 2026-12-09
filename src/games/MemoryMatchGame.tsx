import React, { useEffect, useRef, useState } from 'react';
import { Eye } from 'lucide-react';
import { GameModuleProps } from '../types/platform';
import { sound } from '../utils/sound';

const SYMBOLS = [
  { glyph: '★', color: '#F59E0B', name: 'Star' },
  { glyph: '◆', color: '#06B6D4', name: 'Diamond' },
  { glyph: '♥', color: '#F43F5E', name: 'Heart' },
  { glyph: '▲', color: '#10B981', name: 'Prism' },
  { glyph: '✦', color: '#A855F7', name: 'Nova' },
  { glyph: '☀', color: '#FB923C', name: 'Solar' },
  { glyph: '☾', color: '#60A5FA', name: 'Crescent' },
  { glyph: '✿', color: '#EC4899', name: 'Bloom' },
  { glyph: '⬡', color: '#2DD4BF', name: 'Hex' },
  { glyph: '⚡', color: '#FACC15', name: 'Volt' },
  { glyph: '❖', color: '#818CF8', name: 'Crest' },
  { glyph: '❄', color: '#38BDF8', name: 'Frost' },
  { glyph: '♣', color: '#34D399', name: 'Clover' },
  { glyph: '♠', color: '#C084FC', name: 'Spade' },
  { glyph: '◉', color: '#FB7185', name: 'Orb' },
  { glyph: '◈', color: '#A3E635', name: 'Facet' },
  { glyph: '✧', color: '#F472B6', name: 'Spark' },
  { glyph: '⛨', color: '#94A3B8', name: 'Shield' }
];

const LEVEL_GRIDS = [
  { cols: 4, rows: 3 }, // 12 cards (6 pairs)
  { cols: 4, rows: 4 }, // 16 cards (8 pairs)
  { cols: 5, rows: 4 }, // 20 cards (10 pairs)
  { cols: 6, rows: 4 }, // 24 cards (12 pairs)
  { cols: 6, rows: 5 }, // 30 cards (15 pairs)
  { cols: 6, rows: 6 }  // 36 cards (18 pairs)
];

interface CardItem {
  id: number;
  symbolIdx: number;
  matched: boolean;
}

function createDeck(pairCount: number): CardItem[] {
  const arr: CardItem[] = [];
  for (let i = 0; i < pairCount; i++) {
    arr.push({ id: i * 2, symbolIdx: i % SYMBOLS.length, matched: false });
    arr.push({ id: i * 2 + 1, symbolIdx: i % SYMBOLS.length, matched: false });
  }
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const MemoryMatchGame: React.FC<GameModuleProps> = ({
  level,
  isPaused,
  restartSeed,
  onScoreChange,
  onLevelComplete
}) => {
  const gridCfg = LEVEL_GRIDS[Math.min(level - 1, LEVEL_GRIDS.length - 1)];
  const pairCount = (gridCfg.cols * gridCfg.rows) / 2;

  const [cards, setCards] = useState<CardItem[]>(() => createDeck(pairCount));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [flips, setFlips] = useState(0);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [peekActive, setPeekActive] = useState(false);
  const [peekUsed, setPeekUsed] = useState(false);
  const lockRef = useRef(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    finishedRef.current = false;
    lockRef.current = false;
    setCards(createDeck(pairCount));
    setFlipped([]);
    setFlips(0);
    setStreak(0);
    setScore(0);
    setPeekActive(false);
    setPeekUsed(false);
    onScoreChange(0);
  }, [level, restartSeed, pairCount]);

  const handleCardClick = (index: number) => {
    if (isPaused || lockRef.current || peekActive || finishedRef.current) return;
    if (cards[index].matched || flipped.includes(index)) return;

    sound.playFlip();
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextFlips = flips + 1;
      setFlips(nextFlips);
      const [a, b] = nextFlipped;
      if (cards[a].symbolIdx === cards[b].symbolIdx) {
        const nextStreak = streak + 1;
        const gained = 100 * nextStreak;
        const nextScore = score + gained;
        setStreak(nextStreak);
        setScore(nextScore);
        onScoreChange(nextScore);
        sound.playMatch(nextStreak);

        const nextCards = cards.map((c, idx) =>
          idx === a || idx === b ? { ...c, matched: true } : c
        );
        setCards(nextCards);
        setFlipped([]);

        if (nextCards.every((c) => c.matched)) {
          finishedRef.current = true;
          const parFlips = pairCount * 1.45;
          const stars: 1 | 2 | 3 = nextFlips <= parFlips ? 3 : nextFlips <= pairCount * 2.1 ? 2 : 1;
          const efficiencyBonus = Math.max(0, Math.round((pairCount * 2.5 - nextFlips) * 35));
          const total = nextScore + efficiencyBonus;
          setScore(total);
          onScoreChange(total);
          onLevelComplete({
            score: total,
            stars,
            coinsEarned: 30 + stars * 15 + level * 5,
            summaryText: `Matched all ${pairCount} pairs in ${nextFlips} turns`
          });
        }
      } else {
        lockRef.current = true;
        setStreak(0);
        window.setTimeout(() => {
          setFlipped([]);
          lockRef.current = false;
        }, 650);
      }
    }
  };

  const handlePeek = () => {
    if (peekUsed || isPaused || finishedRef.current) return;
    setPeekUsed(true);
    setPeekActive(true);
    sound.playCoin();
    window.setTimeout(() => {
      setPeekActive(false);
    }, 1500);
  };

  return (
    <div className="w-full max-w-2xl flex flex-col items-center gap-4">
      <div className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0F1532] border border-white/8 text-xs sm:text-sm">
        <div className="font-mono tabular-nums text-slate-300">
          Turns: <strong className="text-white">{flips}</strong>
        </div>
        <div className="font-mono tabular-nums text-amber-300">
          Streak: <strong>{streak}x</strong>
        </div>
        <button
          type="button"
          disabled={peekUsed}
          onClick={handlePeek}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600/25 hover:bg-violet-600/40 border border-violet-400/30 disabled:opacity-40 text-violet-200 text-xs font-semibold cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{peekUsed ? 'Peek Used' : 'Peek (1.5s)'}</span>
        </button>
      </div>

      <div
        className="w-full bg-[#0C122B] border border-white/8 rounded-2xl p-3 sm:p-5 grid gap-2 sm:gap-3 shadow-2xl"
        style={{ gridTemplateColumns: `repeat(${gridCfg.cols}, minmax(0, 1fr))` }}
      >
        {cards.map((card, idx) => {
          const isUp = card.matched || flipped.includes(idx) || peekActive;
          const sym = SYMBOLS[card.symbolIdx];
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(idx)}
              aria-label={isUp ? sym.name : 'Hidden memory card'}
              className="aspect-[4/5] perspective-1000 cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-400 rounded-xl"
            >
              <div
                className={`relative w-full h-full transition-transform duration-300 transform-style-3d ${
                  isUp ? 'rotate-y-180' : ''
                }`}
              >
                {/* Card Back */}
                <div className="absolute inset-0 backface-hidden rounded-xl bg-gradient-to-br from-[#1C234B] to-[#131836] border border-indigo-400/25 flex items-center justify-center">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-dashed border-violet-400/45" />
                </div>
                {/* Card Front */}
                <div
                  className={`absolute inset-0 backface-hidden rotate-y-180 rounded-xl flex items-center justify-center border-2 ${
                    card.matched
                      ? 'bg-emerald-950/50 border-emerald-400/60'
                      : 'bg-[#171F45] border-white/25'
                  }`}
                >
                  <span
                    className="text-2xl sm:text-4xl select-none"
                    style={{ color: sym.color }}
                  >
                    {sym.glyph}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

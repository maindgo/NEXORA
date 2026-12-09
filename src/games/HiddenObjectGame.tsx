import React, { useEffect, useRef, useState } from 'react';
import { Check, Lightbulb } from 'lucide-react';
import { GameModuleProps } from '../types/platform';
import { sound } from '../utils/sound';

interface HiddenItem {
  id: string;
  label: string;
  x: number;
  y: number;
  render: (found: boolean) => React.ReactNode;
}

interface SceneDef {
  title: string;
  timeLimit: number;
  bgGradient: [string, string];
  backdrop: React.ReactNode;
  items: HiddenItem[];
}

const SCENES: SceneDef[] = [
  {
    title: 'Twilight Workshop',
    timeLimit: 90,
    bgGradient: ['#16123B', '#0B1128'],
    backdrop: (
      <g>
        {/* Window */}
        <rect x="42" y="34" width="190" height="250" rx="95" fill="#1E1B4B" stroke="#3B4275" strokeWidth="6" />
        <circle cx="110" cy="110" r="24" fill="#FDE68A" opacity="0.85" />
        <circle cx="122" cy="104" r="22" fill="#1E1B4B" />
        <circle cx="170" cy="86" r="2.5" fill="#FFF" />
        <circle cx="80" cy="175" r="2" fill="#FFF" />
        <circle cx="195" cy="155" r="2" fill="#FFF" />
        {/* Bookshelf & desk */}
        <rect x="275" y="45" width="240" height="295" rx="6" fill="#2A1F3D" stroke="#453363" strokeWidth="3" />
        <rect x="285" y="135" width="220" height="10" fill="#453363" />
        <rect x="285" y="230" width="220" height="10" fill="#453363" />
        {/* Books */}
        <rect x="296" y="75" width="22" height="60" rx="3" fill="#4F46E5" />
        <rect x="322" y="82" width="18" height="53" rx="3" fill="#0D9488" />
        <rect x="344" y="70" width="24" height="65" rx="3" fill="#B45309" />
        <rect x="435" y="165" width="22" height="65" rx="3" fill="#9D174D" />
        <rect x="462" y="176" width="20" height="54" rx="3" fill="#1D4ED8" />
        {/* Workbench */}
        <rect x="30" y="365" width="740" height="130" rx="10" fill="#271C3A" stroke="#3F2E5C" strokeWidth="3" />
        <rect x="545" y="80" width="205" height="135" rx="6" fill="#1E294E" stroke="#3B4978" strokeWidth="3" />
        {/* Lamp */}
        <path d="M620 265 L680 265 L664 225 L636 225 Z" fill="#F59E0B" />
        <rect x="646" y="265" width="8" height="100" fill="#92400E" />
        <rect x="625" y="358" width="50" height="10" rx="4" fill="#92400E" />
        <circle cx="650" cy="275" r="78" fill="#F59E0B" opacity="0.08" />
      </g>
    ),
    items: [
      {
        id: 'key',
        label: 'Brass Key',
        x: 392,
        y: 112,
        render: () => (
          <g>
            <circle cx="-10" cy="0" r="7" fill="none" stroke="#FBBF24" strokeWidth="3" />
            <line x1="-3" y1="0" x2="16" y2="0" stroke="#FBBF24" strokeWidth="3" />
            <line x1="10" y1="0" x2="10" y2="6" stroke="#FBBF24" strokeWidth="2.5" />
            <line x1="15" y1="0" x2="15" y2="6" stroke="#FBBF24" strokeWidth="2.5" />
          </g>
        )
      },
      {
        id: 'vial',
        label: 'Cyan Vial',
        x: 325,
        y: 204,
        render: () => (
          <g>
            <rect x="-8" y="-12" width="16" height="24" rx="6" fill="#06B6D4" stroke="#A5F3FC" strokeWidth="2" />
            <rect x="-4" y="-18" width="8" height="6" fill="#94A3B8" />
          </g>
        )
      },
      {
        id: 'watch',
        label: 'Pocket Watch',
        x: 195,
        y: 412,
        render: () => (
          <g>
            <circle cx="0" cy="0" r="14" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2" />
            <circle cx="0" cy="0" r="10" fill="#1E293B" />
            <line x1="0" y1="0" x2="0" y2="-6" stroke="#FBBF24" strokeWidth="2" />
            <line x1="0" y1="0" x2="5" y2="2" stroke="#FBBF24" strokeWidth="2" />
          </g>
        )
      },
      {
        id: 'quill',
        label: 'Feather Quill',
        x: 520,
        y: 400,
        render: () => (
          <g transform="rotate(-25)">
            <path d="M-18 6 Q0 -14 20 -4 Q4 8 -18 6 Z" fill="#EC4899" />
            <line x1="-22" y1="8" x2="16" y2="-4" stroke="#F8FAFC" strokeWidth="2" />
          </g>
        )
      },
      {
        id: 'compass',
        label: 'Star Compass',
        x: 695,
        y: 148,
        render: () => (
          <g>
            <circle cx="0" cy="0" r="13" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
            <polygon points="0,-9 3,0 0,9 -3,0" fill="#F43F5E" />
          </g>
        )
      },
      {
        id: 'scroll',
        label: 'Rolled Scroll',
        x: 112,
        y: 256,
        render: () => (
          <g transform="rotate(10)">
            <rect x="-18" y="-6" width="36" height="12" rx="4" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
            <line x1="-2" y1="-6" x2="-2" y2="6" stroke="#EF4444" strokeWidth="3" />
          </g>
        )
      }
    ]
  },
  {
    title: 'Sunken Astral Reef',
    timeLimit: 95,
    bgGradient: ['#06213E', '#08102A'],
    backdrop: (
      <g>
        <path d="M0 430 Q180 390 360 420 T800 410 L800 520 L0 520 Z" fill="#0F2D4A" />
        <path d="M60 440 C50 370 90 330 70 260" stroke="#10B981" strokeWidth="14" strokeLinecap="round" fill="none" opacity="0.55" />
        <path d="M105 445 C120 385 95 340 120 290" stroke="#059669" strokeWidth="10" strokeLinecap="round" fill="none" opacity="0.6" />
        <path d="M670 435 C655 360 700 300 680 230" stroke="#EC4899" strokeWidth="13" strokeLinecap="round" fill="none" opacity="0.5" />
        <rect x="280" y="340" width="160" height="90" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="3" />
        <circle cx="240" cy="110" r="10" fill="#38BDF8" opacity="0.2" />
        <circle cx="265" cy="80" r="6" fill="#38BDF8" opacity="0.25" />
        <circle cx="520" cy="130" r="12" fill="#38BDF8" opacity="0.18" />
      </g>
    ),
    items: [
      {
        id: 'shell',
        label: 'Spiral Shell',
        x: 155,
        y: 452,
        render: () => (
          <g>
            <circle cx="0" cy="0" r="13" fill="#FB7185" stroke="#FECDD3" strokeWidth="2" />
            <circle cx="2" cy="1" r="6" fill="none" stroke="#FFF1F2" strokeWidth="2" />
          </g>
        )
      },
      {
        id: 'anchor',
        label: 'Iron Anchor',
        x: 615,
        y: 355,
        render: () => (
          <g>
            <line x1="0" y1="-14" x2="0" y2="12" stroke="#94A3B8" strokeWidth="3.5" />
            <line x1="-8" y1="-8" x2="8" y2="-8" stroke="#94A3B8" strokeWidth="3" />
            <path d="M-12 6 Q0 18 12 6" fill="none" stroke="#94A3B8" strokeWidth="3.5" />
          </g>
        )
      },
      {
        id: 'pearl',
        label: 'Pearl Clam',
        x: 360,
        y: 334,
        render: () => (
          <g>
            <path d="M-16 4 Q0 -14 16 4 Z" fill="#A855F7" />
            <circle cx="0" cy="1" r="5" fill="#F8FAFC" />
          </g>
        )
      },
      {
        id: 'bottle',
        label: 'Message Bottle',
        x: 495,
        y: 448,
        render: () => (
          <g transform="rotate(28)">
            <rect x="-14" y="-7" width="24" height="14" rx="5" fill="#38BDF8" opacity="0.85" stroke="#BAE6FD" strokeWidth="1.5" />
            <rect x="10" y="-3" width="6" height="6" fill="#D97706" />
          </g>
        )
      },
      {
        id: 'crown',
        label: 'Golden Crown',
        x: 318,
        y: 392,
        render: () => (
          <polygon points="-14,8 -14,-8 -5,0 0,-11 5,0 14,-8 14,8" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.5" />
        )
      },
      {
        id: 'starfish',
        label: 'Ruby Starfish',
        x: 78,
        y: 382,
        render: () => (
          <polygon points="0,-14 4,-4 14,-3 6,4 8,14 0,8 -8,14 -6,4 -14,-3 -4,-4" fill="#F97316" />
        )
      },
      {
        id: 'lantern',
        label: 'Glowing Orb',
        x: 560,
        y: 165,
        render: () => (
          <g>
            <circle cx="0" cy="0" r="11" fill="#FACC15" opacity="0.9" />
            <circle cx="0" cy="0" r="17" fill="#FACC15" opacity="0.22" />
          </g>
        )
      }
    ]
  }
];

function getSceneForLevel(level: number): SceneDef {
  const base = SCENES[(level - 1) % SCENES.length];
  if (level <= 2) return base;
  // Add extra procedural hidden relics on higher levels so every level 1..5 is distinct & harder
  const extraPool: HiddenItem[] = [
    {
      id: 'gem_extra',
      label: 'Emerald Prism',
      x: 455,
      y: 92,
      render: () => <polygon points="0,-13 11,0 0,13 -11,0" fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
    },
    {
      id: 'ring_extra',
      label: 'Violet Ring',
      x: 245,
      y: 285,
      render: () => (
        <g>
          <circle cx="0" cy="0" r="10" fill="none" stroke="#C084FC" strokeWidth="3.5" />
          <circle cx="0" cy="-10" r="4" fill="#F43F5E" />
        </g>
      )
    },
    {
      id: 'bell_extra',
      label: 'Silver Bell',
      x: 725,
      y: 332,
      render: () => (
        <g>
          <path d="M-10 8 L10 8 L7 -8 Q0 -14 -7 -8 Z" fill="#CBD5E1" />
          <circle cx="0" cy="10" r="3" fill="#FBBF24" />
        </g>
      )
    }
  ];
  const extras = extraPool.slice(0, Math.min(3, level - 2));
  return {
    ...base,
    title: `${base.title} · Tier ${level}`,
    timeLimit: Math.max(70, base.timeLimit - (level - 1) * 5),
    items: [...base.items, ...extras]
  };
}

export const HiddenObjectGame: React.FC<GameModuleProps> = ({
  level,
  isPaused,
  restartSeed,
  onScoreChange,
  onLevelComplete,
  onGameOver,
  onUnlockAchievement
}) => {
  const scene = getSceneForLevel(level);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(scene.timeLimit);
  const [score, setScore] = useState(0);
  const [hintId, setHintId] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [misclickMsg, setMisclickMsg] = useState('');
  const finishedRef = useRef(false);

  useEffect(() => {
    finishedRef.current = false;
    setFoundIds([]);
    setTimeLeft(scene.timeLimit);
    setScore(0);
    setHintId(null);
    setHintsUsed(0);
    setMisclickMsg('');
    onScoreChange(0);
  }, [level, restartSeed, scene.timeLimit]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (isPaused || finishedRef.current) return;
      setTimeLeft((t) => {
        if (t <= 1) {
          finishedRef.current = true;
          onGameOver(score, 'Time ran out before locating every relic!');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPaused, score, onGameOver]);

  const handleFindItem = (item: HiddenItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPaused || finishedRef.current || foundIds.includes(item.id)) return;

    const nextFound = [...foundIds, item.id];
    const nextScore = score + 150 + timeLeft * 2;
    setFoundIds(nextFound);
    setScore(nextScore);
    if (hintId === item.id) setHintId(null);
    onScoreChange(nextScore);
    sound.playCoin();

    if (nextFound.length === scene.items.length) {
      finishedRef.current = true;
      const stars: 1 | 2 | 3 = hintsUsed === 0 && timeLeft >= 35 ? 3 : hintsUsed <= 1 ? 2 : 1;
      if (hintsUsed === 0) {
        onUnlockAchievement?.('eagle_eye');
      }
      onLevelComplete({
        score: nextScore,
        stars,
        coinsEarned: 35 + stars * 15 + level * 5,
        summaryText: `Found all ${scene.items.length} relics with ${timeLeft}s remaining`
      });
    }
  };

  const handleSceneMisclick = () => {
    if (isPaused || finishedRef.current) return;
    sound.playError();
    setTimeLeft((t) => Math.max(1, t - 5));
    setMisclickMsg('-5s');
    window.setTimeout(() => setMisclickMsg(''), 700);
  };

  const handleHint = () => {
    if (isPaused || finishedRef.current) return;
    const remaining = scene.items.filter((i) => !foundIds.includes(i.id));
    if (remaining.length === 0) return;
    const pick = remaining[0];
    setHintId(pick.id);
    setHintsUsed((h) => h + 1);
    sound.playClick();
  };

  return (
    <div className="w-full max-w-4xl flex flex-col items-center gap-4">
      <div className="w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#0F1532] border border-white/8 text-xs sm:text-sm">
        <div className="font-semibold text-white">{scene.title}</div>
        <div className="flex items-center gap-4 font-mono tabular-nums">
          <span className={timeLeft <= 15 ? 'text-rose-400 font-bold' : 'text-cyan-300'}>
            Time: {timeLeft}s {misclickMsg && <span className="text-rose-400 ml-1">{misclickMsg}</span>}
          </span>
          <span className="text-slate-300">
            Found: <strong className="text-white">{foundIds.length}/{scene.items.length}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={handleHint}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/35 text-amber-200 text-xs font-semibold cursor-pointer"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Hint</span>
        </button>
      </div>

      {/* Illustrated Interactive Scene */}
      <div className="w-full rounded-2xl overflow-hidden border border-white/10 bg-[#0B1128] shadow-2xl">
        <svg
          viewBox="0 0 800 520"
          onClick={handleSceneMisclick}
          className="w-full h-auto block select-none cursor-crosshair"
        >
          <defs>
            <linearGradient id={`ho-bg-${level}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={scene.bgGradient[0]} />
              <stop offset="100%" stopColor={scene.bgGradient[1]} />
            </linearGradient>
          </defs>
          <rect width="800" height="520" fill={`url(#ho-bg-${level})`} />
          {scene.backdrop}

          {scene.items.map((item) => {
            const isFound = foundIds.includes(item.id);
            const isHinted = hintId === item.id;
            return (
              <g
                key={item.id}
                transform={`translate(${item.x}, ${item.y})`}
                onClick={(e) => handleFindItem(item, e)}
                className="cursor-pointer"
              >
                {/* Generous touch target */}
                <circle r="26" fill="transparent" />
                <g opacity={isFound ? 0.25 : 0.94}>{item.render(isFound)}</g>
                {isFound && (
                  <circle r="20" fill="none" stroke="#10B981" strokeWidth="3" />
                )}
                {isHinted && !isFound && (
                  <circle r="28" fill="none" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4">
                    <animate attributeName="r" values="22;32;22" dur="1.2s" repeatCount="indefinite" />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Target Checklist */}
      <div className="w-full bg-[#0F1532] border border-white/8 rounded-2xl p-4">
        <div className="text-xs font-medium text-slate-400 mb-2.5">Target Relics to Locate</div>
        <div className="flex flex-wrap gap-2">
          {scene.items.map((item) => {
            const found = foundIds.includes(item.id);
            return (
              <span
                key={item.id}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  found
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 line-through'
                    : 'bg-white/5 border-white/10 text-slate-200'
                }`}
              >
                {found && <Check className="w-3.5 h-3.5" />}
                {item.label}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

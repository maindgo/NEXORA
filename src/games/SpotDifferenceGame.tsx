import React, { useEffect, useRef, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { GameModuleProps } from '../types/platform';
import { sound } from '../utils/sound';

interface DiffPoint {
  id: string;
  label: string;
  x: number;
  y: number;
  r: number;
}

interface SpotScene {
  title: string;
  timeLimit: number;
  diffs: DiffPoint[];
  renderScene: (isRight: boolean, level: number) => React.ReactNode;
}

const SPOT_SCENES: SpotScene[] = [
  {
    title: 'Alpine Twilight Camp',
    timeLimit: 90,
    diffs: [
      { id: 'moon', label: 'Moon Crescent Color', x: 375, y: 72, r: 28 },
      { id: 'flag', label: 'Tent Pennant', x: 190, y: 158, r: 26 },
      { id: 'smoke', label: 'Campfire Spark', x: 300, y: 215, r: 26 },
      { id: 'pine', label: 'Extra Pine Tree', x: 64, y: 222, r: 30 },
      { id: 'star', label: 'Missing Star', x: 112, y: 68, r: 24 }
    ],
    renderScene: (isRight) => (
      <g>
        <rect width="460" height="360" fill="#0E1535" />
        {/* Mountains */}
        <polygon points="0,280 120,125 245,280" fill="#1E2B58" />
        <polygon points="180,280 320,105 460,280" fill="#28376E" />
        <rect x="0" y="275" width="460" height="85" fill="#111C3D" />
        {/* Stars */}
        <circle cx="52" cy="54" r="3" fill="#FFF" />
        <circle cx="240" cy="48" r="3" fill="#FFF" />
        {!isRight && <circle cx="112" cy="68" r="4" fill="#FDE68A" />}
        {/* Moon */}
        <circle cx="375" cy="72" r="22" fill={isRight ? '#FB923C' : '#FDE68A'} />
        {/* Pine trees */}
        {isRight && <polygon points="64,188 42,258 86,258" fill="#10B981" />}
        <polygon points="405,195 382,275 428,275" fill="#059669" />
        {/* Tent */}
        <polygon points="130,275 190,175 250,275" fill="#7C3AED" />
        <polygon points="175,275 190,220 205,275" fill="#0F172A" />
        {!isRight && <polygon points="190,175 190,145 215,155 190,165" fill="#EC4899" />}
        {/* Campfire */}
        <rect x="284" y="266" width="32" height="8" rx="3" fill="#92400E" />
        <path d="M290 266 Q300 232 310 266 Z" fill="#F59E0B" />
        {isRight && <circle cx="300" cy="215" r="7" fill="#38BDF8" />}
      </g>
    )
  },
  {
    title: 'Harbor Lighthouse',
    timeLimit: 95,
    diffs: [
      { id: 'beam', label: 'Beacon Window Color', x: 120, y: 112, r: 28 },
      { id: 'stripe', label: 'Tower Band', x: 120, y: 185, r: 28 },
      { id: 'sail', label: 'Boat Sail Color', x: 325, y: 205, r: 30 },
      { id: 'gull', label: 'Extra Seagull', x: 255, y: 85, r: 26 },
      { id: 'buoy', label: 'Harbor Buoy', x: 230, y: 292, r: 26 },
      { id: 'cloud', label: 'Cloud Puff', x: 375, y: 78, r: 28 }
    ],
    renderScene: (isRight) => (
      <g>
        <rect width="460" height="360" fill="#10183B" />
        <rect x="0" y="255" width="460" height="105" fill="#0C3159" />
        {/* Clouds */}
        <ellipse cx="375" cy="78" rx={isRight ? 36 : 22} ry="14" fill="#334173" />
        {isRight && <path d="M242 86 Q252 76 260 86 Q268 76 276 86" stroke="#E2E8F0" strokeWidth="3" fill="none" />}
        {/* Lighthouse */}
        <polygon points="95,255 106,125 134,125 145,255" fill="#E2E8F0" />
        <rect x="102" y="176" width="36" height="20" fill={isRight ? '#06B6D4' : '#F43F5E'} />
        <rect x="104" y="100" width="32" height="24" fill={isRight ? '#34D399' : '#FBBF24'} />
        <polygon points="98,100 120,76 142,100" fill="#DC2626" />
        {/* Sailboat */}
        <path d="M285 255 L365 255 L350 278 L300 278 Z" fill="#B45309" />
        <polygon points="324,250 324,175 362,240" fill={isRight ? '#EC4899' : '#38BDF8'} />
        {/* Buoy */}
        {!isRight && <circle cx="230" cy="292" r="11" fill="#F59E0B" />}
      </g>
    )
  },
  {
    title: 'Orbital Launch Deck',
    timeLimit: 100,
    diffs: [
      { id: 'planet', label: 'Ringed Planet', x: 90, y: 76, r: 30 },
      { id: 'nose', label: 'Rocket Nose', x: 230, y: 92, r: 26 },
      { id: 'porthole', label: 'Cabin Porthole', x: 230, y: 162, r: 24 },
      { id: 'fin', label: 'Right Fin Color', x: 256, y: 232, r: 26 },
      { id: 'rover', label: 'Deck Drone', x: 375, y: 278, r: 28 },
      { id: 'crate', label: 'Cargo Crate', x: 96, y: 272, r: 28 }
    ],
    renderScene: (isRight) => (
      <g>
        <rect width="460" height="360" fill="#090D24" />
        <rect x="0" y="290" width="460" height="70" fill="#1E294E" />
        {/* Planet */}
        <circle cx="90" cy="76" r="24" fill="#8B5CF6" />
        {!isRight && <ellipse cx="90" cy="76" rx="38" ry="9" fill="none" stroke="#38BDF8" strokeWidth="4" />}
        {/* Rocket */}
        <polygon points="230,68 205,120 255,120" fill={isRight ? '#10B981' : '#F43F5E'} />
        <rect x="205" y="120" width="50" height="125" fill="#E2E8F0" />
        <circle cx="230" cy="162" r={isRight ? 15 : 9} fill="#06B6D4" stroke="#1E293B" strokeWidth="3" />
        <polygon points="205,210 180,255 205,245" fill="#F43F5E" />
        <polygon points="255,210 280,255 255,245" fill={isRight ? '#F59E0B' : '#F43F5E'} />
        {/* Crate & Drone */}
        <rect x="76" y="252" width="40" height="38" rx="4" fill={isRight ? '#0EA5E9' : '#D97706'} />
        {isRight && <circle cx="375" cy="278" r="14" fill="#34D399" />}
      </g>
    )
  }
];

function getSpotScene(level: number): SpotScene {
  const base = SPOT_SCENES[(level - 1) % SPOT_SCENES.length];
  if (level <= 3) return base;
  // Add an extra subtle geometric difference for levels 4 & 5
  const extra: DiffPoint = { id: 'corner_orb', label: 'Corner Beacon', x: 420, y: 42, r: 25 };
  return {
    ...base,
    title: `${base.title} · Stage ${level}`,
    timeLimit: Math.max(70, base.timeLimit - (level - 1) * 5),
    diffs: [...base.diffs, extra],
    renderScene: (isRight, lvl) => (
      <g>
        {base.renderScene(isRight, lvl)}
        <circle cx="420" cy="42" r="10" fill={isRight ? '#EC4899' : '#22D3EE'} />
      </g>
    )
  };
}

export const SpotDifferenceGame: React.FC<GameModuleProps> = ({
  level,
  isPaused,
  restartSeed,
  onScoreChange,
  onLevelComplete,
  onGameOver
}) => {
  const scene = getSpotScene(level);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(scene.timeLimit);
  const [score, setScore] = useState(0);
  const [hintId, setHintId] = useState<string | null>(null);
  const [penaltyMsg, setPenaltyMsg] = useState('');
  const finishedRef = useRef(false);

  useEffect(() => {
    finishedRef.current = false;
    setFoundIds([]);
    setTimeLeft(scene.timeLimit);
    setScore(0);
    setHintId(null);
    setPenaltyMsg('');
    onScoreChange(0);
  }, [level, restartSeed, scene.timeLimit]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (isPaused || finishedRef.current) return;
      setTimeLeft((t) => {
        if (t <= 1) {
          finishedRef.current = true;
          onGameOver(score, 'Time expired before spotting every difference.');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPaused, score, onGameOver]);

  const handlePanelClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isPaused || finishedRef.current) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 460;
    const y = ((e.clientY - rect.top) / rect.height) * 360;

    const hit = scene.diffs.find(
      (d) => !foundIds.includes(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r + 8
    );

    if (hit) {
      const nextFound = [...foundIds, hit.id];
      const nextScore = score + 200 + timeLeft * 2;
      setFoundIds(nextFound);
      setScore(nextScore);
      if (hintId === hit.id) setHintId(null);
      onScoreChange(nextScore);
      sound.playCoin();

      if (nextFound.length === scene.diffs.length) {
        finishedRef.current = true;
        const stars: 1 | 2 | 3 = timeLeft >= 45 ? 3 : timeLeft >= 20 ? 2 : 1;
        onLevelComplete({
          score: nextScore,
          stars,
          coinsEarned: 35 + stars * 15 + level * 5,
          summaryText: `Spotted all ${scene.diffs.length} differences with ${timeLeft}s left`
        });
      }
    } else {
      sound.playError();
      setTimeLeft((t) => Math.max(1, t - 10));
      setPenaltyMsg('-10s');
      window.setTimeout(() => setPenaltyMsg(''), 700);
    }
  };

  const handleHint = () => {
    if (isPaused || finishedRef.current) return;
    const remaining = scene.diffs.find((d) => !foundIds.includes(d.id));
    if (remaining) {
      setHintId(remaining.id);
      sound.playClick();
    }
  };

  const renderPanel = (isRight: boolean) => (
    <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#0B1128] shadow-xl">
      <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 bg-[#0F1532] border-b border-white/6">
        {isRight ? 'Altered Scene (B)' : 'Original Scene (A)'}
      </div>
      <svg
        viewBox="0 0 460 360"
        onClick={handlePanelClick}
        className="w-full h-auto block cursor-crosshair select-none"
      >
        {scene.renderScene(isRight, level)}
        {scene.diffs.map((d) => {
          const found = foundIds.includes(d.id);
          const hinted = hintId === d.id;
          if (!found && !hinted) return null;
          return (
            <circle
              key={d.id}
              cx={d.x}
              cy={d.y}
              r={d.r}
              fill="none"
              stroke={found ? '#10B981' : '#FBBF24'}
              strokeWidth="3.5"
              strokeDasharray={found ? undefined : '6 4'}
            />
          );
        })}
      </svg>
    </div>
  );

  return (
    <div className="w-full max-w-5xl flex flex-col items-center gap-4">
      <div className="w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#0F1532] border border-white/8 text-xs sm:text-sm">
        <div className="font-semibold text-white">{scene.title}</div>
        <div className="flex items-center gap-4 font-mono tabular-nums">
          <span className={timeLeft <= 15 ? 'text-rose-400 font-bold' : 'text-cyan-300'}>
            Time: {timeLeft}s {penaltyMsg && <span className="text-rose-400 ml-1">{penaltyMsg}</span>}
          </span>
          <span className="text-slate-300">
            Found: <strong className="text-white">{foundIds.length}/{scene.diffs.length}</strong>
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

      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderPanel(false)}
        {renderPanel(true)}
      </div>
    </div>
  );
};

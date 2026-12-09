import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, RotateCw } from 'lucide-react';
import { GameModuleProps } from '../types/platform';
import { sound } from '../utils/sound';

const CW = 700;
const CH = 480;

interface Piece {
  id: number;
  kind: 'ramp' | 'bumper';
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number; // radians
  restitution: number;
  locked?: boolean;
}

interface StarItem {
  x: number;
  y: number;
  collected: boolean;
}

interface LevelDef {
  spawn: { x: number; y: number };
  goal: { x: number; y: number; r: number };
  stars: { x: number; y: number }[];
  staticWalls: Omit<Piece, 'id'>[];
  playerPieces: Omit<Piece, 'id'>[];
}

const LEVELS: LevelDef[] = [
  {
    spawn: { x: 110, y: 64 },
    goal: { x: 580, y: 420, r: 34 },
    stars: [
      { x: 240, y: 205 },
      { x: 400, y: 280 },
      { x: 540, y: 350 }
    ],
    staticWalls: [
      { kind: 'ramp', x: 165, y: 155, w: 150, h: 16, angle: 0.25, restitution: 0.65, locked: true }
    ],
    playerPieces: [
      { kind: 'ramp', x: 380, y: 295, w: 160, h: 16, angle: 0.22, restitution: 0.72 },
      { kind: 'bumper', x: 500, y: 245, w: 46, h: 46, angle: 0, restitution: 1.05 }
    ]
  },
  {
    spawn: { x: 100, y: 60 },
    goal: { x: 590, y: 415, r: 34 },
    stars: [
      { x: 200, y: 240 },
      { x: 375, y: 190 },
      { x: 525, y: 315 }
    ],
    staticWalls: [
      { kind: 'ramp', x: 310, y: 310, w: 18, h: 165, angle: 0, restitution: 0.75, locked: true }
    ],
    playerPieces: [
      { kind: 'ramp', x: 185, y: 265, w: 150, h: 16, angle: 0.35, restitution: 0.78 },
      { kind: 'bumper', x: 380, y: 240, w: 50, h: 50, angle: 0, restitution: 1.1 },
      { kind: 'ramp', x: 500, y: 360, w: 140, h: 16, angle: 0.28, restitution: 0.75 }
    ]
  },
  {
    spawn: { x: 590, y: 64 },
    goal: { x: 115, y: 420, r: 34 },
    stars: [
      { x: 470, y: 190 },
      { x: 330, y: 280 },
      { x: 180, y: 340 }
    ],
    staticWalls: [
      { kind: 'ramp', x: 410, y: 145, w: 130, h: 16, angle: -0.25, restitution: 0.65, locked: true },
      { kind: 'ramp', x: 270, y: 385, w: 18, h: 140, angle: 0, restitution: 0.6, locked: true }
    ],
    playerPieces: [
      { kind: 'ramp', x: 480, y: 260, w: 150, h: 16, angle: -0.3, restitution: 0.8 },
      { kind: 'ramp', x: 295, y: 290, w: 150, h: 16, angle: -0.35, restitution: 0.82 },
      { kind: 'bumper', x: 195, y: 225, w: 46, h: 46, angle: 0, restitution: 1.05 }
    ]
  },
  {
    spawn: { x: 95, y: 64 },
    goal: { x: 590, y: 135, r: 34 },
    stars: [
      { x: 220, y: 290 },
      { x: 390, y: 240 },
      { x: 505, y: 165 }
    ],
    staticWalls: [
      { kind: 'ramp', x: 470, y: 260, w: 16, h: 200, angle: 0, restitution: 0.7, locked: true }
    ],
    playerPieces: [
      { kind: 'ramp', x: 180, y: 280, w: 150, h: 16, angle: 0.42, restitution: 0.85 },
      { kind: 'bumper', x: 335, y: 345, w: 54, h: 54, angle: 0, restitution: 1.25 },
      { kind: 'ramp', x: 430, y: 185, w: 145, h: 16, angle: -0.2, restitution: 0.78 }
    ]
  },
  {
    spawn: { x: 350, y: 58 },
    goal: { x: 595, y: 420, r: 34 },
    stars: [
      { x: 230, y: 200 },
      { x: 360, y: 315 },
      { x: 525, y: 335 }
    ],
    staticWalls: [
      { kind: 'bumper', x: 350, y: 175, w: 44, h: 44, angle: 0, restitution: 0.95, locked: true },
      { kind: 'ramp', x: 465, y: 245, w: 16, h: 170, angle: 0, restitution: 0.7, locked: true }
    ],
    playerPieces: [
      { kind: 'ramp', x: 230, y: 255, w: 145, h: 16, angle: 0.45, restitution: 0.82 },
      { kind: 'ramp', x: 365, y: 375, w: 160, h: 16, angle: 0.25, restitution: 0.85 },
      { kind: 'bumper', x: 530, y: 265, w: 46, h: 46, angle: 0, restitution: 1.08 }
    ]
  },
  {
    spawn: { x: 100, y: 64 },
    goal: { x: 605, y: 422, r: 34 },
    stars: [
      { x: 235, y: 175 },
      { x: 390, y: 295 },
      { x: 545, y: 215 }
    ],
    staticWalls: [
      { kind: 'ramp', x: 310, y: 240, w: 16, h: 210, angle: 0, restitution: 0.7, locked: true },
      { kind: 'ramp', x: 480, y: 165, w: 16, h: 175, angle: 0, restitution: 0.7, locked: true }
    ],
    playerPieces: [
      { kind: 'ramp', x: 195, y: 225, w: 150, h: 16, angle: 0.3, restitution: 0.88 },
      { kind: 'bumper', x: 390, y: 365, w: 52, h: 52, angle: 0, restitution: 1.25 },
      { kind: 'ramp', x: 555, y: 295, w: 135, h: 16, angle: 0.28, restitution: 0.82 }
    ]
  }
];

export const PhysicsPuzzleGame: React.FC<GameModuleProps> = ({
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

  const [mode, setMode] = useState<'build' | 'sim'>('build');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [starsCollected, setStarsCollected] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const simRef = useRef<{
    pieces: Piece[];
    stars: StarItem[];
    marble: { x: number; y: number; vx: number; vy: number; r: number };
    mode: 'build' | 'sim';
    selectedId: number | null;
    draggingId: number | null;
    dragOffset: { x: number; y: number };
    finished: boolean;
  } | null>(null);

  const def = LEVELS[Math.min(level - 1, LEVELS.length - 1)];

  useEffect(() => {
    const pieces: Piece[] = [
      ...def.staticWalls.map((p, i) => ({ ...p, id: 100 + i })),
      ...def.playerPieces.map((p, i) => ({ ...p, id: i + 1 }))
    ];
    const firstEditable = pieces.find((p) => !p.locked)?.id ?? null;

    simRef.current = {
      pieces,
      stars: def.stars.map((s) => ({ ...s, collected: false })),
      marble: { x: def.spawn.x, y: def.spawn.y, vx: 0, vy: 0, r: 14 },
      mode: 'build',
      selectedId: firstEditable,
      draggingId: null,
      dragOffset: { x: 0, y: 0 },
      finished: false
    };
    setMode('build');
    setSelectedId(firstEditable);
    setStarsCollected(0);
    setAttempts(0);
    callbacksRef.current.onScoreChange(0);
  }, [level, restartSeed, def]);

  const handleDropMarble = () => {
    if (!simRef.current || simRef.current.finished) return;
    sound.playShoot();
    simRef.current.marble = { x: def.spawn.x, y: def.spawn.y, vx: 0.6, vy: 0, r: 14 };
    simRef.current.stars.forEach((s) => (s.collected = false));
    simRef.current.mode = 'sim';
    setMode('sim');
    setStarsCollected(0);
    setAttempts((a) => a + 1);
  };

  const handleResetMarble = () => {
    if (!simRef.current || simRef.current.finished) return;
    sound.playClick();
    simRef.current.marble = { x: def.spawn.x, y: def.spawn.y, vx: 0, vy: 0, r: 14 };
    simRef.current.stars.forEach((s) => (s.collected = false));
    simRef.current.mode = 'build';
    setMode('build');
    setStarsCollected(0);
  };

  const rotateSelected = (deltaDeg: number) => {
    const sim = simRef.current;
    if (!sim || sim.mode !== 'build' || sim.selectedId === null) return;
    const p = sim.pieces.find((item) => item.id === sim.selectedId && !item.locked && item.kind === 'ramp');
    if (p) {
      p.angle += (deltaDeg * Math.PI) / 180;
      sound.playClick();
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const toCanvasCoords = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * CW,
        y: ((e.clientY - rect.top) / rect.height) * CH
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      const sim = simRef.current;
      if (!sim || sim.mode !== 'build' || pausedRef.current || sim.finished) return;
      const pt = toCanvasCoords(e);
      for (let i = sim.pieces.length - 1; i >= 0; i--) {
        const p = sim.pieces[i];
        if (p.locked) continue;
        const dx = pt.x - p.x;
        const dy = pt.y - p.y;
        const cos = Math.cos(-p.angle);
        const sin = Math.sin(-p.angle);
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        const hitPad = 14;
        if (Math.abs(lx) <= p.w / 2 + hitPad && Math.abs(ly) <= p.h / 2 + hitPad) {
          sim.selectedId = p.id;
          sim.draggingId = p.id;
          sim.dragOffset = { x: dx, y: dy };
          setSelectedId(p.id);
          sound.playClick();
          break;
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const sim = simRef.current;
      if (!sim || sim.draggingId === null || sim.mode !== 'build') return;
      const pt = toCanvasCoords(e);
      const p = sim.pieces.find((item) => item.id === sim.draggingId);
      if (p) {
        p.x = Math.max(40, Math.min(CW - 40, pt.x - sim.dragOffset.x));
        p.y = Math.max(40, Math.min(CH - 40, pt.y - sim.dragOffset.y));
      }
    };

    const onPointerUp = () => {
      if (simRef.current) simRef.current.draggingId = null;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let animId = 0;
    const stepPhysics = () => {
      const sim = simRef.current;
      if (!sim || pausedRef.current) return;

      if (sim.mode === 'sim' && !sim.finished) {
        const subSteps = 4;
        for (let s = 0; s < subSteps; s++) {
          const m = sim.marble;
          m.vy += 0.28 / subSteps;
          m.x += m.vx / subSteps;
          m.y += m.vy / subSteps;

          // Arena walls
          if (m.x - m.r < 0) {
            m.x = m.r;
            m.vx = Math.abs(m.vx) * 0.78;
          } else if (m.x + m.r > CW) {
            m.x = CW - m.r;
            m.vx = -Math.abs(m.vx) * 0.78;
          }
          if (m.y - m.r < 0) {
            m.y = m.r;
            m.vy = Math.abs(m.vy) * 0.78;
          }

          // Collide with pieces
          for (const p of sim.pieces) {
            if (p.kind === 'bumper') {
              const pr = p.w / 2;
              const dx = m.x - p.x;
              const dy = m.y - p.y;
              const dist = Math.hypot(dx, dy);
              if (dist < m.r + pr && dist > 0.001) {
                const nx = dx / dist;
                const ny = dy / dist;
                m.x = p.x + nx * (m.r + pr + 0.5);
                m.y = p.y + ny * (m.r + pr + 0.5);
                const dot = m.vx * nx + m.vy * ny;
                if (dot < 0) {
                  m.vx -= (1 + p.restitution) * dot * nx;
                  m.vy -= (1 + p.restitution) * dot * ny;
                  sound.playBounce();
                }
              }
            } else {
              // OBB collision in local space
              const cos = Math.cos(-p.angle);
              const sin = Math.sin(-p.angle);
              const dx = m.x - p.x;
              const dy = m.y - p.y;
              const lx = dx * cos - dy * sin;
              const ly = dx * sin + dy * cos;

              const hw = p.w / 2;
              const hh = p.h / 2;
              const cx = Math.max(-hw, Math.min(hw, lx));
              const cy = Math.max(-hh, Math.min(hh, ly));
              const ldx = lx - cx;
              const ldy = ly - cy;
              const distSq = ldx * ldx + ldy * ldy;

              if (distSq < m.r * m.r) {
                const dist = Math.sqrt(distSq) || 0.001;
                const lnx = ldx / dist;
                const lny = ldy / dist;
                // Rotate normal back to world space
                const wcos = Math.cos(p.angle);
                const wsin = Math.sin(p.angle);
                const nx = lnx * wcos - lny * wsin;
                const ny = lnx * wsin + lny * wcos;

                const pen = m.r - dist;
                m.x += nx * pen;
                m.y += ny * pen;

                const dot = m.vx * nx + m.vy * ny;
                if (dot < 0) {
                  m.vx -= (1 + p.restitution) * dot * nx;
                  m.vy -= (1 + p.restitution) * dot * ny;
                  // Slight rolling friction
                  m.vx *= 0.996;
                  if (Math.abs(dot) > 1.2) sound.playBounce();
                }
              }
            }
          }

          // Collect stars
          for (const st of sim.stars) {
            if (!st.collected && Math.hypot(m.x - st.x, m.y - st.y) < m.r + 16) {
              st.collected = true;
              sound.playCoin();
              const count = sim.stars.filter((x) => x.collected).length;
              setStarsCollected(count);
              callbacksRef.current.onScoreChange(count * 250);
            }
          }

          // Check goal basket
          if (Math.hypot(m.x - def.goal.x, m.y - def.goal.y) < def.goal.r - 4) {
            sim.finished = true;
            const starCount = Math.max(1, sim.stars.filter((x) => x.collected).length) as 1 | 2 | 3;
            const totalScore = starCount * 300 + Math.max(100, 400 - attempts * 30);
            callbacksRef.current.onScoreChange(totalScore);
            callbacksRef.current.onLevelComplete({
              score: totalScore,
              stars: starCount,
              coinsEarned: 35 + starCount * 20 + level * 5,
              summaryText: `Goal reached with ${sim.stars.filter((x) => x.collected).length}/3 golden stars`
            });
            break;
          }

          // Out of bounds bottom -> auto reset to edit
          if (m.y - m.r > CH + 24) {
            sound.playError();
            sim.mode = 'build';
            sim.marble = { x: def.spawn.x, y: def.spawn.y, vx: 0, vy: 0, r: 14 };
            sim.stars.forEach((st) => (st.collected = false));
            setMode('build');
            setStarsCollected(0);
            break;
          }
        }
      }
    };

    const draw = () => {
      stepPhysics();
      const sim = simRef.current;
      if (!sim) return;

      // Blueprint grid background
      ctx.fillStyle = '#09112A';
      ctx.fillRect(0, 0, CW, CH);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
      ctx.lineWidth = 1;
      for (let x = 0; x < CW; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CH);
        ctx.stroke();
      }
      for (let y = 0; y < CH; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CW, y);
        ctx.stroke();
      }

      // Spawn chute
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(def.spawn.x - 18, 12, 36, 36, 8);
      ctx.fill();

      // Goal basket
      ctx.save();
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(def.goal.x, def.goal.y, def.goal.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#34D399';
      ctx.font = 'bold 12px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GOAL', def.goal.x, def.goal.y + 4);
      ctx.restore();

      // Collectible Stars
      for (const st of sim.stars) {
        if (st.collected) continue;
        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          const inner = outer + Math.PI / 5;
          ctx.lineTo(Math.cos(outer) * 14, Math.sin(outer) * 14);
          ctx.lineTo(Math.cos(inner) * 6.5, Math.sin(inner) * 6.5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Pieces
      for (const p of sim.pieces) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        const isSelected = sim.selectedId === p.id && sim.mode === 'build';

        if (p.kind === 'bumper') {
          ctx.fillStyle = p.locked ? '#475569' : '#06B6D4';
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = isSelected ? '#FFFFFF' : '#67E8F9';
          ctx.lineWidth = isSelected ? 3 : 2;
          ctx.stroke();
        } else {
          ctx.fillStyle = p.locked ? '#334155' : '#D97706';
          ctx.beginPath();
          ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 6);
          ctx.fill();
          ctx.strokeStyle = isSelected ? '#FFFFFF' : p.locked ? '#64748B' : '#FBBF24';
          ctx.lineWidth = isSelected ? 3 : 1.5;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Marble
      const m = sim.marble;
      ctx.save();
      const mGrad = ctx.createRadialGradient(m.x - 4, m.y - 4, 2, m.x, m.y, m.r);
      mGrad.addColorStop(0, '#F8FAFC');
      mGrad.addColorStop(0.5, '#94A3B8');
      mGrad.addColorStop(1, '#334155');
      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [def, attempts, level]);

  const selectedPiece = simRef.current?.pieces.find((p) => p.id === selectedId);
  const canRotate = mode === 'build' && selectedPiece?.kind === 'ramp' && !selectedPiece.locked;

  return (
    <div className="w-full max-w-3xl flex flex-col items-center gap-3">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#0F1532] border border-white/8 text-xs sm:text-sm">
        <div className="font-mono tabular-nums text-amber-300">
          Stars: <strong>{starsCollected} / 3</strong>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canRotate}
            onClick={() => rotateSelected(-12)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>-12°</span>
          </button>
          <button
            type="button"
            disabled={!canRotate}
            onClick={() => rotateSelected(12)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>+12°</span>
          </button>

          {mode === 'build' ? (
            <button
              type="button"
              onClick={handleDropMarble}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Drop Marble</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleResetMarble}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Edit Pieces</span>
            </button>
          )}
        </div>
      </div>

      <div className="w-full rounded-2xl overflow-hidden border border-white/10 bg-[#09112A] shadow-2xl">
        <canvas
          ref={canvasRef}
          width={CW}
          height={CH}
          className="w-full h-auto block touch-none cursor-grab active:cursor-grabbing"
        />
      </div>
    </div>
  );
};

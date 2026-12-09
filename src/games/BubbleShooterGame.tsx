import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { GameModuleProps } from '../types/platform';
import { sound } from '../utils/sound';

const W = 520;
const H = 620;
const R = 18;
const COLS = 13;
const ROW_H = R * 1.74;
const BUBBLE_COLORS = ['#EC4899', '#06B6D4', '#F59E0B', '#10B981', '#8B5CF6', '#F43F5E'];

interface GridBubble {
  color: string;
}

interface FallingBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
}

function getCenter(row: number, col: number) {
  const offset = row % 2 === 1 ? R : 0;
  const startX = (W - (COLS * R * 2)) / 2 + R;
  return {
    x: startX + col * (R * 2) + offset,
    y: 34 + row * ROW_H
  };
}

function getNeighbors(row: number, col: number): [number, number][] {
  const even = row % 2 === 0;
  const dirs = even
    ? [
        [0, -1],
        [0, 1],
        [-1, -1],
        [-1, 0],
        [1, -1],
        [1, 0]
      ]
    : [
        [0, -1],
        [0, 1],
        [-1, 0],
        [-1, 1],
        [1, 0],
        [1, 1]
      ];
  return dirs.map(([dr, dc]) => [row + dr, col + dc]);
}

function createInitialGrid(level: number): (GridBubble | null)[][] {
  const rows = 14;
  const filledRows = Math.min(7, 3 + level);
  const colorCount = Math.min(BUBBLE_COLORS.length, 3 + Math.ceil(level / 2));
  const grid: (GridBubble | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: COLS }, () => null)
  );

  for (let r = 0; r < filledRows; r++) {
    const maxCols = r % 2 === 1 ? COLS - 1 : COLS;
    for (let c = 0; c < maxCols; c++) {
      // Deterministic engaging cluster patterns
      if (level >= 3 && r === filledRows - 1 && (c === 5 || c === 6 || c === 7)) continue;
      if (level >= 4 && r % 2 === 1 && (c === 0 || c === maxCols - 1)) continue;
      const colorIdx = (Math.floor(c / 2) + r * 2 + (level * 3)) % colorCount;
      grid[r][c] = { color: BUBBLE_COLORS[colorIdx] };
    }
  }
  return grid;
}

export const BubbleShooterGame: React.FC<GameModuleProps> = ({
  level,
  isPaused,
  restartSeed,
  onScoreChange,
  onLevelComplete,
  onGameOver
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;
  const callbacksRef = useRef({ onScoreChange, onLevelComplete, onGameOver });
  callbacksRef.current = { onScoreChange, onLevelComplete, onGameOver };

  const swapRef = useRef<() => void>(() => {});
  const [hud, setHud] = useState({ shots: 0, remaining: 0, nextColor: BUBBLE_COLORS[0] });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const launcherX = W / 2;
    const launcherY = H - 44;
    const dangerY = H - 102;

    const grid = createInitialGrid(level);
    let score = 0;
    let shots = 0;
    let ceilingOffsetRows = 0;
    let aimAngle = -Math.PI / 2;
    let finished = false;

    const availableColors = () => {
      const set = new Set<string>();
      for (const row of grid) {
        for (const cell of row) {
          if (cell) set.add(cell.color);
        }
      }
      return set.size > 0 ? Array.from(set) : [BUBBLE_COLORS[0]];
    };

    const pickColor = () => {
      const pool = availableColors();
      return pool[Math.floor(Math.random() * pool.length)];
    };

    let currentColor = pickColor();
    let nextColor = pickColor();

    let flying: { x: number; y: number; vx: number; vy: number; color: string } | null = null;
    let falling: FallingBubble[] = [];

    const countBubbles = () =>
      grid.reduce((sum, row) => sum + row.filter(Boolean).length, 0);

    setHud({ shots, remaining: countBubbles(), nextColor });
    callbacksRef.current.onScoreChange(0);

    swapRef.current = () => {
      if (flying || pausedRef.current || finished) return;
      const tmp = currentColor;
      currentColor = nextColor;
      nextColor = tmp;
      sound.playFlip();
      setHud((h) => ({ ...h, nextColor }));
    };

    const shoot = () => {
      if (flying || pausedRef.current || finished) return;
      const speed = 11.5;
      flying = {
        x: launcherX,
        y: launcherY,
        vx: Math.cos(aimAngle) * speed,
        vy: Math.sin(aimAngle) * speed,
        color: currentColor
      };
      shots += 1;
      currentColor = nextColor;
      nextColor = pickColor();
      sound.playShoot();
      setHud({ shots, remaining: countBubbles(), nextColor });
    };

    const updateAimFromPointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * W;
      const y = ((clientY - rect.top) / rect.height) * H;
      const angle = Math.atan2(y - launcherY, x - launcherX);
      aimAngle = Math.max(-Math.PI + 0.18, Math.min(-0.18, angle));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pausedRef.current || finished) return;
      updateAimFromPointer(e.clientX, e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pausedRef.current || finished) return;
      updateAimFromPointer(e.clientX, e.clientY);
      shoot();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        swapRef.current();
      }
      if (e.key === 'ArrowLeft') aimAngle = Math.max(-Math.PI + 0.18, aimAngle - 0.06);
      if (e.key === 'ArrowRight') aimAngle = Math.min(-0.18, aimAngle + 0.06);
      if (e.key === 'Enter') shoot();
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    const snapAndResolve = (fx: number, fy: number, color: string) => {
      // Find closest empty slot
      let bestR = 0;
      let bestC = 0;
      let bestDist = Infinity;
      for (let r = 0; r < grid.length; r++) {
        const maxCols = r % 2 === 1 ? COLS - 1 : COLS;
        for (let c = 0; c < maxCols; c++) {
          if (grid[r][c]) continue;
          const pos = getCenter(r, c);
          const cy = pos.y + ceilingOffsetRows * ROW_H;
          const d = Math.hypot(fx - pos.x, fy - cy);
          if (d < bestDist) {
            bestDist = d;
            bestR = r;
            bestC = c;
          }
        }
      }

      grid[bestR][bestC] = { color };

      // BFS same-color match
      const visited = new Set<string>();
      const queue: [number, number][] = [[bestR, bestC]];
      const matched: [number, number][] = [];
      visited.add(`${bestR},${bestC}`);

      while (queue.length > 0) {
        const [r, c] = queue.shift()!;
        matched.push([r, c]);
        for (const [nr, nc] of getNeighbors(r, c)) {
          if (nr < 0 || nr >= grid.length || nc < 0 || nc >= COLS) continue;
          const key = `${nr},${nc}`;
          if (!visited.has(key) && grid[nr][nc]?.color === color) {
            visited.add(key);
            queue.push([nr, nc]);
          }
        }
      }

      if (matched.length >= 3) {
        for (const [mr, mc] of matched) {
          const pos = getCenter(mr, mc);
          falling.push({
            x: pos.x,
            y: pos.y + ceilingOffsetRows * ROW_H,
            vx: (Math.random() - 0.5) * 4,
            vy: -2 - Math.random() * 2,
            color: grid[mr][mc]!.color,
            alpha: 1
          });
          grid[mr][mc] = null;
        }
        score += matched.length * 40;
        sound.playPop(matched.length - 3);

        // Find anchored bubbles from row 0
        const anchored = new Set<string>();
        const anchorQ: [number, number][] = [];
        for (let c = 0; c < COLS; c++) {
          if (grid[0][c]) {
            anchored.add(`0,${c}`);
            anchorQ.push([0, c]);
          }
        }
        while (anchorQ.length > 0) {
          const [r, c] = anchorQ.shift()!;
          for (const [nr, nc] of getNeighbors(r, c)) {
            if (nr < 0 || nr >= grid.length || nc < 0 || nc >= COLS) continue;
            const k = `${nr},${nc}`;
            if (!anchored.has(k) && grid[nr][nc]) {
              anchored.add(k);
              anchorQ.push([nr, nc]);
            }
          }
        }

        // Drop unanchored clusters
        let dropped = 0;
        for (let r = 0; r < grid.length; r++) {
          for (let c = 0; c < COLS; c++) {
            if (grid[r][c] && !anchored.has(`${r},${c}`)) {
              const pos = getCenter(r, c);
              falling.push({
                x: pos.x,
                y: pos.y + ceilingOffsetRows * ROW_H,
                vx: (Math.random() - 0.5) * 2.5,
                vy: 1.5,
                color: grid[r][c]!.color,
                alpha: 1
              });
              grid[r][c] = null;
              dropped += 1;
            }
          }
        }
        if (dropped > 0) {
          score += dropped * 75;
          sound.playCoin();
        }
      } else {
        sound.playBounce();
      }

      // Drop ceiling every 8 shots on harder levels
      if (shots % Math.max(6, 11 - level) === 0 && countBubbles() > 0) {
        ceilingOffsetRows += 0.5;
      }

      // Refresh current/next colors so player never holds a vanished color
      const pool = availableColors();
      if (!pool.includes(currentColor)) currentColor = pool[0];
      if (!pool.includes(nextColor)) nextColor = pool[0];

      callbacksRef.current.onScoreChange(score);
      const rem = countBubbles();
      setHud({ shots, remaining: rem, nextColor });

      if (rem === 0) {
        finished = true;
        const shotBonus = Math.max(0, (35 - shots) * 15);
        const total = score + shotBonus;
        callbacksRef.current.onScoreChange(total);
        const stars = shots <= 18 + level * 3 ? 3 : shots <= 28 + level * 4 ? 2 : 1;
        callbacksRef.current.onLevelComplete({
          score: total,
          stars,
          coinsEarned: 35 + stars * 15 + level * 5,
          summaryText: `Cleared in ${shots} shots`
        });
        return;
      }

      // Check danger line
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c]) {
            const pos = getCenter(r, c);
            if (pos.y + ceilingOffsetRows * ROW_H + R >= dangerY) {
              finished = true;
              callbacksRef.current.onGameOver(score, 'Bubbles crossed the danger line!');
              return;
            }
          }
        }
      }
    };

    let animId = 0;
    const render = () => {
      if (!pausedRef.current && !finished) {
        if (flying) {
          const activeBall = flying;
          // Sub-step movement for accurate collision
          for (let step = 0; step < 3 && flying; step++) {
            activeBall.x += activeBall.vx / 3;
            activeBall.y += activeBall.vy / 3;

            const leftWall = (W - COLS * R * 2) / 2 + R;
            const rightWall = W - leftWall;

            if (activeBall.x <= leftWall) {
              activeBall.x = leftWall;
              activeBall.vx = Math.abs(activeBall.vx);
            } else if (activeBall.x >= rightWall) {
              activeBall.x = rightWall;
              activeBall.vx = -Math.abs(activeBall.vx);
            }

            if (activeBall.y <= 34 + ceilingOffsetRows * ROW_H) {
              const hitX = activeBall.x;
              const hitY = activeBall.y;
              const col = activeBall.color;
              flying = null;
              snapAndResolve(hitX, hitY, col);
              break;
            }

            // Check collision against existing grid bubbles
            let collided = false;
            for (let r = 0; r < grid.length && !collided; r++) {
              for (let c = 0; c < COLS; c++) {
                if (!grid[r][c]) continue;
                const pos = getCenter(r, c);
                const cy = pos.y + ceilingOffsetRows * ROW_H;
                if (Math.hypot(activeBall.x - pos.x, activeBall.y - cy) <= R * 1.88) {
                  const hitX = activeBall.x;
                  const hitY = activeBall.y;
                  const col = activeBall.color;
                  flying = null;
                  snapAndResolve(hitX, hitY, col);
                  collided = true;
                  break;
                }
              }
            }
          }
        }

        falling = falling.filter((fb) => {
          fb.x += fb.vx;
          fb.y += fb.vy;
          fb.vy += 0.32;
          fb.alpha -= 0.022;
          return fb.alpha > 0.02 && fb.y < H + 30;
        });
      }

      // Draw background
      ctx.fillStyle = '#090F26';
      ctx.fillRect(0, 0, W, H);

      // Ceiling bar
      ctx.fillStyle = '#1B2452';
      ctx.fillRect(0, 0, W, Math.max(8, ceilingOffsetRows * ROW_H + 14));

      // Danger line
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(16, dangerY);
      ctx.lineTo(W - 16, dangerY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Aim trajectory guide with wall bounce
      if (!flying && !finished) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.setLineDash([5, 7]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        let tx = launcherX;
        let ty = launcherY;
        let dvx = Math.cos(aimAngle);
        let dvy = Math.sin(aimAngle);
        ctx.moveTo(tx, ty);
        const leftWall = (W - COLS * R * 2) / 2 + R;
        const rightWall = W - leftWall;
        for (let i = 0; i < 42; i++) {
          tx += dvx * 11;
          ty += dvy * 11;
          if (tx < leftWall) {
            tx = leftWall;
            dvx = Math.abs(dvx);
          } else if (tx > rightWall) {
            tx = rightWall;
            dvx = -Math.abs(dvx);
          }
          ctx.lineTo(tx, ty);
          if (ty < 40) break;
        }
        ctx.stroke();
        ctx.restore();
      }

      const drawOrb = (x: number, y: number, color: string, alpha = 1) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, R - 1.5, 0, Math.PI * 2);
        ctx.fill();
        // Gloss specular
        ctx.fillStyle = 'rgba(255,255,255,0.36)';
        ctx.beginPath();
        ctx.arc(x - R * 0.3, y - R * 0.3, R * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      // Grid bubbles
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < COLS; c++) {
          const b = grid[r][c];
          if (!b) continue;
          const pos = getCenter(r, c);
          drawOrb(pos.x, pos.y + ceilingOffsetRows * ROW_H, b.color);
        }
      }

      // Falling bubbles
      for (const fb of falling) {
        drawOrb(fb.x, fb.y, fb.color, fb.alpha);
      }

      // Flying bubble
      if (flying) {
        drawOrb(flying.x, flying.y, flying.color);
      }

      // Cannon base & current orb
      ctx.save();
      ctx.translate(launcherX, launcherY);
      ctx.rotate(aimAngle + Math.PI / 2);
      ctx.fillStyle = '#334173';
      ctx.beginPath();
      ctx.roundRect(-10, -34, 20, 34, 6);
      ctx.fill();
      ctx.restore();

      drawOrb(launcherX, launcherY, currentColor);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [level, restartSeed]);

  return (
    <div className="w-full max-w-lg flex flex-col items-center gap-3">
      <div className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0F1532] border border-white/8 text-xs sm:text-sm">
        <div className="font-mono tabular-nums text-slate-300">
          Shots: <strong className="text-white">{hud.shots}</strong>
        </div>
        <div className="font-mono tabular-nums text-slate-300">
          Left: <strong className="text-cyan-300">{hud.remaining}</strong>
        </div>
        <button
          type="button"
          onClick={() => swapRef.current()}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-white text-xs font-semibold cursor-pointer"
        >
          <span>Next</span>
          <span
            className="w-3.5 h-3.5 rounded-full inline-block border border-white/40"
            style={{ backgroundColor: hud.nextColor }}
          />
          <RefreshCw className="w-3.5 h-3.5 text-slate-300" />
        </button>
      </div>

      <div className="w-full rounded-2xl overflow-hidden border border-white/10 bg-[#090F26] shadow-2xl">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="w-full h-auto block touch-none cursor-crosshair"
        />
      </div>
    </div>
  );
};

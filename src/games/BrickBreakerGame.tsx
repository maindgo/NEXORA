import React, { useEffect, useRef, useState } from 'react';
import { GameModuleProps } from '../types/platform';
import { sound } from '../utils/sound';

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number; // -1 = indestructible
  maxHp: number;
  color: string;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  stuck: boolean;
}

interface PowerUp {
  x: number;
  y: number;
  vy: number;
  type: 'wide' | 'multi' | 'slow';
  color: string;
  label: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
}

const ARENA_W = 720;
const ARENA_H = 500;

const ROW_COLORS = ['#F43F5E', '#FB923C', '#FACC15', '#34D399', '#06B6D4', '#8B5CF6'];

function buildLevelBricks(level: number): Brick[] {
  const bricks: Brick[] = [];
  const cols = 10;
  const pad = 8;
  const marginX = 28;
  const topY = 52;
  const bw = (ARENA_W - marginX * 2 - pad * (cols - 1)) / cols;
  const bh = 22;
  const rows = Math.min(7, 4 + Math.floor(level / 2));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let skip = false;
      let hp = 1;
      let color = ROW_COLORS[r % ROW_COLORS.length];

      if (level === 2 && (c === 0 || c === 9) && r % 2 === 1) skip = true;
      if (level === 3 && Math.abs(c - 4.5) + Math.abs(r - 2.5) > 5.2) skip = true;
      if (level === 4) {
        if (r === rows - 1 && (c === 2 || c === 7)) {
          hp = -1;
          color = '#F59E0B';
        } else if (r === 0 || r === 2) {
          hp = 2;
        }
      }
      if (level === 5) {
        if ((r + c) % 2 === 0 && r < 2) hp = 2;
        if (r === 3 && (c === 1 || c === 4 || c === 5 || c === 8)) {
          hp = -1;
          color = '#F59E0B';
        }
      }
      if (level >= 6) {
        if (r === 0) hp = 3;
        else if (r === 2) hp = 2;
        if (r === rows - 1 && (c === 1 || c === 4 || c === 5 || c === 8)) {
          hp = -1;
          color = '#F59E0B';
        }
      }

      if (!skip) {
        bricks.push({
          x: marginX + c * (bw + pad),
          y: topY + r * (bh + pad),
          w: bw,
          h: bh,
          hp,
          maxHp: hp,
          color
        });
      }
    }
  }
  return bricks;
}

export const BrickBreakerGame: React.FC<GameModuleProps> = ({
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

  const [hud, setHud] = useState({ lives: 3, bricksLeft: 0, activeBuff: '' });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const baseSpeed = 4.5 + level * 0.35;
    let paddleW = Math.max(82, 118 - level * 5);
    const paddleH = 14;
    let paddleX = (ARENA_W - paddleW) / 2;
    const paddleY = ARENA_H - 36;

    let bricks = buildLevelBricks(level);
    let balls: Ball[] = [
      {
        x: ARENA_W / 2,
        y: paddleY - 9,
        vx: baseSpeed * 0.6,
        vy: -baseSpeed * 0.85,
        r: 8,
        stuck: true
      }
    ];
    let powerUps: PowerUp[] = [];
    let particles: Particle[] = [];
    let lives = 3;
    let score = 0;
    let wideTimer = 0;
    let slowTimer = 0;
    let finished = false;
    const keys = { left: false, right: false };

    const countBreakable = () => bricks.filter((b) => b.hp > 0).length;
    setHud({ lives, bricksLeft: countBreakable(), activeBuff: '' });
    callbacksRef.current.onScoreChange(0);

    const launchBalls = () => {
      let launched = false;
      for (const b of balls) {
        if (b.stuck) {
          b.stuck = false;
          launched = true;
        }
      }
      if (launched) sound.playShoot();
    };

    const spawnSparks = (x: number, y: number, color: string, count = 10) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const sp = 1.5 + Math.random() * 3.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * sp,
          vy: Math.sin(angle) * sp,
          alpha: 1,
          color,
          size: 2.5 + Math.random() * 2.5
        });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
      if (e.key === ' ') {
        e.preventDefault();
        launchBalls();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    };

    const movePaddleToClientX = (clientX: number) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = ARENA_W / rect.width;
      const localX = (clientX - rect.left) * scaleX;
      paddleX = Math.max(8, Math.min(ARENA_W - paddleW - 8, localX - paddleW / 2));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pausedRef.current || finished) return;
      movePaddleToClientX(e.clientX);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (pausedRef.current || finished) return;
      movePaddleToClientX(e.clientX);
      launchBalls();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);

    let animId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(2, (now - lastTime) / 16.67);
      lastTime = now;

      if (!pausedRef.current && !finished) {
        // Keyboard paddle move
        const moveSpd = 8.5 * dt;
        if (keys.left) paddleX = Math.max(8, paddleX - moveSpd);
        if (keys.right) paddleX = Math.min(ARENA_W - paddleW - 8, paddleX + moveSpd);

        // Powerup timers
        if (wideTimer > 0) {
          wideTimer -= dt;
          if (wideTimer <= 0) {
            paddleW = Math.max(82, 118 - level * 5);
          }
        }
        if (slowTimer > 0) {
          slowTimer -= dt;
        }

        const speedFactor = slowTimer > 0 ? 0.72 : 1;

        // Update balls
        const nextBalls: Ball[] = [];
        for (const ball of balls) {
          if (ball.stuck) {
            ball.x = paddleX + paddleW / 2;
            ball.y = paddleY - ball.r - 1;
            nextBalls.push(ball);
            continue;
          }

          ball.x += ball.vx * speedFactor * dt;
          ball.y += ball.vy * speedFactor * dt;

          // Wall collisions
          if (ball.x - ball.r < 0) {
            ball.x = ball.r;
            ball.vx = Math.abs(ball.vx);
            sound.playBounce();
          } else if (ball.x + ball.r > ARENA_W) {
            ball.x = ARENA_W - ball.r;
            ball.vx = -Math.abs(ball.vx);
            sound.playBounce();
          }
          if (ball.y - ball.r < 0) {
            ball.y = ball.r;
            ball.vy = Math.abs(ball.vy);
            sound.playBounce();
          }

          // Paddle collision
          if (
            ball.vy > 0 &&
            ball.y + ball.r >= paddleY &&
            ball.y - ball.r <= paddleY + paddleH &&
            ball.x >= paddleX - ball.r &&
            ball.x <= paddleX + paddleW + ball.r
          ) {
            const hitRatio = (ball.x - (paddleX + paddleW / 2)) / (paddleW / 2);
            const angle = hitRatio * (Math.PI * 0.38);
            const mag = Math.hypot(ball.vx, ball.vy);
            ball.vx = Math.sin(angle) * mag;
            ball.vy = -Math.abs(Math.cos(angle) * mag);
            ball.y = paddleY - ball.r - 1;
            sound.playBounce();
            spawnSparks(ball.x, paddleY, '#06B6D4', 6);
          }

          // Brick collisions
          for (const br of bricks) {
            if (br.hp === 0) continue;
            const closestX = Math.max(br.x, Math.min(ball.x, br.x + br.w));
            const closestY = Math.max(br.y, Math.min(ball.y, br.y + br.h));
            const dx = ball.x - closestX;
            const dy = ball.y - closestY;
            if (dx * dx + dy * dy <= ball.r * ball.r) {
              const overlapLeft = Math.abs(ball.x + ball.r - br.x);
              const overlapRight = Math.abs(br.x + br.w - (ball.x - ball.r));
              const overlapTop = Math.abs(ball.y + ball.r - br.y);
              const overlapBottom = Math.abs(br.y + br.h - (ball.y - ball.r));
              const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
              if (minOverlap === overlapLeft || minOverlap === overlapRight) {
                ball.vx = -ball.vx;
              } else {
                ball.vy = -ball.vy;
              }

              if (br.hp > 0) {
                br.hp -= 1;
                const gained = br.hp === 0 ? 50 + level * 10 : 20;
                score += gained;
                callbacksRef.current.onScoreChange(score);
                sound.playBrickBreak(level);
                spawnSparks(br.x + br.w / 2, br.y + br.h / 2, br.color, br.hp === 0 ? 12 : 6);

                // Chance to drop power-up
                if (br.hp === 0 && Math.random() < 0.22) {
                  const roll = Math.random();
                  const pType =
                    roll < 0.4
                      ? { type: 'wide' as const, color: '#06B6D4', label: 'WIDE' }
                      : roll < 0.75
                      ? { type: 'multi' as const, color: '#A855F7', label: 'MULTI' }
                      : { type: 'slow' as const, color: '#10B981', label: 'SLOW' };
                  powerUps.push({
                    x: br.x + br.w / 2,
                    y: br.y + br.h / 2,
                    vy: 2.3,
                    ...pType
                  });
                }
              } else {
                sound.playBounce();
                spawnSparks(closestX, closestY, '#F59E0B', 4);
              }
              break;
            }
          }

          if (ball.y - ball.r <= ARENA_H + 10) {
            nextBalls.push(ball);
          }
        }

        balls = nextBalls;

        // Lost all balls
        if (balls.length === 0) {
          lives -= 1;
          sound.playError();
          if (lives <= 0) {
            finished = true;
            setHud({ lives: 0, bricksLeft: countBreakable(), activeBuff: '' });
            callbacksRef.current.onGameOver(score, 'Out of energy orbs!');
          } else {
            balls = [
              {
                x: paddleX + paddleW / 2,
                y: paddleY - 9,
                vx: baseSpeed * (Math.random() > 0.5 ? 0.6 : -0.6),
                vy: -baseSpeed * 0.85,
                r: 8,
                stuck: true
              }
            ];
          }
        }

        // Update powerups
        const keptPowerUps: PowerUp[] = [];
        for (const pu of powerUps) {
          pu.y += pu.vy * dt;
          if (
            pu.y + 10 >= paddleY &&
            pu.y - 10 <= paddleY + paddleH &&
            pu.x + 22 >= paddleX &&
            pu.x - 22 <= paddleX + paddleW
          ) {
            sound.playCoin();
            score += 40;
            callbacksRef.current.onScoreChange(score);
            if (pu.type === 'wide') {
              paddleW = 165;
              wideTimer = 600;
            } else if (pu.type === 'slow') {
              slowTimer = 500;
            } else if (pu.type === 'multi' && balls.length < 5) {
              const source = balls[0];
              if (source) {
                balls.push({
                  ...source,
                  stuck: false,
                  vx: -source.vx || 3,
                  vy: -Math.abs(source.vy)
                });
                balls.push({
                  ...source,
                  stuck: false,
                  vx: (source.vx || 3) * 0.8,
                  vy: -Math.abs(source.vy) * 1.05
                });
              }
            }
          } else if (pu.y < ARENA_H + 20) {
            keptPowerUps.push(pu);
          }
        }
        powerUps = keptPowerUps;

        // Update particles
        particles = particles.filter((pt) => {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.alpha -= 0.03 * dt;
          return pt.alpha > 0.02;
        });

        const remaining = countBreakable();
        const buffLabel =
          wideTimer > 0 ? 'Wide Paddle' : slowTimer > 0 ? 'Slow Motion' : balls.length > 1 ? 'Multi-Ball' : '';
        setHud({ lives, bricksLeft: remaining, activeBuff: buffLabel });

        if (remaining === 0 && !finished) {
          finished = true;
          const lifeBonus = lives * 150;
          const finalScore = score + lifeBonus;
          callbacksRef.current.onScoreChange(finalScore);
          const stars = lives === 3 ? 3 : lives === 2 ? 2 : 1;
          callbacksRef.current.onLevelComplete({
            score: finalScore,
            stars,
            coinsEarned: 35 + stars * 15 + level * 5,
            summaryText: `Cleared with ${lives} ${lives === 1 ? 'life' : 'lives'} remaining (+${lifeBonus} bonus)`
          });
        }
      }

      // Render Arena
      ctx.fillStyle = '#090E23';
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);

      // Subtle arena grid
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < ARENA_W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, ARENA_H);
        ctx.stroke();
      }
      for (let gy = 0; gy < ARENA_H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(ARENA_W, gy);
        ctx.stroke();
      }

      // Draw bricks
      for (const br of bricks) {
        if (br.hp === 0) continue;
        ctx.save();
        ctx.fillStyle = br.hp === -1 ? '#92400E' : br.color;
        ctx.beginPath();
        ctx.roundRect(br.x, br.y, br.w, br.h, 5);
        ctx.fill();

        // Top gloss highlight
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(br.x + 3, br.y + 2, br.w - 6, 4);

        if (br.hp > 1) {
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 11px JetBrains Mono, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(br.hp), br.x + br.w / 2, br.y + 15);
        } else if (br.hp === -1) {
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw powerups
      for (const pu of powerUps) {
        ctx.save();
        ctx.fillStyle = pu.color;
        ctx.beginPath();
        ctx.roundRect(pu.x - 24, pu.y - 10, 48, 20, 10);
        ctx.fill();
        ctx.fillStyle = '#080B1A';
        ctx.font = 'bold 10px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(pu.label, pu.x, pu.y + 3.5);
        ctx.restore();
      }

      // Draw paddle
      ctx.save();
      const pGrad = ctx.createLinearGradient(paddleX, paddleY, paddleX + paddleW, paddleY);
      pGrad.addColorStop(0, '#06B6D4');
      pGrad.addColorStop(0.5, '#7C3AED');
      pGrad.addColorStop(1, '#06B6D4');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(paddleX, paddleY, paddleW, paddleH, 7);
      ctx.fill();
      ctx.restore();

      // Draw balls
      for (const ball of balls) {
        ctx.save();
        ctx.shadowColor = '#22D3EE';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ECFEFF';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw particles
      for (const pt of particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.alpha);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        ctx.restore();
      }

      // Launch prompt if ball stuck
      if (balls.some((b) => b.stuck)) {
        ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
        ctx.font = '600 14px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Tap arena or press Space to launch', ARENA_W / 2, ARENA_H - 68);
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [level, restartSeed]);

  return (
    <div className="w-full max-w-3xl flex flex-col items-center gap-3">
      <div className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0F1532] border border-white/8 text-xs sm:text-sm">
        <div className="font-mono tabular-nums text-rose-300">
          Lives: {'♥'.repeat(Math.max(0, hud.lives))}{' '}
          <span className="text-slate-500">{'♥'.repeat(Math.max(0, 3 - hud.lives))}</span>
        </div>
        <div className="font-mono tabular-nums text-slate-300">
          Bricks Remaining: <strong className="text-white">{hud.bricksLeft}</strong>
        </div>
        <div className="text-cyan-300 font-semibold min-w-[90px] text-right">
          {hud.activeBuff || 'Ready'}
        </div>
      </div>

      <div className="w-full rounded-2xl overflow-hidden border border-white/10 bg-[#090E23] shadow-2xl">
        <canvas
          ref={canvasRef}
          width={ARENA_W}
          height={ARENA_H}
          className="w-full h-auto block touch-none cursor-crosshair"
        />
      </div>
    </div>
  );
};

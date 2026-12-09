import React, { useState } from 'react';
import { GameId } from '../types/platform';

interface GameThumbnailProps {
  gameId: GameId;
  title: string;
  thumbnailImage?: string;
  accentColor: string;
  className?: string;
}

function CustomSvgThumbnail({ gameId }: { gameId: GameId }) {
  switch (gameId) {
    case 'number-merge-2048':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg2048" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#120F2E" />
              <stop offset="100%" stopColor="#26174A" />
            </linearGradient>
            <linearGradient id="tile2048" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bg2048)" />
          <rect x="75" y="25" width="250" height="250" rx="18" fill="#181D3E" stroke="#313B70" strokeWidth="2" />
          {[
            { x: 90, y: 40, val: '128', bg: '#3B82F6', fg: '#FFFFFF' },
            { x: 148, y: 40, val: '256', bg: '#6366F1', fg: '#FFFFFF' },
            { x: 206, y: 40, val: '64', bg: '#06B6D4', fg: '#082F49' },
            { x: 264, y: 40, val: '16', bg: '#1E293B', fg: '#94A3B8' },
            { x: 90, y: 98, val: '512', bg: '#8B5CF6', fg: '#FFFFFF' },
            { x: 148, y: 98, val: '1024', bg: '#EC4899', fg: '#FFFFFF' },
            { x: 206, y: 98, val: '32', bg: '#0EA5E9', fg: '#FFFFFF' },
            { x: 264, y: 98, val: '8', bg: '#1E293B', fg: '#94A3B8' },
            { x: 90, y: 156, val: '2048', bg: 'url(#tile2048)', fg: '#FFFFFF', big: true },
            { x: 206, y: 156, val: '256', bg: '#7C3AED', fg: '#FFFFFF' },
            { x: 264, y: 156, val: '4', bg: '#1E293B', fg: '#94A3B8' },
            { x: 206, y: 214, val: '128', bg: '#2563EB', fg: '#FFFFFF' },
            { x: 264, y: 214, val: '64', bg: '#0D9488', fg: '#FFFFFF' }
          ].map((t, idx) => (
            <g key={idx}>
              <rect
                x={t.x}
                y={t.y}
                width={t.big ? 106 : 48}
                height={t.big ? 106 : 48}
                rx="10"
                fill={t.bg}
              />
              <text
                x={t.x + (t.big ? 53 : 24)}
                y={t.y + (t.big ? 61 : 29)}
                textAnchor="middle"
                fill={t.fg}
                fontSize={t.big ? '28' : t.val.length > 3 ? '13' : '16'}
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                {t.val}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'water-sort':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="bgWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C1433" />
              <stop offset="100%" stopColor="#1B133A" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bgWater)" />
          {[
            { x: 58, layers: ['#EC4899', '#EC4899', '#06B6D4', '#F59E0B'] },
            { x: 132, layers: ['#06B6D4', '#06B6D4', '#8B5CF6', '#EC4899'] },
            { x: 206, layers: ['#F59E0B', '#F59E0B', '#F59E0B', '#8B5CF6'] },
            { x: 280, layers: ['#10B981', '#8B5CF6', '#10B981', '#06B6D4'] }
          ].map((tube, idx) => (
            <g key={idx} transform={idx === 1 ? 'translate(0,-16) rotate(-14 156 150)' : undefined}>
              {tube.layers.map((color, li) => (
                <rect
                  key={li}
                  x={tube.x + 4}
                  y={96 + li * 38}
                  width="54"
                  height="39"
                  rx={li === 3 ? 16 : 2}
                  fill={color}
                  opacity="0.92"
                />
              ))}
              <rect
                x={tube.x}
                y="76"
                width="62"
                height="176"
                rx="26"
                fill="none"
                stroke="#94A3B8"
                strokeOpacity="0.55"
                strokeWidth="3.5"
              />
              <rect
                x={tube.x - 4}
                y="70"
                width="70"
                height="10"
                rx="5"
                fill="#1E293B"
                stroke="#94A3B8"
                strokeOpacity="0.6"
                strokeWidth="2"
              />
              <line x1={tube.x + 11} y1="88" x2={tube.x + 11} y2="230" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="3" strokeLinecap="round" />
            </g>
          ))}
        </svg>
      );

    case 'spot-the-difference':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#101531" />
          {/* Left panel */}
          <rect x="24" y="42" width="166" height="216" rx="14" fill="#17224B" stroke="#334173" strokeWidth="2" />
          <circle cx="78" cy="100" r="24" fill="#F59E0B" />
          <path d="M36 226 L90 156 L142 226 Z" fill="#6366F1" />
          <path d="M96 226 L144 166 L180 226 Z" fill="#06B6D4" />
          <circle cx="145" cy="92" r="10" fill="#F43F5E" />
          {/* Right panel */}
          <rect x="210" y="42" width="166" height="216" rx="14" fill="#17224B" stroke="#334173" strokeWidth="2" />
          <circle cx="264" cy="100" r="24" fill="#F59E0B" />
          <path d="M222 226 L276 156 L328 226 Z" fill="#10B981" />
          <path d="M282 226 L330 166 L366 226 Z" fill="#06B6D4" />
          {/* Highlight rings on differences */}
          <circle cx="331" cy="92" r="16" fill="none" stroke="#FB923C" strokeWidth="3" strokeDasharray="5 3" />
          <circle cx="276" cy="196" r="22" fill="none" stroke="#FB923C" strokeWidth="3" />
          {/* Magnifier */}
          <circle cx="200" cy="148" r="26" fill="#0F172A" fillOpacity="0.88" stroke="#F97316" strokeWidth="4" />
          <line x1="219" y1="167" x2="238" y2="186" stroke="#F97316" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'maze-escape':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#09132B" />
          <rect x="70" y="25" width="260" height="250" rx="14" fill="#0F1C3D" stroke="#1E3A5F" strokeWidth="2" />
          {/* Maze walls */}
          <g stroke="#2DD4BF" strokeWidth="6" strokeLinecap="round" fill="none">
            <path d="M96 50 H304 V250 H96 Z" strokeOpacity="0.35" />
            <path d="M96 100 H200 V150 H148 V200 H252" />
            <path d="M252 50 V150 H304" />
            <path d="M200 200 V250" />
            <path d="M148 50 V75" />
          </g>
          {/* Path glow */}
          <path d="M122 75 H226 V175 H174 V225 H280" stroke="#7C3AED" strokeWidth="5" strokeDasharray="8 8" fill="none" opacity="0.8" />
          {/* Player orb */}
          <circle cx="122" cy="75" r="13" fill="#06B6D4" />
          <circle cx="122" cy="75" r="6" fill="#ECFEFF" />
          {/* Key */}
          <circle cx="226" cy="125" r="9" fill="#F59E0B" />
          {/* Portal */}
          <circle cx="278" cy="225" r="16" fill="#10B981" fillOpacity="0.3" stroke="#10B981" strokeWidth="3" />
          <circle cx="278" cy="225" r="8" fill="#34D399" />
        </svg>
      );

    case 'memory-match':
    default:
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="bgMem" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#140E33" />
              <stop offset="100%" stopColor="#0C1736" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bgMem)" />
          {[
            { x: 64, y: 38, flipped: false },
            { x: 158, y: 38, flipped: true, color: '#EC4899', sym: '★' },
            { x: 252, y: 38, flipped: false },
            { x: 64, y: 158, flipped: true, color: '#06B6D4', sym: '◆' },
            { x: 158, y: 158, flipped: false },
            { x: 252, y: 158, flipped: true, color: '#EC4899', sym: '★' }
          ].map((c, i) => (
            <g key={i}>
              <rect
                x={c.x}
                y={c.y}
                width="82"
                height="104"
                rx="12"
                fill={c.flipped ? '#1E1B4B' : '#252C59'}
                stroke={c.flipped ? c.color : '#47558E'}
                strokeWidth="2.5"
              />
              {c.flipped ? (
                <text
                  x={c.x + 41}
                  y={c.y + 64}
                  textAnchor="middle"
                  fill={c.color}
                  fontSize="38"
                  fontWeight="700"
                >
                  {c.sym}
                </text>
              ) : (
                <circle cx={c.x + 41} cy={c.y + 52} r="14" fill="none" stroke="#6366F1" strokeWidth="2.5" strokeDasharray="4 4" />
              )}
            </g>
          ))}
        </svg>
      );
  }
}

export const GameThumbnail: React.FC<GameThumbnailProps> = ({
  gameId,
  title,
  thumbnailImage,
  accentColor,
  className = ''
}) => {
  const [imgError, setImgError] = useState(false);

  if (thumbnailImage && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#121736] ${className}`}>
        <img
          src={thumbnailImage}
          alt={`${title} game artwork`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080B1A]/75 via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#121736] ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 25% 20%, ${accentColor}22, transparent 60%)`
      }}
    >
      <CustomSvgThumbnail gameId={gameId} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080B1A]/55 via-transparent to-transparent" />
    </div>
  );
};

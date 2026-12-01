import React from 'react';
import type { RankingEntry, Sada3DIconType } from '../types/sada';
import {
  calculateLevelFromTotalCoins,
  coinsNeededForNextLevel,
  formatCompactNumber,
  progressInCurrentLevel,
} from '../data/catalog';
import { AvatarWithFrame } from './AvatarWithFrame';

export const GoldenHeaderBackdrop: React.FC<{
  className?: string;
  height?: number;
}> = ({ className = '', height = 220 }) => {
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 overflow-hidden ${className}`}
      style={{
        height,
        background:
          'linear-gradient(180deg, #FFE2C6 0%, #FFF0DF 42%, #FFF8F1 100%)',
      }}
    >
      {/* Subtle luxury palace arch & sun-ray glow */}
      <svg
        viewBox="0 0 400 220"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-45"
      >
        <defs>
          <radialGradient id="sadaSunGlow" cx="50%" cy="15%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#FFE9A8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFF8F1" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="220" fill="url(#sadaSunGlow)" />
        <path
          d="M40 220 C40 100, 120 42, 200 42 C280 42, 360 100, 360 220"
          fill="none"
          stroke="#D99A1E"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
        <path
          d="M85 220 C85 125, 140 75, 200 75 C260 75, 315 125, 315 220"
          fill="none"
          stroke="#D99A1E"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
};

export const Sada3DSquircleIcon: React.FC<{
  type: Sada3DIconType;
  size?: number;
}> = ({ type, size = 44 }) => {
  const palette: Record<Sada3DIconType, { from: string; to: string; glow: string }> = {
    WALLET: { from: '#FBBF24', to: '#B45309', glow: '#FDE68A' },
    BACKPACK: { from: '#FB923C', to: '#EA580C', glow: '#FED7AA' },
    LEVELS: { from: '#34D399', to: '#059669', glow: '#A7F3D0' },
    VIP: { from: '#8B5CF6', to: '#4C1D95', glow: '#DDD6FE' },
    STORE: { from: '#38BDF8', to: '#0369A1', glow: '#BAE6FD' },
    AGENCY: { from: '#2DD4BF', to: '#0F766E', glow: '#99F6E4' },
    FAMILY: { from: '#10B981', to: '#047857', glow: '#A7F3D0' },
    CP: { from: '#FB7185', to: '#BE123C', glow: '#FECDD3' },
    RANKINGS: { from: '#F59E0B', to: '#D97706', glow: '#FDE68A' },
    BADGES: { from: '#F59E0B', to: '#EA580C', glow: '#FED7AA' },
    SEARCH: { from: '#60A5FA', to: '#1D4ED8', glow: '#BFDBFE' },
    SETTINGS: { from: '#94A3B8', to: '#334155', glow: '#E2E8F0' },
  };
  const pal = palette[type];
  const uid = `sq-${type}`;

  const renderVectorGlyph = () => {
    switch (type) {
      case 'BACKPACK':
        return (
          <g>
            <path d="M19 16C19 13.5 21 12 24 12C27 12 29 13.5 29 16" stroke="#FFFBEB" strokeWidth="2.4" fill="none" />
            <rect x="14" y="16" width="20" height="19" rx="5.5" fill="#FFFFFF" fillOpacity="0.96" />
            <rect x="17" y="24" width="14" height="8" rx="2.5" fill={pal.to} fillOpacity="0.25" stroke={pal.to} strokeWidth="1.4" />
            <circle cx="24" cy="27" r="1.5" fill={pal.to} />
          </g>
        );
      case 'LEVELS':
        return (
          <g>
            <rect x="13" y="25" width="5.5" height="9" rx="1.8" fill="#FFFFFF" fillOpacity="0.95" />
            <rect x="21.25" y="19.5" width="5.5" height="14.5" rx="1.8" fill="#FFFFFF" fillOpacity="0.95" />
            <rect x="29.5" y="14" width="5.5" height="20" rx="1.8" fill="#FFFBEB" />
          </g>
        );
      case 'VIP':
        return (
          <path
            d="M14 31L11 19L19 24L24 15L29 24L37 19L34 31H14ZM14 34H34V36.5H14V34Z"
            fill="url(#goldGlyph)"
            stroke="#FFFBEB"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        );
      case 'WALLET':
        return (
          <g>
            <rect
              x="12"
              y="16"
              width="24"
              height="17"
              rx="4"
              fill="#FFFBEB"
              fillOpacity="0.95"
            />
            <rect x="26" y="21" width="11" height="7" rx="2.5" fill={pal.to} />
            <circle cx="30" cy="24.5" r="1.6" fill="#FDE047" />
          </g>
        );
      case 'STORE':
        return (
          <g>
            <path d="M13 18L15.5 13H32.5L35 18H13Z" fill="#FFFBEB" />
            <rect x="14" y="18" width="20" height="16" rx="2.5" fill="#FFFFFF" fillOpacity="0.92" />
            <rect x="20" y="24" width="8" height="10" rx="1.5" fill={pal.to} />
          </g>
        );
      case 'AGENCY':
        return (
          <g>
            <rect x="13" y="18" width="22" height="16" rx="3.5" fill="#FFFFFF" fillOpacity="0.95" />
            <path d="M19 18V15C19 13.8 20 13 21.2 13H26.8C28 13 29 13.8 29 15V18" stroke="#FFFFFF" strokeWidth="2.4" fill="none" />
            <rect x="21.5" y="23.5" width="5" height="3.5" rx="1" fill={pal.to} />
          </g>
        );
      case 'FAMILY':
        return (
          <g>
            <path
              d="M14 34V21L18 17V14H22V18L24 16L26 18V14H30V17L34 21V34H14Z"
              fill="#FFFFFF"
              fillOpacity="0.95"
            />
            <path d="M21 34V27C21 25.3 22.3 24 24 24C25.7 24 27 25.3 27 27V34H21Z" fill={pal.to} />
          </g>
        );
      case 'CP':
        return (
          <g>
            <path
              d="M24 34C24 34 13 27.5 13 20C13 16.5 15.8 14 19 14C21.2 14 23 15.2 24 17C25 15.2 26.8 14 29 14C32.2 14 35 16.5 35 20C35 27.5 24 34 24 34Z"
              fill="#FFFFFF"
              fillOpacity="0.96"
            />
            <path
              d="M24 29.5C24 29.5 18.5 26 18.5 21.5C18.5 19.8 19.8 18.5 21.5 18.5C22.6 18.5 23.5 19.2 24 20.1C24.5 19.2 25.4 18.5 26.5 18.5C28.2 18.5 29.5 19.8 29.5 21.5C29.5 26 24 29.5 24 29.5Z"
              fill={pal.to}
              fillOpacity="0.45"
            />
          </g>
        );
      case 'RANKINGS':
        return (
          <g>
            <path
              d="M17 15H31V22C31 25.9 27.9 29 24 29C20.1 29 17 25.9 17 22V15Z"
              fill="#FFFFFF"
              fillOpacity="0.95"
            />
            <path d="M22 29H26V33H29V35.5H19V33H22V29Z" fill="#FFFBEB" />
            <circle cx="24" cy="21" r="2.6" fill={pal.to} />
          </g>
        );
      case 'BADGES':
        return (
          <g>
            <circle cx="24" cy="21" r="8" fill="#FFFBEB" />
            <circle cx="24" cy="21" r="4.5" fill={pal.to} />
            <path d="M19 28L16 36L24 32L32 36L29 28" fill="#FFFFFF" fillOpacity="0.95" />
          </g>
        );
      case 'SEARCH':
        return (
          <g>
            <circle cx="22" cy="22" r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
            <path d="M27.5 27.5L34 34" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
          </g>
        );
      case 'SETTINGS':
        return (
          <g>
            <circle cx="24" cy="24" r="7" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeDasharray="3.2 2.4" />
            <circle cx="24" cy="24" r="3" fill="#FFFFFF" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className="shrink-0 drop-shadow-sm"
    >
      <defs>
        <linearGradient id={uid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={pal.from} />
          <stop offset="100%" stopColor={pal.to} />
        </linearGradient>
        <linearGradient id="goldGlyph" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="14" fill={`url(#${uid})`} />
      <rect
        x="3.5"
        y="3.5"
        width="41"
        height="19"
        rx="11"
        fill={pal.glow}
        fillOpacity="0.28"
      />
      {renderVectorGlyph()}
    </svg>
  );
};

export const Sada3DIconCircle: React.FC<{
  type: Sada3DIconType;
  size?: number;
}> = ({ type, size = 40 }) => <Sada3DSquircleIcon type={type} size={size} />;

export const GenderPillBadge: React.FC<{ gender: string }> = ({ gender }) => {
  const isFemale = gender === 'F';
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs ${
        isFemale ? 'bg-[#E11D48]' : 'bg-[#2596F3]'
      }`}
    >
      <span>{isFemale ? '♀' : '♂'}</span>
      <span>{isFemale ? 'أنثى' : 'ذكر'}</span>
    </span>
  );
};

export const WealthLevelCrestBadge: React.FC<{ level: number }> = ({ level }) => (
  <span className="inline-flex items-center gap-1 rounded-full border border-[#34D399]/80 bg-gradient-to-r from-[#065F46] to-[#059669] px-2 py-0.5 text-[10px] font-extrabold text-white shadow-2xs">
    <svg width="11" height="11" viewBox="0 0 24 24" fill="#FDE047">
      <path d="M3 18L5 7L10 12L12 5L14 12L19 7L21 18H3Z" />
    </svg>
    <span>Lv.{level}</span>
  </span>
);

export const CharmLevelCrestBadge: React.FC<{ level: number }> = ({ level }) => (
  <span className="inline-flex items-center gap-1 rounded-full border border-[#FDA4AF]/80 bg-gradient-to-r from-[#9F1239] to-[#E11D48] px-2 py-0.5 text-[10px] font-extrabold text-white shadow-2xs">
    <svg width="11" height="11" viewBox="0 0 24 24" fill="#FFE4E6">
      <path d="M6 3H18L22 9L12 21L2 9L6 3Z" />
    </svg>
    <span>Lv.{level}</span>
  </span>
);

export const Top3PodiumTile: React.FC<{
  rank: number;
  entry: RankingEntry | null;
  scoreIcon?: string;
  onClick?: () => void;
}> = ({ rank, entry, scoreIcon = '🪙', onClick }) => {
  const isFirst = rank === 1;
  const ringColor = rank === 1 ? '#D99A1E' : rank === 2 ? '#94A3B8' : '#CD7F32';
  const avatarSize = isFirst ? 74 : 60;
  return (
    <div
      onClick={entry && onClick ? onClick : undefined}
      className={`flex flex-1 flex-col items-center gap-1.5 ${
        isFirst ? '-mt-4' : 'mt-2'
      } ${entry && onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="relative flex items-center justify-center">
        {isFirst && (
          <svg width="32" height="24" viewBox="0 0 36 26" className="absolute -top-5 drop-shadow">
            <path
              d="M4 21L2 7L11 13L18 3L25 13L34 7L32 21H4Z"
              fill="#F59E0B"
              stroke="#FFFBEB"
              strokeWidth="1.5"
            />
          </svg>
        )}
        <div
          className="rounded-full p-0.5 shadow-md"
          style={{ border: `2.5px solid ${ringColor}`, background: '#FFFFFF' }}
        >
          {entry ? (
            <AvatarWithFrame
              name={entry.name}
              avatarIndex={entry.avatarIndex}
              frameId={entry.frameId}
              avatarUri={entry.avatarUri}
              size={avatarSize}
            />
          ) : (
            <div
              className="flex items-center justify-center rounded-full bg-[#FFF8F1] text-xs font-bold text-[#7A7367]"
              style={{ width: avatarSize, height: avatarSize }}
            >
              —
            </div>
          )}
        </div>
        <span
          className="absolute -bottom-2 rounded-full border border-[#FFDF8E] px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow"
          style={{
            background: isFirst
              ? 'linear-gradient(90deg, #B45309, #F59E0B)'
              : rank === 2
                ? 'linear-gradient(90deg, #475569, #94A3B8)'
                : 'linear-gradient(90deg, #7C2D12, #CD7F32)',
          }}
        >
          TOP{rank}
        </span>
      </div>

      <span className="mt-2 max-w-[100px] truncate text-xs font-bold text-[#111111]">
        {entry ? entry.name : '—'}
      </span>
      <span className="text-[11px] font-extrabold text-[#4A443B]">
        {scoreIcon} {entry ? formatCompactNumber(entry.score) : '0'}
      </span>
    </div>
  );
};

export const Coins3DStackArtwork: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow-md">
    <defs>
      <linearGradient id="coinFaceGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>
    <circle cx="40" cy="36" r="18" fill="#B45309" />
    <circle cx="40" cy="34" r="17" fill="url(#coinFaceGold)" stroke="#FEF9C3" strokeWidth="1.5" />
    <circle cx="24" cy="28" r="18" fill="#B45309" />
    <circle cx="24" cy="26" r="17" fill="url(#coinFaceGold)" stroke="#FEF9C3" strokeWidth="1.5" />
    <circle cx="24" cy="26" r="12" fill="none" stroke="#FEF08A" strokeWidth="1.5" />
    <path
      d="M24 19L26 23.5L31 24L27.2 27.2L28.4 32L24 29.4L19.6 32L20.8 27.2L17 24L22 23.5Z"
      fill="#FEF9C3"
    />
  </svg>
);

export const Diamonds3DPairArtwork: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow-md">
    <defs>
      <linearGradient id="diamondBlue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E0F2FE" />
        <stop offset="45%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
    </defs>
    <polygon points="22,12 42,12 52,24 32,48 12,24" fill="url(#diamondBlue)" stroke="#BAE6FD" strokeWidth="1.5" />
    <polygon points="22,12 32,24 42,12" fill="#E0F2FE" fillOpacity="0.65" />
    <polygon points="12,24 32,24 32,48" fill="#0284C7" fillOpacity="0.35" />
    <polygon points="44,32 54,32 59,39 49,52 39,39" fill="url(#diamondBlue)" stroke="#E0F2FE" strokeWidth="1.2" />
  </svg>
);

export const VipHeroEmblem3D: React.FC<{ vipLevel: number; size?: number }> = ({
  vipLevel,
  size = 64,
}) => (
  <svg width={size} height={size} viewBox="0 0 80 80" className="shrink-0 drop-shadow-lg">
    <defs>
      <linearGradient id="vipWingGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="50%" stopColor="#D99A1E" />
        <stop offset="100%" stopColor="#78350F" />
      </linearGradient>
      <linearGradient id="vipGemCore" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
    <path d="M8 28L22 32L18 46L6 38Z" fill="url(#vipWingGold)" />
    <path d="M72 28L58 32L62 46L74 38Z" fill="url(#vipWingGold)" />
    <path
      d="M20 20L40 10L60 20L56 54L40 68L24 54Z"
      fill="url(#vipGemCore)"
      stroke="url(#vipWingGold)"
      strokeWidth="3.5"
    />
    <path d="M27 20L32 10L40 16L48 10L53 20Z" fill="#FEF08A" />
    <rect x="19" y="45" width="42" height="15" rx="7" fill="url(#vipWingGold)" stroke="#FFFBEB" strokeWidth="1.2" />
    <text
      x="40"
      y="56"
      textAnchor="middle"
      fill="#181207"
      fontSize="10.5"
      fontWeight="900"
    >
      VIP {Math.max(1, vipLevel)}
    </text>
  </svg>
);

export const VipPrivilegeMedallionIcon: React.FC<{ emoji?: string; size?: number }> = ({
  emoji = '✨',
  size = 42,
}) => (
  <div
    className="flex shrink-0 items-center justify-center rounded-full border border-[#D99A1E]/60 bg-gradient-to-br from-[#2B2415] to-[#121319] shadow-md"
    style={{ width: size, height: size, fontSize: Math.round(size * 0.48) }}
  >
    {emoji}
  </div>
);

export const Sada3DLevelProgressBar: React.FC<{
  kind: 'WEALTH' | 'CHARM';
  level: number;
  totalPoints: number;
  progress: number;
  remainingToNext: number;
  compact?: boolean;
}> = ({ kind, level, totalPoints, progress, remainingToNext, compact = false }) => {
  const isWealth = kind === 'WEALTH';
  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));
  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-extrabold text-[#111111]">
          {isWealth ? `👑 مستوى الثروة Lv.${level}` : `💎 مستوى الكاريزما Lv.${level}`}
        </span>
        <span className="font-bold text-[#7A7367]">
          {formatCompactNumber(totalPoints)} نقطة
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#E6E2D8] bg-[#FFF8F1]">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${pct}%`,
            background: isWealth
              ? 'linear-gradient(90deg, #10B981, #D99A1E)'
              : 'linear-gradient(90deg, #E11D48, #7C3AED)',
          }}
        />
      </div>
      {!compact && (
        <div className="flex items-center justify-between text-[11px] text-[#7A7367]">
          <span>التقدم: {pct}%</span>
          <span>
            {level >= 100 ? 'المستوى الأقصى 100' : `متبقي للمستوى ${level + 1}: ${formatCompactNumber(remainingToNext)}`}
          </span>
        </div>
      )}
    </div>
  );
};

export const WealthAndCharismaProgressCard: React.FC<{
  totalCoinsSpent: number;
  totalDiamondsEarned: number;
}> = ({ totalCoinsSpent, totalDiamondsEarned }) => {
  const wealthLevel = calculateLevelFromTotalCoins(totalCoinsSpent);
  const wealthProgress = progressInCurrentLevel(totalCoinsSpent);
  const wealthRemaining = coinsNeededForNextLevel(totalCoinsSpent);

  const charmLevel = calculateLevelFromTotalCoins(totalDiamondsEarned);
  const charmProgress = progressInCurrentLevel(totalDiamondsEarned);
  const charmRemaining = coinsNeededForNextLevel(totalDiamondsEarned);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#E6E2D8] bg-white p-4 shadow-xs">
      <Sada3DLevelProgressBar
        kind="WEALTH"
        level={wealthLevel}
        totalPoints={totalCoinsSpent}
        progress={wealthProgress}
        remainingToNext={wealthRemaining}
      />
      <div className="h-px bg-[#F1E6CA]" />
      <Sada3DLevelProgressBar
        kind="CHARM"
        level={charmLevel}
        totalPoints={totalDiamondsEarned}
        progress={charmProgress}
        remainingToNext={charmRemaining}
      />
    </div>
  );
};

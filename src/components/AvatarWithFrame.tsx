import React from 'react';
import { avatarPaletteColor } from '../data/catalog';

interface AvatarWithFrameProps {
  name: string;
  avatarIndex: number;
  frameId: string | null;
  avatarUri?: string | null;
  size?: number;
  voiceAmplitude?: number;
  isMuted?: boolean;
  className?: string;
}

function getFrameStyle(frameId: string | null): {
  colors: [string, string, string];
  hasCrown: boolean;
  hasWings: boolean;
} | null {
  switch (frameId) {
    case 'frame_gold_crown':
      return { colors: ['#FFDF8E', '#D99A1E', '#A66607'], hasCrown: true, hasWings: false };
    case 'frame_neon_cyber':
      return { colors: ['#00E5FF', '#7C3AED', '#0EA5E9'], hasCrown: false, hasWings: false };
    case 'frame_emerald_phoenix':
      return { colors: ['#34D399', '#10B981', '#065F46'], hasCrown: false, hasWings: true };
    case 'frame_rose_galaxy':
      return { colors: ['#F472B6', '#E11D48', '#7C3AED'], hasCrown: false, hasWings: false };
    case 'frame_imperial_dragon':
      return { colors: ['#FFDF8E', '#7C3AED', '#D99A1E'], hasCrown: true, hasWings: true };
    default:
      return null;
  }
}

export const AvatarWithFrame: React.FC<AvatarWithFrameProps> = ({
  name,
  avatarIndex,
  frameId,
  avatarUri = null,
  size = 56,
  voiceAmplitude = 0,
  isMuted = false,
  className = '',
}) => {
  const frameSpec = getFrameStyle(frameId);
  const bgColor = avatarPaletteColor(avatarIndex);
  const initial = (name?.trim()?.[0] || 'M').toUpperCase();
  const isSpeaking = !isMuted && voiceAmplitude > 0.08;
  const ringExpand = isSpeaking ? Math.min(10, 3 + voiceAmplitude * 9) : 0;
  const outerSize = size + (frameSpec ? 14 : 6);

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      style={{ width: outerSize, height: outerSize }}
    >
      {/* Voice speaking pulse ring */}
      {isSpeaking && (
        <span
          className="pointer-events-none absolute rounded-full transition-all duration-100"
          style={{
            width: size + 6 + ringExpand,
            height: size + 6 + ringExpand,
            border: '2px solid #0EA5E9',
            boxShadow: '0 0 12px rgba(14,165,233,0.75)',
          }}
        />
      )}

      {/* Animated store frame ring */}
      {frameSpec && (
        <div
          className="animate-sada-spin pointer-events-none absolute inset-0 rounded-full p-[2.5px]"
          style={{
            background: `conic-gradient(from 0deg, ${frameSpec.colors[0]}, ${frameSpec.colors[1]}, ${frameSpec.colors[2]}, ${frameSpec.colors[0]})`,
            boxShadow: `0 0 10px ${frameSpec.colors[1]}66`,
          }}
        >
          <div className="h-full w-full rounded-full bg-transparent" />
        </div>
      )}

      {/* Crown accent for crown/imperial frames */}
      {frameSpec?.hasCrown && size >= 34 && (
        <span
          className="pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2 leading-none drop-shadow"
          style={{ fontSize: Math.max(11, Math.round(size * 0.28)) }}
        >
          👑
        </span>
      )}

      {/* Wings accent for phoenix/dragon frames */}
      {frameSpec?.hasWings && size >= 38 && (
        <>
          <span
            className="pointer-events-none absolute -left-1.5 top-1/2 z-20 -translate-y-1/2 leading-none"
            style={{ fontSize: Math.max(10, Math.round(size * 0.24)) }}
          >
            ✨
          </span>
          <span
            className="pointer-events-none absolute -right-1.5 top-1/2 z-20 -translate-y-1/2 leading-none"
            style={{ fontSize: Math.max(10, Math.round(size * 0.24)) }}
          >
            ✨
          </span>
        </>
      )}

      {/* Core circular avatar */}
      <div
        className="relative z-10 flex items-center justify-center overflow-hidden rounded-full border-[1.5px] border-white/80 font-extrabold text-white shadow-sm"
        style={{
          width: size,
          height: size,
          background: avatarUri ? '#1F2640' : `linear-gradient(135deg, ${bgColor}, #181E34)`,
          fontSize: Math.max(12, Math.round(size * 0.42)),
        }}
      >
        {avatarUri ? (
          <img src={avatarUri} alt={name} className="h-full w-full object-cover" />
        ) : (
          <span>{initial}</span>
        )}
      </div>
    </div>
  );
};

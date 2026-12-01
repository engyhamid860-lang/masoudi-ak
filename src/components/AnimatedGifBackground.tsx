import React from 'react';
import { ROOM_GIF_BACKGROUNDS } from '../data/catalog';

export function roomGifUrlForIndex(index: number): string {
  const found = ROOM_GIF_BACKGROUNDS.find((bg) => bg.index === index);
  return found?.url ?? ROOM_GIF_BACKGROUNDS[0].url;
}

interface AnimatedGifBackgroundProps {
  src: string;
  scrimAlpha?: number;
  className?: string;
}

export const AnimatedGifBackground: React.FC<AnimatedGifBackgroundProps> = ({
  src,
  scrimAlpha = 0.25,
  className = '',
}) => {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#0A0D18] ${className}`}>
      <img
        src={src}
        alt=""
        className="h-full w-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(10,13,24,${Math.min(1, scrimAlpha + 0.14)}) 0%, rgba(10,13,24,${scrimAlpha}) 50%, rgba(10,13,24,${Math.min(1, scrimAlpha + 0.24)}) 100%)`,
        }}
      />
    </div>
  );
};

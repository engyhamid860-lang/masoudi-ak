import React from 'react';
import { vipColorForLevel } from '../data/catalog';

interface VipBadgeProps {
  vipLevel: number;
  compact?: boolean;
  className?: string;
}

export const VipBadge: React.FC<VipBadgeProps> = ({ vipLevel, compact = false, className = '' }) => {
  if (vipLevel <= 0) return null;
  const color = vipColorForLevel(vipLevel);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-extrabold text-white shadow-sm ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${className}`}
      style={{
        background: `linear-gradient(135deg, ${color}, #181E34)`,
        borderColor: '#FFDF8E',
      }}
    >
      <span>👑</span>
      <span>VIP{vipLevel}</span>
    </span>
  );
};

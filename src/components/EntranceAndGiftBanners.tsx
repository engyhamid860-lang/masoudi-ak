import React from 'react';
import type { EntranceBannerEvent, GiftBannerEvent } from '../types/sada';

export const VehicleIllustration: React.FC<{
  vehicleKey: string | null;
  width?: number;
  height?: number;
}> = ({ vehicleKey, width = 120, height = 56 }) => {
  switch (vehicleKey) {
    case 'royal_lambo':
      return (
        <svg width={width} height={height} viewBox="0 0 140 64" fill="none">
          <path d="M16 44L32 28H88L124 38L130 46H12L16 44Z" fill="url(#lamboGrad)" stroke="#FFDF8E" strokeWidth="1.5" />
          <path d="M40 28L56 18H84L100 28H40Z" fill="#181E34" />
          <circle cx="38" cy="47" r="9" fill="#111111" stroke="#FFDF8E" strokeWidth="2.5" />
          <circle cx="104" cy="47" r="9" fill="#111111" stroke="#FFDF8E" strokeWidth="2.5" />
          <circle cx="122" cy="40" r="3" fill="#FFF4D6" />
          <defs>
            <linearGradient id="lamboGrad" x1="12" y1="28" x2="130" y2="46">
              <stop offset="0%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'cyber_jet':
      return (
        <svg width={width} height={height} viewBox="0 0 140 64" fill="none">
          <path d="M12 36L56 26L86 10L96 26L132 32L96 42L84 54L60 40L12 36Z" fill="url(#jetGrad)" stroke="#FFFFFF" strokeWidth="1.5" />
          <ellipse cx="94" cy="32" rx="14" ry="5" fill="#0A0D18" stroke="#00E5FF" strokeWidth="1.2" />
          <defs>
            <linearGradient id="jetGrad" x1="12" y1="10" x2="132" y2="54">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'gold_yacht':
      return (
        <svg width={width} height={height} viewBox="0 0 140 64" fill="none">
          <path d="M12 40H126L112 52H26L12 40Z" fill="url(#yachtGrad)" stroke="#FFDF8E" strokeWidth="1.5" />
          <path d="M36 40L48 22H94L104 40H36Z" fill="#FFFFFF" />
          <rect x="56" y="14" width="24" height="8" rx="3" fill="#D99A1E" />
          <path d="M8 54C28 50 48 58 68 54C88 50 108 58 132 54" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          <defs>
            <linearGradient id="yachtGrad" x1="12" y1="40" x2="126" y2="52">
              <stop offset="0%" stopColor="#D99A1E" />
              <stop offset="100%" stopColor="#FFDF8E" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'phoenix_dragon':
      return (
        <svg width={width} height={height} viewBox="0 0 140 64" fill="none">
          <path d="M22 46C34 24 58 14 78 24C94 12 114 14 126 26C110 26 98 34 86 44C72 34 50 38 22 46Z" fill="url(#dragonGrad)" stroke="#FFDF8E" strokeWidth="1.5" />
          <circle cx="110" cy="24" r="3" fill="#FFDF8E" />
          <defs>
            <linearGradient id="dragonGrad" x1="22" y1="14" x2="126" y2="46">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="50%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#D99A1E" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'desert_falcon':
    default:
      return (
        <svg width={width} height={height} viewBox="0 0 140 64" fill="none">
          <path d="M16 34C38 18 60 22 70 30C80 22 102 18 124 34C102 36 86 40 70 50C54 40 38 36 16 34Z" fill="url(#falconGrad)" stroke="#FFDF8E" strokeWidth="1.6" />
          <circle cx="70" cy="24" r="5" fill="#FFDF8E" />
          <defs>
            <linearGradient id="falconGrad" x1="16" y1="18" x2="124" y2="50">
              <stop offset="0%" stopColor="#A66607" />
              <stop offset="50%" stopColor="#D99A1E" />
              <stop offset="100%" stopColor="#FFDF8E" />
            </linearGradient>
          </defs>
        </svg>
      );
  }
};

export const EntranceBannerOverlay: React.FC<{ event: EntranceBannerEvent | null }> = ({ event }) => {
  if (!event) return null;
  return (
    <div className="animate-sada-banner pointer-events-none mx-3 flex items-center justify-between gap-3 rounded-2xl border border-[#FFDF8E]/70 bg-gradient-to-l from-[#181E34]/95 via-[#2B1F09]/95 to-[#181E34]/95 px-3.5 py-2 text-white shadow-xl">
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-[#D99A1E] px-2 py-0.5 text-[10px] font-extrabold text-white">
          {event.vipLevel > 0 ? `VIP${event.vipLevel}` : 'دخولية'}
        </span>
        <span className="text-xs font-bold">
          دخل {event.userName} {event.vehicleName ? `راكباً ${event.vehicleName}` : 'بفخامة ملكية'} ✨
        </span>
      </div>
      {event.vehicleKey && <VehicleIllustration vehicleKey={event.vehicleKey} width={56} height={28} />}
    </div>
  );
};

export const VehicleEntranceStageOverlay: React.FC<{
  event: EntranceBannerEvent | null;
  className?: string;
}> = ({ event, className = '' }) => {
  if (!event || !event.vehicleKey) return null;
  return (
    <div
      className={`animate-sada-vehicle pointer-events-none flex flex-col items-center gap-1 rounded-3xl border border-[#FFDF8E]/70 bg-[#14182B]/90 px-5 py-3 text-white shadow-2xl backdrop-blur-md ${className}`}
    >
      <VehicleIllustration vehicleKey={event.vehicleKey} width={150} height={68} />
      <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#FFDF8E]">
        <span>✨</span>
        <span>{event.userName}</span>
        <span>•</span>
        <span>{event.vehicleName}</span>
      </div>
    </div>
  );
};

export const GiftStageOverlay: React.FC<{
  event: GiftBannerEvent | null;
  className?: string;
}> = ({ event, className = '' }) => {
  if (!event) return null;
  return (
    <div
      className={`animate-sada-banner pointer-events-none flex flex-col items-center gap-1.5 rounded-3xl border border-[#FFDF8E]/60 bg-gradient-to-b from-[#2A1138]/90 to-[#14182B]/90 px-6 py-3 text-white shadow-2xl ${className}`}
    >
      <div className="animate-sada-float text-4xl">{event.giftEmoji}</div>
      <div className="text-center text-xs font-bold text-[#FFDF8E]">
        {event.giftName} × {event.quantity}
      </div>
    </div>
  );
};

export const GiftBannerOverlay: React.FC<{ event: GiftBannerEvent | null }> = ({ event }) => {
  if (!event) return null;
  return (
    <div className="animate-sada-banner pointer-events-none flex items-center gap-2.5 rounded-full border border-[#FFDF8E]/70 bg-gradient-to-r from-[#E11D48]/95 via-[#7C3AED]/95 to-[#D99A1E]/95 px-4 py-1.5 text-white shadow-xl">
      <span className="text-xl">{event.giftEmoji}</span>
      <span className="text-xs font-extrabold">
        {event.senderName} ⬅️ {event.recipientName} • {event.giftName} ×{event.quantity}
      </span>
    </div>
  );
};

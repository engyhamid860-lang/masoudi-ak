import React, { useId } from 'react';
import { Heart } from 'lucide-react';
import type { BadgeDefinition } from '../types/sada';
import { AvatarWithFrame } from './AvatarWithFrame';

export const MedalBadgeIcon: React.FC<{
  iconKey: BadgeDefinition['iconKey'];
  size?: number;
  locked?: boolean;
}> = ({ iconKey, size = 40, locked = false }) => {
  const uid = useId().replace(/:/g, '');

  const renderSvg = () => {
    switch (iconKey) {
      case 'LION_EMPEROR':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow">
            <defs>
              <radialGradient id={`lionBg-${uid}`} cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="55%" stopColor="#EA580C" />
                <stop offset="100%" stopColor="#7C2D12" />
              </radialGradient>
              <linearGradient id={`lionGold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF7CC" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            {/* Fiery wings */}
            <path
              d="M8 22L22 26L14 34L24 38L16 48L28 45L32 54L36 45L48 48L40 38L50 34L42 26L56 22L44 16L32 8L20 16Z"
              fill={`url(#lionBg-${uid})`}
              stroke="#FDE047"
              strokeWidth="1.5"
            />
            <circle cx="32" cy="33" r="15" fill={`url(#lionGold-${uid})`} stroke="#7C2D12" strokeWidth="1.6" />
            <circle cx="32" cy="33" r="11.5" fill="#9A3412" />
            {/* Stylized lion crest */}
            <path
              d="M25 27L28 24L32 26L36 24L39 27L40 34L35 40H29L24 34Z"
              fill="#FDE047"
            />
            <circle cx="29" cy="31" r="1.4" fill="#7C2D12" />
            <circle cx="35" cy="31" r="1.4" fill="#7C2D12" />
            <path d="M29 36L32 38L35 36" stroke="#7C2D12" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            {/* Crown */}
            <path d="M24 17L27 11L32 15L37 11L40 17Z" fill="#FDE047" stroke="#9A3412" strokeWidth="1.2" />
          </svg>
        );

      case 'CROWN_100M':
      case 'CROWN_50M':
      case 'CROWN_20M':
      case 'CROWN_10M':
      case 'CROWN_5M': {
        const spec =
          iconKey === 'CROWN_100M'
            ? { label: '100M', c1: '#475569', c2: '#0F172A', gem: '#F43F5E', wing: '#FDE047', ring: '#F59E0B' }
            : iconKey === 'CROWN_50M'
              ? { label: '50M', c1: '#BAE6FD', c2: '#6366F1', gem: '#EC4899', wing: '#E0F2FE', ring: '#38BDF8' }
              : iconKey === 'CROWN_20M'
                ? { label: '20M', c1: '#FEF08A', c2: '#F59E0B', gem: '#10B981', wing: '#FFFBEB', ring: '#D99A1E' }
                : iconKey === 'CROWN_10M'
                  ? { label: '10M', c1: '#FED7AA', c2: '#EA580C', gem: '#F43F5E', wing: '#FEF3C7', ring: '#F59E0B' }
                  : { label: '5M', c1: '#FDE68A', c2: '#B45309', gem: '#F59E0B', wing: '#F5D0A9', ring: '#CD7F32' };
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow">
            <defs>
              <linearGradient id={`crG-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={spec.c1} />
                <stop offset="100%" stopColor={spec.c2} />
              </linearGradient>
            </defs>
            {/* Left & Right Wings */}
            <path d="M22 25L6 17L10 26L7 33L14 37L23 36Z" fill={spec.wing} stroke={spec.ring} strokeWidth="1.3" />
            <path d="M42 25L58 17L54 26L57 33L50 37L41 36Z" fill={spec.wing} stroke={spec.ring} strokeWidth="1.3" />
            {/* Ribbon tails */}
            <path d="M20 44L15 55L24 51L32 54L40 51L49 55L44 44Z" fill={spec.ring} />
            {/* Shield Crest */}
            <path
              d="M19 20L24 13L32 17L40 13L45 20L44 39L32 48L20 39Z"
              fill={`url(#crG-${uid})`}
              stroke="#FEF08A"
              strokeWidth="1.8"
            />
            {/* Top Jewel */}
            <polygon points="32,8 35,13 32,18 29,13" fill={spec.gem} stroke="#FFFFFF" strokeWidth="0.9" />
            <circle cx="32" cy="29" r="5.5" fill={spec.gem} stroke="#FEF08A" strokeWidth="1.4" />
            <text
              x="32"
              y="43"
              textAnchor="middle"
              fill="#FFFBEB"
              fontSize="9.5"
              fontWeight="900"
              fontFamily="Cairo, sans-serif"
            >
              {spec.label}
            </text>
          </svg>
        );
      }

      case 'COIN_SELLER':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow">
            <defs>
              <linearGradient id={`csG-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="55%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            <path d="M6 27L20 23V39L10 37Z" fill="#FDE68A" stroke="#B45309" strokeWidth="1.3" />
            <path d="M58 27L44 23V39L54 37Z" fill="#FDE68A" stroke="#B45309" strokeWidth="1.3" />
            <polygon
              points="32,8 48,18 48,38 32,48 16,38 16,18"
              fill={`url(#csG-${uid})`}
              stroke="#FFFBEB"
              strokeWidth="1.8"
            />
            <circle cx="32" cy="27" r="10.5" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.5" />
            <text
              x="32"
              y="32"
              textAnchor="middle"
              fill="#B45309"
              fontSize="14"
              fontWeight="900"
            >
              $
            </text>
            <rect x="13" y="42" width="38" height="11" rx="5.5" fill="#78350F" stroke="#FDE047" strokeWidth="1.2" />
            <text
              x="32"
              y="50"
              textAnchor="middle"
              fill="#FEF08A"
              fontSize="7"
              fontWeight="800"
            >
              وكيل الشحن
            </text>
          </svg>
        );

      case 'NEWYEAR_TOP':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow">
            <circle cx="32" cy="31" r="20" fill="#B45309" stroke="#FEF08A" strokeWidth="2" />
            <circle cx="32" cy="31" r="15" fill="#F59E0B" />
            <path d="M12 31C12 18 22 11 32 11M52 31C52 18 42 11 32 11" stroke="#FEF08A" strokeWidth="2.5" strokeDasharray="3 2" fill="none" />
            <text x="32" y="27" textAnchor="middle" fill="#FFFBEB" fontSize="8" fontWeight="900">
              MASOUDI
            </text>
            <text x="32" y="37" textAnchor="middle" fill="#78350F" fontSize="9.5" fontWeight="900">
              TOP 10
            </text>
            <rect x="15" y="45" width="34" height="10" rx="5" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.2" />
            <text x="32" y="52.5" textAnchor="middle" fill="#FEF08A" fontSize="7" fontWeight="900">
              SEASON
            </text>
          </svg>
        );

      case 'WEEKLY_GAME':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow">
            <path
              d="M12 20C20 12 44 12 52 20L48 44L32 54L16 44Z"
              fill="#065F46"
              stroke="#FDE047"
              strokeWidth="2"
            />
            <rect x="19" y="25" width="26" height="15" rx="7.5" fill="#10B981" stroke="#FFFBEB" strokeWidth="1.4" />
            <path d="M24 32.5H29M26.5 30V35" stroke="#FFFBEB" strokeWidth="2" strokeLinecap="round" />
            <circle cx="38" cy="31" r="1.7" fill="#FEF08A" />
            <circle cx="41" cy="34" r="1.7" fill="#FEF08A" />
            <path d="M25 17L28 11L32 15L36 11L39 17Z" fill="#FDE047" />
          </svg>
        );

      case 'LUCKY_CRYSTAL':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow">
            <path d="M12 26L22 14L32 22L42 14L52 26L46 46H18Z" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.8" />
            <rect x="20" y="30" width="24" height="16" rx="4" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.4" />
            <polygon points="32,20 39,28 32,36 25,28" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="24" cy="40" r="2.2" fill="#FDE047" />
            <circle cx="32" cy="41" r="2.5" fill="#FEF08A" />
            <circle cx="40" cy="40" r="2.2" fill="#FDE047" />
          </svg>
        );

      case 'LUCKY_GOLD':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow">
            <path d="M10 26L21 13L32 21L43 13L54 26L47 47H17Z" fill="#FDE047" stroke="#B45309" strokeWidth="1.8" />
            <rect x="19" y="31" width="26" height="15" rx="4" fill="#EA580C" stroke="#FEF08A" strokeWidth="1.4" />
            <circle cx="26" cy="36" r="3" fill="#FDE047" />
            <circle cx="32" cy="34" r="3.5" fill="#FFFBEB" />
            <circle cx="38" cy="36" r="3" fill="#FDE047" />
            <polygon points="32,16 36,22 32,28 28,22" fill="#F43F5E" stroke="#FFFBEB" strokeWidth="1" />
          </svg>
        );

      case 'HOST_WINGS':
      default:
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow">
            <path d="M6 25L20 22V39L10 38Z" fill="#FDE68A" stroke="#D99A1E" strokeWidth="1.2" />
            <path d="M58 25L44 22V39L54 38Z" fill="#FDE68A" stroke="#D99A1E" strokeWidth="1.2" />
            <circle cx="32" cy="31" r="14" fill="#9F1239" stroke="#FDE047" strokeWidth="2" />
            <rect x="28" y="21" width="8" height="12" rx="4" fill="#FFFBEB" />
            <path d="M25 31C25 35 28 38 32 38C36 38 39 35 39 31M32 38V42M28 42H36" stroke="#FDE047" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </svg>
        );
    }
  };

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center transition ${
        locked ? 'opacity-40 grayscale-[70%]' : ''
      }`}
    >
      {renderSvg()}
    </div>
  );
};

export const RoleRibbonBadge: React.FC<{ label: string }> = ({ label }) => (
  <div className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/70 bg-gradient-to-r from-[#581C87] via-[#7E22CE] to-[#D97706] px-3.5 py-1 text-[11px] font-black text-[#FEF08A] shadow-md">
    <span>🏆</span>
    <span className="tracking-wide">{label}</span>
    <span>🎙️</span>
  </div>
);

export const RoyalCpBannerFrame: React.FC<{
  userName: string;
  userAvatarIndex: number;
  userFrameId: string | null;
  userAvatarUri: string | null;
  partnerName: string | null;
  partnerAvatarIndex?: number;
  partnerFrameId?: string | null;
  partnerAvatarUri?: string | null;
  cpLevel: number;
  cpXp?: number;
  isSelf: boolean;
  onClick?: () => void;
}> = ({
  userName,
  userAvatarIndex,
  userFrameId,
  userAvatarUri,
  partnerName,
  partnerAvatarIndex = 0,
  partnerFrameId = null,
  partnerAvatarUri = null,
  cpLevel,
  isSelf,
  onClick,
}) => {
  const hasPartner = Boolean(partnerName);

  return (
    <div
      onClick={onClick}
      dir="ltr"
      className="relative cursor-pointer overflow-hidden rounded-2xl border-2 border-[#E6B54A] shadow-lg transition active:scale-[0.99]"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #7C3AED 0%, #4338CA 44%, #1E1B4B 100%)',
      }}
    >
      {/* Flowing royal silk light arcs & corner jewel filigree */}
      <svg
        viewBox="0 0 400 165"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      >
        <defs>
          <linearGradient id="cpGoldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#FFFBEB" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <path d="M0 115 Q 200 60 400 115" fill="none" stroke="url(#cpGoldTrim)" strokeOpacity="0.45" strokeWidth="2" />
        <path d="M0 135 Q 200 85 400 135" fill="none" stroke="#F472B6" strokeOpacity="0.35" strokeWidth="1.5" />
        {/* Gold corners */}
        <path d="M6 26 V8 H26" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
        <path d="M394 26 V8 H374" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
        <path d="M6 139 V157 H26" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
        <path d="M394 139 V157 H374" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
        {/* Pink corner gems */}
        <polygon points="14,14 20,10 24,16 18,20" fill="#F472B6" />
        <polygon points="386,14 380,10 376,16 382,20" fill="#F472B6" />
        <polygon points="14,151 20,155 24,149 18,145" fill="#F472B6" />
        <polygon points="386,151 380,155 376,149 382,145" fill="#F472B6" />
      </svg>

      {/* Top Centered Golden Ribbon Bow */}
      <div className="pointer-events-none absolute top-0 left-1/2 z-20 -translate-x-1/2">
        <svg width="108" height="28" viewBox="0 0 108 28">
          <path d="M12 4 Q 34 16 54 12 Q 74 16 96 4 L86 20 Q 68 12 54 16 Q 40 12 22 20 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="1.3" />
          <circle cx="54" cy="13" r="5.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.3" />
        </svg>
      </div>

      {/* Content: Left Avatar Frame + Center Crystal Heart + Right Avatar Frame */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-7 pb-5">
        {/* Left Avatar (Partner or Waiting) */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="relative flex items-center justify-center rounded-full border-[3px] border-[#FDE047] bg-[#1E1B4B]/70 p-1 shadow-[0_0_16px_rgba(253,224,71,0.45)]">
            <span className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 text-xs text-[#E879F9]">
              💜
            </span>
            {hasPartner ? (
              <AvatarWithFrame
                name={partnerName!}
                avatarIndex={partnerAvatarIndex}
                frameId={partnerFrameId}
                avatarUri={partnerAvatarUri}
                size={54}
              />
            ) : (
              <div className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-white/15 text-xl text-white/75">
                👤
              </div>
            )}
            <span className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs text-[#F472B6]">
              💖
            </span>
          </div>
          <span className="max-w-[90px] truncate text-[10px] font-bold text-[#FDE68A]">
            {hasPartner ? partnerName : 'في الانتظار'}
          </span>
        </div>

        {/* Center Faceted Crystal Heart */}
        <div className="flex flex-col items-center gap-1 text-center">
          <div className="animate-sada-pulse flex h-14 w-14 items-center justify-center rounded-full bg-white/10 ring-1 ring-[#F472B6]/60 shadow-[0_0_24px_rgba(236,72,153,0.65)]">
            <Heart className="h-8 w-8 fill-[#EC4899] text-[#FDE047]" />
          </div>
          <span className="text-xs font-black text-white drop-shadow">
            {hasPartner ? `CP Lv.${cpLevel}` : 'في انتظار الحب'}
          </span>
          <span className="text-[9px] font-bold text-[#FDE68A]/90">
            {isSelf ? 'فتح صفحة CP' : 'اضغط لطلب CP'}
          </span>
        </div>

        {/* Right Avatar (Target User) */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="relative flex items-center justify-center rounded-full border-[3px] border-[#FDE047] bg-[#1E1B4B]/70 p-1 shadow-[0_0_16px_rgba(253,224,71,0.45)]">
            <span className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 text-xs text-[#E879F9]">
              💜
            </span>
            <AvatarWithFrame
              name={userName}
              avatarIndex={userAvatarIndex}
              frameId={userFrameId}
              avatarUri={userAvatarUri}
              size={54}
            />
            <span className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs text-[#F472B6]">
              💖
            </span>
          </div>
          <span className="max-w-[90px] truncate text-[10px] font-bold text-[#FDE68A]">
            {userName}
          </span>
        </div>
      </div>
    </div>
  );
};

import React from 'react';

export const AnimatedRoomsNavIcon: React.FC<{ selected: boolean; size?: number }> = ({
  selected,
  size = 26,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={selected ? 'animate-sada-nav-3d drop-shadow-[0_4px_6px_rgba(234,88,12,0.38)]' : 'transition-transform duration-200'}
  >
    <defs>
      <linearGradient id="navRoomsOrange" x1="2" y1="2" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={selected ? '#FDBA74' : '#E5E7EB'} />
        <stop offset="50%" stopColor={selected ? '#F97316' : '#CBD5E1'} />
        <stop offset="100%" stopColor={selected ? '#C2410C' : '#94A3B8'} />
      </linearGradient>
      <linearGradient id="navRoomsGold" x1="4" y1="4" x2="26" y2="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={selected ? '#FEF08A' : '#F1F5F9'} />
        <stop offset="100%" stopColor={selected ? '#D97706' : '#94A3B8'} />
      </linearGradient>
    </defs>
    {/* 3D Base Shadow */}
    <ellipse cx="16" cy="28.5" rx="10" ry="2" fill={selected ? '#EA580C' : '#64748B'} fillOpacity="0.22" />
    {/* 3D Extruded Tile 1 */}
    <rect x="4.5" y="6" width="10" height="9.5" rx="3" fill={selected ? '#9A3412' : '#64748B'} />
    <rect x="4.5" y="4.5" width="10" height="9.5" rx="3" fill="url(#navRoomsOrange)" />
    <path d="M6.5 6.2H12.5" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.2" strokeLinecap="round" />
    {/* 3D Extruded Tile 2 */}
    <rect x="17.5" y="6" width="10" height="9.5" rx="3" fill={selected ? '#92400E' : '#64748B'} />
    <rect x="17.5" y="4.5" width="10" height="9.5" rx="3" fill="url(#navRoomsGold)" />
    <path d="M19.5 6.2H25.5" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.2" strokeLinecap="round" />
    {/* 3D Extruded Tile 3 */}
    <rect x="4.5" y="18.2" width="10" height="9.5" rx="3" fill={selected ? '#92400E' : '#64748B'} />
    <rect x="4.5" y="16.7" width="10" height="9.5" rx="3" fill="url(#navRoomsGold)" />
    <path d="M6.5 18.4H12.5" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.2" strokeLinecap="round" />
    {/* 3D Extruded Tile 4 (Mic/Play Cube) */}
    <rect x="17.5" y="18.2" width="10" height="9.5" rx="3" fill={selected ? '#7C2D12' : '#475569'} />
    <rect x="17.5" y="16.7" width="10" height="9.5" rx="3" fill={selected ? '#1E1B18' : 'url(#navRoomsOrange)'} />
    <circle cx="22.5" cy="21.4" r="2.2" fill={selected ? '#FDBA74' : '#FFFFFF'} />
  </svg>
);

export const AnimatedChatNavIcon: React.FC<{ selected: boolean; size?: number }> = ({
  selected,
  size = 26,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={selected ? 'animate-sada-nav-3d drop-shadow-[0_4px_6px_rgba(234,88,12,0.38)]' : 'transition-transform duration-200'}
  >
    <defs>
      <linearGradient id="navChatBody" x1="4" y1="4" x2="28" y2="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={selected ? '#FDBA74' : '#E2E8F0'} />
        <stop offset="55%" stopColor={selected ? '#F97316' : '#CBD5E1'} />
        <stop offset="100%" stopColor={selected ? '#C2410C' : '#94A3B8'} />
      </linearGradient>
    </defs>
    <ellipse cx="16" cy="28.5" rx="10" ry="2" fill={selected ? '#EA580C' : '#64748B'} fillOpacity="0.22" />
    {/* 3D Extrusion Depth */}
    <path
      d="M5 9.5C5 7.29 6.79 5.5 9 5.5H23C25.21 5.5 27 7.29 27 9.5V19.5C27 21.71 25.21 23.5 23 23.5H12.5L6.5 27.5V9.5Z"
      fill={selected ? '#9A3412' : '#64748B'}
    />
    {/* 3D Front Bubble */}
    <path
      d="M5 8C5 5.79 6.79 4 9 4H23C25.21 4 27 5.79 27 8V18C27 20.21 25.21 22 23 22H12.5L6.5 26V8Z"
      fill="url(#navChatBody)"
    />
    {/* Top Specular Gloss */}
    <path d="M8.5 6.3H23.5" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.4" strokeLinecap="round" />
    {/* 3D Raised Dots */}
    <circle cx="11.5" cy="13.2" r="1.7" fill="#FFFFFF" />
    <circle cx="16" cy="13.2" r="1.7" fill={selected ? '#FEF08A' : '#FFFFFF'} />
    <circle cx="20.5" cy="13.2" r="1.7" fill="#FFFFFF" />
  </svg>
);

export const AnimatedProfileNavIcon: React.FC<{ selected: boolean; size?: number }> = ({
  selected,
  size = 26,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={selected ? 'animate-sada-nav-3d drop-shadow-[0_4px_6px_rgba(234,88,12,0.38)]' : 'transition-transform duration-200'}
  >
    <defs>
      <linearGradient id="navProfHead" x1="10" y1="4" x2="22" y2="16" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={selected ? '#FEF08A' : '#F1F5F9'} />
        <stop offset="100%" stopColor={selected ? '#EA580C' : '#94A3B8'} />
      </linearGradient>
      <linearGradient id="navProfBody" x1="6" y1="16" x2="26" y2="27" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={selected ? '#FB923C' : '#CBD5E1'} />
        <stop offset="100%" stopColor={selected ? '#9A3412' : '#64748B'} />
      </linearGradient>
    </defs>
    <ellipse cx="16" cy="28.5" rx="10" ry="2" fill={selected ? '#EA580C' : '#64748B'} fillOpacity="0.22" />
    {/* 3D Body Depth + Front */}
    <path d="M6.5 26C6.5 21.4 10.75 18.2 16 18.2C21.25 18.2 25.5 21.4 25.5 26H6.5Z" fill={selected ? '#7C2D12' : '#475569'} />
    <path d="M6.5 24.5C6.5 19.9 10.75 16.7 16 16.7C21.25 16.7 25.5 19.9 25.5 24.5H6.5Z" fill="url(#navProfBody)" />
    {/* 3D Head Depth + Sphere */}
    <circle cx="16" cy="10.8" r="5.2" fill={selected ? '#9A3412' : '#64748B'} />
    <circle cx="16" cy="9.6" r="5.2" fill="url(#navProfHead)" />
    <circle cx="14.3" cy="7.8" r="1.4" fill="#FFFFFF" fillOpacity="0.65" />
  </svg>
);

export const AnimatedGiftSvgIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="animate-sada-pulse">
    <rect x="4" y="10" width="16" height="10" rx="2.5" fill="#FFFFFF" fillOpacity="0.95" />
    <rect x="3" y="7" width="18" height="3.5" rx="1.5" fill="#FFDF8E" />
    <rect x="10.8" y="7" width="2.4" height="13" fill="#E11D48" />
    <path d="M12 7C9.5 7 8 5.8 8 4.6C8 3.6 9.1 3 10.1 3.4C11.1 3.8 11.7 5.3 12 7Z" fill="#FFDF8E" />
    <path d="M12 7C14.5 7 16 5.8 16 4.6C16 3.6 14.9 3 13.9 3.4C12.9 3.8 12.3 5.3 12 7Z" fill="#FFDF8E" />
  </svg>
);

export const AnimatedMicSvgIcon: React.FC<{ isMuted: boolean; size?: number }> = ({
  isMuted,
  size = 18,
}) => {
  const strokeColor = isMuted ? '#FFFFFF' : '#34D399';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="9" y="3" width="6" height="11" rx="3" stroke={strokeColor} strokeWidth="2" />
      <path d="M5.5 11.5C5.5 15.09 8.41 18 12 18C15.59 18 18.5 15.09 18.5 11.5" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
      <path d="M12 18V21M9 21H15" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
      {isMuted && <path d="M4 4L20 20" stroke="#FCA5A5" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  );
};

export const AnimatedGameWheelIcon: React.FC<{ size?: number }> = ({ size = 96 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <circle cx="50" cy="50" r="46" fill="#FFF4D6" stroke="#D99A1E" strokeWidth="4" />
    <path d="M50 50 L50 6 A44 44 0 0 1 88 28 Z" fill="#D99A1E" />
    <path d="M50 50 L88 28 A44 44 0 0 1 88 72 Z" fill="#E11D48" />
    <path d="M50 50 L88 72 A44 44 0 0 1 50 94 Z" fill="#0EA5E9" />
    <path d="M50 50 L50 94 A44 44 0 0 1 12 72 Z" fill="#7C3AED" />
    <path d="M50 50 L12 72 A44 44 0 0 1 12 28 Z" fill="#10B981" />
    <path d="M50 50 L12 28 A44 44 0 0 1 50 6 Z" fill="#F59E0B" />
    <circle cx="50" cy="50" r="14" fill="#121212" stroke="#FFDF8E" strokeWidth="3" />
    <circle cx="50" cy="50" r="5" fill="#FFDF8E" />
  </svg>
);

export const AnimatedCrownSvgIcon: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M3 18L4.5 7L9.5 11L12 5L14.5 11L19.5 7L21 18H3Z"
      fill="#D99A1E"
      stroke="#A66607"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <rect x="4" y="18.5" width="16" height="2.2" rx="1.1" fill="#A66607" />
    <circle cx="12" cy="4.2" r="1.3" fill="#FFDF8E" />
  </svg>
);

export const AnimatedCoinSvgIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
    <circle cx="12" cy="12" r="10" fill="url(#coinGrad)" stroke="#A66607" strokeWidth="1.4" />
    <circle cx="12" cy="12" r="6.8" stroke="#FFF4D6" strokeWidth="1.2" strokeDasharray="2 1.5" />
    <text x="12" y="15.5" textAnchor="middle" fill="#6D3F00" fontSize="9.5" fontWeight="900">
      M
    </text>
    <defs>
      <linearGradient id="coinGrad" x1="2" y1="2" x2="22" y2="22">
        <stop offset="0%" stopColor="#FFDF8E" />
        <stop offset="55%" stopColor="#E6B54A" />
        <stop offset="100%" stopColor="#C28215" />
      </linearGradient>
    </defs>
  </svg>
);

export const AnimatedAgencyShieldIcon: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path
      d="M24 4L40 10V22C40 32.5 33 40.2 24 44C15 40.2 8 32.5 8 22V10L24 4Z"
      fill="url(#shieldGrad)"
      stroke="#FFDF8E"
      strokeWidth="2"
    />
    <path d="M17 24L22 29L32 18" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    <defs>
      <linearGradient id="shieldGrad" x1="8" y1="4" x2="40" y2="44">
        <stop offset="0%" stopColor="#D99A1E" />
        <stop offset="100%" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
  </svg>
);

export const AnimatedGlobeSvgIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="9" stroke="#D99A1E" strokeWidth="1.8" />
    <ellipse cx="12" cy="12" rx="4.2" ry="9" stroke="#D99A1E" strokeWidth="1.4" />
    <path d="M3.5 9.5H20.5M3.5 14.5H20.5" stroke="#D99A1E" strokeWidth="1.4" />
  </svg>
);

export const AnimatedFireworkBurstIcon: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className="animate-sada-pulse">
    <path d="M16 2V8M16 24V30M2 16H8M24 16H30M6 6L10.5 10.5M21.5 21.5L26 26M26 6L21.5 10.5M10.5 21.5L6 26" stroke="#FFDF8E" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="16" cy="16" r="3.2" fill="#D99A1E" />
  </svg>
);

export const GoogleGLogoIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M21.8 12.23C21.8 11.48 21.74 10.91 21.6 10.31H12.2V13.8H17.72C17.61 14.66 17.01 15.96 15.67 16.84L15.65 16.96L18.59 19.2L18.79 19.22C20.66 17.52 21.8 15.1 21.8 12.23Z" fill="#4285F4" />
    <path d="M12.2 21.8C14.9 21.8 17.16 20.92 18.8 19.22L15.67 16.84C14.83 17.42 13.71 17.82 12.2 17.82C9.56 17.82 7.32 16.11 6.52 13.75L6.4 13.76L3.35 16.08L3.31 16.2C4.94 19.37 8.31 21.8 12.2 21.8Z" fill="#34A853" />
    <path d="M6.52 13.75C6.31 13.15 6.19 12.51 6.19 11.85C6.19 11.19 6.31 10.55 6.51 9.95L6.5 9.81L3.42 7.45L3.31 7.5C2.65 8.81 2.27 10.29 2.27 11.85C2.27 13.41 2.65 14.89 3.31 16.2L6.52 13.75Z" fill="#FBBC05" />
    <path d="M12.2 5.88C14.07 5.88 15.33 6.67 16.05 7.34L18.87 4.63C17.15 3.06 14.9 2.1 12.2 2.1C8.31 2.1 4.94 4.53 3.31 7.5L6.51 9.95C7.32 7.59 9.56 5.88 12.2 5.88Z" fill="#EA4335" />
  </svg>
);

export const AnimatedSocialConnectionScene: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <svg width={size * 1.4} height={size} viewBox="0 0 140 90" fill="none">
    <circle cx="34" cy="45" r="22" fill="#FFF4D6" stroke="#D99A1E" strokeWidth="2.5" />
    <circle cx="106" cy="45" r="22" fill="#FFF4D6" stroke="#E11D48" strokeWidth="2.5" />
    <path d="M56 45C66 36 74 36 84 45" stroke="#D99A1E" strokeWidth="2.5" strokeDasharray="4 3" />
    <text x="34" y="51" textAnchor="middle" fontSize="20">👤</text>
    <text x="106" y="51" textAnchor="middle" fontSize="20">💞</text>
    <circle cx="70" cy="40" r="11" fill="#E11D48" />
    <text x="70" y="44" textAnchor="middle" fontSize="11" fill="#FFFFFF">❤</text>
  </svg>
);

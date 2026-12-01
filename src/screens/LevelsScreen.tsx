import React from 'react';
import { ArrowRight, BarChart3, Crown, Diamond } from 'lucide-react';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import {
  CharmLevelCrestBadge,
  GoldenHeaderBackdrop,
  WealthAndCharismaProgressCard,
  WealthLevelCrestBadge,
} from '../components/Sada3DArtwork';
import { formatCompactNumber } from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay } from '../types/sada';

export const LevelsScreen: React.FC = () => {
  const { userProfile, setActiveOverlay } = useSada();

  if (!userProfile) return null;

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#FFF8F1] pb-8 text-[#111111]">
      <GoldenHeaderBackdrop height={210} />

      <div className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => setActiveOverlay(SubOverlay.NONE)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121212] text-white shadow"
          aria-label="رجوع"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-1.5">
          <BarChart3 className="h-4.5 w-4.5 text-[#059669]" />
          <h1 className="text-base font-black text-[#111111]">المستويات</h1>
        </div>
        <div className="w-9" />
      </div>

      <div className="relative z-10 space-y-4 px-4 pt-3">
        {/* User Level Summary Card */}
        <div className="flex items-center justify-between rounded-3xl border border-[#F2CFA0] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <AvatarWithFrame
              name={userProfile.displayName}
              avatarIndex={userProfile.avatarIndex}
              frameId={userProfile.equippedFrameId}
              avatarUri={userProfile.avatarUri}
              size={60}
            />
            <div>
              <h2 className="text-sm font-black text-[#111111]">{userProfile.displayName}</h2>
              <div className="mt-1.5 flex items-center gap-1.5">
                <WealthLevelCrestBadge level={userProfile.wealthLevel} />
                <CharmLevelCrestBadge level={userProfile.charmLevel} />
              </div>
            </div>
          </div>
          <div className="text-left text-[11px] font-bold text-[#7A7367]">
            <div>ID: {userProfile.userCode}</div>
          </div>
        </div>

        {/* Wealth & Charisma Progress Container (moved exclusively here) */}
        <WealthAndCharismaProgressCard
          totalCoinsSpent={userProfile.totalCoinsSpent}
          totalDiamondsEarned={userProfile.totalDiamondsEarned}
        />

        {/* Explanation Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-[#A7F3D0] bg-white p-4 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#065F46]">
              <Crown className="h-4 w-4 text-[#D99A1E]" />
              <span>مستوى الثروة</span>
            </div>
            <div className="mt-2 text-xl font-black text-[#111111]">
              Lv.{userProfile.wealthLevel}
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-[#7A7367]">
              يرتفع تلقائياً بإرسال الهدايا والشراء من المتجر. إجمالي الإنفاق:{' '}
              {formatCompactNumber(userProfile.totalCoinsSpent)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#FECDD3] bg-white p-4 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#9F1239]">
              <Diamond className="h-4 w-4 text-[#E11D48]" />
              <span>مستوى الكاريزما</span>
            </div>
            <div className="mt-2 text-xl font-black text-[#111111]">
              Lv.{userProfile.charmLevel}
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-[#7A7367]">
              يرتفع عند استلامك للهدايا على المايكات. إجمالي الألماس:{' '}
              {formatCompactNumber(userProfile.totalDiamondsEarned)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

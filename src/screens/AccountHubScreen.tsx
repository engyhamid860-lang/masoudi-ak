import React, { useRef, useState } from 'react';
import { ChevronLeft, Copy, ImagePlus, LogOut, X } from 'lucide-react';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import { MedalBadgeIcon } from '../components/BadgeAndCpArtwork';
import {
  CharmLevelCrestBadge,
  Coins3DStackArtwork,
  Diamonds3DPairArtwork,
  GenderPillBadge,
  GoldenHeaderBackdrop,
  Sada3DSquircleIcon,
  VipHeroEmblem3D,
  WealthLevelCrestBadge,
} from '../components/Sada3DArtwork';
import { VipBadge } from '../components/VipBadge';
import {
  MEDAL_BADGES,
  ROOM_GIF_BACKGROUNDS,
  formatCompactNumber,
  resizeImageFileToDataUrl,
  resolveUserBadgeState,
} from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay, type Sada3DIconType } from '../types/sada';

export const AccountHubScreen: React.FC = () => {
  const {
    userProfile,
    ownedItems,
    setActiveOverlay,
    openStoreOverlay,
    openRankingsOverlay,
    openBadgesOverlay,
    openUserProfileDetail,
    updateProfileBackground,
    showSnackbar,
    signOut,
  } = useSada();

  const [showBgPicker, setShowBgPicker] = useState(false);
  const bgFileRef = useRef<HTMLInputElement | null>(null);

  if (!userProfile) return null;

  const handleAccountBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 960);
      updateProfileBackground(dataUrl);
      setShowBgPicker(false);
    } catch {
      showSnackbar('تعذر تحديث خلفية الحساب');
    }
    e.target.value = '';
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(userProfile.userCode);
      showSnackbar(`تم نسخ المعرف ${userProfile.userCode} ✓`);
    } catch {
      showSnackbar(`ID: ${userProfile.userCode}`);
    }
  };

  const services: Array<{
    title: string;
    subtitle: string;
    icon: Sada3DIconType;
    onClick: () => void;
  }> = [
    {
      title: 'VIP',
      subtitle: userProfile.vipLevel > 0 ? `VIP${userProfile.vipLevel}` : 'عضوية',
      icon: 'VIP',
      onClick: () => openStoreOverlay(2),
    },
    {
      title: 'المستويات',
      subtitle: `ثروة ${userProfile.wealthLevel} • كاريزما ${userProfile.charmLevel}`,
      icon: 'LEVELS',
      onClick: () => setActiveOverlay(SubOverlay.LEVELS),
    },
    {
      title: 'المتجر',
      subtitle: 'إطارات ومركبات',
      icon: 'STORE',
      onClick: () => openStoreOverlay(0),
    },
    {
      title: 'الحقيبة',
      subtitle: `${ownedItems.length} مقتنيات و VIP`,
      icon: 'BACKPACK',
      onClick: () => setActiveOverlay(SubOverlay.BACKPACK),
    },
    {
      title: 'الوكالة',
      subtitle: userProfile.agencyId ? 'إدارة المضيفين' : 'انضم أو أسس',
      icon: 'AGENCY',
      onClick: () => setActiveOverlay(SubOverlay.AGENCY),
    },
    {
      title: 'العائلة',
      subtitle: userProfile.familyId ? 'عائلتي' : 'انضم لعائلة',
      icon: 'FAMILY',
      onClick: () => setActiveOverlay(SubOverlay.FAMILY),
    },
    {
      title: 'العلاقة CP',
      subtitle: userProfile.cpPartnerId ? `Lv.${userProfile.cpLevel}` : 'شريك القلب',
      icon: 'CP',
      onClick: () => setActiveOverlay(SubOverlay.CP),
    },
    {
      title: 'المتصدرون',
      subtitle: 'أثرياء وجاذبية',
      icon: 'RANKINGS',
      onClick: () => openRankingsOverlay('WEALTH'),
    },
    {
      title: 'الإعدادات',
      subtitle: 'اللغة والتنبيهات',
      icon: 'SETTINGS',
      onClick: () => setActiveOverlay(SubOverlay.SETTINGS),
    },
  ];

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#FFF8F1] pb-24">
      {userProfile.profileBackgroundUri ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[255px] overflow-hidden">
          <img
            src={userProfile.profileBackgroundUri}
            alt="Account Background"
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,248,241,0.35) 0%, rgba(255,248,241,0.72) 58%, #FFF8F1 100%)',
            }}
          />
        </div>
      ) : (
        <GoldenHeaderBackdrop height={235} />
      )}

      <div className="relative z-10 flex flex-col gap-3.5 px-4 pt-3.5">
        {/* Top Account Background Customize Action */}
        <div className="flex justify-end">
          <input
            ref={bgFileRef}
            type="file"
            accept="image/*,image/gif,.gif"
            onChange={(e) => void handleAccountBgUpload(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => setShowBgPicker(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F2CFA0] bg-white/85 px-3 py-1 text-[11px] font-extrabold text-[#4A443B] shadow-xs backdrop-blur-xs"
          >
            <ImagePlus className="h-3.5 w-3.5 text-[#EA580C]" />
            <span>خلفية الحساب</span>
          </button>
        </div>

        {/* Top Profile Header Row */}
        <div
          onClick={() => openUserProfileDetail(userProfile)}
          className="flex cursor-pointer items-center justify-between gap-3 py-0.5"
        >
          <div className="flex items-center gap-3">
            <AvatarWithFrame
              name={userProfile.displayName}
              avatarIndex={userProfile.avatarIndex}
              frameId={userProfile.equippedFrameId}
              avatarUri={userProfile.avatarUri}
              size={66}
            />
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <h2 className="text-lg font-black text-[#111111]">{userProfile.displayName}</h2>
                <VipBadge vipLevel={userProfile.vipLevel} compact />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <GenderPillBadge gender={userProfile.gender} />
                <WealthLevelCrestBadge level={userProfile.wealthLevel} />
                <CharmLevelCrestBadge level={userProfile.charmLevel} />
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void copyId();
                }}
                className="mt-0.5 inline-flex w-fit items-center gap-1 text-xs font-bold text-[#4A443B]"
              >
                <span>ID: {userProfile.userCode}</span>
                <Copy className="h-3.5 w-3.5 text-[#7A7367]" />
              </button>
            </div>
          </div>

          <ChevronLeft className="h-5 w-5 shrink-0 text-[#4A443B]" />
        </div>

        {/* 4-Column Stats Bar */}
        <div className="grid grid-cols-4 py-1 text-center">
          <div>
            <div className="text-base font-black text-[#111111]">{userProfile.friendsCount}</div>
            <div className="text-[11px] font-semibold text-[#6B7280]">الأصدقاء</div>
          </div>
          <div>
            <div className="text-base font-black text-[#111111]">{userProfile.followingCount}</div>
            <div className="text-[11px] font-semibold text-[#6B7280]">المتابَعون</div>
          </div>
          <div>
            <div className="text-base font-black text-[#111111]">{userProfile.followersCount}</div>
            <div className="text-[11px] font-semibold text-[#6B7280]">المتابِعون</div>
          </div>
          <div>
            <div className="text-base font-black text-[#E11D48]">
              {formatCompactNumber(userProfile.totalDiamondsEarned)}
            </div>
            <div className="text-[11px] font-semibold text-[#6B7280]">الكاريزما</div>
          </div>
        </div>

        {/* Badge Showcase Strip Shortcut */}
        {(() => {
          const { earnedMap, displayedIds } = resolveUserBadgeState(userProfile);
          const slotBadges = Array.from({ length: 8 }).map((_, idx) => {
            const id = displayedIds[idx];
            return id ? MEDAL_BADGES.find((b) => b.id === id) ?? null : null;
          });
          return (
            <button
              type="button"
              onClick={() => openBadgesOverlay(userProfile, SubOverlay.NONE)}
              className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[#D99A1E]/35 bg-[#1A1410] px-3 py-2 text-white shadow-xs transition active:scale-[0.99]"
            >
              <div className="flex flex-1 items-center justify-between gap-1 overflow-hidden">
                {slotBadges.map((b, idx) =>
                  b ? (
                    <MedalBadgeIcon key={b.id} iconKey={b.iconKey} size={28} />
                  ) : (
                    <div
                      key={idx}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[9px] text-white/25"
                    >
                      ✦
                    </div>
                  )
                )}
              </div>
              <div className="flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-[#FFE082]">
                <span>{earnedMap.size}</span>
                <ChevronLeft className="h-3.5 w-3.5" />
              </div>
            </button>
          );
        })()}

        {/* Dark Gold VIP Luxury Banner Card */}
        <div
          onClick={() => openStoreOverlay(2)}
          className="relative flex cursor-pointer items-center justify-between overflow-hidden rounded-2xl border border-[#D99A1E]/50 px-4 py-3 text-white shadow-md"
          style={{
            background: 'linear-gradient(105deg, #1E170A 0%, #52390D 52%, #7D5817 100%)',
          }}
        >
          <div className="flex items-center gap-3">
            <VipHeroEmblem3D vipLevel={Math.max(1, userProfile.vipLevel)} size={50} />
            <div>
              <div className="text-xl font-black italic tracking-wide text-[#F7CA63]">VIP</div>
              <div className="text-[11px] font-medium text-[#FCE9B8]/90">
                {userProfile.vipLevel > 0
                  ? `عضويتك الحالية VIP${userProfile.vipLevel} مفعلة`
                  : 'فعّل عضوية VIP واستمتع بالامتيازات الحصرية'}
              </div>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-[#F7CA63]/65 bg-black/40 px-3 py-1 text-[11px] font-extrabold text-[#F7CA63]">
            {userProfile.vipLevel > 0 ? 'ترقية' : 'انضم الآن'}
          </span>
        </div>

        {/* Dual Gold Coins + Blue Diamonds Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setActiveOverlay(SubOverlay.WALLET)}
            className="flex items-center justify-between rounded-2xl border border-[#F5D27A] p-3 text-right shadow-xs transition active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg, #FFF5CC 0%, #FFE082 100%)',
            }}
          >
            <div>
              <div className="text-xs font-extrabold text-[#784F08]">العملات</div>
              <div className="mt-1 text-lg font-black text-[#111111]">
                {formatCompactNumber(userProfile.coins)}
              </div>
            </div>
            <Coins3DStackArtwork size={48} />
          </button>

          <button
            type="button"
            onClick={() => setActiveOverlay(SubOverlay.WALLET)}
            className="flex items-center justify-between rounded-2xl border border-[#93C5FD] p-3 text-right shadow-xs transition active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%)',
            }}
          >
            <div>
              <div className="text-xs font-extrabold text-[#075985]">الألماس</div>
              <div className="mt-1 text-lg font-black text-[#111111]">
                {formatCompactNumber(userProfile.diamonds)}
              </div>
            </div>
            <Diamonds3DPairArtwork size={48} />
          </button>
        </div>

        {/* Services White Card Grid (Backpack replaces Wallet tile; Levels opens dedicated screen) */}
        <div className="grid grid-cols-3 gap-2 rounded-3xl border border-[#EFE4D6] bg-white p-3.5 shadow-xs">
          {services.map((svc) => (
            <button
              type="button"
              key={svc.title}
              onClick={svc.onClick}
              className="flex flex-col items-center gap-1.5 rounded-2xl p-2 text-center transition hover:bg-[#FFF8F1] active:scale-[0.97]"
            >
              <Sada3DSquircleIcon type={svc.icon} size={44} />
              <span className="text-xs font-extrabold text-[#111111]">{svc.title}</span>
              <span className="line-clamp-1 text-[10px] font-semibold text-[#7A7367]">
                {svc.subtitle}
              </span>
            </button>
          ))}
        </div>

        {/* Sign Out */}
        <button
          type="button"
          onClick={signOut}
          className="mt-1 flex h-11 items-center justify-center gap-2 rounded-2xl border border-[#DC2626]/30 bg-white text-xs font-extrabold text-[#DC2626] shadow-xs"
        >
          <LogOut className="h-4 w-4" />
          <span>تسجيل الخروج من الحساب</span>
        </button>
      </div>

      {/* Account Background Picker Modal */}
      {showBgPicker && (
        <div
          onClick={() => setShowBgPicker(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] space-y-3 rounded-t-3xl bg-[#FFF8F1] p-5 pb-7 text-[#111111] shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black">تغيير خلفية صفحة الحساب (GIF أو صورة)</h3>
              <button
                type="button"
                onClick={() => setShowBgPicker(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#121212] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {ROOM_GIF_BACKGROUNDS.map((bg) => (
                <button
                  type="button"
                  key={bg.index}
                  onClick={() => {
                    updateProfileBackground(bg.url);
                    setShowBgPicker(false);
                  }}
                  className={`relative overflow-hidden rounded-xl border-2 ${
                    userProfile.profileBackgroundUri === bg.url
                      ? 'border-[#EA580C]'
                      : 'border-[#E6E2D8]'
                  }`}
                >
                  <img src={bg.url} alt={bg.title} className="h-16 w-full object-cover" />
                  <div className="bg-black/65 py-0.5 text-[10px] font-bold text-white">
                    {bg.title}
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => bgFileRef.current?.click()}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#121212] text-xs font-extrabold text-[#FFDF8E]"
              >
                <ImagePlus className="h-4 w-4" />
                <span>رفع صورة أو GIF من الجهاز</span>
              </button>
              {userProfile.profileBackgroundUri && (
                <button
                  type="button"
                  onClick={() => {
                    updateProfileBackground(null);
                    setShowBgPicker(false);
                  }}
                  className="h-11 rounded-xl border border-[#E6E2D8] bg-white px-4 text-xs font-bold text-[#7A7367]"
                >
                  افتراضي
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

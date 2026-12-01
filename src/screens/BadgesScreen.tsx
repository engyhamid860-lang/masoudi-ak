import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Edit3, Lock, Sparkles, Star, Trophy, X } from 'lucide-react';
import { MedalBadgeIcon } from '../components/BadgeAndCpArtwork';
import { MEDAL_BADGES, formatBadgeDate, resolveUserBadgeState } from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay, type BadgeDefinition } from '../types/sada';

export const BadgesScreen: React.FC = () => {
  const {
    userProfile,
    selectedUserProfile,
    allUsers,
    badgesReturnOverlay,
    setActiveOverlay,
    updateDisplayedBadges,
    showSnackbar,
  } = useSada();

  const target =
    allUsers.find((u) => u.id === (selectedUserProfile?.id ?? userProfile?.id)) ??
    selectedUserProfile ??
    userProfile;

  const [isEditingDisplay, setIsEditingDisplay] = useState(false);
  const [filterMode, setFilterMode] = useState<'ALL' | 'EARNED' | 'EVENTS'>('ALL');
  const [inspectBadge, setInspectBadge] = useState<BadgeDefinition | null>(null);

  const isSelf = Boolean(userProfile && target && target.id === userProfile.id);

  const { earnedMap, displayedIds } = useMemo(() => {
    if (!target) return { earnedMap: new Map(), displayedIds: [] as string[] };
    return resolveUserBadgeState(target);
  }, [target]);

  if (!target || !userProfile) return null;

  const earnedBadgesList = MEDAL_BADGES.filter((b) => earnedMap.has(b.id));
  const totalRankScore = earnedBadgesList.reduce((sum, b) => sum + b.stars * 10, 0);
  const heroBadge =
    MEDAL_BADGES.find((b) => b.id === displayedIds[0]) ??
    earnedBadgesList[0] ??
    MEDAL_BADGES[0];

  const filteredBadges = MEDAL_BADGES.filter((b) => {
    if (filterMode === 'EARNED') return earnedMap.has(b.id);
    if (filterMode === 'EVENTS') return b.source === 'COMPETITION' || b.source === 'EVENT';
    return true;
  });

  const handleToggleDisplay = (badgeId: string) => {
    if (!isSelf) return;
    if (!earnedMap.has(badgeId)) {
      showSnackbar('تُفتح هذه الشارة من المسابقات والأحداث القادمة');
      return;
    }
    const exists = displayedIds.includes(badgeId);
    if (exists) {
      updateDisplayedBadges(displayedIds.filter((id) => id !== badgeId));
    } else {
      if (displayedIds.length >= 8) {
        showSnackbar('الحد الأقصى للعرض في الشريط 8 شارات');
        return;
      }
      updateDisplayedBadges([...displayedIds, badgeId]);
    }
  };

  const handleBack = () => {
    setActiveOverlay(badgesReturnOverlay || SubOverlay.NONE);
  };

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#FFF8F1] pb-8 text-[#111111]">
      {/* Warm Masoudi Royal Gold-Amber Stage Header */}
      <div
        className="relative shrink-0 overflow-hidden px-4 pt-4 pb-6 text-white"
        style={{
          background:
            'linear-gradient(155deg, #2C1810 0%, #7C3AED00 0%, #8A3D0E 48%, #D97706 100%)',
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(255,228,181,0.55) 0%, rgba(232,111,26,0.18) 52%, transparent 78%)',
          }}
        />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs"
            aria-label="رجوع"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
          <h1 className="text-base font-black tracking-wide text-[#FFF8F1]">شارة</h1>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#FFE4C4]/45 bg-black/35 px-2.5 py-1 text-[10px] font-bold text-[#FFE4C4]">
            <Trophy className="h-3 w-3 text-[#FDE047]" />
            <span>مسابقات وأحداث</span>
          </span>
        </div>

        {/* Hero Featured Badge Emblem */}
        <div className="relative z-10 mt-4 flex flex-col items-center">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-black/20 ring-2 ring-[#FDE047]/60 shadow-[0_0_32px_rgba(253,224,71,0.35)]">
            <MedalBadgeIcon
              iconKey={heroBadge.iconKey}
              size={76}
              locked={!earnedMap.has(heroBadge.id)}
            />
          </div>
          <div className="mt-2 text-xs font-extrabold text-[#FFFBEB]">
            {earnedMap.has(heroBadge.id) ? heroBadge.title : 'ابدأ بجمع شارات المسابقات'}
          </div>
        </div>

        {/* Dual Counters Row (مرتبة / يجمع) */}
        <div className="relative z-10 mt-4 grid grid-cols-2 text-center">
          <div className="border-l border-white/20">
            <div className="text-2xl font-black tabular-nums text-white">{totalRankScore}</div>
            <div className="text-[11px] font-bold text-[#FFE4C4]/90">مرتبة</div>
          </div>
          <div>
            <div className="text-2xl font-black tabular-nums text-white">
              {earnedBadgesList.length}
              <span className="text-xs font-bold text-[#FFE4C4]/75">/{MEDAL_BADGES.length}</span>
            </div>
            <div className="text-[11px] font-bold text-[#FFE4C4]/90">يجمع</div>
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="relative z-10 -mt-3 flex-1 space-y-4 rounded-t-3xl bg-[#FFF8F1] px-4 pt-4">
        {/* Display Strip Section (8 editable slots shown on profile) */}
        <div className="rounded-3xl border border-[#EFE4D6] bg-white p-3.5 shadow-xs">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#D99A1E]" />
              <h2 className="text-xs font-black text-[#111111]">عرض في الملف (Display)</h2>
            </div>
            {isSelf && (
              <button
                type="button"
                onClick={() => setIsEditingDisplay((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                  isEditingDisplay
                    ? 'bg-[#121212] text-[#FDE047]'
                    : 'border border-[#E6E2D8] bg-[#FFF8F1] text-[#4A443B]'
                }`}
              >
                {isEditingDisplay ? <Check className="h-3 w-3" /> : <Edit3 className="h-3 w-3" />}
                <span>{isEditingDisplay ? 'حفظ العرض' : 'تعديل'}</span>
              </button>
            )}
          </div>

          {/* 4x2 Display Slots in warm dark bronze frame */}
          <div className="grid grid-cols-4 gap-2 rounded-2xl bg-[#1A1410] p-2.5">
            {Array.from({ length: 8 }).map((_, idx) => {
              const badgeId = displayedIds[idx];
              const def = badgeId ? MEDAL_BADGES.find((b) => b.id === badgeId) : undefined;
              return (
                <button
                  type="button"
                  key={idx}
                  onClick={() => {
                    if (def) {
                      if (isEditingDisplay && isSelf) {
                        handleToggleDisplay(def.id);
                      } else {
                        setInspectBadge(def);
                      }
                    } else if (isSelf) {
                      setIsEditingDisplay(true);
                      showSnackbar('اضغط على أي شارة مكتسبة بالأسفل لإضافتها للعرض');
                    }
                  }}
                  className="relative flex aspect-square items-center justify-center rounded-xl border border-[#D99A1E]/25 bg-gradient-to-b from-[#2B2118] to-[#140F0B] transition active:scale-95"
                >
                  {def ? (
                    <>
                      <MedalBadgeIcon iconKey={def.iconKey} size={42} />
                      {isEditingDisplay && isSelf && (
                        <span className="absolute -top-1 -left-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#DC2626] text-[9px] font-black text-white shadow">
                          ×
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-[11px] font-bold text-white/25">
                      {isEditingDisplay && isSelf ? '+' : '✦'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] font-medium text-[#7A7367]">
            يمكن الحصول على هذه الشارات من المسابقات الرسمية والأحداث الموسمية وإنجازات الغرف.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="grid grid-cols-3 rounded-2xl border border-[#EFE4D6] bg-white p-1 shadow-xs">
          {(
            [
              ['ALL', `الكل (${MEDAL_BADGES.length})`],
              ['EARNED', `مكتسبة (${earnedBadgesList.length})`],
              ['EVENTS', 'مسابقات وأحداث'],
            ] as const
          ).map(([key, label]) => (
            <button
              type="button"
              key={key}
              onClick={() => setFilterMode(key)}
              className={`rounded-xl py-2 text-[11px] font-extrabold transition ${
                filterMode === key ? 'bg-[#121212] text-[#FFE082]' : 'text-[#7A7367]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Full Badges Grid (Inspired by screenshot 6 with warm obsidian-bronze cards) */}
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {filteredBadges.map((badge) => {
            const earned = earnedMap.get(badge.id);
            const isDisplayed = displayedIds.includes(badge.id);

            return (
              <button
                type="button"
                key={badge.id}
                onClick={() => {
                  if (isEditingDisplay && isSelf) {
                    handleToggleDisplay(badge.id);
                  } else {
                    setInspectBadge(badge);
                  }
                }}
                className={`relative flex flex-col items-center rounded-2xl border p-2.5 text-center transition active:scale-[0.97] ${
                  earned
                    ? 'border-[#D99A1E]/55 bg-gradient-to-b from-[#2A1F16] to-[#15100C] text-white shadow-sm'
                    : 'border-[#EFE4D6] bg-[#F7EFE5] text-[#7A7367]'
                }`}
              >
                {/* Top 5-Star Row */}
                <div className="mb-1.5 flex items-center gap-0.5">
                  {Array.from({ length: badge.maxStars }).map((_, sIdx) => (
                    <Star
                      key={sIdx}
                      className={`h-2.5 w-2.5 ${
                        sIdx < badge.stars
                          ? earned
                            ? 'fill-[#FBBF24] text-[#FBBF24]'
                            : 'fill-[#D6C7B2] text-[#D6C7B2]'
                          : earned
                            ? 'fill-white/15 text-white/20'
                            : 'fill-black/10 text-black/15'
                      }`}
                    />
                  ))}
                </div>

                {/* Badge Artwork */}
                <div className="relative my-0.5 flex h-14 items-center justify-center">
                  <MedalBadgeIcon iconKey={badge.iconKey} size={50} locked={!earned} />
                  {!earned && (
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#121212]/75 text-white">
                      <Lock className="h-2.5 w-2.5" />
                    </span>
                  )}
                  {isDisplayed && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#10B981] text-white shadow">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>

                {/* Title & Date / Event Source */}
                <div
                  className={`mt-1 w-full truncate text-[10px] font-extrabold ${
                    earned ? 'text-[#FFF8F1]' : 'text-[#4A443B]'
                  }`}
                >
                  {badge.title}
                </div>
                <div
                  className={`mt-0.5 w-full truncate text-[9px] tabular-nums ${
                    earned ? 'text-[#FFE4C4]/80' : 'text-[#9A8F80]'
                  }`}
                >
                  {earned ? formatBadgeDate(earned.earnedAt) : badge.sourceLabel}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Badge Detail Modal */}
      {inspectBadge && (
        <div
          onClick={() => setInspectBadge(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-3xl border border-[#F2CFA0] bg-[#FFF8F1] p-5 text-center text-[#111111] shadow-2xl"
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setInspectBadge(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#121212] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-[#1A1410] shadow-inner">
              <MedalBadgeIcon
                iconKey={inspectBadge.iconKey}
                size={70}
                locked={!earnedMap.has(inspectBadge.id)}
              />
            </div>

            <h3 className="mt-3 text-base font-black text-[#111111]">{inspectBadge.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4A443B]">{inspectBadge.subtitle}</p>

            <div className="mt-3 rounded-2xl border border-[#EFE4D6] bg-white p-3 text-[11px] font-bold text-[#4A443B]">
              <div className="flex items-center justify-between">
                <span>المصدر:</span>
                <span className="text-[#EA580C]">{inspectBadge.sourceLabel}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                <span>الحالة:</span>
                <span>
                  {earnedMap.has(inspectBadge.id)
                    ? `مكتسبة (${formatBadgeDate(earnedMap.get(inspectBadge.id)!.earnedAt)}) ✓`
                    : 'تُمنح في المسابقات والأحداث القادمة'}
                </span>
              </div>
            </div>

            {isSelf && earnedMap.has(inspectBadge.id) && (
              <button
                type="button"
                onClick={() => {
                  handleToggleDisplay(inspectBadge.id);
                  setInspectBadge(null);
                }}
                className="mt-4 h-11 w-full rounded-2xl bg-[#121212] text-xs font-extrabold text-[#FFE082]"
              >
                {displayedIds.includes(inspectBadge.id)
                  ? 'إزالة من شريط العرض بالملف'
                  : 'تثبيت في شريط العرض بالملف'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

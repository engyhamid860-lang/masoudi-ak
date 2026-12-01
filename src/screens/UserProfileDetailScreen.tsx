import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Ban,
  Camera,
  Check,
  ChevronLeft,
  Copy,
  Edit3,
  Gift,
  Heart,
  ImagePlus,
  MessageCircle,
  Sparkles,
  Trophy,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import {
  MedalBadgeIcon,
  RoleRibbonBadge,
  RoyalCpBannerFrame,
} from '../components/BadgeAndCpArtwork';
import { VehicleIllustration } from '../components/EntranceAndGiftBanners';
import {
  CharmLevelCrestBadge,
  GenderPillBadge,
  WealthLevelCrestBadge,
} from '../components/Sada3DArtwork';
import { VipBadge } from '../components/VipBadge';
import {
  CLOSE_FRIEND_SLOTS,
  COUNTRIES,
  MEDAL_BADGES,
  ROOM_GIF_BACKGROUNDS,
  resizeImageFileToDataUrl,
  resolveUserBadgeState,
} from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay } from '../types/sada';

export const UserProfileDetailScreen: React.FC = () => {
  const {
    userProfile,
    selectedUserProfile,
    allUsers,
    relations,
    storeItems,
    allOwnedItems,
    families,
    agencies,
    giftLogs,
    incomingCloseFriendRequests,
    setActiveOverlay,
    openUserProfileDetail,
    openBadgesOverlay,
    openStoreOverlay,
    openDirectChat,
    updateProfile,
    updateAvatarUri,
    updateProfileBackground,
    equipStoreItem,
    unequipStoreItem,
    followByCode,
    toggleFriendByCode,
    toggleBlockByCode,
    sendCpRequest,
    sendCloseFriendRequest,
    respondToCloseFriendRequest,
    removeCloseFriend,
    showSnackbar,
  } = useSada();

  const target =
    allUsers.find((u) => u.id === (selectedUserProfile?.id ?? userProfile?.id)) ??
    selectedUserProfile ??
    userProfile;

  const [detailTab, setDetailTab] = useState<'RELATION' | 'ASSETS'>('RELATION');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBgSheet, setShowBgSheet] = useState(false);
  const [showCloseFriendModal, setShowCloseFriendModal] = useState(false);
  const [closeFriendCodeInput, setCloseFriendCodeInput] = useState('');
  const [selectedSlotLabel, setSelectedSlotLabel] = useState<string>(CLOSE_FRIEND_SLOTS[0]);
  const [editName, setEditName] = useState(target?.displayName ?? '');
  const [editBio, setEditBio] = useState(target?.bio ?? '');
  const [editCountry, setEditCountry] = useState(target?.country ?? COUNTRIES[0][0]);
  const [editGender, setEditGender] = useState(target?.gender ?? 'M');
  const fileRef = useRef<HTMLInputElement | null>(null);
  const bgFileRef = useRef<HTMLInputElement | null>(null);

  const badgeState = useMemo(
    () => (target ? resolveUserBadgeState(target) : { earnedMap: new Map(), displayedIds: [] }),
    [target]
  );

  const targetOwnedItems = useMemo(() => {
    if (!target) return [];
    return allOwnedItems
      .filter((o) => o.ownerId === target.id)
      .map((owned) => {
        const item = storeItems.find((s) => s.id === owned.itemId);
        return item ? { owned, item } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [allOwnedItems, storeItems, target]);

  const ownedFrames = useMemo(
    () => targetOwnedItems.filter((x) => x.item.category === 'FRAME'),
    [targetOwnedItems]
  );
  const ownedVehicles = useMemo(
    () => targetOwnedItems.filter((x) => x.item.category === 'VEHICLE'),
    [targetOwnedItems]
  );

  const receivedGiftsSummary = useMemo(() => {
    if (!target) return [];
    const map = new Map<
      string,
      { giftId: string; giftName: string; giftEmoji: string; count: number; totalCoins: number }
    >();
    for (const log of giftLogs) {
      if (log.recipientId !== target.id) continue;
      const existing = map.get(log.giftId);
      if (existing) {
        existing.count += 1;
        existing.totalCoins += log.coinsSpent;
      } else {
        map.set(log.giftId, {
          giftId: log.giftId,
          giftName: log.giftName,
          giftEmoji: log.giftEmoji,
          count: 1,
          totalCoins: log.coinsSpent,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalCoins - a.totalCoins);
  }, [giftLogs, target]);

  if (!target || !userProfile) return null;

  const isSelf = target.id === userProfile.id;
  const relation = relations.find((r) => r.targetId === target.id);
  const isFollowing = relation?.isFollowing ?? false;
  const isFriend = relation?.isFriend ?? false;
  const isBlocked = relation?.isBlocked ?? false;

  const partnerUser = target.cpPartnerId
    ? allUsers.find((u) => u.id === target.cpPartnerId) ?? null
    : null;
  const targetFamily = target.familyId
    ? families.find((f) => f.id === target.familyId) ?? null
    : null;
  const targetAgency = target.agencyId
    ? agencies.find((a) => a.id === target.agencyId) ?? null
    : null;
  const closeFriendUsers = (target.closeFriendIds ?? [])
    .map((fid) => allUsers.find((u) => u.id === fid) ?? null)
    .filter((u): u is NonNullable<typeof u> => u !== null)
    .slice(0, 3);

  const countryFlag = COUNTRIES.find(([name]) => name === target.country)?.[1] ?? '🌍';

  const slotBadges = Array.from({ length: 8 }).map((_, idx) => {
    const id = badgeState.displayedIds[idx];
    return id ? MEDAL_BADGES.find((b) => b.id === id) ?? null : null;
  });

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 480);
      updateAvatarUri(dataUrl);
    } catch {
      showSnackbar('تعذر تحديث الصورة');
    }
    e.target.value = '';
  };

  const handleCoverBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 960);
      updateProfileBackground(dataUrl);
      setShowBgSheet(false);
    } catch {
      showSnackbar('تعذر تحديث خلفية الحساب');
    }
    e.target.value = '';
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(target.userCode);
      showSnackbar(`تم نسخ المعرف ${target.userCode} ✓`);
    } catch {
      showSnackbar(`ID: ${target.userCode}`);
    }
  };

  const openBadgesPage = () => {
    openBadgesOverlay(target, SubOverlay.PROFILE_DETAIL);
  };

  const roleLabel =
    target.agencyRole === 'OWNER'
      ? 'مالك وكالة'
      : target.agencyId
        ? 'Host • مضيف'
        : target.vipLevel > 0
          ? `VIP ${target.vipLevel}`
          : 'عضو Masoudi';

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#FFF8F1] pb-8 text-[#111111]">
      {/* Top Stage Header Image fading smoothly into Ivory Canvas (supports custom Image or GIF) */}
      <div className="relative h-52 w-full shrink-0 overflow-hidden bg-[#14182B]">
        <img
          src={target.profileBackgroundUri || '/assets/media/img_room_stage_bg_1795984686957.jpg'}
          alt="Stage Cover"
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(255,248,241,0.10) 52%, rgba(255,248,241,0.92) 86%, #FFF8F1 100%)',
          }}
        />

        {/* Top Navigation Controls */}
        <div className="absolute inset-x-4 top-4 z-20 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveOverlay(SubOverlay.NONE)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs"
            aria-label="رجوع"
          >
            <ArrowRight className="h-4 w-4" />
          </button>

          {isSelf && (
            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*,image/gif,.gif"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <input
                ref={bgFileRef}
                type="file"
                accept="image/*,image/gif,.gif"
                onChange={handleCoverBgUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => setShowBgSheet(true)}
                className="flex h-9 items-center gap-1 rounded-full bg-black/55 px-2.5 text-[11px] font-bold text-[#FFE082] backdrop-blur-xs"
                aria-label="تغيير الخلفية"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                <span>الخلفية</span>
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-[#FFDF8E] backdrop-blur-xs"
                aria-label="تغيير الصورة"
              >
                <Camera className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditName(target.displayName);
                  setEditBio(target.bio);
                  setEditCountry(target.country);
                  setEditGender(target.gender);
                  setShowEditModal(true);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs"
                aria-label="تعديل الملف"
              >
                <Edit3 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Overlapping Right-Aligned Avatar + Profile Identity */}
      <div className="relative z-10 -mt-12 px-4">
        <div className="flex items-end justify-between">
          <AvatarWithFrame
            name={target.displayName}
            avatarIndex={target.avatarIndex}
            frameId={target.equippedFrameId}
            avatarUri={target.avatarUri}
            size={78}
          />
          {!isSelf && (
            <button
              type="button"
              onClick={() => toggleBlockByCode(target.userCode)}
              className="mb-2 flex items-center gap-1 rounded-full border border-[#DC2626]/30 bg-white px-3 py-1 text-[11px] font-bold text-[#DC2626]"
            >
              <Ban className="h-3 w-3" />
              <span>{isBlocked ? 'إلغاء الحظر' : 'حظر'}</span>
            </button>
          )}
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          <h2 className="text-lg font-black text-[#111111]">{target.displayName}</h2>
          <VipBadge vipLevel={target.vipLevel} />
        </div>

        <div className="mt-1.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => void copyCode()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E2D8] bg-white px-3 py-0.5 text-[11px] font-bold text-[#4A443B] shadow-2xs"
          >
            <span>ID:{target.userCode}</span>
            <Copy className="h-3 w-3 text-[#7A7367]" />
          </button>
        </div>

        <p className="mt-2 text-xs text-[#6B7280]">
          {target.bio || 'حساب جديد في Masoudi'}
        </p>

        {/* Horizontal Pills Row */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <GenderPillBadge gender={target.gender} />
          <span className="inline-flex items-center gap-1 rounded-full border border-[#E6E2D8] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#111111]">
            <span>{countryFlag}</span>
            <span>{target.country}</span>
          </span>
          <WealthLevelCrestBadge level={target.wealthLevel} />
          <CharmLevelCrestBadge level={target.charmLevel} />
        </div>

        {/* 3-Column Stats Row */}
        <div className="mt-4 grid grid-cols-3 py-2 text-center">
          <div>
            <div className="text-base font-black tabular-nums text-[#111111]">{target.friendsCount}</div>
            <div className="text-[11px] font-semibold text-[#7A7367]">الأصدقاء</div>
          </div>
          <div>
            <div className="text-base font-black tabular-nums text-[#111111]">{target.followingCount}</div>
            <div className="text-[11px] font-semibold text-[#7A7367]">أتابعهم</div>
          </div>
          <div>
            <div className="text-base font-black tabular-nums text-[#111111]">{target.followersCount}</div>
            <div className="text-[11px] font-semibold text-[#7A7367]">المتابعين</div>
          </div>
        </div>

        {/* Action Buttons Row (for viewing other users) */}
        {!isSelf ? (
          <div className="mb-3 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => toggleFriendByCode(target.userCode)}
              className={`flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-extrabold shadow-xs ${
                isFriend
                  ? 'border border-[#10B981] bg-[#10B981]/10 text-[#047857]'
                  : 'bg-gradient-to-l from-[#D99A1E] to-[#F3B93B] text-white'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              <span>{isFriend ? 'صديق ✓' : 'إضافة صديق'}</span>
            </button>
            <button
              type="button"
              onClick={() => followByCode(target.userCode)}
              className={`flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border text-xs font-extrabold ${
                isFollowing
                  ? 'border-[#121212] bg-[#121212] text-white'
                  : 'border-[#E6E2D8] bg-white text-[#111111]'
              }`}
            >
              <Heart className="h-4 w-4" />
              <span>{isFollowing ? 'متابَع ✓' : 'متابعة'}</span>
            </button>
            <button
              type="button"
              onClick={() => openDirectChat(target)}
              aria-label="محادثة"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EBD6A4] bg-[#FFF4D6] text-[#D99A1E]"
            >
              <MessageCircle className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {/* 8-Slot Horizontal Badge Showcase Strip (like screenshot 1 & 2) */}
        <button
          type="button"
          onClick={openBadgesPage}
          className="mt-1 flex w-full items-center justify-between gap-2 rounded-2xl border border-[#D99A1E]/40 bg-[#1A1410] px-3 py-2.5 text-white shadow-sm transition active:scale-[0.99]"
        >
          <div className="flex flex-1 items-center justify-between gap-1 overflow-hidden">
            {slotBadges.map((badge, idx) =>
              badge ? (
                <MedalBadgeIcon key={badge.id} iconKey={badge.iconKey} size={32} />
              ) : (
                <div
                  key={idx}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[10px] text-white/25"
                >
                  ✦
                </div>
              )
            )}
          </div>
          <ChevronLeft className="h-4 w-4 shrink-0 text-[#FFE082]" />
        </button>

        {/* Winged Role Ribbon (matching screenshot 2 below badge strip) */}
        <div className="mt-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={openBadgesPage}
            className="text-[11px] font-extrabold text-[#B45309] underline underline-offset-4"
          >
            شارات المسابقات والأحداث ({badgeState.earnedMap.size})
          </button>
          <RoleRibbonBadge label={roleLabel} />
        </div>

        {/* Relation / Ownership Tabs */}
        <div className="mt-4 grid grid-cols-2 border-b border-[#EFE4D6]">
          <button
            type="button"
            onClick={() => setDetailTab('RELATION')}
            className={`border-b-2 pb-2 text-xs font-extrabold transition ${
              detailTab === 'RELATION'
                ? 'border-[#D99A1E] text-[#111111]'
                : 'border-transparent text-[#7A7367]'
            }`}
          >
            علاقة
          </button>
          <button
            type="button"
            onClick={() => setDetailTab('ASSETS')}
            className={`border-b-2 pb-2 text-xs font-extrabold transition ${
              detailTab === 'ASSETS'
                ? 'border-[#D99A1E] text-[#111111]'
                : 'border-transparent text-[#7A7367]'
            }`}
          >
            ملكية
          </button>
        </div>

        {detailTab === 'RELATION' ? (
          <div className="mt-3.5 space-y-4">
            {/* 1. CP Section with Ornate Royal Frame & Background */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#111111]">CP</span>
                <button
                  type="button"
                  onClick={() => setActiveOverlay(SubOverlay.CP)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#F2CFA0] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#A66607] shadow-2xs"
                >
                  <Trophy className="h-3 w-3 text-[#D99A1E]" />
                  <span>مرتبة</span>
                </button>
              </div>

              <RoyalCpBannerFrame
                userName={target.displayName}
                userAvatarIndex={target.avatarIndex}
                userFrameId={target.equippedFrameId}
                userAvatarUri={target.avatarUri}
                partnerName={partnerUser?.displayName ?? target.cpPartnerName}
                partnerAvatarIndex={partnerUser?.avatarIndex ?? target.cpPartnerAvatarIndex}
                partnerFrameId={partnerUser?.equippedFrameId ?? target.cpPartnerFrameId}
                partnerAvatarUri={partnerUser?.avatarUri ?? target.cpPartnerAvatarUri}
                cpLevel={target.cpLevel}
                cpXp={target.cpXp}
                isSelf={isSelf}
                onClick={() => {
                  if (isSelf) setActiveOverlay(SubOverlay.CP);
                  else sendCpRequest(target.userCode);
                }}
              />
            </div>

            {/* 2. Close Friends Section (صديق مقرب — 3 slots) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#111111]">
                  هل لديك علاقات خاصة ({closeFriendUsers.length}/3)
                </span>
                {isSelf && (
                  <button
                    type="button"
                    onClick={() => setShowCloseFriendModal(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#EA580C]"
                  >
                    <span>
                      {incomingCloseFriendRequests.length > 0
                        ? `طلبات واردة (${incomingCloseFriendRequests.length})`
                        : 'إدارة'}
                    </span>
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {Array.from({ length: 3 }).map((_, idx) => {
                  const cfUser = closeFriendUsers[idx] ?? null;
                  const slotTag = CLOSE_FRIEND_SLOTS[idx];
                  return (
                    <div
                      key={idx}
                      className="relative flex flex-col items-center justify-between rounded-2xl border border-[#EFE4D6] bg-[#1C1712] px-2 py-3 text-center text-white shadow-xs"
                    >
                      {cfUser ? (
                        <>
                          {isSelf && (
                            <button
                              type="button"
                              onClick={() => removeCloseFriend(cfUser.id)}
                              aria-label="إزالة الصديق المقرب"
                              className="absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-[10px] text-white/80 hover:bg-[#DC2626]"
                            >
                              ×
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openUserProfileDetail(cfUser)}
                            className="flex flex-col items-center gap-1.5"
                          >
                            <AvatarWithFrame
                              name={cfUser.displayName}
                              avatarIndex={cfUser.avatarIndex}
                              frameId={cfUser.equippedFrameId}
                              avatarUri={cfUser.avatarUri}
                              size={46}
                            />
                            <span className="max-w-[82px] truncate text-[11px] font-extrabold text-[#FFF8F1]">
                              {cfUser.displayName}
                            </span>
                            <span className="rounded-full bg-[#D99A1E]/25 px-2 py-0.5 text-[9px] font-bold text-[#FDE047]">
                              {slotTag}
                            </span>
                          </button>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-2.5 py-1">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D99A1E]/35 bg-white/5 text-[#FFE4C4]/50">
                            <User className="h-5 w-5" />
                          </div>
                          <span className="text-[10px] font-semibold text-white/55">
                            {slotTag}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (isSelf) {
                                setSelectedSlotLabel(slotTag);
                                setShowCloseFriendModal(true);
                              } else {
                                sendCloseFriendRequest(target.userCode, slotTag);
                              }
                            }}
                            className="rounded-full bg-white/15 px-4 py-1 text-[11px] font-extrabold text-white transition hover:bg-[#D99A1E] hover:text-[#111111]"
                          >
                            دعوة
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Family Card (العائلة) */}
            <div className="space-y-1.5">
              <h3 className="text-xs font-black text-[#111111]">العائلة</h3>
              <button
                type="button"
                onClick={() => {
                  if (isSelf) setActiveOverlay(SubOverlay.FAMILY);
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-[#D99A1E]/40 px-4 py-3.5 text-right text-white shadow-sm transition active:scale-[0.99]"
                style={{
                  background:
                    'linear-gradient(125deg, #2B2310 0%, #584517 58%, #261E0D 100%)',
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#FDE047]/60 bg-black/35 text-xl shadow">
                    {targetFamily ? targetFamily.emblemEmoji : '🛡️'}
                  </div>
                  <div>
                    <div className="text-sm font-black text-[#FFF8F1]">
                      {targetFamily ? targetFamily.name : 'غير منضم لعائلة'}
                    </div>
                    <div className="text-[11px] font-bold text-[#FDE68A]/80">
                      {targetFamily
                        ? `ID: ${targetFamily.code} • Lv.${targetFamily.familyLevel}`
                        : isSelf
                          ? 'اضغط للانضمام أو تأسيس عائلة'
                          : 'لا توجد عائلة مسجلة حالياً'}
                    </div>
                  </div>
                </div>
                {isSelf && <ChevronLeft className="h-4 w-4 text-[#FFE082]" />}
              </button>
            </div>

            {/* 4. Agency Card (وكالة) */}
            <div className="space-y-1.5">
              <h3 className="text-xs font-black text-[#111111]">وكالة</h3>
              <button
                type="button"
                onClick={() => {
                  if (isSelf) setActiveOverlay(SubOverlay.AGENCY);
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-[#D99A1E]/40 px-4 py-3.5 text-right text-white shadow-sm transition active:scale-[0.99]"
                style={{
                  background:
                    'linear-gradient(125deg, #241C0F 0%, #4C3B16 55%, #1E170B 100%)',
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#FDE047]/60 bg-black/35 text-lg shadow">
                    {targetAgency ? '🏢' : '💼'}
                  </div>
                  <div>
                    <div className="text-sm font-black text-[#FFF8F1]">
                      {targetAgency ? targetAgency.name : 'غير مسجل في وكالة'}
                    </div>
                    <div className="text-[11px] font-bold text-[#FDE68A]/80">
                      {targetAgency
                        ? `ID: ${targetAgency.code} • ${target.agencyRole === 'OWNER' ? 'مالك الوكالة' : 'مضيف معتمد'}`
                        : isSelf
                          ? 'اضغط للانضمام لوكالة أو التأسيس'
                          : 'لا توجد وكالة مسجلة حالياً'}
                    </div>
                  </div>
                </div>
                {isSelf && <ChevronLeft className="h-4 w-4 text-[#FFE082]" />}
              </button>
            </div>
          </div>
        ) : (
          /* Ownership Tab (ملكية): Frames + Entry Vehicles + Received Gifts */
          <div className="mt-3.5 space-y-4">
            {/* 1. Frames Grid (إطار) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#111111]">
                  إطار ({ownedFrames.length})
                </span>
                {isSelf && (
                  <button
                    type="button"
                    onClick={() => openStoreOverlay(0)}
                    className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[#D99A1E]"
                  >
                    <span>المتجر</span>
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {ownedFrames.length === 0 ? (
                <div className="flex items-center justify-between rounded-2xl border border-[#EFE4D6] bg-white px-4 py-3 text-xs">
                  <span className="font-bold text-[#7A7367]">لا توجد إطارات مملوكة بعد</span>
                  {isSelf && (
                    <button
                      type="button"
                      onClick={() => openStoreOverlay(0)}
                      className="rounded-full bg-[#121212] px-3 py-1 text-[10px] font-extrabold text-[#FFE082]"
                    >
                      شراء إطار
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {ownedFrames.map(({ owned, item }) => {
                    const equipped = target.equippedFrameId === item.id;
                    return (
                      <button
                        type="button"
                        key={owned.id}
                        onClick={() => {
                          if (!isSelf) return;
                          if (equipped) unequipStoreItem('FRAME');
                          else equipStoreItem(item);
                        }}
                        className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl border p-1.5 transition active:scale-95 ${
                          equipped
                            ? 'border-[#FDE047] ring-1 ring-[#FDE047]/60'
                            : 'border-[#D99A1E]/40'
                        }`}
                        style={{
                          background:
                            'linear-gradient(180deg, #4E3C16 0%, #2B200B 65%, #1A1408 100%)',
                        }}
                        title={item.name}
                      >
                        <AvatarWithFrame
                          name={target.displayName}
                          avatarIndex={target.avatarIndex}
                          frameId={item.id}
                          avatarUri={target.avatarUri}
                          size={40}
                        />
                        {equipped && (
                          <span className="absolute top-1 left-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#10B981] text-white shadow">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Vehicles / Entry Effects Grid (الدخولية) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#111111]">
                  الدخولية ({ownedVehicles.length})
                </span>
                {isSelf && (
                  <button
                    type="button"
                    onClick={() => openStoreOverlay(1)}
                    className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[#D99A1E]"
                  >
                    <span>المتجر</span>
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {ownedVehicles.length === 0 ? (
                <div className="flex items-center justify-between rounded-2xl border border-[#EFE4D6] bg-white px-4 py-3 text-xs">
                  <span className="font-bold text-[#7A7367]">لا توجد مركبات دخولية بعد</span>
                  {isSelf && (
                    <button
                      type="button"
                      onClick={() => openStoreOverlay(1)}
                      className="rounded-full bg-[#121212] px-3 py-1 text-[10px] font-extrabold text-[#FFE082]"
                    >
                      شراء مركبة
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {ownedVehicles.map(({ owned, item }) => {
                    const equipped = target.equippedVehicleId === item.id;
                    return (
                      <button
                        type="button"
                        key={owned.id}
                        onClick={() => {
                          if (!isSelf) return;
                          if (equipped) unequipStoreItem('VEHICLE');
                          else equipStoreItem(item);
                        }}
                        className={`relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-2xl border p-1 transition active:scale-95 ${
                          equipped
                            ? 'border-[#FDE047] ring-1 ring-[#FDE047]/60'
                            : 'border-[#D99A1E]/40'
                        }`}
                        style={{
                          background:
                            'linear-gradient(180deg, #4E3C16 0%, #2B200B 65%, #1A1408 100%)',
                        }}
                        title={item.name}
                      >
                        <VehicleIllustration vehicleKey={item.assetKey} width={64} height={38} />
                        <span className="mt-0.5 w-full truncate text-center text-[8px] font-bold text-[#FFE4C4]">
                          {item.name}
                        </span>
                        {equipped && (
                          <span className="absolute top-1 left-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#10B981] text-white shadow">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. Gifts Received Wall (هدية) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#111111]">
                  هدية ({receivedGiftsSummary.reduce((acc, g) => acc + g.count, 0)})
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#7A7367]">
                  <Gift className="h-3.5 w-3.5 text-[#D99A1E]" />
                  <span>الهدايا المستلمة</span>
                </span>
              </div>

              {receivedGiftsSummary.length === 0 ? (
                <div className="rounded-2xl border border-[#EFE4D6] bg-white px-4 py-4 text-center text-xs font-bold text-[#7A7367]">
                  لم يستلم هدايا بعد داخل الغرف الصوتية
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {receivedGiftsSummary.map((g) => (
                    <div
                      key={g.giftId}
                      className="flex flex-col items-center justify-between overflow-hidden rounded-2xl border border-[#D99A1E]/35 bg-[#161412] pt-2 pb-1.5 text-center shadow-xs"
                    >
                      <span className="text-2xl leading-none drop-shadow">{g.giftEmoji}</span>
                      <div className="mt-1.5 w-full border-t border-[#D99A1E]/25 bg-gradient-to-b from-[#2C2418] to-[#14110D] px-1 pt-1">
                        <div className="truncate text-[8px] font-bold text-[#FFE4C4]">
                          {g.giftName}
                        </div>
                        <div className="text-[10px] font-black tabular-nums text-[#FDE047]">
                          X{g.count}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Close Friend Invite & Management Modal */}
      {showCloseFriendModal && isSelf && (
        <div
          onClick={() => setShowCloseFriendModal(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full max-w-[460px] space-y-4 overflow-y-auto rounded-t-3xl bg-[#FFF8F1] p-5 pb-7 text-[#111111] shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4.5 w-4.5 text-[#EA580C]" />
                <h3 className="text-sm font-black">إضافة صديق مقرب ({selectedSlotLabel})</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCloseFriendModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#121212] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Incoming Close Friend Requests */}
            {incomingCloseFriendRequests.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[#B45309]">دعوات صديق مقرب واردة</div>
                {incomingCloseFriendRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between rounded-2xl border border-[#F2CFA0] bg-white p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <AvatarWithFrame
                        name={req.fromName}
                        avatarIndex={req.fromAvatarIndex}
                        frameId={req.fromFrameId}
                        avatarUri={req.fromAvatarUri}
                        size={38}
                      />
                      <div>
                        <div className="text-xs font-extrabold">{req.fromName}</div>
                        <div className="text-[10px] text-[#7A7367]">
                          {req.slotLabel} • ID: {req.fromCode}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => respondToCloseFriendRequest(req.id, true)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#10B981] text-white"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => respondToCloseFriendRequest(req.id, false)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DC2626] text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Invite by ID */}
            <div className="space-y-2 rounded-2xl border border-[#EFE4D6] bg-white p-3.5">
              <div className="text-xs font-extrabold text-[#111111]">إرسال دعوة بالـ ID</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={closeFriendCodeInput}
                  onChange={(e) => setCloseFriendCodeInput(e.target.value)}
                  placeholder="أدخل ID الصديق..."
                  className="h-10 flex-1 rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm outline-none focus:border-[#D99A1E]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = sendCloseFriendRequest(closeFriendCodeInput, selectedSlotLabel);
                    if (res.ok) setCloseFriendCodeInput('');
                  }}
                  className="rounded-xl bg-[#121212] px-4 text-xs font-extrabold text-[#FFE082]"
                >
                  دعوة
                </button>
              </div>
            </div>

            {/* Quick pick from existing users */}
            {allUsers.filter((u) => u.id !== userProfile.id && !(userProfile.closeFriendIds ?? []).includes(u.id))
              .length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1 text-xs font-extrabold text-[#4A443B]">
                  <Sparkles className="h-3.5 w-3.5 text-[#D99A1E]" />
                  <span>اختر من الأصدقاء والأعضاء</span>
                </div>
                <div className="max-h-48 space-y-2 overflow-y-auto">
                  {allUsers
                    .filter(
                      (u) =>
                        u.id !== userProfile.id &&
                        !(userProfile.closeFriendIds ?? []).includes(u.id)
                    )
                    .map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between rounded-2xl border border-[#EFE4D6] bg-white px-3 py-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <AvatarWithFrame
                            name={u.displayName}
                            avatarIndex={u.avatarIndex}
                            frameId={u.equippedFrameId}
                            avatarUri={u.avatarUri}
                            size={36}
                          />
                          <div>
                            <div className="text-xs font-extrabold">{u.displayName}</div>
                            <div className="text-[10px] text-[#7A7367]">ID: {u.userCode}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => sendCloseFriendRequest(u.userCode, selectedSlotLabel)}
                          className="rounded-full bg-[#EA580C] px-3 py-1 text-[11px] font-extrabold text-white"
                        >
                          دعوة
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Self Profile Modal */}
      {showEditModal && isSelf && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-[460px] rounded-t-3xl bg-[#FFF8F1] p-5 text-[#111111] shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold">تعديل الملف الشخصي</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#121212] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="الاسم الظاهر"
                className="h-11 rounded-xl border border-[#E6E2D8] bg-white px-3.5 text-sm outline-none focus:border-[#D99A1E]"
              />
              <textarea
                rows={3}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="نبذة عنك..."
                className="rounded-xl border border-[#E6E2D8] bg-white p-3 text-sm outline-none focus:border-[#D99A1E]"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEditGender('M')}
                  className={`h-10 rounded-xl border text-xs font-bold ${
                    editGender === 'M'
                      ? 'border-[#121212] bg-[#121212] text-white'
                      : 'border-[#E6E2D8] bg-white text-[#4A443B]'
                  }`}
                >
                  ♂ ذكر
                </button>
                <button
                  type="button"
                  onClick={() => setEditGender('F')}
                  className={`h-10 rounded-xl border text-xs font-bold ${
                    editGender === 'F'
                      ? 'border-[#E11D48] bg-[#E11D48] text-white'
                      : 'border-[#E6E2D8] bg-white text-[#4A443B]'
                  }`}
                >
                  ♀ أنثى
                </button>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {COUNTRIES.map(([cName, flag]) => (
                  <button
                    type="button"
                    key={cName}
                    onClick={() => setEditCountry(cName)}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${
                      editCountry === cName
                        ? 'border-[#D99A1E] bg-[#FFF4D6] text-[#111111]'
                        : 'border-[#E6E2D8] bg-white text-[#7A7367]'
                    }`}
                  >
                    {flag} {cName}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const res = updateProfile(editName, editBio, editCountry, editGender);
                  if (res.ok) setShowEditModal(false);
                }}
                className="mt-1 h-12 rounded-2xl bg-[#121212] text-sm font-extrabold text-white"
              >
                حفظ التغييرات
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Account Cover / Background Picker Sheet */}
      {showBgSheet && isSelf && (
        <div
          onClick={() => setShowBgSheet(false)}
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
                onClick={() => setShowBgSheet(false)}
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
                    setShowBgSheet(false);
                  }}
                  className={`relative overflow-hidden rounded-xl border-2 ${
                    target.profileBackgroundUri === bg.url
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
              {target.profileBackgroundUri && (
                <button
                  type="button"
                  onClick={() => {
                    updateProfileBackground(null);
                    setShowBgSheet(false);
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

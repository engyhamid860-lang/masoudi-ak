import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  Eraser,
  Gift,
  Heart,
  ImagePlus,
  Minimize2,
  Music,
  Palette,
  Plus,
  Power,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { AnimatedCoinSvgIcon } from '../components/AnimatedSadaIcons';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import {
  CharmLevelCrestBadge,
  GenderPillBadge,
  GoldenHeaderBackdrop,
  WealthLevelCrestBadge,
} from '../components/Sada3DArtwork';
import { VipBadge } from '../components/VipBadge';
import {
  GIFTS,
  ROOM_GIF_BACKGROUNDS,
  formatCompactNumber,
  resizeImageFileToDataUrl,
  startOfDayMillis,
  vipDiscountForLevel,
} from '../data/catalog';
import type {
  GiftCatalogItem,
  GiftLog,
  MicSeat,
  UserProfile,
  VoiceRoom,
} from '../types/sada';

// ==================== 1. Gift Box Modal Sheet ====================

export const GiftBoxModalSheet: React.FC<{
  userProfile: UserProfile | null;
  micSeats: MicSeat[];
  initialSeatIndex: number | null;
  onDismiss: () => void;
  onOpenWallet: () => void;
  onSendGift: (
    gift: GiftCatalogItem,
    seatIndex: number | null,
    quantity: number,
    allSeated: boolean
  ) => void;
}> = ({ userProfile, micSeats, initialSeatIndex, onDismiss, onOpenWallet, onSendGift }) => {
  const occupiedSeats = useMemo(() => micSeats.filter((s) => s.occupantId != null), [micSeats]);
  const [selectedSeatIndex, setSelectedSeatIndex] = useState<number | null>(
    initialSeatIndex ?? occupiedSeats[0]?.seatIndex ?? null
  );
  const [sendToAll, setSendToAll] = useState(false);
  const [activeCategory, setActiveCategory] = useState('الغرفة');
  const [selectedGift, setSelectedGift] = useState<GiftCatalogItem>(GIFTS[0]);
  const [quantity, setQuantity] = useState(1);
  const [showQtyMenu, setShowQtyMenu] = useState(false);
  const [showRecipientWarning, setShowRecipientWarning] = useState(false);

  const categoryGifts = useMemo(
    () => GIFTS.filter((g) => g.category === activeCategory),
    [activeCategory]
  );

  const discountPct = vipDiscountForLevel(userProfile?.vipLevel ?? 0);

  return (
    <div
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] rounded-t-3xl bg-white px-3.5 pt-3.5 pb-5 text-[#111111] shadow-2xl"
      >
        {/* Top Row: Seated Recipients + All */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex flex-1 items-center gap-2 overflow-x-auto py-0.5 no-scrollbar">
            {occupiedSeats.length === 0 ? (
              <span className="text-xs font-medium text-[#7A7367]">
                لا يوجد حسابات على المايك حالياً
              </span>
            ) : (
              occupiedSeats.map((seat) => {
                const isSelected = !sendToAll && selectedSeatIndex === seat.seatIndex;
                return (
                  <button
                    type="button"
                    key={seat.id}
                    onClick={() => {
                      setSendToAll(false);
                      setSelectedSeatIndex(seat.seatIndex);
                      setShowRecipientWarning(false);
                    }}
                    className={`relative shrink-0 rounded-full border-2 p-0.5 transition ${
                      isSelected ? 'border-[#121212] scale-105' : 'border-transparent'
                    }`}
                  >
                    <AvatarWithFrame
                      name={seat.occupantName || 'M'}
                      avatarIndex={seat.avatarIndex}
                      frameId={null}
                      avatarUri={seat.avatarUri}
                      size={36}
                    />
                    <span
                      className={`absolute -bottom-0.5 left-0 flex h-4 w-4 items-center justify-center rounded-full border border-[#E6E2D8] text-[9px] font-extrabold ${
                        isSelected ? 'bg-[#121212] text-white' : 'bg-white text-[#111111]'
                      }`}
                    >
                      {seat.seatIndex + 1}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setSendToAll((v) => !v);
              setShowRecipientWarning(false);
            }}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold ${
              sendToAll
                ? 'border-[#121212] bg-[#121212] text-white'
                : 'border-[#E6E2D8] bg-white text-[#111111]'
            }`}
          >
            All
          </button>
        </div>

        {showRecipientWarning && (
          <p className="mb-2 text-[11px] font-bold text-[#E11D48]">
            اختر مستلماً على المايك أو اضغط All أولاً
          </p>
        )}

        {/* Category Tabs */}
        <div className="mb-2 flex items-center justify-between border-b border-[#E6E2D8] pb-2">
          <div className="flex items-center gap-4">
            {['الغرفة', 'الدول', 'VIP', 'المتجر'].map((tab) => {
              const active = activeCategory === tab;
              return (
                <button
                  type="button"
                  key={tab}
                  onClick={() => {
                    setActiveCategory(tab);
                    const first = GIFTS.find((g) => g.category === tab);
                    if (first) setSelectedGift(first);
                  }}
                  className="relative pb-1 text-xs font-extrabold"
                >
                  <span className={active ? 'text-[#111111]' : 'text-[#7A7367]'}>{tab}</span>
                  {active && (
                    <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-[#121212]" />
                  )}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#121212] text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        {/* 4-Column Gift Grid */}
        <div className="grid max-h-[235px] grid-cols-4 gap-2 overflow-y-auto py-1">
          {categoryGifts.map((gift) => {
            const isSelected = selectedGift.id === gift.id;
            return (
              <button
                type="button"
                key={gift.id}
                onClick={() => setSelectedGift(gift)}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-2 transition ${
                  isSelected
                    ? 'border-[#121212] bg-[#FFF4D6]/50'
                    : 'border-[#E6E2D8] bg-white hover:border-[#D99A1E]'
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF8F1] text-2xl">
                  {gift.emoji}
                </div>
                <span className="w-full truncate text-center text-[10px] font-bold text-[#111111]">
                  {gift.name}
                </span>
                <div className="flex items-center gap-1 text-[10px] font-extrabold text-[#111111]">
                  <span>{gift.priceCoins}</span>
                  <AnimatedCoinSvgIcon size={11} />
                </div>
              </button>
            );
          })}
        </div>

        {discountPct > 0 && (
          <div className="mt-1 text-[10px] font-bold text-[#D99A1E]">
            خصم VIP{userProfile?.vipLevel} ({discountPct}%) يُطبّق تلقائياً عند الإرسال ✨
          </div>
        )}

        {/* Bottom Action Bar */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-[#E6E2D8] bg-white py-1 pr-2.5 pl-1">
            <AnimatedCoinSvgIcon size={16} />
            <span className="text-xs font-extrabold">{userProfile?.coins ?? 0}</span>
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenWallet();
              }}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#121212] text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="relative flex items-center overflow-hidden rounded-full border border-[#121212] bg-white">
            <button
              type="button"
              onClick={() => setShowQtyMenu((v) => !v)}
              className="flex items-center gap-1 px-3.5 py-2 text-xs font-extrabold text-[#111111]"
            >
              <span>{quantity}</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!sendToAll && selectedSeatIndex == null) {
                  setShowRecipientWarning(true);
                } else {
                  onSendGift(selectedGift, selectedSeatIndex, quantity, sendToAll);
                  onDismiss();
                }
              }}
              className="bg-[#121212] px-5 py-2 text-xs font-extrabold text-white"
            >
              ارسل
            </button>
          </div>
        </div>

        {showQtyMenu && (
          <div className="mt-2 flex flex-wrap justify-end gap-1.5">
            {[1, 5, 10, 50, 99].map((q) => (
              <button
                type="button"
                key={q}
                onClick={() => {
                  setQuantity(q);
                  setShowQtyMenu(false);
                }}
                className={`rounded-full border px-3 py-1 text-[11px] font-bold ${
                  quantity === q
                    ? 'border-[#121212] bg-[#121212] text-white'
                    : 'border-[#E6E2D8] bg-[#FFF8F1] text-[#111111]'
                }`}
              >
                x{q} ({selectedGift.priceCoins * q} 🪙)
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== 2. Mic Emoji Reaction Sheet ====================

const HOT_EMOJIS = [
  ['😘', 'Kiss'],
  ['🤣', 'Laugh'],
  ['🎲', 'Dice'],
  ['✌️', 'Guess'],
  ['🎰', 'Lucky'],
  ['😭', 'Cry'],
  ['👍', 'Good'],
  ['🫶', 'Hearts'],
  ['👋', 'Hello'],
  ['😗', 'Mwah'],
  ['🦈', 'Shark'],
  ['🤩', 'Star'],
  ['🕺', 'Disco'],
  ['🐱', 'Cute'],
  ['📣', 'Call'],
];

const VIP_EMOJIS = [
  ['👑', 'Crown'],
  ['🔥', 'Fire'],
  ['💎', 'Diamond'],
  ['🌹', 'Rose'],
  ['🚀', 'Rocket'],
  ['⚡', 'Thunder'],
  ['🥂', 'Cheers'],
  ['🦁', 'Lion'],
  ['🛸', 'UFO'],
  ['🎉', 'Party'],
];

export const MicEmojiPickerSheet: React.FC<{
  onDismiss: () => void;
  onSelectEmoji: (emoji: string) => void;
}> = ({ onDismiss, onSelectEmoji }) => {
  const [tab, setTab] = useState<0 | 1>(0);
  const items = tab === 0 ? HOT_EMOJIS : VIP_EMOJIS;

  return (
    <div
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] rounded-t-3xl bg-white p-4 pb-6 text-[#111111] shadow-2xl"
      >
        <div className="mb-3 flex justify-evenly border-b border-[#E6E2D8] pb-2">
          {[
            ['حار', 0],
            ['VIP', 1],
          ].map(([label, idx]) => (
            <button
              type="button"
              key={label}
              onClick={() => setTab(idx as 0 | 1)}
              className={`border-b-2 px-4 pb-1 text-sm font-extrabold ${
                tab === idx ? 'border-[#121212] text-[#111111]' : 'border-transparent text-[#7A7367]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-5 gap-2">
          {items.map(([emoji, label]) => (
            <button
              type="button"
              key={label + emoji}
              onClick={() => {
                onSelectEmoji(emoji);
                onDismiss();
              }}
              className="flex flex-col items-center gap-1 rounded-xl border border-[#E6E2D8] bg-white py-2 hover:border-[#D99A1E]"
            >
              <span className="text-2xl">{emoji}</span>
              <span className="text-[10px] font-semibold text-[#4A443B]">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==================== 3. Room Cup Rank Dialog ====================

export const RoomCupRankDialog: React.FC<{
  room: VoiceRoom | null;
  giftLogs: GiftLog[];
  onDismiss: () => void;
}> = ({ room, giftLogs, onDismiss }) => {
  const [period, setPeriod] = useState<0 | 1 | 2>(0); // 0=7 أيام, 1=24 ساعة, 2=أمس

  const ranked = useMemo(() => {
    if (!room) return [];
    const now = Date.now();
    const todayStart = startOfDayMillis(now);
    const filtered = giftLogs.filter((log) => {
      if (log.roomId !== room.id) return false;
      if (period === 0) return log.timestamp >= now - 7 * 86_400_000;
      if (period === 1) return log.timestamp >= now - 86_400_000;
      return log.timestamp >= todayStart - 86_400_000 && log.timestamp < todayStart;
    });
    const map = new Map<
      string,
      {
        userId: string;
        name: string;
        avatarIndex: number;
        avatarUri: string | null;
        frameId: string | null;
        totalCoins: number;
      }
    >();
    for (const log of filtered) {
      const prev = map.get(log.senderId);
      map.set(log.senderId, {
        userId: log.senderId,
        name: log.senderName,
        avatarIndex: log.senderAvatarIndex,
        avatarUri: log.senderAvatarUri,
        frameId: log.senderFrameId,
        totalCoins: (prev?.totalCoins ?? 0) + log.coinsSpent,
      });
    }
    return Array.from(map.values()).sort((a, b) => b.totalCoins - a.totalCoins);
  }, [giftLogs, room, period]);

  const totalCoins = ranked.reduce((s, r) => s + r.totalCoins, 0);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#FFF8F1] text-[#111111]">
      <GoldenHeaderBackdrop height={230} />

      <div className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={onDismiss}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121212] text-white shadow"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <h2 className="text-base font-black">ترتيب الغرفة</h2>
        <div className="flex items-center gap-1 rounded-full border border-[#E6E2D8] bg-white px-2.5 py-1 text-xs font-extrabold">
          <Trophy className="h-3.5 w-3.5 text-[#D99A1E]" />
          <span>{formatCompactNumber(totalCoins)}</span>
        </div>
      </div>

      <div className="relative z-10 mx-4 mt-2 grid grid-cols-3 rounded-2xl border border-[#E6E2D8] bg-white p-1">
        {(
          [
            [0, '7 أيام'],
            [1, '24 ساعة'],
            [2, 'أمس'],
          ] as const
        ).map(([idx, label]) => (
          <button
            type="button"
            key={idx}
            onClick={() => setPeriod(idx)}
            className={`rounded-xl py-2 text-xs font-extrabold ${
              period === idx ? 'bg-[#121212] text-white' : 'text-[#4A443B]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-5 pb-8">
        {ranked.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#E6E2D8] bg-white p-8 text-center text-xs font-bold text-[#7A7367]">
            لم يتم إرسال هدايا في هذه الغرفة خلال هذه الفترة بعد.
          </div>
        ) : (
          <div className="space-y-3">
            {ranked.map((u, idx) => (
              <div
                key={u.userId}
                className="flex items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white px-4 py-3 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-black ${
                      idx === 0
                        ? 'bg-[#D99A1E] text-white'
                        : idx < 3
                          ? 'bg-[#121212] text-[#FFDF8E]'
                          : 'bg-[#FFF8F1] text-[#7A7367]'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <AvatarWithFrame
                    name={u.name}
                    avatarIndex={u.avatarIndex}
                    frameId={u.frameId}
                    avatarUri={u.avatarUri}
                    size={40}
                  />
                  <span className="text-xs font-extrabold">{u.name}</span>
                </div>
                <span className="flex items-center gap-1 text-xs font-black">
                  <AnimatedCoinSvgIcon size={14} />
                  <span>{formatCompactNumber(u.totalCoins)}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== 4. Exit Options Overlay ====================

export const RoomExitOptionsDialog: React.FC<{
  onDismiss: () => void;
  onLeaveRoom: () => void;
  onMinimizeRoom: () => void;
  onShareRoom: () => void;
  onReportRoom: (reason: string) => void;
}> = ({ onDismiss, onLeaveRoom, onMinimizeRoom, onShareRoom, onReportRoom }) => {
  const [showReport, setShowReport] = useState(false);
  const [reason, setReason] = useState('');

  return (
    <div
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex flex-col items-center bg-black/70 pt-28 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-[420px] justify-evenly px-4 text-white"
      >
        {[
          {
            label: 'خروج',
            icon: <Power className="h-6 w-6" />,
            action: () => {
              onDismiss();
              onLeaveRoom();
            },
          },
          {
            label: 'صغر الشاشة',
            icon: <Minimize2 className="h-6 w-6" />,
            action: () => {
              onDismiss();
              onMinimizeRoom();
            },
          },
          {
            label: 'مشاركة الغرفة',
            icon: <Share2 className="h-6 w-6" />,
            action: () => {
              onShareRoom();
              onDismiss();
            },
          },
          {
            label: 'تقرير',
            icon: <AlertTriangle className="h-6 w-6" />,
            action: () => setShowReport(true),
          },
        ].map((item) => (
          <button
            type="button"
            key={item.label}
            onClick={item.action}
            className="flex flex-col items-center gap-2"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/35 bg-[#121212] shadow-lg">
              {item.icon}
            </div>
            <span className="text-xs font-bold">{item.label}</span>
          </button>
        ))}
      </div>

      {showReport && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-8 w-[90%] max-w-[360px] rounded-3xl bg-white p-5 text-[#111111] shadow-2xl"
        >
          <h3 className="mb-2 text-sm font-extrabold">الإبلاغ عن الغرفة</h3>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="اكتب تفاصيل المخالفة..."
            className="mb-3 w-full rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] p-3 text-xs outline-none focus:border-[#D99A1E]"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowReport(false)}
              className="h-10 flex-1 rounded-xl border border-[#E6E2D8] text-xs font-bold text-[#7A7367]"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => {
                onReportRoom(reason);
                setShowReport(false);
                onDismiss();
              }}
              className="h-10 flex-1 rounded-xl bg-[#121212] text-xs font-extrabold text-white"
            >
              إرسال التقرير
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== 5. Online Users Sheet ====================

export const OnlineUsersModalSheet: React.FC<{
  userProfile: UserProfile | null;
  micSeats: MicSeat[];
  roomAttendees: UserProfile[];
  onDismiss: () => void;
  onSelectSeatProfile: (seat: MicSeat) => void;
  onOpenUserProfile: (profile: UserProfile) => void;
}> = ({
  userProfile,
  micSeats,
  roomAttendees,
  onDismiss,
  onSelectSeatProfile,
  onOpenUserProfile,
}) => {
  const [tab, setTab] = useState<0 | 1>(0); // 0=اونلاين, 1=مستخدم صوت
  const seated = useMemo(() => micSeats.filter((s) => s.occupantId != null), [micSeats]);

  const entries = useMemo(() => {
    if (tab === 1) {
      return seated.map((s) => {
        const p =
          roomAttendees.find((a) => a.id === s.occupantId) ??
          (userProfile?.id === s.occupantId ? userProfile : null);
        return {
          uid: s.occupantId!,
          name: s.occupantName || p?.displayName || 'عضو',
          code: p?.userCode || s.occupantCode || '',
          vipLevel: p?.vipLevel ?? s.vipLevel,
          wealthLevel: p?.wealthLevel ?? 1,
          charmLevel: p?.charmLevel ?? 1,
          gender: p?.gender ?? 'M',
          avatarIndex: p?.avatarIndex ?? s.avatarIndex,
          avatarUri: p?.avatarUri ?? s.avatarUri,
          frameId: p?.equippedFrameId ?? s.frameId,
          seat: s,
          profile: p,
        };
      });
    }
    const list: UserProfile[] = [...roomAttendees];
    if (userProfile && !list.some((u) => u.id === userProfile.id)) list.unshift(userProfile);
    return list.map((p) => ({
      uid: p.id,
      name: p.displayName,
      code: p.userCode,
      vipLevel: p.vipLevel,
      wealthLevel: p.wealthLevel,
      charmLevel: p.charmLevel,
      gender: p.gender,
      avatarIndex: p.avatarIndex,
      avatarUri: p.avatarUri,
      frameId: p.equippedFrameId,
      seat: seated.find((s) => s.occupantId === p.id) ?? null,
      profile: p,
    }));
  }, [tab, seated, roomAttendees, userProfile]);

  return (
    <div
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] rounded-t-3xl bg-white p-4 pb-6 text-[#111111] shadow-2xl"
      >
        <div className="mb-3 flex justify-center gap-6 border-b border-[#E6E2D8] pb-2">
          <button
            type="button"
            onClick={() => setTab(0)}
            className={`text-sm font-extrabold ${tab === 0 ? 'text-[#111111]' : 'text-[#7A7367]'}`}
          >
            اونلاين ({Math.max(1, roomAttendees.length)})
          </button>
          <button
            type="button"
            onClick={() => setTab(1)}
            className={`text-sm font-extrabold ${tab === 1 ? 'text-[#111111]' : 'text-[#7A7367]'}`}
          >
            مستخدم صوت ({seated.length})
          </button>
        </div>

        <div className="max-h-[300px] space-y-2 overflow-y-auto">
          {entries.map((e) => (
            <button
              type="button"
              key={e.uid}
              onClick={() => {
                onDismiss();
                if (e.seat) onSelectSeatProfile(e.seat);
                else if (e.profile) onOpenUserProfile(e.profile);
              }}
              className="flex w-full items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white p-2.5 text-right"
            >
              <div className="flex items-center gap-2.5">
                <AvatarWithFrame
                  name={e.name}
                  avatarIndex={e.avatarIndex}
                  frameId={e.frameId}
                  avatarUri={e.avatarUri}
                  size={44}
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold">{e.name}</span>
                    <VipBadge vipLevel={e.vipLevel} compact />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    <GenderPillBadge gender={e.gender} />
                    <WealthLevelCrestBadge level={e.wealthLevel} />
                    <CharmLevelCrestBadge level={e.charmLevel} />
                  </div>
                </div>
              </div>
              <span className="rounded-full border border-[#E6E2D8] px-2 py-0.5 text-[10px] font-bold text-[#7A7367]">
                ID: {e.code}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==================== 6. Room Tools Grid Sheet ====================

export const RoomToolsGridSheet: React.FC<{
  room: VoiceRoom | null;
  showMicTarget: boolean;
  showEntryAndGiftEffects: boolean;
  showMicSeatEffects: boolean;
  hideRoomChatText: boolean;
  isMonitorEnabled: boolean;
  onDismiss: () => void;
  onClaimDailyTask: () => void;
  onOpenLuckyWheel: () => void;
  onOpenRoomRank: () => void;
  onToggleMicTarget: () => void;
  onOpenRoomSettings: () => void;
  onChangeBackground: (idx: number, customUri?: string | null) => void;
  onClearMessages: () => void;
  onToggleEntryAndGiftEffects: () => void;
  onToggleMicSeatEffects: () => void;
  onToggleHideRoomChatText: () => void;
  onToggleMusicMonitor: () => void;
  onOpenPkSetup: () => void;
  onMinimizeRoom: () => void;
  onShareRoom: () => void;
  onLeaveRoom: () => void;
}> = ({
  room,
  showMicTarget,
  showEntryAndGiftEffects,
  showMicSeatEffects,
  hideRoomChatText,
  isMonitorEnabled,
  onDismiss,
  onClaimDailyTask,
  onOpenLuckyWheel,
  onOpenRoomRank,
  onToggleMicTarget,
  onOpenRoomSettings,
  onChangeBackground,
  onClearMessages,
  onToggleEntryAndGiftEffects,
  onToggleMicSeatEffects,
  onToggleHideRoomChatText,
  onToggleMusicMonitor,
  onOpenPkSetup,
  onMinimizeRoom,
  onShareRoom,
  onLeaveRoom,
}) => {
  const [showBgPicker, setShowBgPicker] = useState(false);
  const bgFileRef = useRef<HTMLInputElement | null>(null);

  const handleUploadBg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 960);
      onChangeBackground(room?.backgroundIndex ?? 0, dataUrl);
    } catch {
      // ignore invalid file
    }
    e.target.value = '';
  };

  return (
    <div
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-[460px] space-y-4 overflow-y-auto rounded-t-3xl bg-white p-4 pb-6 text-[#111111] shadow-2xl"
      >
        {/* Section 1 */}
        <div>
          <h3 className="mb-2.5 text-xs font-extrabold text-[#111111]">وظيفة الغرفة</h3>
          <div className="grid grid-cols-4 gap-2 text-center">
            <ToolButton
              label={showMicTarget ? 'إخفاء الكاريزما' : 'مدخول المايك'}
              color="#F59E0B"
              icon={<Trophy className="h-5 w-5" />}
              onClick={onToggleMicTarget}
            />
            <ToolButton
              label="تحدي PK"
              color="#E11D48"
              icon={<Swords className="h-5 w-5" />}
              onClick={() => {
                onDismiss();
                onOpenPkSetup();
              }}
            />
            <ToolButton
              label="عجلة الحظ"
              color="#7C3AED"
              icon={<Sparkles className="h-5 w-5" />}
              onClick={() => {
                onDismiss();
                onOpenLuckyWheel();
              }}
            />
            <ToolButton
              label="حقيبة الحظ"
              color="#DC2626"
              icon={<Gift className="h-5 w-5" />}
              onClick={() => {
                onDismiss();
                onClaimDailyTask();
              }}
            />
            <ToolButton
              label="نشاط الغرفة"
              color="#0EA5E9"
              icon={<ShieldCheck className="h-5 w-5" />}
              onClick={() => {
                onDismiss();
                onOpenRoomRank();
              }}
            />
          </div>
        </div>

        {/* Section 2 */}
        <div>
          <h3 className="mb-2.5 text-xs font-extrabold text-[#111111]">إعدادات الغرفة</h3>
          <div className="grid grid-cols-4 gap-2 text-center">
            <ToolButton
              label="الإعدادات"
              color="#3B82F6"
              icon={<Settings className="h-5 w-5" />}
              onClick={() => {
                onDismiss();
                onOpenRoomSettings();
              }}
            />
            <ToolButton
              label="خلفية الغرفة"
              color="#8B5CF6"
              icon={<Palette className="h-5 w-5" />}
              onClick={() => setShowBgPicker((v) => !v)}
            />
            <ToolButton
              label="مسح النص"
              color="#14B8A6"
              icon={<Eraser className="h-5 w-5" />}
              onClick={() => {
                onClearMessages();
                onDismiss();
              }}
            />
          </div>
          {showBgPicker && (
            <div className="mt-2.5 space-y-2 rounded-2xl border border-[#EFE4D6] bg-[#FFF8F1] p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#111111]">
                  اختر خلفية متحركة (GIF) أو ارفع صورة
                </span>
                <input
                  ref={bgFileRef}
                  type="file"
                  accept="image/*,image/gif,.gif"
                  onChange={(e) => void handleUploadBg(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => bgFileRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-full bg-[#121212] px-2.5 py-1 text-[10px] font-extrabold text-[#FFDF8E]"
                >
                  <ImagePlus className="h-3 w-3" />
                  <span>رفع صورة / GIF</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {ROOM_GIF_BACKGROUNDS.map((bg) => {
                  const selected =
                    !room?.customBackgroundUri && (room?.backgroundIndex ?? 0) === bg.index;
                  return (
                    <button
                      type="button"
                      key={bg.index}
                      onClick={() => onChangeBackground(bg.index, null)}
                      className={`relative overflow-hidden rounded-xl border-2 text-center ${
                        selected ? 'border-[#EA580C]' : 'border-[#E6E2D8]'
                      }`}
                    >
                      <img src={bg.url} alt={bg.title} className="h-14 w-full object-cover" />
                      <div className="bg-black/65 py-0.5 text-[10px] font-bold text-white">
                        {bg.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Section 3 */}
        <div>
          <h3 className="mb-2.5 text-xs font-extrabold text-[#111111]">أدوات سريعة</h3>
          <div className="grid grid-cols-4 gap-2 text-center">
            <ToolToggleButton
              label="مراقبة الصوت"
              color="#EC4899"
              active={isMonitorEnabled}
              icon={<Music className="h-5 w-5" />}
              onClick={onToggleMusicMonitor}
            />
            <ToolToggleButton
              label="إخفاء الدردشة"
              color="#6366F1"
              active={hideRoomChatText}
              icon={<Power className="h-5 w-5" />}
              onClick={onToggleHideRoomChatText}
            />
            <ToolToggleButton
              label="قفل الإيموجي"
              color="#E11D48"
              active={!showMicSeatEffects}
              icon={<Heart className="h-5 w-5" />}
              onClick={onToggleMicSeatEffects}
            />
            <ToolToggleButton
              label="تأثيرات الدخول"
              color="#10B981"
              active={showEntryAndGiftEffects}
              icon={<Sparkles className="h-5 w-5" />}
              onClick={onToggleEntryAndGiftEffects}
            />
            <ToolButton
              label="صغر الشاشة"
              color="#121212"
              icon={<Minimize2 className="h-5 w-5" />}
              onClick={() => {
                onDismiss();
                onMinimizeRoom();
              }}
            />
            <ToolButton
              label="شارك الغرفة"
              color="#121212"
              icon={<Share2 className="h-5 w-5" />}
              onClick={() => {
                onShareRoom();
                onDismiss();
              }}
            />
            <ToolButton
              label="خروج"
              color="#121212"
              icon={<Power className="h-5 w-5" />}
              onClick={() => {
                onDismiss();
                onLeaveRoom();
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const ToolButton: React.FC<{
  label: string;
  color: string;
  icon: React.ReactNode;
  onClick: () => void;
}> = ({ label, color, icon, onClick }) => (
  <button type="button" onClick={onClick} className="flex flex-col items-center gap-1.5 py-1">
    <div
      className="flex h-11 w-11 items-center justify-center rounded-full text-white shadow-sm"
      style={{ backgroundColor: color }}
    >
      {icon}
    </div>
    <span className="text-[10px] font-bold text-[#111111]">{label}</span>
  </button>
);

const ToolToggleButton: React.FC<{
  label: string;
  color: string;
  active: boolean;
  icon: React.ReactNode;
  onClick: () => void;
}> = ({ label, color, active, icon, onClick }) => (
  <button type="button" onClick={onClick} className="relative flex flex-col items-center gap-1.5 py-1">
    <div
      className="flex h-11 w-11 items-center justify-center rounded-full text-white shadow-sm"
      style={{ backgroundColor: color }}
    >
      {icon}
    </div>
    <span
      className={`absolute top-0 left-2 rounded-full px-1.5 py-0.5 text-[8px] font-black text-white ${
        active ? 'bg-[#10B981]' : 'bg-[#7A7367]'
      }`}
    >
      {active ? 'ON' : 'OFF'}
    </span>
    <span className="text-[10px] font-bold text-[#111111]">{label}</span>
  </button>
);

// ==================== 7. Animated Seat Emoji Badge ====================

export const AnimatedSeatEmojiBadge: React.FC<{ emoji: string }> = ({ emoji }) => (
  <div className="animate-sada-float pointer-events-none absolute -top-2 left-1/2 z-30 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#D99A1E] bg-white/95 text-xl shadow-lg">
    {emoji}
  </div>
);

// ==================== 8. Timed PK Battle Setup Dialog ====================

export const RoomPkSetupDialog: React.FC<{
  room: VoiceRoom | null;
  isRoomOwner: boolean;
  onDismiss: () => void;
  onStartPk: (durationMinutes: number, title: string, leftLabel: string, rightLabel: string) => void;
  onFinishPkEarly: () => void;
}> = ({ room, isRoomOwner, onDismiss, onStartPk, onFinishPkEarly }) => {
  const [pkTitle, setPkTitle] = useState('تحدي PK');
  const [leftLabel, setLeftLabel] = useState('الفريق الأزرق');
  const [rightLabel, setRightLabel] = useState('الفريق الأحمر');
  const [minutes, setMinutes] = useState(3);

  return (
    <div
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[380px] rounded-3xl bg-white p-5 text-[#111111] shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-black">⚔️ نظام تحدي PK الموقّت</h3>
          <button type="button" onClick={onDismiss} className="text-[#7A7367]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {room?.pkActive ? (
          <div className="space-y-3">
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FFF8F1] p-3 text-center text-xs font-bold">
              {room.pkTitle}: {room.pkLeftLabel} ({room.pkLeftScore}) ⚔️ ({room.pkRightScore}){' '}
              {room.pkRightLabel}
            </div>
            {isRoomOwner && (
              <button
                type="button"
                onClick={() => {
                  onFinishPkEarly();
                  onDismiss();
                }}
                className="h-11 w-full rounded-2xl bg-[#DC2626] text-xs font-extrabold text-white"
              >
                إنهاء الجولة وإعلان النتيجة
              </button>
            )}
          </div>
        ) : !isRoomOwner ? (
          <div className="space-y-3 text-center">
            <p className="text-xs text-[#4A443B]">
              يمكن لمالك الغرفة فقط بدء تحدي PK جديد. تُحتسب هدايا المايكات 1-
              {Math.floor((room?.seatCount ?? 8) / 2)} للفريق الأزرق وباقي المايكات للأحمر.
            </p>
            <button
              type="button"
              onClick={onDismiss}
              className="h-10 w-full rounded-xl bg-[#121212] text-xs font-extrabold text-white"
            >
              حسناً
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <input
              type="text"
              value={pkTitle}
              onChange={(e) => setPkTitle(e.target.value)}
              placeholder="عنوان المواجهة"
              className="h-10 w-full rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-xs font-bold outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={leftLabel}
                onChange={(e) => setLeftLabel(e.target.value)}
                placeholder="الأزرق"
                className="h-10 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3 text-xs font-bold outline-none"
              />
              <input
                type="text"
                value={rightLabel}
                onChange={(e) => setRightLabel(e.target.value)}
                placeholder="الأحمر"
                className="h-10 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3 text-xs font-bold outline-none"
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 3, 5, 10].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMinutes(m)}
                  className={`rounded-xl border py-2 text-xs font-extrabold ${
                    minutes === m
                      ? 'border-[#121212] bg-[#121212] text-white'
                      : 'border-[#E6E2D8] bg-white text-[#111111]'
                  }`}
                >
                  {m} د
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                onStartPk(minutes, pkTitle, leftLabel, rightLabel);
                onDismiss();
              }}
              className="h-11 w-full rounded-2xl bg-[#E11D48] text-xs font-extrabold text-white"
            >
              بدء تحدي PK ⚔️
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

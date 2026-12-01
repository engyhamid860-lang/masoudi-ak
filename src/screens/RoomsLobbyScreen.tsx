import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Flame,
  Globe,
  Home,
  Lock,
  Mic,
  Search,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import { GoldenHeaderBackdrop } from '../components/Sada3DArtwork';
import {
  COUNTRIES,
  ROOM_GIF_BACKGROUNDS,
  computeCharmRankings,
  computeRoom24hSupportScore,
  computeWealthRankings,
  formatCompactNumber,
} from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay, type VoiceRoom } from '../types/sada';

interface MiniRankLeader {
  userId: string;
  name: string;
  avatarIndex: number;
  avatarUri: string | null;
}

const MiniLeaderSlot: React.FC<{
  leader: MiniRankLeader | null;
  rank: 1 | 2 | 3;
  sizePx: number;
  ringColor: string;
  badgeBg: string;
  badgeText: string;
  className: string;
  style?: React.CSSProperties;
}> = ({ leader, rank, sizePx, ringColor, badgeBg, badgeText, className, style }) => (
  <div
    className={`absolute -translate-x-1/2 -translate-y-1/2 ${className}`}
    style={style}
  >
    <div
      className="relative flex items-center justify-center overflow-hidden rounded-full bg-[#1E1B18] shadow-md"
      style={{
        width: sizePx,
        height: sizePx,
        border: `2px solid ${ringColor}`,
      }}
    >
      {leader ? (
        <AvatarWithFrame
          name={leader.name}
          avatarIndex={leader.avatarIndex}
          frameId={null}
          avatarUri={leader.avatarUri}
          size={sizePx - 4}
        />
      ) : (
        <User
          className="text-white/45"
          style={{ width: sizePx * 0.54, height: sizePx * 0.54 }}
        />
      )}
    </div>
    <span
      className="absolute -bottom-1 left-1/2 flex h-3.5 w-3.5 -translate-x-1/2 items-center justify-center rounded-full border border-white/60 text-[8px] font-black shadow"
      style={{ backgroundColor: badgeBg, color: badgeText }}
    >
      {rank}
    </span>
  </div>
);

const WingedMiniPodiumArt: React.FC<{ top3: MiniRankLeader[] }> = ({ top3 }) => (
  <div className="relative h-[62px] w-[104px] shrink-0" dir="ltr">
    <svg viewBox="0 0 110 72" className="h-full w-full drop-shadow-md">
      <defs>
        <linearGradient id="wingGoldMini" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="wingSilverMini" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id="wingBronzeMini" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      {/* Left Rank 2 Silver Wings */}
      <path d="M12 42L4 31L18 35Z" fill="url(#wingSilverMini)" />
      <path d="M36 42L44 31L30 35Z" fill="url(#wingSilverMini)" />

      {/* Right Rank 3 Bronze Wings */}
      <path d="M74 42L66 31L80 35Z" fill="url(#wingBronzeMini)" />
      <path d="M98 42L106 31L92 35Z" fill="url(#wingBronzeMini)" />

      {/* Center Rank 1 Gold Wings & Crown */}
      <path d="M37 24L24 9L45 18Z" fill="url(#wingGoldMini)" />
      <path d="M73 24L86 9L65 18Z" fill="url(#wingGoldMini)" />
      <path d="M47 11L51 5L55 9L59 5L63 11Z" fill="#FEF08A" />
    </svg>

    {/* Rank 2 (Left Silver) */}
    <MiniLeaderSlot
      leader={top3[1] ?? null}
      rank={2}
      sizePx={23}
      ringColor="#E2E8F0"
      badgeBg="#475569"
      badgeText="#F8FAFC"
      className="z-10"
      style={{ left: '22%', top: '63%' }}
    />

    {/* Rank 3 (Right Bronze) */}
    <MiniLeaderSlot
      leader={top3[2] ?? null}
      rank={3}
      sizePx={23}
      ringColor="#FDBA74"
      badgeBg="#9A3412"
      badgeText="#FFEDD5"
      className="z-10"
      style={{ left: '78%', top: '63%' }}
    />

    {/* Rank 1 (Center Gold) */}
    <MiniLeaderSlot
      leader={top3[0] ?? null}
      rank={1}
      sizePx={29}
      ringColor="#FDE047"
      badgeBg="#B45309"
      badgeText="#FEF08A"
      className="z-20"
      style={{ left: '50%', top: '41%' }}
    />
  </div>
);

export const RoomsLobbyScreen: React.FC = () => {
  const {
    userProfile,
    allUsers,
    rooms,
    giftLogs,
    followedRoomIds,
    createAndEnterRoom,
    enterRoom,
    deleteRoom,
    claimDailyCheckIn,
    setActiveOverlay,
    openRankingsOverlay,
  } = useSada();

  const [lobbyTab, setLobbyTab] = useState<'ALL' | 'FOLLOWED' | 'MINE'>('ALL');
  const [selectedCountry, setSelectedCountry] = useState<string>('الكل');
  const [showCountryFilter, setShowCountryFilter] = useState(false);
  const [bannerSlide, setBannerSlide] = useState<0 | 1>(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [pinTargetRoom, setPinTargetRoom] = useState<VoiceRoom | null>(null);
  const [pinInput, setPinInput] = useState('');

  // Create room form
  const [newTitle, setNewTitle] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newCountry, setNewCountry] = useState(userProfile?.country || COUNTRIES[0][0]);
  const [newSeatCount, setNewSeatCount] = useState<8 | 12>(8);
  const [newBgIdx, setNewBgIdx] = useState(0);

  const myRoom = useMemo(
    () => rooms.find((r) => r.ownerId === userProfile?.id) ?? null,
    [rooms, userProfile?.id]
  );

  const wealthTop3 = useMemo<MiniRankLeader[]>(
    () =>
      computeWealthRankings(allUsers, giftLogs)
        .slice(0, 3)
        .map((r) => ({
          userId: r.userId,
          name: r.name,
          avatarIndex: r.avatarIndex,
          avatarUri: r.avatarUri,
        })),
    [allUsers, giftLogs]
  );

  const charmTop3 = useMemo<MiniRankLeader[]>(
    () =>
      computeCharmRankings(allUsers, giftLogs)
        .slice(0, 3)
        .map((r) => ({
          userId: r.userId,
          name: r.name,
          avatarIndex: r.avatarIndex,
          avatarUri: r.avatarUri,
        })),
    [allUsers, giftLogs]
  );

  const cpTop3 = useMemo<MiniRankLeader[]>(() => {
    return [...allUsers]
      .filter((u) => Boolean(u.cpPartnerId))
      .sort((a, b) => b.cpXp - a.cpXp || b.cpLevel - a.cpLevel)
      .slice(0, 3)
      .map((u) => ({
        userId: u.id,
        name: u.displayName,
        avatarIndex: u.avatarIndex,
        avatarUri: u.avatarUri,
      }));
  }, [allUsers]);

  const filteredRooms = useMemo(() => {
    return rooms
      .filter((r) => {
        if (lobbyTab === 'FOLLOWED') return followedRoomIds.includes(r.id);
        if (lobbyTab === 'MINE') return r.ownerId === userProfile?.id;
        return true;
      })
      .filter((r) => selectedCountry === 'الكل' || r.country === selectedCountry);
  }, [rooms, lobbyTab, followedRoomIds, userProfile?.id, selectedCountry]);

  const handleRoomTap = (room: VoiceRoom) => {
    if (room.pinCode && room.ownerId !== userProfile?.id) {
      setPinInput('');
      setPinTargetRoom(room);
      return;
    }
    enterRoom(room.id);
  };

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#FFF8F1]">
      <GoldenHeaderBackdrop height={190} />

      {/* Top Header */}
      <div className="relative z-10 flex flex-col gap-2.5 px-4 pt-3.5">
        <div className="flex items-center justify-between gap-2">
          {/* Explore Tabs */}
          <div className="flex items-center gap-4">
            {(
              [
                ['ALL', 'الإكسبلور'],
                ['FOLLOWED', 'المتابَعة'],
                ['MINE', 'غرفتي'],
              ] as const
            ).map(([key, label]) => (
              <button
                type="button"
                key={key}
                onClick={() => setLobbyTab(key)}
                className={`relative pb-1 transition ${
                  lobbyTab === key
                    ? 'text-base font-black text-[#111111]'
                    : 'text-xs font-bold text-[#7A7367]'
                }`}
              >
                <span>{label}</span>
                {lobbyTab === key && (
                  <span className="absolute inset-x-1 -bottom-0.5 h-0.5 rounded-full bg-[#EA580C]" />
                )}
              </button>
            ))}
          </div>

          {/* Left-side Circular Action Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowCountryFilter((v) => !v)}
              className={`flex h-8.5 w-8.5 items-center justify-center rounded-full border shadow-xs transition ${
                showCountryFilter || selectedCountry !== 'الكل'
                  ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                  : 'border-white/80 bg-white/95 text-[#059669]'
              }`}
              aria-label="تصفية بالدولة"
            >
              <Globe className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveOverlay(SubOverlay.SEARCH)}
              className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-white/80 bg-white/95 text-[#EA580C] shadow-xs"
              aria-label="بحث"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (myRoom) enterRoom(myRoom.id);
                else setShowCreateModal(true);
              }}
              className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-white/80 bg-white/95 text-[#2563EB] shadow-xs"
              aria-label={myRoom ? 'دخول غرفتي' : 'إنشاء غرفة'}
            >
              <Home className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Optional Country Chips Row */}
        {showCountryFilter && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCountry('الكل')}
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                selectedCountry === 'الكل'
                  ? 'border-[#121212] bg-[#121212] text-white'
                  : 'border-[#EFE4D6] bg-white text-[#4A443B]'
              }`}
            >
              🌍 الكل
            </button>
            {COUNTRIES.map(([name, flag]) => (
              <button
                type="button"
                key={name}
                onClick={() => setSelectedCountry(name)}
                className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                  selectedCountry === name
                    ? 'border-[#EA580C] bg-[#FFEEDD] text-[#111111]'
                    : 'border-[#EFE4D6] bg-white text-[#4A443B]'
                }`}
              >
                {flag} {name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable Lobby Content: Banner + 3 Ranking Cards + Rooms Grid */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 pb-24 pt-2.5">
        {/* Top Promotional Banner Carousel */}
        <div className="relative mb-2.5 overflow-hidden rounded-2xl border border-[#F2CFA0]/70 shadow-md">
          {bannerSlide === 0 ? (
            <button
              type="button"
              onClick={() => setActiveOverlay(SubOverlay.WALLET)}
              className="relative flex w-full flex-col items-center justify-center overflow-hidden px-4 py-3 text-center text-white"
              style={{
                background:
                  'linear-gradient(115deg, #061A40 0%, #0353A4 48%, #023E8A 100%)',
              }}
            >
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#FFE082]" />
                <span className="text-base font-black tracking-wide text-white drop-shadow">
                  مكافأة الدعوة والشحن
                </span>
                <Sparkles className="h-4 w-4 text-[#38BDF8]" />
              </div>
              <div className="mt-1 rounded-full border border-[#F59E0B]/70 bg-black/45 px-3 py-0.5 text-[10px] font-bold text-[#FFE082]">
                ادعُ أصدقاءك ← اشحن العملات ← اربح ألماس ومكافآت يومية 💎
              </div>
              <div className="mt-1.5 flex items-center gap-2 text-xs font-black text-[#FFE082]">
                <span>🪙 1M</span>
                <span>→</span>
                <span>💎 150K</span>
                <span className="rounded-full bg-[#EA580C] px-2 py-0.5 text-[10px] text-white">
                  +15%
                </span>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => claimDailyCheckIn()}
              className="relative flex w-full items-center justify-between px-4 py-3.5 text-right text-white"
              style={{
                background:
                  'linear-gradient(115deg, #7C2D12 0%, #EA580C 52%, #F59E0B 100%)',
              }}
            >
              <div>
                <div className="text-sm font-black text-white">مكافأة تسجيل الدخول اليومي 🎁</div>
                <div className="mt-0.5 text-[11px] font-bold text-[#FFF3E0]">
                  استلم عملاتك المجانية الآن وضاعف رصيدك يومياً!
                </div>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
                <Calendar className="h-5 w-5 text-white" />
              </span>
            </button>
          )}

          {/* Carousel Dots */}
          <div className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
            {[0, 1].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`بنر ${idx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setBannerSlide(idx as 0 | 1);
                }}
                className={`h-1.5 rounded-full transition-all ${
                  bannerSlide === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/45'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 3 Ranking Shortcut Cards (CP | Wealth | Charm) showing Top 3 Leaders */}
        <div className="mb-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setActiveOverlay(SubOverlay.CP)}
            className="relative flex flex-col items-center overflow-hidden rounded-2xl pt-2 pb-1.5 text-white shadow-sm transition active:scale-[0.97]"
            style={{
              background: 'linear-gradient(160deg, #EC4899 0%, #BE185D 100%)',
            }}
          >
            <WingedMiniPodiumArt top3={cpTop3} />
            <span className="mt-0.5 text-[11px] font-black drop-shadow-xs">CP</span>
          </button>

          <button
            type="button"
            onClick={() => openRankingsOverlay('WEALTH')}
            className="relative flex flex-col items-center overflow-hidden rounded-2xl pt-2 pb-1.5 text-white shadow-sm transition active:scale-[0.97]"
            style={{
              background: 'linear-gradient(160deg, #38BDF8 0%, #0284C7 100%)',
            }}
          >
            <WingedMiniPodiumArt top3={wealthTop3} />
            <span className="mt-0.5 text-[11px] font-black drop-shadow-xs">الثروة</span>
          </button>

          <button
            type="button"
            onClick={() => openRankingsOverlay('CHARM')}
            className="relative flex flex-col items-center overflow-hidden rounded-2xl pt-2 pb-1.5 text-white shadow-sm transition active:scale-[0.97]"
            style={{
              background: 'linear-gradient(160deg, #A855F7 0%, #6D28D9 100%)',
            }}
          >
            <WingedMiniPodiumArt top3={charmTop3} />
            <span className="mt-0.5 text-[11px] font-black drop-shadow-xs">الكاريزما</span>
          </button>
        </div>

        {/* Rooms Grid */}
        {filteredRooms.length === 0 ? (
          <div className="mt-3 flex flex-col items-center gap-3 rounded-3xl border border-[#EFE4D6] bg-white p-7 text-center shadow-xs">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFEEDD] text-3xl">
              🎙️
            </div>
            <h3 className="text-base font-extrabold text-[#111111]">
              {lobbyTab === 'MINE'
                ? 'لم تقم بإنشاء غرفتك بعد'
                : lobbyTab === 'FOLLOWED'
                  ? 'لا توجد غرف متابَعة بعد'
                  : 'لا توجد غرف صوتية نشطة حالياً'}
            </h3>
            <p className="text-xs text-[#7A7367]">
              أنشئ غرفتك الصوتية الخاصة مجاناً واستقبل أصدقائك على المايكات!
            </p>
            <button
              type="button"
              onClick={() => {
                if (myRoom) enterRoom(myRoom.id);
                else setShowCreateModal(true);
              }}
              className="mt-1 flex items-center gap-2 rounded-2xl bg-[#121212] px-5 py-3 text-xs font-extrabold text-white shadow"
            >
              <Mic className="h-4 w-4 text-[#FB923C]" />
              <span>{myRoom ? 'دخول غرفتي الآن' : 'إنشاء غرفة جديدة'}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredRooms.map((room) => {
              const support24h = computeRoom24hSupportScore(room.id, giftLogs);
              const isMine = room.ownerId === userProfile?.id;
              const flag = COUNTRIES.find(([c]) => c === room.country)?.[1] ?? '🌍';
              return (
                <div
                  key={room.id}
                  onClick={() => handleRoomTap(room)}
                  className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#EFE4D6] bg-white shadow-xs transition hover:border-[#EA580C]"
                >
                  {/* Square Cover Image */}
                  <div className="relative aspect-square w-full overflow-hidden bg-[#14182B]">
                    <img
                      src={
                        room.roomAvatarUri ||
                        room.hostAvatarUri ||
                        ROOM_GIF_BACKGROUNDS[room.backgroundIndex]?.url ||
                        '/assets/media/img_room_stage_bg_1795984686957.jpg'
                      }
                      alt={room.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/25" />

                    {/* Top-left Online Audio Wave Badge */}
                    <div className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-extrabold text-white backdrop-blur-xs">
                      <span>{Math.max(1, room.onlineCount)}</span>
                      <span className="flex items-end gap-0.5">
                        <span className="h-2 w-0.5 rounded-full bg-white" />
                        <span className="h-2.5 w-0.5 rounded-full bg-[#FDBA74]" />
                        <span className="h-1.5 w-0.5 rounded-full bg-white" />
                      </span>
                    </div>

                    {room.pinCode && (
                      <span className="absolute top-2 right-2 rounded-full bg-black/55 p-1 text-[#FFDF8E]">
                        <Lock className="h-3 w-3" />
                      </span>
                    )}

                    {support24h > 0 && (
                      <span className="absolute bottom-2 left-2 inline-flex items-center gap-0.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-extrabold text-[#FFDF8E]">
                        <Flame className="h-3 w-3" />
                        <span>{formatCompactNumber(support24h)}</span>
                      </span>
                    )}
                  </div>

                  {/* Clean White Card Footer */}
                  <div className="flex items-center justify-between gap-1.5 px-2.5 py-2">
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-xs font-extrabold text-[#111111]">
                        {flag} {room.title}
                      </h4>
                      <p className="truncate text-[10px] font-medium text-[#7A7367]">
                        {room.hostName}
                      </p>
                    </div>
                    {isMine && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteRoom(room.id);
                        }}
                        className="rounded-lg p-1 text-[#DC2626] hover:bg-[#DC2626]/10"
                        aria-label="حذف الغرفة"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-t-3xl bg-[#FFF8F1] p-5 text-[#111111] shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold">إنشاء غرفة صوتية جديدة</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#121212] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={`غرفة ${userProfile?.displayName ?? 'Masoudi'}`}
                className="h-11 rounded-xl border border-[#EFE4D6] bg-white px-3.5 text-sm outline-none focus:border-[#EA580C]"
              />
              <textarea
                rows={2}
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="رسالة ترحيب أو وصف الغرفة..."
                className="rounded-xl border border-[#EFE4D6] bg-white p-3 text-sm outline-none focus:border-[#EA580C]"
              />

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A443B]">عدد المايكات</label>
                <div className="grid grid-cols-2 gap-2">
                  {[8, 12].map((cnt) => (
                    <button
                      type="button"
                      key={cnt}
                      onClick={() => setNewSeatCount(cnt as 8 | 12)}
                      className={`h-10 rounded-xl border text-xs font-bold ${
                        newSeatCount === cnt
                          ? 'border-[#121212] bg-[#121212] text-white'
                          : 'border-[#EFE4D6] bg-white text-[#4A443B]'
                      }`}
                    >
                      {cnt} مقاعد
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A443B]">الدولة</label>
                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {COUNTRIES.map(([cName, flag]) => (
                    <button
                      type="button"
                      key={cName}
                      onClick={() => setNewCountry(cName)}
                      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${
                        newCountry === cName
                          ? 'border-[#EA580C] bg-[#FFEEDD] text-[#111111]'
                          : 'border-[#EFE4D6] bg-white text-[#7A7367]'
                      }`}
                    >
                      {flag} {cName}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A443B]">
                  خلفية الغرفة المتحركة (GIF)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ROOM_GIF_BACKGROUNDS.map((bg) => (
                    <button
                      type="button"
                      key={bg.index}
                      onClick={() => setNewBgIdx(bg.index)}
                      className={`relative overflow-hidden rounded-xl border-2 ${
                        newBgIdx === bg.index ? 'border-[#EA580C]' : 'border-[#EFE4D6]'
                      }`}
                    >
                      <img src={bg.url} alt={bg.title} className="h-16 w-full object-cover" />
                      <div className="bg-black/65 py-1 text-center text-[10px] font-bold text-white">
                        {bg.title}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const res = createAndEnterRoom(
                    newTitle,
                    newTopic,
                    newCountry,
                    newBgIdx,
                    newSeatCount
                  );
                  if (res.ok) setShowCreateModal(false);
                }}
                className="mt-2 h-12 rounded-2xl bg-[#121212] text-sm font-extrabold text-white shadow-md"
              >
                إنشاء الغرفة والبدء الآن 🎙️
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PIN Entry Modal */}
      {pinTargetRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-[340px] rounded-3xl bg-white p-5 text-[#111111] shadow-2xl">
            <h3 className="mb-1 text-base font-extrabold">غرفة مقفلة برمز سري</h3>
            <p className="mb-3 text-xs text-[#7A7367]">أدخل رمز الغرفة ({pinTargetRoom.title})</p>
            <input
              type="password"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="****"
              className="mb-4 h-11 w-full rounded-xl border border-[#EFE4D6] bg-[#FFF8F1] px-3 text-center text-base font-bold tracking-widest outline-none focus:border-[#EA580C]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPinTargetRoom(null)}
                className="h-10 flex-1 rounded-xl border border-[#EFE4D6] text-xs font-bold text-[#7A7367]"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = enterRoom(pinTargetRoom.id, pinInput);
                  if (res.ok) setPinTargetRoom(null);
                }}
                className="h-10 flex-1 rounded-xl bg-[#121212] text-xs font-extrabold text-white"
              >
                دخول
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

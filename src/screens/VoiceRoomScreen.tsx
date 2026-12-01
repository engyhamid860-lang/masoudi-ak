import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronUp,
  Copy,
  Crown,
  Diamond,
  Gamepad2,
  Gift,
  Heart,
  Home,
  ImagePlus,
  LayoutGrid,
  Lock,
  Mail,
  Mic,
  MicOff,
  Power,
  Send,
  Settings,
  Shield,
  Smile,
  Trophy,
  User,
  UserPlus,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import { AnimatedGifBackground, roomGifUrlForIndex } from '../components/AnimatedGifBackground';
import {
  AnimatedCoinSvgIcon,
  AnimatedGameWheelIcon,
  AnimatedGiftSvgIcon,
  AnimatedMicSvgIcon,
} from '../components/AnimatedSadaIcons';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import {
  EntranceBannerOverlay,
  GiftBannerOverlay,
  GiftStageOverlay,
  VehicleEntranceStageOverlay,
} from '../components/EntranceAndGiftBanners';
import {
  CharmLevelCrestBadge,
  GenderPillBadge,
  Sada3DLevelProgressBar,
  WealthLevelCrestBadge,
} from '../components/Sada3DArtwork';
import { VipBadge } from '../components/VipBadge';
import {
  ROOM_GIF_BACKGROUNDS,
  coinsNeededForNextLevel,
  progressInCurrentLevel,
  resizeImageFileToDataUrl,
} from '../data/catalog';
import { useSada } from '../data/store';
import { MainTab, SubOverlay, type MicSeat, type UserProfile, type VoiceRoom } from '../types/sada';
import {
  AnimatedSeatEmojiBadge,
  GiftBoxModalSheet,
  MicEmojiPickerSheet,
  OnlineUsersModalSheet,
  RoomCupRankDialog,
  RoomExitOptionsDialog,
  RoomPkSetupDialog,
  RoomToolsGridSheet,
} from './VoiceRoomModals';

export const VoiceRoomScreen: React.FC = () => {
  const {
    userProfile,
    currentRoom,
    micSeats,
    messages,
    relations,
    otherRegisteredUsers,
    roomBans,
    giftLogs,
    followedRoomIds,
    roomAttendees,
    pendingMicInvite,
    roomCharismaByUser,
    audioState,
    entranceBanner,
    giftBanner,
    seatEmojiReactions,
    leaveCurrentRoom,
    minimizeRoom,
    toggleFollowRoom,
    reportRoom,
    hopOnMic,
    leaveSeat,
    toggleLocalMicMute,
    toggleSeatMute,
    toggleSeatLock,
    toggleMonitor,
    toggleSpeakerMute,
    sendRoomMessage,
    sendGiftInRoom,
    triggerSeatEmoji,
    toggleEntryAndGiftEffects,
    toggleMicSeatEffects,
    toggleHideRoomChatText,
    claimDailyCheckIn,
    playLuckyWheel,
    setActiveOverlay,
    setSelectedTab,
    followByCode,
    toggleFriendByCode,
    toggleBlockByCode,
    updateRoomBackground,
    updateRoomAvatar,
    updateRoomDetails,
    toggleShowMicTarget,
    lockOrUnlockAllMics,
    muteAllMics,
    sendMicInvite,
    respondToMicInvite,
    kickAndBanUserFromRoom,
    unbanUserFromRoom,
    clearRoomMessages,
    clearUserRoomCharisma,
    toggleSeatModerator,
    toggleSeatVipMode,
    startRoomPk,
    finishRoomPk,
    openUserProfileDetail,
    showSnackbar,
  } = useSada();

  const [chatFilterTab, setChatFilterTab] = useState<0 | 1 | 2>(0); // 0=الكل, 1=دردشة, 2=هدية
  const [isChatComposerOpen, setIsChatComposerOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');

  const [selectedSeatForOwnerMenu, setSelectedSeatForOwnerMenu] = useState<MicSeat | null>(null);
  const [selectedSeatForProfile, setSelectedSeatForProfile] = useState<MicSeat | null>(null);
  const [inviteToSeatIndex, setInviteToSeatIndex] = useState<number | null>(null);
  const [showGiftSheet, setShowGiftSheet] = useState(false);
  const [giftTargetSeatIndex, setGiftTargetSeatIndex] = useState<number | null>(null);
  const [showToolsSheet, setShowToolsSheet] = useState(false);
  const [showRoomSettingsScreen, setShowRoomSettingsScreen] = useState(false);
  const [showLuckyWheelSheet, setShowLuckyWheelSheet] = useState(false);
  const [showEmojiPickerSheet, setShowEmojiPickerSheet] = useState(false);
  const [showRoomRankDialog, setShowRoomRankDialog] = useState(false);
  const [showOnlineUsersSheet, setShowOnlineUsersSheet] = useState(false);
  const [showExitOptionsDialog, setShowExitOptionsDialog] = useState(false);
  const [showPkSetupDialog, setShowPkSetupDialog] = useState(false);

  // Lucky wheel state
  const [selectedBet, setSelectedBet] = useState(100);
  const [wheelAngle, setWheelAngle] = useState(0);

  // PK countdown timer
  const [pkRemaining, setPkRemaining] = useState(0);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const isRoomOwner = Boolean(currentRoom?.ownerId && currentRoom.ownerId === userProfile?.id);
  const isFollowingRoom = Boolean(currentRoom?.id && followedRoomIds.includes(currentRoom.id));
  const showMicTarget = currentRoom?.showMicTarget ?? true;
  const localUserSeat = micSeats.find(
    (s) => (s.occupantId != null && s.occupantId === userProfile?.id) || s.isLocalUser
  );

  // PK Timer ticker
  useEffect(() => {
    if (!currentRoom?.pkActive) {
      setPkRemaining(0);
      return;
    }
    const update = () => {
      const rem = Math.max(0, Math.floor((currentRoom.pkEndAt - Date.now()) / 1000));
      setPkRemaining(rem);
      if (rem <= 0) {
        finishRoomPk(false);
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [currentRoom?.pkActive, currentRoom?.pkEndAt, finishRoomPk]);

  const filteredMessages = useMemo(() => {
    if (chatFilterTab === 1) return messages.filter((m) => m.messageType === 'CHAT');
    if (chatFilterTab === 2) return messages.filter((m) => m.messageType === 'GIFT');
    return messages;
  }, [messages, chatFilterTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [filteredMessages.length]);

  const totalRoomRankCoins = useMemo(
    () => giftLogs.filter((g) => g.roomId === currentRoom?.id).reduce((s, g) => s + g.coinsSpent, 0),
    [giftLogs, currentRoom?.id]
  );

  const occupiedCount = Math.max(
    roomAttendees.length,
    currentRoom?.onlineCount ?? 0,
    micSeats.filter((s) => s.occupantId != null).length,
    1
  );

  const todayDate = useMemo(() => {
    const d = new Date();
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  if (!currentRoom || !userProfile) return null;

  const shareRoomText = async () => {
    const text = `انضم لغرفتي ${currentRoom.title} • ID:${currentRoom.id}`;
    try {
      await navigator.clipboard.writeText(text);
      showSnackbar('تم نسخ رابط ودعوة الغرفة ✓');
    } catch {
      showSnackbar(text);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0A0D18] text-white">
      <AnimatedGifBackground
        src={currentRoom.customBackgroundUri || roomGifUrlForIndex(currentRoom.backgroundIndex)}
        scrimAlpha={0.28}
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-2.5 pt-3 pb-1.5">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <div className="flex min-w-0 items-center gap-2 rounded-full border border-[#FFDF8E]/45 bg-[#141008]/65 py-1 pr-1.5 pl-2.5 backdrop-blur-xs">
            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#FFDF8E]/60 bg-[#231C0F]">
              {currentRoom.roomAvatarUri ? (
                <img
                  src={currentRoom.roomAvatarUri}
                  alt={currentRoom.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <AvatarWithFrame
                  name={currentRoom.hostName}
                  avatarIndex={currentRoom.hostAvatarIndex}
                  frameId={null}
                  avatarUri={currentRoom.hostAvatarUri}
                  size={30}
                />
              )}
            </div>

            <div className="min-w-0">
              <div className="truncate text-[11px] font-extrabold text-white">
                {currentRoom.title}
              </div>
              <div className="flex items-center gap-1 text-[9px] text-white/80">
                <span>ID:{currentRoom.id}</span>
                <span>{todayDate}</span>
                <Wifi className="h-2.5 w-2.5 text-[#10B981]" />
                <span className="text-[#10B981]">
                  {audioState.isLanBroadcastEnabled ? 'LAN' : '41ms'}
                </span>
              </div>
            </div>

            {currentRoom.ownerId !== userProfile.id && (
              <button
                type="button"
                onClick={() => toggleFollowRoom(currentRoom.id)}
                className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-extrabold ${
                  isFollowingRoom ? 'bg-[#10B981] text-white' : 'bg-white text-[#111111]'
                }`}
              >
                {isFollowingRoom ? 'متابَع ✓' : '+ متابعة'}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              isRoomOwner
                ? setShowRoomSettingsScreen(true)
                : setActiveOverlay(SubOverlay.SETTINGS)
            }
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/35 bg-[#121212] text-white"
            aria-label="إعدادات الغرفة"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              minimizeRoom();
              setSelectedTab(MainTab.CHAT);
              setActiveOverlay(SubOverlay.NONE);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-[#121212] text-white"
            aria-label="الرسائل"
          >
            <Mail className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowExitOptionsDialog(true)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-[#121212] text-white"
            aria-label="خيارات الخروج"
          >
            <Power className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Cup Rank & Online Count Pills */}
      <div className="relative z-10 flex items-center justify-between px-3 py-1">
        <button
          type="button"
          onClick={() => setShowRoomRankDialog(true)}
          className="flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-bold text-white"
        >
          <Trophy className="h-3.5 w-3.5 text-[#D99A1E]" />
          <span>{totalRoomRankCoins}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowOnlineUsersSheet(true)}
          className="flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-bold text-white"
        >
          <User className="h-3.5 w-3.5" />
          <span>{occupiedCount} متصل</span>
        </button>
      </div>

      {/* Top Entrance / Gift Banners */}
      <div className="relative z-20 space-y-1">
        <EntranceBannerOverlay event={entranceBanner} />
        <div className="flex justify-center">
          <GiftBannerOverlay event={giftBanner} />
        </div>
      </div>

      {/* Live PK Battle Score Bar */}
      {currentRoom.pkActive && (
        <TimedPkBattleBar
          title={currentRoom.pkTitle}
          leftLabel={currentRoom.pkLeftLabel}
          rightLabel={currentRoom.pkRightLabel}
          leftScore={currentRoom.pkLeftScore}
          rightScore={currentRoom.pkRightScore}
          remainingSeconds={pkRemaining}
          isRoomOwner={isRoomOwner}
          onEndEarly={() => finishRoomPk(true)}
        />
      )}

      {/* Mic Seats Grid (8 or 12 seats) */}
      <div className="relative z-10 grid grid-cols-4 gap-x-1.5 gap-y-2 px-2.5 py-2">
        {micSeats.map((seat) => {
          const isMine =
            (seat.occupantId != null && seat.occupantId === userProfile.id) || seat.isLocalUser;
          const activeEmoji =
            userProfile.showMicSeatEffects && seatEmojiReactions[seat.seatIndex]
              ? seatEmojiReactions[seat.seatIndex].emoji
              : null;
          const halfSeats = Math.floor(currentRoom.seatCount / 2);
          const pkSide = currentRoom.pkActive ? (seat.seatIndex < halfSeats ? 0 : 1) : null;
          const charisma = seat.occupantId ? roomCharismaByUser[seat.occupantId] ?? 0 : 0;

          return (
            <button
              type="button"
              key={seat.id}
              onClick={() => {
                if (isRoomOwner) {
                  setSelectedSeatForOwnerMenu(seat);
                } else if (!seat.occupantId) {
                  if (!seat.isLocked) void hopOnMic(seat.seatIndex);
                  else showSnackbar('هذا المقعد مقفل حالياً');
                } else {
                  setSelectedSeatForProfile(seat);
                }
              }}
              className="flex flex-col items-center gap-0.5 rounded-xl py-0.5 transition active:scale-95"
            >
              <div className="relative flex items-center justify-center">
                {seat.occupantId && seat.occupantName ? (
                  <>
                    <div
                      className={`rounded-full ${
                        pkSide === 0
                          ? 'ring-2 ring-[#0EA5E9]'
                          : pkSide === 1
                            ? 'ring-2 ring-[#E11D48]'
                            : ''
                      }`}
                    >
                      <AvatarWithFrame
                        name={seat.occupantName}
                        avatarIndex={seat.avatarIndex}
                        frameId={seat.frameId}
                        avatarUri={seat.avatarUri}
                        size={48}
                        voiceAmplitude={isMine && !seat.isMuted ? audioState.micAmplitude : 0}
                        isMuted={seat.isMuted}
                      />
                    </div>
                    {activeEmoji && <AnimatedSeatEmojiBadge emoji={activeEmoji} />}
                    {(seat.isHost || seat.isVipSeat) && (
                      <Crown className="absolute -top-0.5 left-0 z-20 h-3.5 w-3.5 text-[#D99A1E]" />
                    )}
                    {!seat.isHost && !seat.isVipSeat && seat.isModeratorSeat && (
                      <Shield className="absolute -top-0.5 left-0 z-20 h-3.5 w-3.5 text-[#0EA5E9]" />
                    )}
                    <span
                      className={`absolute right-0 bottom-0 z-20 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-white/60 ${
                        seat.isMuted ? 'bg-[#14182B]' : 'bg-[#10B981]'
                      }`}
                    >
                      {seat.isMuted ? (
                        <MicOff className="h-2.5 w-2.5 text-white" />
                      ) : (
                        <Mic className="h-2.5 w-2.5 text-white" />
                      )}
                    </span>
                  </>
                ) : (
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-full border bg-black/35 backdrop-blur-xs ${
                      pkSide === 0
                        ? 'border-[#0EA5E9]/70'
                        : pkSide === 1
                          ? 'border-[#E11D48]/70'
                          : seat.isLocked || seat.isVipSeat
                            ? 'border-[#D99A1E]/70'
                            : seat.isModeratorSeat
                              ? 'border-[#0EA5E9]/65'
                              : 'border-white/20'
                    }`}
                  >
                    {seat.isLocked ? (
                      <Lock className="h-4 w-4 text-[#D99A1E]" />
                    ) : seat.isVipSeat ? (
                      <Crown className="h-4 w-4 text-[#D99A1E]" />
                    ) : seat.isModeratorSeat ? (
                      <Shield className="h-4 w-4 text-[#0EA5E9]" />
                    ) : (
                      <Mic className="h-4.5 w-4.5 text-white/55" />
                    )}
                  </div>
                )}
              </div>

              <span className="max-w-[74px] truncate text-[10px] font-bold text-[#EADBC0]">
                {seat.occupantName ||
                  (seat.isLocked
                    ? 'مقفل'
                    : seat.isVipSeat
                      ? `VIP ${seat.seatIndex + 1}`
                      : `${seat.seatIndex + 1}`)}
              </span>

              {showMicTarget && seat.occupantId && (
                <span className="inline-flex items-center gap-0.5 rounded-full border border-[#D99A1E]/60 bg-[#241806]/75 px-1.5 py-0.5 text-[9px] font-bold text-white">
                  <Diamond
                    className={`h-2.5 w-2.5 ${
                      charisma > 0 ? 'text-[#FFDF8E]' : 'text-[#0EA5E9]'
                    }`}
                  />
                  <span>{charisma}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Chat Filter Tabs */}
      <div className="relative z-10 flex items-center justify-between px-3.5 py-1">
        <div className="flex items-center gap-4">
          {(['الكل', 'دردشة', 'هدية'] as const).map((label, idx) => (
            <button
              type="button"
              key={label}
              onClick={() => setChatFilterTab(idx as 0 | 1 | 2)}
              className={`border-b-2 pb-0.5 text-xs ${
                chatFilterTab === idx
                  ? 'border-white font-extrabold text-white'
                  : 'border-transparent text-white/65'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowToolsSheet(true)}
          className="rounded-full bg-white/20 px-3 py-0.5 text-white"
        >
          <ChevronUp className="h-4 w-4" />
        </button>
      </div>

      {/* Chat Messages Area + Side Mini Icons */}
      {!userProfile.hideRoomChatText ? (
        <div className="relative z-10 flex min-h-0 flex-1 gap-2 px-3 py-1">
          <div className="flex-1 space-y-2.5 overflow-y-auto rounded-2xl bg-black/25 p-2.5">
            {filteredMessages.map((msg) => {
              if (msg.messageType === 'SYSTEM') {
                return (
                  <p key={msg.id} className="text-xs font-medium text-[#34D399]">
                    {msg.content}
                  </p>
                );
              }
              if (msg.messageType === 'ENTRANCE') {
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-[#D99A1E]/60 bg-[#422006]/60 px-2.5 py-1.5 text-[11px] font-bold text-white"
                  >
                    {msg.content}
                  </div>
                );
              }
              if (msg.messageType === 'GIFT') {
                return (
                  <div
                    key={msg.id}
                    className="flex items-center gap-2 rounded-xl border border-[#E11D48]/60 bg-[#E11D48]/25 px-2.5 py-1.5 text-[11px] font-bold text-white"
                  >
                    <span className="text-base">{msg.giftEmoji || '🎁'}</span>
                    <span>
                      {msg.senderName}: {msg.content}
                    </span>
                  </div>
                );
              }
              return (
                <div key={msg.id} className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1">
                    <AvatarWithFrame
                      name={msg.senderName}
                      avatarIndex={msg.senderAvatarIndex}
                      frameId={null}
                      avatarUri={msg.senderAvatarUri}
                      size={18}
                    />
                    {msg.isSenderRoomOwner && (
                      <span className="flex h-4 w-4 items-center justify-center rounded bg-[#10B981]">
                        <Home className="h-2.5 w-2.5 text-white" />
                      </span>
                    )}
                    <span className="text-[11px] font-extrabold text-white">{msg.senderName}</span>
                    <VipBadge vipLevel={msg.senderVipLevel} compact />
                    <span className="rounded-full border border-[#34D399] bg-[#047857] px-1.5 py-0.2 text-[9px] font-bold text-white">
                      👑 {msg.senderWealthLevel}
                    </span>
                    <span className="rounded-full border border-[#FB7185] bg-[#9F1239] px-1.5 py-0.2 text-[9px] font-bold text-white">
                      💎 {msg.senderCharmLevel}
                    </span>
                  </div>
                  <div className="w-fit max-w-full rounded-xl border border-[#FFDF8E]/80 bg-gradient-to-r from-[#391F6B]/85 via-[#24114A]/85 to-[#391F6B]/85 px-3 py-1.5 text-xs font-medium text-white shadow-xs">
                    {msg.content}
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          <div className="flex flex-col items-center justify-end gap-2.5 pb-1">
            <button
              type="button"
              onClick={() => claimDailyCheckIn()}
              className="flex flex-col items-center gap-0.5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#0A081E]/60">
                <Calendar className="h-4 w-4 text-[#D99A1E]" />
              </span>
              <span className="text-[9px] font-bold text-white/90">مكافأة</span>
            </button>
            <button
              type="button"
              onClick={() => {
                minimizeRoom();
                setActiveOverlay(SubOverlay.WALLET);
              }}
              className="flex flex-col items-center gap-0.5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#0A081E]/60">
                <AnimatedCoinSvgIcon size={18} />
              </span>
              <span className="text-[9px] font-bold text-white/90">محفظة</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1" />
      )}

      {/* Stage Overlays */}
      <div className="pointer-events-none absolute inset-x-0 bottom-20 z-30 flex flex-col items-center gap-2">
        <GiftStageOverlay event={giftBanner} />
        <VehicleEntranceStageOverlay event={entranceBanner} />
      </div>

      {/* Bottom Dock or Chat Composer */}
      {isChatComposerOpen ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (chatInput.trim()) {
              sendRoomMessage(chatInput);
              setChatInput('');
            }
            setIsChatComposerOpen(false);
          }}
          className="relative z-20 flex items-center gap-2 border-t border-[#E6E2D8] bg-white px-3 py-2.5 text-[#111111]"
        >
          <button
            type="button"
            onClick={() => setIsChatComposerOpen(false)}
            className="text-[#7A7367]"
          >
            <X className="h-5 w-5" />
          </button>
          <input
            type="text"
            autoFocus
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="اكتب رسالتك في الغرفة..."
            className="h-10 flex-1 rounded-full border border-[#E6E2D8] bg-[#FFF8F1] px-4 text-xs outline-none focus:border-[#121212]"
          />
          <button
            type="submit"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#121212] text-white"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      ) : (
        <div className="relative z-20 flex items-center gap-2.5 px-3 py-2.5">
          <button
            type="button"
            onClick={() => {
              setGiftTargetSeatIndex(null);
              setShowGiftSheet(true);
            }}
            aria-label="هدايا"
            className="flex h-9 w-9 shrink-0 items-center justify-center transition active:scale-90 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.7))]"
          >
            <AnimatedGiftSvgIcon size={23} />
          </button>

          <button
            type="button"
            onClick={() => setShowLuckyWheelSheet(true)}
            aria-label="عجلة الحظ"
            className="flex h-8.5 w-8.5 shrink-0 items-center justify-center text-[#FFDF8E] transition active:scale-90 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.7))]"
          >
            <Gamepad2 className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setShowToolsSheet(true)}
            aria-label="أدوات الغرفة"
            className="flex h-8.5 w-8.5 shrink-0 items-center justify-center text-white transition active:scale-90 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.7))]"
          >
            <LayoutGrid className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={toggleSpeakerMute}
            aria-label="السماعة"
            className="flex h-8.5 w-8.5 shrink-0 items-center justify-center transition active:scale-90 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.7))]"
          >
            {audioState.isSpeakerMuted ? (
              <VolumeX className="h-5 w-5 text-[#F87171]" />
            ) : (
              <Volume2 className="h-5 w-5 text-white" />
            )}
          </button>

          {localUserSeat && (
            <>
              <button
                type="button"
                onClick={() => setShowEmojiPickerSheet(true)}
                aria-label="إيموجي"
                className="flex h-8.5 w-8.5 shrink-0 items-center justify-center text-white transition active:scale-90 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.7))]"
              >
                <Smile className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => void toggleLocalMicMute()}
                aria-label="الميكروفون"
                className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center transition active:scale-90 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.7))] ${
                  localUserSeat.isMuted ? 'opacity-85' : 'text-[#34D399]'
                }`}
              >
                <AnimatedMicSvgIcon isMuted={localUserSeat.isMuted} size={20} />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsChatComposerOpen(true)}
            className="flex h-9 flex-1 items-center justify-center rounded-full border border-white/30 text-xs font-extrabold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]"
          >
            ~Say hi
          </button>
        </div>
      )}

      {/* ==================== Modals & Sheets ==================== */}

      {showGiftSheet && (
        <GiftBoxModalSheet
          userProfile={userProfile}
          micSeats={micSeats}
          initialSeatIndex={giftTargetSeatIndex}
          onDismiss={() => setShowGiftSheet(false)}
          onOpenWallet={() => {
            minimizeRoom();
            setActiveOverlay(SubOverlay.WALLET);
          }}
          onSendGift={(gift, seatIdx, qty, all) => {
            sendGiftInRoom(gift, seatIdx, qty, all);
          }}
        />
      )}

      {showEmojiPickerSheet && (
        <MicEmojiPickerSheet
          onDismiss={() => setShowEmojiPickerSheet(false)}
          onSelectEmoji={(emoji) => triggerSeatEmoji(emoji)}
        />
      )}

      {showRoomRankDialog && (
        <RoomCupRankDialog
          room={currentRoom}
          giftLogs={giftLogs}
          onDismiss={() => setShowRoomRankDialog(false)}
        />
      )}

      {showExitOptionsDialog && (
        <RoomExitOptionsDialog
          onDismiss={() => setShowExitOptionsDialog(false)}
          onLeaveRoom={leaveCurrentRoom}
          onMinimizeRoom={minimizeRoom}
          onShareRoom={() => void shareRoomText()}
          onReportRoom={(reason) => reportRoom(currentRoom.id, reason)}
        />
      )}

      {showOnlineUsersSheet && (
        <OnlineUsersModalSheet
          userProfile={userProfile}
          micSeats={micSeats}
          roomAttendees={roomAttendees}
          onDismiss={() => setShowOnlineUsersSheet(false)}
          onSelectSeatProfile={(seat) => setSelectedSeatForProfile(seat)}
          onOpenUserProfile={(p) => {
            minimizeRoom();
            openUserProfileDetail(p);
          }}
        />
      )}

      {showToolsSheet && (
        <RoomToolsGridSheet
          room={currentRoom}
          showMicTarget={showMicTarget}
          showEntryAndGiftEffects={userProfile.showEntryAndGiftEffects}
          showMicSeatEffects={userProfile.showMicSeatEffects}
          hideRoomChatText={userProfile.hideRoomChatText}
          isMonitorEnabled={audioState.isMonitorEnabled}
          onDismiss={() => setShowToolsSheet(false)}
          onClaimDailyTask={() => claimDailyCheckIn()}
          onOpenLuckyWheel={() => setShowLuckyWheelSheet(true)}
          onOpenRoomRank={() => setShowRoomRankDialog(true)}
          onToggleMicTarget={() => toggleShowMicTarget(currentRoom.id)}
          onOpenRoomSettings={() =>
            isRoomOwner
              ? setShowRoomSettingsScreen(true)
              : setActiveOverlay(SubOverlay.SETTINGS)
          }
          onChangeBackground={(idx, customUri) => updateRoomBackground(currentRoom.id, idx, customUri)}
          onClearMessages={clearRoomMessages}
          onToggleEntryAndGiftEffects={toggleEntryAndGiftEffects}
          onToggleMicSeatEffects={toggleMicSeatEffects}
          onToggleHideRoomChatText={toggleHideRoomChatText}
          onToggleMusicMonitor={toggleMonitor}
          onOpenPkSetup={() => setShowPkSetupDialog(true)}
          onMinimizeRoom={minimizeRoom}
          onShareRoom={() => void shareRoomText()}
          onLeaveRoom={leaveCurrentRoom}
        />
      )}

      {showPkSetupDialog && (
        <RoomPkSetupDialog
          room={currentRoom}
          isRoomOwner={isRoomOwner}
          onDismiss={() => setShowPkSetupDialog(false)}
          onStartPk={(mins, title, left, right) => startRoomPk(mins, title, left, right)}
          onFinishPkEarly={() => finishRoomPk(true)}
        />
      )}

      {/* Lucky Wheel Sheet */}
      {showLuckyWheelSheet && (
        <div
          onClick={() => setShowLuckyWheelSheet(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[460px] flex-col items-center gap-3.5 rounded-t-3xl bg-white p-5 pb-7 text-[#111111] shadow-2xl"
          >
            <div className="flex w-full items-center justify-between">
              <h3 className="text-base font-black">عجلة الحظ الملكية 🎰</h3>
              <div className="flex items-center gap-1 text-sm font-extrabold">
                <AnimatedCoinSvgIcon size={18} />
                <span>{userProfile.coins}</span>
              </div>
            </div>

            <div className="w-full rounded-2xl border border-[#E6E2D8] bg-[#FFF8F1] p-3">
              <Sada3DLevelProgressBar
                kind="WEALTH"
                level={userProfile.wealthLevel}
                totalPoints={userProfile.totalCoinsSpent}
                progress={progressInCurrentLevel(userProfile.totalCoinsSpent)}
                remainingToNext={coinsNeededForNextLevel(userProfile.totalCoinsSpent)}
                compact
              />
            </div>

            <div
              className="transition-transform duration-700 ease-out"
              style={{ transform: `rotate(${wheelAngle}deg)` }}
            >
              <AnimatedGameWheelIcon size={102} />
            </div>

            <div className="grid w-full grid-cols-4 gap-2">
              {[50, 100, 250, 500].map((bet) => (
                <button
                  type="button"
                  key={bet}
                  onClick={() => setSelectedBet(bet)}
                  className={`rounded-xl border py-2 text-xs font-extrabold ${
                    selectedBet === bet
                      ? 'border-[#121212] bg-[#121212] text-white'
                      : 'border-[#E6E2D8] bg-[#FFF8F1] text-[#111111]'
                  }`}
                >
                  {bet} 🪙
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setWheelAngle((a) => a + 720);
                setTimeout(() => playLuckyWheel(selectedBet), 680);
              }}
              className="h-12 w-full rounded-2xl bg-[#121212] text-sm font-extrabold text-white shadow"
            >
              تدوير العجلة ({selectedBet} عملة)
            </button>
          </div>
        </div>
      )}

      {/* Owner Seat Menu */}
      {selectedSeatForOwnerMenu && (
        <OwnerSeatMenuModal
          seat={
            micSeats.find((s) => s.id === selectedSeatForOwnerMenu.id) ?? selectedSeatForOwnerMenu
          }
          userProfile={userProfile}
          onClose={() => setSelectedSeatForOwnerMenu(null)}
          onHopOnMic={(idx) => void hopOnMic(idx)}
          onLeaveMic={(idx) => leaveSeat(idx)}
          onToggleSeatMute={toggleSeatMute}
          onToggleSeatLock={toggleSeatLock}
          onInviteToSeat={(idx) => setInviteToSeatIndex(idx)}
          onToggleMod={toggleSeatModerator}
          onToggleVip={toggleSeatVipMode}
          onClearCharisma={clearUserRoomCharisma}
          onViewProfile={(s) => setSelectedSeatForProfile(s)}
          onKickUser={kickAndBanUserFromRoom}
        />
      )}

      {/* Seat Profile Popup Sheet */}
      {selectedSeatForProfile && selectedSeatForProfile.occupantId && (
        <SeatProfilePopupSheet
          seat={
            micSeats.find((s) => s.id === selectedSeatForProfile.id) ?? selectedSeatForProfile
          }
          userProfile={userProfile}
          relations={relations}
          otherUsers={otherRegisteredUsers}
          roomAttendees={roomAttendees}
          charisma={roomCharismaByUser[selectedSeatForProfile.occupantId] ?? 0}
          onClose={() => setSelectedSeatForProfile(null)}
          onCopyCode={async (code) => {
            try {
              await navigator.clipboard.writeText(code);
              showSnackbar(`تم نسخ ID: ${code}`);
            } catch {
              showSnackbar(code);
            }
          }}
          onOpenFullProfile={(p) => {
            minimizeRoom();
            openUserProfileDetail(p);
          }}
          onFollow={followByCode}
          onToggleFriend={toggleFriendByCode}
          onBlock={toggleBlockByCode}
          onSendGift={(seatIdx) => {
            setGiftTargetSeatIndex(seatIdx);
            setShowGiftSheet(true);
          }}
          onToggleMute={toggleSeatMute}
          onLeaveMic={leaveSeat}
        />
      )}

      {/* Invite Attendee to Mic Sheet */}
      {inviteToSeatIndex !== null && (
        <div
          onClick={() => setInviteToSeatIndex(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-t-3xl bg-white p-5 pb-7 text-[#111111] shadow-2xl"
          >
            <h3 className="mb-3 text-sm font-extrabold">
              دعوة شخص من الغرفة للمايك {inviteToSeatIndex + 1}
            </h3>
            {roomAttendees.filter(
              (a) => a.id !== userProfile.id && !roomBans.some((b) => b.userId === a.id)
            ).length === 0 ? (
              <div className="rounded-2xl border border-[#E6E2D8] bg-[#FFF8F1] p-4 text-center text-xs text-[#7A7367]">
                لا يوجد أشخاص آخرون داخل الغرفة حالياً لدعوتهم إلى المايك.
              </div>
            ) : (
              <div className="max-h-60 space-y-2 overflow-y-auto">
                {roomAttendees
                  .filter(
                    (a) => a.id !== userProfile.id && !roomBans.some((b) => b.userId === a.id)
                  )
                  .map((att) => (
                    <button
                      type="button"
                      key={att.id}
                      onClick={() => {
                        sendMicInvite(att.id, inviteToSeatIndex);
                        setInviteToSeatIndex(null);
                      }}
                      className="flex w-full items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3 text-right"
                    >
                      <div className="flex items-center gap-2.5">
                        <AvatarWithFrame
                          name={att.displayName}
                          avatarIndex={att.avatarIndex}
                          frameId={att.equippedFrameId}
                          avatarUri={att.avatarUri}
                          size={38}
                        />
                        <div>
                          <div className="text-xs font-extrabold">{att.displayName}</div>
                          <div className="text-[10px] text-[#7A7367]">ID: {att.userCode}</div>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#121212] px-3 py-1 text-[10px] font-bold text-white">
                        دعوة للمايك
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Incoming Mic Invitation Dialog */}
      {pendingMicInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-[350px] rounded-3xl bg-white p-5 text-center text-[#111111] shadow-2xl">
            <Mic className="mx-auto mb-2 h-8 w-8 text-[#121212]" />
            <h3 className="text-sm font-black">دعوة للصعود إلى المايك</h3>
            <p className="mt-1.5 text-xs text-[#4A443B]">
              يدعوك {pendingMicInvite.fromName} للصعود إلى المايك رقم {pendingMicInvite.seatIndex + 1} الآن.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => void respondToMicInvite(false)}
                className="h-10 flex-1 rounded-xl border border-[#E6E2D8] text-xs font-bold text-[#7A7367]"
              >
                رفض
              </button>
              <button
                type="button"
                onClick={() => void respondToMicInvite(true)}
                className="h-10 flex-1 rounded-xl bg-[#121212] text-xs font-extrabold text-white"
              >
                قبول وصعود
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Room Settings Dialog (Owner) */}
      {showRoomSettingsScreen && (
        <RoomSettingsFullDialog
          room={currentRoom}
          userProfile={userProfile}
          micSeats={micSeats}
          roomAttendees={roomAttendees}
          roomBans={roomBans}
          showMicTarget={showMicTarget}
          onDismiss={() => setShowRoomSettingsScreen(false)}
          onUpdateRoomAvatar={(dataUrl) => updateRoomAvatar(currentRoom.id, dataUrl)}
          onSaveSettings={(title, topic, seats, pin, allowPk) => {
            updateRoomDetails(currentRoom.id, title, topic, seats, pin, allowPk);
            setShowRoomSettingsScreen(false);
          }}
          onChangeBackground={(idx, customUri) => updateRoomBackground(currentRoom.id, idx, customUri)}
          onToggleMicTargetDisplay={() => toggleShowMicTarget(currentRoom.id)}
          onLockOrUnlockAllMics={lockOrUnlockAllMics}
          onMuteAllMics={muteAllMics}
          onSendMicInvite={(uid, seatIdx) => sendMicInvite(uid, seatIdx)}
          onLeaveMic={leaveSeat}
          onKickUser={kickAndBanUserFromRoom}
          onUnbanUser={unbanUserFromRoom}
          onClearMessages={clearRoomMessages}
        />
      )}
    </div>
  );
};

// ==================== Sub-Components ====================

const TimedPkBattleBar: React.FC<{
  title: string;
  leftLabel: string;
  rightLabel: string;
  leftScore: number;
  rightScore: number;
  remainingSeconds: number;
  isRoomOwner: boolean;
  onEndEarly: () => void;
}> = ({
  title,
  leftLabel,
  rightLabel,
  leftScore,
  rightScore,
  remainingSeconds,
  isRoomOwner,
  onEndEarly,
}) => {
  const total = Math.max(1, leftScore + rightScore);
  const leftPct =
    leftScore === 0 && rightScore === 0
      ? 50
      : Math.max(12, Math.min(88, Math.round((leftScore / total) * 100)));
  const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const secs = String(remainingSeconds % 60).padStart(2, '0');

  return (
    <div className="relative z-10 mx-3 my-1 rounded-2xl border border-[#D99A1E]/45 bg-[#141126]/80 px-3 py-1.5 backdrop-blur-xs">
      <div className="mb-1 flex items-center justify-between text-[10px] font-extrabold">
        <span className="text-[#60A5FA]">
          {leftLabel}: {leftScore}
        </span>
        <div className="flex items-center gap-1.5 rounded-full border border-[#FFDF8E]/60 bg-[#28193B] px-2.5 py-0.5 text-white">
          <span>
            ⚔️ {title} • {mins}:{secs}
          </span>
          {isRoomOwner && (
            <button
              type="button"
              onClick={onEndEarly}
              className="rounded-full bg-[#DC2626]/70 px-1.5 py-0.2 text-[9px] text-[#FCA5A5]"
            >
              إنهاء
            </button>
          )}
        </div>
        <span className="text-[#F472B6]">
          {rightLabel}: {rightScore}
        </span>
      </div>
      <div className="flex h-2 w-full overflow-hidden rounded-full">
        <div
          className="h-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8] transition-all duration-300"
          style={{ width: `${leftPct}%` }}
        />
        <div
          className="h-full bg-gradient-to-r from-[#EC4899] to-[#DC2626] transition-all duration-300"
          style={{ width: `${100 - leftPct}%` }}
        />
      </div>
    </div>
  );
};

const OwnerSeatMenuModal: React.FC<{
  seat: MicSeat;
  userProfile: NonNullable<ReturnType<typeof useSada>['userProfile']>;
  onClose: () => void;
  onHopOnMic: (idx: number) => void;
  onLeaveMic: (idx: number) => void;
  onToggleSeatMute: (idx: number) => void;
  onToggleSeatLock: (idx: number) => void;
  onInviteToSeat: (idx: number) => void;
  onToggleMod: (idx: number) => void;
  onToggleVip: (idx: number) => void;
  onClearCharisma: (uid: string, name: string) => void;
  onViewProfile: (seat: MicSeat) => void;
  onKickUser: (uid: string, name: string, code: string) => void;
}> = ({
  seat,
  userProfile,
  onClose,
  onHopOnMic,
  onLeaveMic,
  onToggleSeatMute,
  onToggleSeatLock,
  onInviteToSeat,
  onToggleMod,
  onToggleVip,
  onClearCharisma,
  onViewProfile,
  onKickUser,
}) => {
  const isSelfOnSeat = seat.occupantId === userProfile.id || seat.isLocalUser;
  const isOccupiedByOther = seat.occupantId != null && !isSelfOnSeat;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[340px] divide-y divide-[#F1E6CA] rounded-3xl bg-white px-4 py-2 text-center text-[#111111] shadow-2xl"
      >
        <button
          type="button"
          onClick={() => {
            if (isSelfOnSeat || isOccupiedByOther) onLeaveMic(seat.seatIndex);
            else onHopOnMic(seat.seatIndex);
            onClose();
          }}
          className="w-full py-3 text-sm font-bold"
        >
          {isSelfOnSeat ? 'النزول من المايك' : isOccupiedByOther ? 'إنزال من المايك' : 'خذ المقعد'}
        </button>
        <button
          type="button"
          onClick={() => {
            onToggleSeatMute(seat.seatIndex);
            onClose();
          }}
          className="w-full py-3 text-sm font-bold"
        >
          {seat.isMuted ? 'فك كتم الميكروفون' : 'كتم الميكروفون'}
        </button>
        <button
          type="button"
          onClick={() => {
            onToggleSeatLock(seat.seatIndex);
            onClose();
          }}
          className="w-full py-3 text-sm font-bold"
        >
          {seat.isLocked ? 'فتح المقعد' : 'قفل المقعد'}
        </button>
        <button
          type="button"
          onClick={() => {
            onInviteToSeat(seat.seatIndex);
            onClose();
          }}
          className="w-full py-3 text-sm font-bold"
        >
          دعوة للمايك
        </button>
        <button
          type="button"
          onClick={() => {
            onToggleMod(seat.seatIndex);
            onClose();
          }}
          className="w-full py-3 text-sm font-bold"
        >
          {seat.isModeratorSeat ? 'إلغاء مقعد مشرف ✓' : 'تعيين كمقعد مشرف'}
        </button>
        <button
          type="button"
          onClick={() => {
            onToggleVip(seat.seatIndex);
            onClose();
          }}
          className="w-full py-3 text-sm font-bold"
        >
          {seat.isVipSeat ? 'إلغاء مقعد VIP ✓' : 'ضبط مقعد VIP'}
        </button>
        {seat.occupantId && (
          <>
            <button
              type="button"
              onClick={() => {
                onClearCharisma(seat.occupantId!, seat.occupantName || '');
                onClose();
              }}
              className="w-full py-3 text-sm font-bold text-[#D99A1E]"
            >
              حذف الكاريزما 💎
            </button>
            <div className="flex gap-2 py-3">
              <button
                type="button"
                onClick={() => {
                  onViewProfile(seat);
                  onClose();
                }}
                className="h-10 flex-1 rounded-xl border border-[#E6E2D8] text-xs font-extrabold"
              >
                عرض الحساب
              </button>
              {isOccupiedByOther && (
                <button
                  type="button"
                  onClick={() => {
                    onKickUser(
                      seat.occupantId!,
                      seat.occupantName || '',
                      seat.occupantCode || seat.occupantId!
                    );
                    onClose();
                  }}
                  className="h-10 flex-1 rounded-xl bg-[#DC2626] text-xs font-extrabold text-white"
                >
                  طرد من الغرفة
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const SeatProfilePopupSheet: React.FC<{
  seat: MicSeat;
  userProfile: NonNullable<ReturnType<typeof useSada>['userProfile']>;
  relations: ReturnType<typeof useSada>['relations'];
  otherUsers: ReturnType<typeof useSada>['otherRegisteredUsers'];
  roomAttendees: ReturnType<typeof useSada>['roomAttendees'];
  charisma: number;
  onClose: () => void;
  onCopyCode: (code: string) => void;
  onOpenFullProfile: (p: NonNullable<ReturnType<typeof useSada>['userProfile']>) => void;
  onFollow: (code: string) => void;
  onToggleFriend: (code: string) => void;
  onBlock: (code: string) => void;
  onSendGift: (seatIdx: number) => void;
  onToggleMute: (seatIdx: number) => void;
  onLeaveMic: (seatIdx: number) => void;
}> = ({
  seat,
  userProfile,
  relations,
  otherUsers,
  roomAttendees,
  charisma,
  onClose,
  onCopyCode,
  onOpenFullProfile,
  onFollow,
  onToggleFriend,
  onBlock,
  onSendGift,
  onToggleMute,
  onLeaveMic,
}) => {
  const isSelfSeat = seat.occupantId === userProfile.id || seat.isLocalUser;
  const targetCode = seat.occupantCode || seat.occupantId || '';
  const targetProfile =
    roomAttendees.find((u) => u.id === seat.occupantId) ??
    otherUsers.find((u) => u.id === seat.occupantId) ??
    (seat.occupantId === userProfile.id ? userProfile : null);
  const rel = relations.find((r) => r.targetId === seat.occupantId);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] space-y-3 rounded-t-3xl bg-white p-5 pb-7 text-[#111111] shadow-2xl"
      >
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#E6E2D8] bg-[#FFF8F1] p-4">
          <AvatarWithFrame
            name={seat.occupantName || 'M'}
            avatarIndex={seat.avatarIndex}
            frameId={seat.frameId}
            avatarUri={seat.avatarUri}
            size={70}
          />
          <div className="flex items-center gap-1.5">
            <span className="text-base font-black">{seat.occupantName}</span>
            <VipBadge vipLevel={seat.vipLevel} compact />
          </div>
          <div className="flex items-center gap-1.5">
            <GenderPillBadge gender={targetProfile?.gender || 'M'} />
            <WealthLevelCrestBadge level={targetProfile?.wealthLevel || 1} />
            <CharmLevelCrestBadge level={targetProfile?.charmLevel || 1} />
          </div>
          <button
            type="button"
            onClick={() => onCopyCode(targetCode)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E6E2D8] bg-white px-3 py-1 text-xs font-bold"
          >
            <span>ID: {targetCode}</span>
            <Copy className="h-3 w-3 text-[#7A7367]" />
          </button>
          <div className="grid w-full grid-cols-3 gap-2 pt-2 text-center">
            <div className="rounded-xl border border-[#E6E2D8] bg-white py-1.5">
              <div className="text-xs font-black">#{seat.seatIndex + 1}</div>
              <div className="text-[10px] text-[#7A7367]">المايك</div>
            </div>
            <div className="rounded-xl border border-[#E6E2D8] bg-white py-1.5">
              <div className="text-xs font-black">{charisma} 💎</div>
              <div className="text-[10px] text-[#7A7367]">الكاريزما</div>
            </div>
            <div className="rounded-xl border border-[#E6E2D8] bg-white py-1.5">
              <div className="text-xs font-black">Lv.{seat.vipLevel}</div>
              <div className="text-[10px] text-[#7A7367]">VIP</div>
            </div>
          </div>
        </div>

        {targetProfile && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenFullProfile(targetProfile);
            }}
            className="flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-[#121212] text-xs font-extrabold"
          >
            <User className="h-4 w-4" />
            <span>عرض الملف الشخصي</span>
          </button>
        )}

        {!isSelfSeat ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onFollow(targetCode)}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-2xl text-xs font-extrabold ${
                  rel?.isFollowing ? 'bg-[#FFF8F1] text-[#111111]' : 'bg-[#121212] text-white'
                }`}
              >
                <Heart className="h-4 w-4" />
                <span>{rel?.isFollowing ? 'متابَع ✓' : 'متابعة'}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleFriend(targetCode)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-[#E6E2D8] text-xs font-extrabold"
              >
                <UserPlus className="h-4 w-4" />
                <span>{rel?.isFriend ? 'صديق ✓' : 'إضافة صديق'}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSendGift(seat.seatIndex);
                }}
                className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#E11D48] text-xs font-extrabold text-white"
              >
                <Gift className="h-4 w-4" />
                <span>إرسال هدية</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onBlock(targetCode);
                  onClose();
                }}
                className="h-11 rounded-2xl border border-[#DC2626]/30 text-xs font-extrabold text-[#DC2626]"
              >
                {rel?.isBlocked ? 'فك الحظر' : 'حظر'}
              </button>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onToggleMute(seat.seatIndex);
                onClose();
              }}
              className="h-11 rounded-2xl border border-[#E6E2D8] text-xs font-extrabold"
            >
              {seat.isMuted ? 'فك الكتم' : 'كتم المايك'}
            </button>
            <button
              type="button"
              onClick={() => {
                onLeaveMic(seat.seatIndex);
                onClose();
              }}
              className="h-11 rounded-2xl border border-[#E6E2D8] text-xs font-extrabold"
            >
              نزول من المايك
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const RoomSettingsFullDialog: React.FC<{
  room: VoiceRoom;
  userProfile: NonNullable<ReturnType<typeof useSada>['userProfile']>;
  micSeats: MicSeat[];
  roomAttendees: UserProfile[];
  roomBans: ReturnType<typeof useSada>['roomBans'];
  showMicTarget: boolean;
  onDismiss: () => void;
  onUpdateRoomAvatar: (dataUrl: string) => void;
  onSaveSettings: (
    title: string,
    topic: string,
    seatCount: number,
    pinCode: string | null,
    allowPkInvite: boolean
  ) => void;
  onChangeBackground: (idx: number, customUri?: string | null) => void;
  onToggleMicTargetDisplay: () => void;
  onLockOrUnlockAllMics: (lock: boolean) => void;
  onMuteAllMics: (mute: boolean) => void;
  onSendMicInvite: (uid: string, seatIdx: number | null) => void;
  onLeaveMic: (seatIdx: number) => void;
  onKickUser: (uid: string, name: string, code: string) => void;
  onUnbanUser: (uid: string) => void;
  onClearMessages: () => void;
}> = ({
  room,
  userProfile,
  micSeats,
  roomAttendees,
  roomBans,
  showMicTarget,
  onDismiss,
  onUpdateRoomAvatar,
  onSaveSettings,
  onChangeBackground,
  onToggleMicTargetDisplay,
  onLockOrUnlockAllMics,
  onMuteAllMics,
  onSendMicInvite,
  onLeaveMic,
  onKickUser,
  onUnbanUser,
  onClearMessages,
}) => {
  const [title, setTitle] = useState(room.title);
  const [topic, setTopic] = useState(room.topic);
  const [pin, setPin] = useState(room.pinCode || '');
  const [seats, setSeats] = useState(room.seatCount);
  const [allowPk, setAllowPk] = useState(room.allowPkInvite);
  const [subPanel, setSubPanel] = useState<'NONE' | 'SEATS' | 'MODS' | 'BANS'>('NONE');
  const fileRef = useRef<HTMLInputElement | null>(null);
  const bgFileRef = useRef<HTMLInputElement | null>(null);

  const handleRoomPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await resizeImageFileToDataUrl(file, 480);
    onUpdateRoomAvatar(dataUrl);
  };

  const handleRoomCustomBg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await resizeImageFileToDataUrl(file, 960);
    onChangeBackground(room.backgroundIndex, dataUrl);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#FFF8F1] text-[#111111]">
      <div className="flex items-center justify-between bg-gradient-to-l from-[#C28215] to-[#E6B54A] px-4 py-3">
        <button
          type="button"
          onClick={onDismiss}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121212] text-white"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <h2 className="text-base font-black">الإعدادات</h2>
        <div className="w-9" />
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {/* Room Avatar Picker */}
        <div className="flex justify-center">
          <input
            ref={fileRef}
            type="file"
            accept="image/*,image/gif,.gif"
            onChange={(e) => void handleRoomPhoto(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="relative flex h-22 w-22 items-center justify-center overflow-hidden rounded-2xl border border-[#E6E2D8] bg-white shadow"
          >
            {room.roomAvatarUri ? (
              <img src={room.roomAvatarUri} alt={room.title} className="h-full w-full object-cover" />
            ) : (
              <AvatarWithFrame
                name={room.hostName}
                avatarIndex={room.hostAvatarIndex}
                frameId={null}
                avatarUri={room.hostAvatarUri}
                size={80}
              />
            )}
            <span className="absolute bottom-1 left-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#121212] text-white">
              <Camera className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>

        <div className="space-y-2.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="اسم الغرفة"
            className="h-11 w-full rounded-xl border border-[#E6E2D8] bg-white px-3.5 text-sm outline-none"
          />
          <textarea
            rows={2}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="وصف / ترحيب الغرفة"
            className="w-full rounded-xl border border-[#E6E2D8] bg-white p-3 text-sm outline-none"
          />
          <input
            type="text"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="رمز الغرفة السري (اتركه فارغاً للعامة)"
            className="h-11 w-full rounded-xl border border-[#E6E2D8] bg-white px-3.5 text-sm outline-none"
          />
        </div>

        <div className="divide-y divide-[#E6E2D8] rounded-2xl border border-[#E6E2D8] bg-white">
          <button
            type="button"
            onClick={() => setSubPanel('SEATS')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-xs font-bold"
          >
            <span>عدد مقاعد الميكروفون والخلفية ({seats} مقاعد)</span>
            <ChevronLeft className="h-4 w-4 text-[#7A7367]" />
          </button>
          <button
            type="button"
            onClick={() => setSubPanel('MODS')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-xs font-bold"
          >
            <span>قائمة المشرفين ودعوة المايك</span>
            <ChevronLeft className="h-4 w-4 text-[#7A7367]" />
          </button>
          <button
            type="button"
            onClick={() => setSubPanel('BANS')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-xs font-bold"
          >
            <span>قائمة المحظورين ({roomBans.length})</span>
            <ChevronLeft className="h-4 w-4 text-[#7A7367]" />
          </button>
          <div className="flex items-center justify-between px-4 py-3.5 text-xs font-bold">
            <span>تفعيل كاريزما المايك</span>
            <input
              type="checkbox"
              checked={showMicTarget}
              onChange={onToggleMicTargetDisplay}
              className="h-4 w-4 accent-[#121212]"
            />
          </div>
          <div className="flex items-center justify-between px-4 py-3.5 text-xs font-bold">
            <span>قبول دعوة المواجهة PK</span>
            <input
              type="checkbox"
              checked={allowPk}
              onChange={(e) => setAllowPk(e.target.checked)}
              className="h-4 w-4 accent-[#121212]"
            />
          </div>
        </div>
      </div>

      <div className="p-4">
        <button
          type="button"
          onClick={() => onSaveSettings(title, topic, seats, pin || null, allowPk)}
          className="h-12 w-full rounded-full bg-[#121212] text-sm font-extrabold text-white shadow"
        >
          موافق
        </button>
      </div>

      {subPanel !== 'NONE' && (
        <div
          onClick={() => setSubPanel('NONE')}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[75vh] w-full max-w-[460px] space-y-3 overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl"
          >
            {subPanel === 'SEATS' && (
              <>
                <h3 className="text-sm font-extrabold">تصميم الغرفة والخلفيات</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[8, 12].map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setSeats(c)}
                      className={`rounded-xl border py-2 text-xs font-bold ${
                        seats === c ? 'border-[#121212] bg-[#121212] text-white' : 'border-[#E6E2D8]'
                      }`}
                    >
                      {c} مقاعد
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#111111]">خلفية الغرفة (GIF أو صورة)</span>
                  <input
                    ref={bgFileRef}
                    type="file"
                    accept="image/*,image/gif,.gif"
                    onChange={(e) => void handleRoomCustomBg(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => bgFileRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-full bg-[#121212] px-3 py-1 text-[11px] font-extrabold text-[#FFDF8E]"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>رفع صورة / GIF</span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {ROOM_GIF_BACKGROUNDS.map((bg) => (
                    <button
                      type="button"
                      key={bg.index}
                      onClick={() => onChangeBackground(bg.index, null)}
                      className={`relative overflow-hidden rounded-xl border-2 text-center ${
                        !room.customBackgroundUri && room.backgroundIndex === bg.index
                          ? 'border-[#EA580C]'
                          : 'border-[#E6E2D8]'
                      }`}
                    >
                      <img src={bg.url} alt={bg.title} className="h-14 w-full object-cover" />
                      <div className="bg-black/65 py-0.5 text-[10px] font-bold text-white">
                        {bg.title}
                      </div>
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onLockOrUnlockAllMics(true)}
                    className="h-10 rounded-xl bg-[#121212] text-xs font-bold text-white"
                  >
                    قفل الكل
                  </button>
                  <button
                    type="button"
                    onClick={() => onLockOrUnlockAllMics(false)}
                    className="h-10 rounded-xl bg-[#10B981]/15 text-xs font-bold text-[#047857]"
                  >
                    فتح الكل
                  </button>
                </div>
                <button
                  type="button"
                  onClick={onClearMessages}
                  className="h-10 w-full rounded-xl border border-[#E6E2D8] text-xs font-bold"
                >
                  مسح سجل الدردشة
                </button>
              </>
            )}

            {subPanel === 'MODS' && (
              <>
                <h3 className="text-sm font-extrabold">إدارة المايكات والأعضاء</h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onMuteAllMics(true)}
                    className="h-10 rounded-xl border border-[#E6E2D8] text-xs font-bold"
                  >
                    كتم الجميع
                  </button>
                  <button
                    type="button"
                    onClick={() => onMuteAllMics(false)}
                    className="h-10 rounded-xl border border-[#E6E2D8] text-xs font-bold"
                  >
                    فك كتم الجميع
                  </button>
                </div>
                {roomAttendees
                  .filter((a) => a.id !== userProfile.id)
                  .map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between rounded-xl border border-[#E6E2D8] p-2.5 text-xs"
                    >
                      <span className="font-bold">
                        {att.displayName} (ID:{att.userCode})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onSendMicInvite(att.id, null);
                          setSubPanel('NONE');
                        }}
                        className="rounded-full bg-[#121212] px-3 py-1 text-[10px] font-bold text-white"
                      >
                        دعوة للمايك
                      </button>
                    </div>
                  ))}
                {micSeats
                  .filter((s) => s.occupantId != null && !s.isHost)
                  .map((sp) => (
                    <div
                      key={sp.id}
                      className="flex items-center justify-between rounded-xl border border-[#E6E2D8] p-2.5 text-xs"
                    >
                      <span className="font-bold">
                        #{sp.seatIndex + 1} {sp.occupantName}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLeaveMic(sp.seatIndex)}
                          className="rounded-lg border border-[#E6E2D8] px-2.5 py-1 text-[10px] font-bold"
                        >
                          تنزيل
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onKickUser(
                              sp.occupantId!,
                              sp.occupantName || '',
                              sp.occupantCode || sp.occupantId!
                            )
                          }
                          className="rounded-lg bg-[#DC2626] px-2.5 py-1 text-[10px] font-bold text-white"
                        >
                          طرد
                        </button>
                      </div>
                    </div>
                  ))}
              </>
            )}

            {subPanel === 'BANS' && (
              <>
                <h3 className="text-sm font-extrabold">قائمة المحظورين ({roomBans.length})</h3>
                {roomBans.length === 0 ? (
                  <p className="text-xs text-[#7A7367]">لا يوجد أعضاء محظورين حالياً</p>
                ) : (
                  roomBans.map((ban) => (
                    <div
                      key={ban.id}
                      className="flex items-center justify-between rounded-xl border border-[#E6E2D8] p-2.5 text-xs"
                    >
                      <span className="font-bold">
                        {ban.userName} ({ban.userCode})
                      </span>
                      <button
                        type="button"
                        onClick={() => onUnbanUser(ban.userId)}
                        className="rounded-lg border border-[#E6E2D8] px-3 py-1 text-[11px] font-bold"
                      >
                        إلغاء الحظر
                      </button>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

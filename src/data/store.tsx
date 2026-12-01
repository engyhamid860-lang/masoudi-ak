import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { voiceAudioEngine, type VoiceAudioSnapshot } from '../audio/voiceAudioEngine';
import type {
  Agency,
  AgencyMember,
  CloseFriendRequest,
  CpRequest,
  DbSnapshot,
  DirectMessage,
  EntranceBannerEvent,
  Family,
  FamilyMember,
  GiftBannerEvent,
  GiftCatalogItem,
  GiftLog,
  MainTab,
  MicInvite,
  MicSeat,
  OwnedStoreItem,
  RegisteredAccount,
  RoomBan,
  RoomMessage,
  StoreItem,
  SubOverlay,
  UserProfile,
  UserRelation,
  VoiceRoom,
  WalletTransaction,
} from '../types/sada';
import {
  COIN_PACKAGES,
  SEEDED_STORE_ITEMS,
  VIP_TIERS,
  calculateCpLevelFromXp,
  calculateLevelFromTotalCoins,
  sha256Hex,
  startOfDayMillis,
  vipDiscountForLevel,
} from './catalog';

const STORAGE_KEY = 'masoudi_db_v1';
const CHANNEL_NAME = 'masoudi_sync';

function makeId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function generateUniqueUserCode(existingCodes: Set<string>): string {
  for (let i = 0; i < 60; i++) {
    const code = String(1000000 + Math.floor(Math.random() * 9000000));
    if (!existingCodes.has(code)) return code;
  }
  return String(Date.now()).slice(-7);
}

function generateRoomId(existingIds: Set<string>): string {
  for (let i = 0; i < 60; i++) {
    const id = String(10000 + Math.floor(Math.random() * 90000));
    if (!existingIds.has(id)) return id;
  }
  return String(Date.now()).slice(-5);
}

function createEmptyDb(): DbSnapshot {
  return {
    accounts: [],
    profiles: [],
    rooms: [],
    micSeats: [],
    messages: [],
    storeItems: [...SEEDED_STORE_ITEMS],
    ownedItems: [],
    transactions: [],
    agencies: [],
    agencyMembers: [],
    relations: [],
    roomBans: [],
    roomReports: [],
    directMessages: [],
    giftLogs: [],
    followedRooms: [],
    roomPresences: [],
    micInvites: [],
    roomUserCharisma: [],
    families: [],
    familyMembers: [],
    cpRequests: [],
    closeFriendRequests: [],
    micSessionLogs: [],
    activeAccountId: null,
  };
}

function loadInitialDb(): DbSnapshot {
  if (typeof window === 'undefined') return createEmptyDb();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createEmptyDb();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<DbSnapshot>;
    const base = createEmptyDb();
    const merged: DbSnapshot = {
      ...base,
      ...parsed,
      storeItems: [...SEEDED_STORE_ITEMS],
      // Clean stale active presence / local mic seats on app boot just like SadaDatabase.kt
      roomPresences: [],
      micSeats: (parsed.micSeats ?? []).map((s) =>
        s.isLocalUser
          ? {
              ...s,
              occupantId: null,
              occupantCode: null,
              occupantName: null,
              avatarIndex: 0,
              avatarUri: null,
              frameId: null,
              vipLevel: 0,
              isHost: false,
              isMuted: false,
              isLocalUser: false,
            }
          : s
      ),
    };
    return merged;
  } catch {
    return createEmptyDb();
  }
}

export interface ActionResult<T = unknown> {
  ok: boolean;
  message?: string;
  data?: T;
}

export interface SadaContextValue {
  db: DbSnapshot;
  isAuthReady: boolean;
  loggedInAccount: RegisteredAccount | null;
  userProfile: UserProfile | null;
  otherRegisteredUsers: UserProfile[];
  registeredAccounts: RegisteredAccount[];
  allUsers: UserProfile[];
  rooms: VoiceRoom[];
  storeItems: StoreItem[];
  ownedItems: OwnedStoreItem[];
  allOwnedItems: OwnedStoreItem[];
  transactions: WalletTransaction[];
  agencies: Agency[];
  families: Family[];
  familyMembers: FamilyMember[];
  incomingCpRequests: CpRequest[];
  outgoingCpRequests: CpRequest[];
  incomingCloseFriendRequests: CloseFriendRequest[];
  outgoingCloseFriendRequests: CloseFriendRequest[];
  relations: UserRelation[];
  directMessages: DirectMessage[];
  giftLogs: GiftLog[];
  followedRoomIds: string[];
  currentRoomId: string | null;
  currentRoom: VoiceRoom | null;
  micSeats: MicSeat[];
  messages: RoomMessage[];
  roomBans: RoomBan[];
  roomAttendees: UserProfile[];
  pendingMicInvite: MicInvite | null;
  roomCharismaByUser: Record<string, number>;
  agencyMembers: AgencyMember[];
  todayMicSeconds: number;
  selectedTab: MainTab;
  activeOverlay: SubOverlay;
  selectedUserProfile: UserProfile | null;
  selectedPeerForChat: UserProfile | null;
  storeInitialTab: number;
  rankingsInitialTab: 'WEALTH' | 'CHARM' | 'ROOMS';
  isRoomMinimized: boolean;
  snackbarMessage: string | null;
  entranceBanner: EntranceBannerEvent | null;
  giftBanner: GiftBannerEvent | null;
  seatEmojiReactions: Record<number, { emoji: string; expiresAt: number }>;
  audioState: VoiceAudioSnapshot;

  // Navigation & UI
  setSelectedTab: (tab: MainTab) => void;
  setActiveOverlay: (overlay: SubOverlay) => void;
  openStoreOverlay: (initialTab?: number) => void;
  openRankingsOverlay: (initialTab?: 'WEALTH' | 'CHARM' | 'ROOMS') => void;
  openBadgesOverlay: (profile?: UserProfile | null, returnTo?: SubOverlay) => void;
  badgesReturnOverlay: SubOverlay;
  openUserProfileDetail: (profile: UserProfile) => void;
  openDirectChat: (peer: UserProfile | null) => void;
  showSnackbar: (msg: string) => void;
  dismissSnackbar: () => void;

  // Auth
  registerWithMasoudiId: (params: {
    displayName: string;
    email: string;
    password: string;
    phone?: string;
    gender: string;
    country: string;
    avatarUri?: string | null;
  }) => Promise<ActionResult>;
  signInWithMasoudiId: (identifier: string, password: string) => Promise<ActionResult>;
  signInWithGoogleEmail: (email: string, displayName: string) => Promise<ActionResult>;
  signInWithPhoneNumber: (phone: string, displayName: string) => Promise<ActionResult>;
  signOut: () => void;

  // Profile & Settings
  updateProfile: (displayName: string, bio: string, country: string, gender: string) => ActionResult;
  updateAvatarUri: (dataUrl: string) => void;
  updateProfileBackground: (dataUrl: string | null) => void;
  updateAppSettings: (language: string, notificationsEnabled: boolean, soundEffectsEnabled: boolean) => void;
  claimDailyCheckIn: () => ActionResult<number>;
  topUpCoins: (packageId: string) => ActionResult<number>;
  convertDiamondsToCoins: (diamondsAmount: number) => ActionResult<number>;
  buyStoreItem: (item: StoreItem) => ActionResult;
  equipStoreItem: (item: StoreItem) => ActionResult;
  unequipStoreItem: (category: 'FRAME' | 'VEHICLE') => ActionResult;
  upgradeVip: (level: number) => ActionResult;

  // Rooms
  createAndEnterRoom: (title: string, topic: string, country: string, backgroundIndex: number, seatCount: number) => ActionResult<string>;
  enterRoom: (roomId: string, enteredPin?: string | null) => ActionResult;
  leaveCurrentRoom: () => void;
  minimizeRoom: () => void;
  restoreMinimizedRoom: () => void;
  deleteRoom: (roomId: string) => ActionResult;
  updateRoomDetails: (roomId: string, title: string, topic: string, seatCount: number, pinCode: string | null, allowPkInvite?: boolean) => ActionResult;
  updateRoomAvatar: (roomId: string, dataUrl: string) => void;
  updateRoomBackground: (roomId: string, backgroundIndex: number, customBackgroundUri?: string | null) => void;
  toggleShowMicTarget: (roomId: string) => void;
  reportRoom: (roomId: string, reason: string) => void;

  // Mic & Room Controls
  hopOnMic: (seatIndex: number) => Promise<ActionResult>;
  leaveSeat: (seatIndex: number) => void;
  toggleLocalMicMute: () => Promise<void>;
  toggleSeatMute: (seatIndex: number) => void;
  toggleSeatLock: (seatIndex: number) => void;
  lockOrUnlockAllMics: (lock: boolean) => void;
  muteAllMics: (mute: boolean) => void;
  toggleSeatModerator: (seatIndex: number) => void;
  toggleSeatVipMode: (seatIndex: number) => void;
  pullUserToMic: (targetCodeOrId: string, seatIndex: number | null) => ActionResult;
  sendMicInvite: (targetUserId: string, seatIndex: number | null) => ActionResult;
  respondToMicInvite: (accept: boolean) => Promise<void>;
  kickAndBanUserFromRoom: (targetUserId: string, targetName: string, targetCode: string) => ActionResult;
  unbanUserFromRoom: (targetUserId: string) => void;
  clearRoomMessages: () => void;
  clearUserRoomCharisma: (targetUserId: string, targetName: string) => void;
  toggleMonitor: () => void;
  toggleLanBroadcast: () => void;
  toggleSpeakerMute: () => void;
  toggleEntryAndGiftEffects: () => void;
  toggleMicSeatEffects: () => void;
  toggleHideRoomChatText: () => void;
  triggerSeatEmoji: (emoji: string) => void;

  // Room Messaging, Gifts, PK, Lucky Wheel
  sendRoomMessage: (content: string) => void;
  sendGiftInRoom: (gift: GiftCatalogItem, seatIndex: number | null, quantity: number, allSeated: boolean) => ActionResult;
  startRoomPk: (durationMinutes: number, title: string, leftLabel: string, rightLabel: string) => ActionResult;
  finishRoomPk: (endedByOwner: boolean) => void;
  playLuckyWheel: (betCoins: number) => ActionResult<number>;

  // Relations & Chat
  followByCode: (targetCodeOrId: string) => ActionResult;
  toggleFriendByCode: (targetCodeOrId: string) => ActionResult;
  toggleBlockByCode: (targetCodeOrId: string) => ActionResult;
  toggleFollowRoom: (roomId: string) => void;
  sendDirectMessage: (peer: UserProfile, content: string) => ActionResult;

  // Agency
  createAgency: (name: string, description: string) => ActionResult;
  joinAgencyByCode: (code: string) => ActionResult;
  inviteHostByCode: (codeOrId: string) => ActionResult;
  removeHostFromAgency: (memberId: string) => ActionResult;
  claimAgencyCommission: (agencyId: string) => ActionResult<number>;
  leaveCurrentAgency: () => ActionResult;

  // Family
  createFamily: (name: string, slogan: string, emblemEmoji: string) => ActionResult;
  joinFamily: (familyId: string) => ActionResult;
  joinFamilyByCode: (code: string) => ActionResult;
  leaveCurrentFamily: () => ActionResult;
  claimDailyFamilyReward: () => ActionResult<number>;

  // Badges & Close Friends
  updateDisplayedBadges: (badgeIds: string[]) => void;
  sendCloseFriendRequest: (targetCodeOrId: string, slotLabel?: string) => ActionResult;
  respondToCloseFriendRequest: (requestId: string, accept: boolean) => ActionResult;
  removeCloseFriend: (friendId: string) => ActionResult;

  // CP
  sendCpRequest: (targetCodeOrId: string) => ActionResult;
  respondToCpRequest: (requestId: string, accept: boolean) => ActionResult;
  boostCpIntimacy: (coinsAmount: number) => ActionResult<number>;
  dissolveCp: () => ActionResult;
}

const SadaContext = createContext<SadaContextValue | null>(null);

export const SadaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<DbSnapshot>(() => loadInitialDb());
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<MainTab>('ROOMS' as MainTab);
  const [activeOverlay, setActiveOverlay] = useState<SubOverlay>('NONE' as SubOverlay);
  const [selectedUserProfile, setSelectedUserProfile] = useState<UserProfile | null>(null);
  const [selectedPeerForChat, setSelectedPeerForChat] = useState<UserProfile | null>(null);
  const [storeInitialTab, setStoreInitialTab] = useState<number>(0);
  const [rankingsInitialTab, setRankingsInitialTab] = useState<'WEALTH' | 'CHARM' | 'ROOMS'>('WEALTH');
  const [badgesReturnOverlay, setBadgesReturnOverlay] = useState<SubOverlay>('NONE' as SubOverlay);
  const [isRoomMinimized, setIsRoomMinimized] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [entranceBanner, setEntranceBanner] = useState<EntranceBannerEvent | null>(null);
  const [giftBanner, setGiftBanner] = useState<GiftBannerEvent | null>(null);
  const [seatEmojiReactions, setSeatEmojiReactions] = useState<Record<number, { emoji: string; expiresAt: number }>>({});
  const [audioState, setAudioState] = useState<VoiceAudioSnapshot>(() => voiceAudioEngine.getSnapshot());

  const snackTimerRef = useRef<number | null>(null);
  const entranceTimerRef = useRef<number | null>(null);
  const giftTimerRef = useRef<number | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const showSnackbar = useCallback((msg: string) => {
    setSnackbarMessage(msg);
    if (snackTimerRef.current) window.clearTimeout(snackTimerRef.current);
    snackTimerRef.current = window.setTimeout(() => {
      setSnackbarMessage(null);
    }, 3400);
  }, []);

  const dismissSnackbar = useCallback(() => {
    if (snackTimerRef.current) window.clearTimeout(snackTimerRef.current);
    setSnackbarMessage(null);
  }, []);

  const commitDb = useCallback((updater: (prev: DbSnapshot) => DbSnapshot) => {
    setDb((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        channelRef.current?.postMessage({ type: 'DB_UPDATED', at: Date.now() });
      } catch {
        // Handle storage quota silently
      }
      return next;
    });
  }, []);

  // Subscribe to Web Audio engine
  useEffect(() => {
    return voiceAudioEngine.subscribe(setAudioState);
  }, []);

  // Cross-tab synchronization
  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = () => {
        try {
          const raw = window.localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as DbSnapshot;
            setDb((prev) => ({
              ...parsed,
              activeAccountId: prev.activeAccountId,
            }));
          }
        } catch {
          // ignore
        }
      };
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as DbSnapshot;
          setDb((prev) => ({
            ...parsed,
            activeAccountId: prev.activeAccountId,
          }));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      channelRef.current?.close();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Derived active account & profile
  const loggedInAccount = useMemo(
    () => db.accounts.find((a) => a.id === db.activeAccountId) ?? null,
    [db.accounts, db.activeAccountId]
  );

  const userProfile = useMemo(
    () => (db.activeAccountId ? db.profiles.find((p) => p.id === db.activeAccountId) ?? null : null),
    [db.profiles, db.activeAccountId]
  );

  const otherRegisteredUsers = useMemo(
    () => db.profiles.filter((p) => p.id !== db.activeAccountId),
    [db.profiles, db.activeAccountId]
  );

  const currentRoom = useMemo(
    () => (currentRoomId ? db.rooms.find((r) => r.id === currentRoomId) ?? null : null),
    [db.rooms, currentRoomId]
  );

  const micSeats = useMemo(
    () =>
      currentRoomId
        ? db.micSeats
            .filter((s) => s.roomId === currentRoomId)
            .sort((a, b) => a.seatIndex - b.seatIndex)
        : [],
    [db.micSeats, currentRoomId]
  );

  const messages = useMemo(
    () =>
      currentRoomId
        ? db.messages
            .filter((m) => m.roomId === currentRoomId)
            .sort((a, b) => a.timestamp - b.timestamp)
        : [],
    [db.messages, currentRoomId]
  );

  const roomBans = useMemo(
    () => (currentRoomId ? db.roomBans.filter((b) => b.roomId === currentRoomId) : []),
    [db.roomBans, currentRoomId]
  );

  const roomAttendees = useMemo(() => {
    if (!currentRoomId) return [];
    const ids = new Set(db.roomPresences.filter((p) => p.roomId === currentRoomId).map((p) => p.userId));
    return db.profiles.filter((p) => ids.has(p.id));
  }, [db.roomPresences, db.profiles, currentRoomId]);

  const pendingMicInvite = useMemo(() => {
    if (!currentRoomId || !userProfile) return null;
    return (
      db.micInvites
        .filter((inv) => inv.roomId === currentRoomId && inv.toUserId === userProfile.id)
        .sort((a, b) => b.createdAt - a.createdAt)[0] ?? null
    );
  }, [db.micInvites, currentRoomId, userProfile]);

  const roomCharismaByUser = useMemo(() => {
    if (!currentRoomId) return {};
    const now = Date.now();
    const map: Record<string, number> = {};
    for (const c of db.roomUserCharisma) {
      if (c.roomId === currentRoomId && c.expiresAt > now) {
        map[c.userId] = c.points;
      }
    }
    return map;
  }, [db.roomUserCharisma, currentRoomId]);

  const ownedItems = useMemo(
    () => (userProfile ? db.ownedItems.filter((o) => o.ownerId === userProfile.id) : []),
    [db.ownedItems, userProfile]
  );

  const transactions = useMemo(
    () =>
      userProfile
        ? db.transactions
            .filter((t) => t.ownerId === userProfile.id)
            .sort((a, b) => b.timestamp - a.timestamp)
        : [],
    [db.transactions, userProfile]
  );

  const relations = useMemo(
    () => (userProfile ? db.relations.filter((r) => r.ownerId === userProfile.id) : []),
    [db.relations, userProfile]
  );

  const directMessages = useMemo(
    () =>
      userProfile
        ? db.directMessages
            .filter((m) => m.ownerId === userProfile.id)
            .sort((a, b) => b.timestamp - a.timestamp)
        : [],
    [db.directMessages, userProfile]
  );

  const followedRoomIds = useMemo(
    () =>
      userProfile
        ? db.followedRooms.filter((f) => f.userId === userProfile.id).map((f) => f.roomId)
        : [],
    [db.followedRooms, userProfile]
  );

  const incomingCpRequests = useMemo(
    () =>
      userProfile
        ? db.cpRequests.filter((r) => r.toUserId === userProfile.id && r.status === 'PENDING')
        : [],
    [db.cpRequests, userProfile]
  );

  const outgoingCpRequests = useMemo(
    () =>
      userProfile
        ? db.cpRequests.filter((r) => r.fromUserId === userProfile.id && r.status === 'PENDING')
        : [],
    [db.cpRequests, userProfile]
  );

  const incomingCloseFriendRequests = useMemo(
    () =>
      userProfile
        ? (db.closeFriendRequests ?? []).filter(
            (r) => r.toUserId === userProfile.id && r.status === 'PENDING'
          )
        : [],
    [db.closeFriendRequests, userProfile]
  );

  const outgoingCloseFriendRequests = useMemo(
    () =>
      userProfile
        ? (db.closeFriendRequests ?? []).filter(
            (r) => r.fromUserId === userProfile.id && r.status === 'PENDING'
          )
        : [],
    [db.closeFriendRequests, userProfile]
  );

  const agencyMembers = useMemo(() => {
    if (!userProfile?.agencyId) return [];
    return db.agencyMembers
      .filter((m) => m.agencyId === userProfile.agencyId)
      .sort((a, b) => b.diamondsEarned - a.diamondsEarned);
  }, [db.agencyMembers, userProfile?.agencyId]);

  const familyMembers = useMemo(() => {
    if (!userProfile?.familyId) return [];
    return db.familyMembers
      .filter((m) => m.familyId === userProfile.familyId)
      .sort((a, b) => b.contributionXp - a.contributionXp);
  }, [db.familyMembers, userProfile?.familyId]);

  const todayMicSeconds = useMemo(() => {
    if (!userProfile) return 0;
    const dayStart = startOfDayMillis();
    const log = db.micSessionLogs.find((l) => l.userId === userProfile.id && l.dayStartMs === dayStart);
    return log?.seconds ?? 0;
  }, [db.micSessionLogs, userProfile]);

  // 10s periodic ticker for mic hours, 24h charisma purge, and seat emoji cleanup
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = Date.now();
      setSeatEmojiReactions((prev) => {
        const next: Record<number, { emoji: string; expiresAt: number }> = {};
        let changed = false;
        for (const [k, v] of Object.entries(prev)) {
          if (v.expiresAt > now) {
            next[Number(k)] = v;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });

      if (userProfile && currentRoomId) {
        const mySeat = db.micSeats.find(
          (s) =>
            s.roomId === currentRoomId &&
            (s.occupantId === userProfile.id || s.isLocalUser) &&
            !s.isMuted
        );
        commitDb((prev) => {
          let changed = false;
          const nextCharisma = prev.roomUserCharisma.filter((c) => c.expiresAt > now);
          if (nextCharisma.length !== prev.roomUserCharisma.length) changed = true;

          let nextLogs = prev.micSessionLogs;
          let nextAgencyMembers = prev.agencyMembers;

          if (mySeat) {
            changed = true;
            const dayStart = startOfDayMillis(now);
            const logId = `${userProfile.id}_${dayStart}`;
            const existing = nextLogs.find((l) => l.id === logId);
            if (existing) {
              nextLogs = nextLogs.map((l) =>
                l.id === logId ? { ...l, seconds: l.seconds + 10, updatedAt: now } : l
              );
            } else {
              nextLogs = [
                ...nextLogs,
                {
                  id: logId,
                  userId: userProfile.id,
                  agencyId: userProfile.agencyId,
                  dayStartMs: dayStart,
                  seconds: 10,
                  updatedAt: now,
                },
              ];
            }
            if (userProfile.agencyId) {
              nextAgencyMembers = nextAgencyMembers.map((m) => {
                if (m.agencyId === userProfile.agencyId && m.userId === userProfile.id) {
                  const newSecs = m.micSecondsTotal + 10;
                  return {
                    ...m,
                    micSecondsTotal: newSecs,
                    micHours: Math.round(newSecs / 36) / 100,
                  };
                }
                return m;
              });
            }
          }

          if (!changed) return prev;
          return {
            ...prev,
            roomUserCharisma: nextCharisma,
            micSessionLogs: nextLogs,
            agencyMembers: nextAgencyMembers,
          };
        });
      }
    }, 10000);
    return () => window.clearInterval(interval);
  }, [userProfile, currentRoomId, db.micSeats, commitDb]);

  // Helper to update a profile and propagate name/avatar/frame across seats, agency, family
  const syncUserToSeatsAndClubs = (
    state: DbSnapshot,
    updatedProfile: UserProfile
  ): DbSnapshot => {
    const nextSeats = state.micSeats.map((s) =>
      s.occupantId === updatedProfile.id
        ? {
            ...s,
            occupantName: updatedProfile.displayName,
            avatarIndex: updatedProfile.avatarIndex,
            avatarUri: updatedProfile.avatarUri,
            frameId: updatedProfile.equippedFrameId,
            vipLevel: updatedProfile.vipLevel,
          }
        : s
    );
    const nextRooms = state.rooms.map((r) =>
      r.ownerId === updatedProfile.id
        ? {
            ...r,
            hostName: updatedProfile.displayName,
            hostAvatarIndex: updatedProfile.avatarIndex,
            hostAvatarUri: updatedProfile.avatarUri,
          }
        : r
    );
    const nextAgencyMembers = state.agencyMembers.map((m) =>
      m.userId === updatedProfile.id
        ? { ...m, name: updatedProfile.displayName, avatarIndex: updatedProfile.avatarIndex, avatarUri: updatedProfile.avatarUri }
        : m
    );
    const nextFamilyMembers = state.familyMembers.map((m) =>
      m.userId === updatedProfile.id
        ? {
            ...m,
            name: updatedProfile.displayName,
            avatarIndex: updatedProfile.avatarIndex,
            avatarUri: updatedProfile.avatarUri,
            vipLevel: updatedProfile.vipLevel,
            wealthLevel: updatedProfile.wealthLevel,
          }
        : m
    );
    return {
      ...state,
      micSeats: nextSeats,
      rooms: nextRooms,
      agencyMembers: nextAgencyMembers,
      familyMembers: nextFamilyMembers,
    };
  };

  // ==================== Navigation Helpers ====================

  const openStoreOverlay = useCallback((initialTab = 0) => {
    setStoreInitialTab(initialTab);
    setActiveOverlay('STORE_VIP' as SubOverlay);
  }, []);

  const openRankingsOverlay = useCallback(
    (initialTab: 'WEALTH' | 'CHARM' | 'ROOMS' = 'WEALTH') => {
      setRankingsInitialTab(initialTab);
      setActiveOverlay('RANKINGS' as SubOverlay);
    },
    []
  );

  const openUserProfileDetail = useCallback((profile: UserProfile) => {
    setSelectedUserProfile(profile);
    setActiveOverlay('PROFILE_DETAIL' as SubOverlay);
  }, []);

  const openBadgesOverlay = useCallback(
    (profile: UserProfile | null = null, returnTo: SubOverlay = 'NONE' as SubOverlay) => {
      setSelectedUserProfile(profile);
      setBadgesReturnOverlay(returnTo);
      setActiveOverlay('BADGES' as SubOverlay);
    },
    []
  );

  const openDirectChat = useCallback((peer: UserProfile | null) => {
    setSelectedPeerForChat(peer);
    if (peer) {
      setActiveOverlay('NONE' as SubOverlay);
      setSelectedTab('CHAT' as MainTab);
    }
  }, []);

  // ==================== Auth ====================

  const registerWithMasoudiId = useCallback<SadaContextValue['registerWithMasoudiId']>(
    async ({ displayName, email, password, phone = '', gender, country, avatarUri = null }) => {
      const cleanName = displayName.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName) return { ok: false, message: 'الرجاء إدخال الاسم الظاهر' };
      if (!cleanEmail) return { ok: false, message: 'الرجاء إدخال البريد الإلكتروني' };
      if (password.length < 4) return { ok: false, message: 'كلمة المرور يجب أن تكون 4 أحرف على الأقل' };

      const existing = db.accounts.find((a) => a.email.toLowerCase() === cleanEmail);
      if (existing) return { ok: false, message: 'هذا البريد الإلكتروني مسجل مسبقاً' };

      const existingCodes = new Set(db.accounts.map((a) => a.userCode));
      const userId = makeId('usr');
      const userCode = generateUniqueUserCode(existingCodes);
      const passwordHash = await sha256Hex(password);
      const avatarIndex = Math.floor(Math.random() * 6);

      const newAcc: RegisteredAccount = {
        id: userId,
        userCode,
        email: cleanEmail,
        phone: phone.trim(),
        passwordHash,
        authProvider: 'MASOUDI',
        createdAt: Date.now(),
      };

      const newProfile: UserProfile = {
        id: userId,
        userCode,
        displayName: cleanName,
        bio: 'أهلاً بكم في عالم Masoudi الصوتي',
        gender,
        country,
        avatarIndex,
        avatarUri: avatarUri ?? null,
        coins: 1000,
        diamonds: 0,
        wealthLevel: 1,
        charmLevel: 1,
        vipLevel: 0,
        vipExpiresAt: 0,
        totalCoinsSpent: 0,
        totalDiamondsEarned: 0,
        equippedFrameId: null,
        equippedVehicleId: null,
        agencyId: null,
        agencyRole: 'NONE',
        familyId: null,
        familyRole: 'NONE',
        cpPartnerId: null,
        cpPartnerName: null,
        cpPartnerAvatarIndex: 0,
        cpPartnerAvatarUri: null,
        cpPartnerFrameId: null,
        cpLevel: 1,
        cpXp: 0,
        cpStartedAt: 0,
        lastFamilyRewardAt: 0,
        followersCount: 0,
        followingCount: 0,
        friendsCount: 0,
        isOnline: true,
        lastCheckInAt: 0,
        checkInStreak: 0,
        micTargetEnabled: true,
        micTargetProgress: 0,
        micTargetGoal: 1000,
        showEntryAndGiftEffects: true,
        showMicSeatEffects: true,
        hideRoomChatText: false,
        language: 'العربية',
        notificationsEnabled: true,
        soundEffectsEnabled: true,
      };

      commitDb((prev) => ({
        ...prev,
        accounts: [...prev.accounts, newAcc],
        profiles: [...prev.profiles, newProfile],
        transactions: [
          ...prev.transactions,
          {
            id: makeId('tx'),
            ownerId: userId,
            title: 'مكافأة إنشاء حساب Masoudi ID',
            category: 'BONUS',
            amount: 1000,
            isCredit: true,
            currency: 'COINS',
            timestamp: Date.now(),
          },
        ],
        activeAccountId: userId,
      }));
      setSelectedTab('ROOMS' as MainTab);
      setActiveOverlay('NONE' as SubOverlay);
      showSnackbar(`تم إنشاء حسابك بنجاح • ID: ${userCode}`);
      return { ok: true };
    },
    [db.accounts, commitDb, showSnackbar]
  );

  const signInWithMasoudiId = useCallback<SadaContextValue['signInWithMasoudiId']>(
    async (identifier, password) => {
      const cleanId = identifier.trim();
      if (!cleanId || !password) return { ok: false, message: 'أدخل البريد أو ID وكلمة المرور' };
      const acc = db.accounts.find(
        (a) => a.email.toLowerCase() === cleanId.toLowerCase() || a.userCode === cleanId
      );
      if (!acc) return { ok: false, message: 'الحساب غير موجود' };
      const hash = await sha256Hex(password);
      if (acc.passwordHash !== hash) return { ok: false, message: 'كلمة المرور غير صحيحة' };

      commitDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === acc.id ? { ...p, isOnline: true } : p)),
        activeAccountId: acc.id,
      }));
      setSelectedTab('ROOMS' as MainTab);
      setActiveOverlay('NONE' as SubOverlay);
      showSnackbar(`مرحباً بعودتك! • ID: ${acc.userCode}`);
      return { ok: true };
    },
    [db.accounts, commitDb, showSnackbar]
  );

  const signInWithGoogleEmail = useCallback<SadaContextValue['signInWithGoogleEmail']>(
    async (email, displayName) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail) return { ok: false, message: 'أدخل بريد Google' };
      const existing = db.accounts.find((a) => a.email.toLowerCase() === cleanEmail);
      if (existing) {
        commitDb((prev) => ({
          ...prev,
          profiles: prev.profiles.map((p) => (p.id === existing.id ? { ...p, isOnline: true } : p)),
          activeAccountId: existing.id,
        }));
        showSnackbar(`تم تسجيل الدخول بحساب Google • ID: ${existing.userCode}`);
        return { ok: true };
      }
      const existingCodes = new Set(db.accounts.map((a) => a.userCode));
      const userId = makeId('usr');
      const userCode = generateUniqueUserCode(existingCodes);
      const name = displayName.trim() || cleanEmail.split('@')[0];
      const newAcc: RegisteredAccount = {
        id: userId,
        userCode,
        email: cleanEmail,
        phone: '',
        passwordHash: await sha256Hex(`google_${userId}`),
        authProvider: 'GOOGLE',
        createdAt: Date.now(),
      };
      const newProfile: UserProfile = {
        id: userId,
        userCode,
        displayName: name,
        bio: 'مستخدم Masoudi عبر Google',
        gender: 'M',
        country: 'السعودية',
        avatarIndex: Math.floor(Math.random() * 6),
        avatarUri: null,
        coins: 1000,
        diamonds: 0,
        wealthLevel: 1,
        charmLevel: 1,
        vipLevel: 0,
        vipExpiresAt: 0,
        totalCoinsSpent: 0,
        totalDiamondsEarned: 0,
        equippedFrameId: null,
        equippedVehicleId: null,
        agencyId: null,
        agencyRole: 'NONE',
        familyId: null,
        familyRole: 'NONE',
        cpPartnerId: null,
        cpPartnerName: null,
        cpPartnerAvatarIndex: 0,
        cpPartnerAvatarUri: null,
        cpPartnerFrameId: null,
        cpLevel: 1,
        cpXp: 0,
        cpStartedAt: 0,
        lastFamilyRewardAt: 0,
        followersCount: 0,
        followingCount: 0,
        friendsCount: 0,
        isOnline: true,
        lastCheckInAt: 0,
        checkInStreak: 0,
        micTargetEnabled: true,
        micTargetProgress: 0,
        micTargetGoal: 1000,
        showEntryAndGiftEffects: true,
        showMicSeatEffects: true,
        hideRoomChatText: false,
        language: 'العربية',
        notificationsEnabled: true,
        soundEffectsEnabled: true,
      };
      commitDb((prev) => ({
        ...prev,
        accounts: [...prev.accounts, newAcc],
        profiles: [...prev.profiles, newProfile],
        activeAccountId: userId,
      }));
      showSnackbar(`تم التسجيل عبر Google • ID: ${userCode}`);
      return { ok: true };
    },
    [db.accounts, commitDb, showSnackbar]
  );

  const signInWithPhoneNumber = useCallback<SadaContextValue['signInWithPhoneNumber']>(
    async (phone, displayName) => {
      const cleanPhone = phone.trim();
      if (cleanPhone.length < 6) return { ok: false, message: 'أدخل رقم هاتف صحيح' };
      const existing = db.accounts.find((a) => a.phone === cleanPhone);
      if (existing) {
        commitDb((prev) => ({
          ...prev,
          profiles: prev.profiles.map((p) => (p.id === existing.id ? { ...p, isOnline: true } : p)),
          activeAccountId: existing.id,
        }));
        showSnackbar(`تم تسجيل الدخول برقم الهاتف • ID: ${existing.userCode}`);
        return { ok: true };
      }
      const existingCodes = new Set(db.accounts.map((a) => a.userCode));
      const userId = makeId('usr');
      const userCode = generateUniqueUserCode(existingCodes);
      const name = displayName.trim() || `عضو ${cleanPhone.slice(-4)}`;
      const newAcc: RegisteredAccount = {
        id: userId,
        userCode,
        email: '',
        phone: cleanPhone,
        passwordHash: await sha256Hex(`phone_${userId}`),
        authProvider: 'PHONE',
        createdAt: Date.now(),
      };
      const newProfile: UserProfile = {
        id: userId,
        userCode,
        displayName: name,
        bio: 'مستخدم Masoudi برقم الهاتف',
        gender: 'M',
        country: 'السعودية',
        avatarIndex: Math.floor(Math.random() * 6),
        avatarUri: null,
        coins: 1000,
        diamonds: 0,
        wealthLevel: 1,
        charmLevel: 1,
        vipLevel: 0,
        vipExpiresAt: 0,
        totalCoinsSpent: 0,
        totalDiamondsEarned: 0,
        equippedFrameId: null,
        equippedVehicleId: null,
        agencyId: null,
        agencyRole: 'NONE',
        familyId: null,
        familyRole: 'NONE',
        cpPartnerId: null,
        cpPartnerName: null,
        cpPartnerAvatarIndex: 0,
        cpPartnerAvatarUri: null,
        cpPartnerFrameId: null,
        cpLevel: 1,
        cpXp: 0,
        cpStartedAt: 0,
        lastFamilyRewardAt: 0,
        followersCount: 0,
        followingCount: 0,
        friendsCount: 0,
        isOnline: true,
        lastCheckInAt: 0,
        checkInStreak: 0,
        micTargetEnabled: true,
        micTargetProgress: 0,
        micTargetGoal: 1000,
        showEntryAndGiftEffects: true,
        showMicSeatEffects: true,
        hideRoomChatText: false,
        language: 'العربية',
        notificationsEnabled: true,
        soundEffectsEnabled: true,
      };
      commitDb((prev) => ({
        ...prev,
        accounts: [...prev.accounts, newAcc],
        profiles: [...prev.profiles, newProfile],
        activeAccountId: userId,
      }));
      showSnackbar(`تم إنشاء الحساب برقم الهاتف • ID: ${userCode}`);
      return { ok: true };
    },
    [db.accounts, commitDb, showSnackbar]
  );

  // ==================== Room Exit & Sign Out ====================

  const leaveCurrentRoom = useCallback(() => {
    voiceAudioEngine.stopMicCapture();
    const uid = db.activeAccountId;
    const rid = currentRoomId;
    if (uid && rid) {
      commitDb((prev) => {
        const nextPresences = prev.roomPresences.filter((p) => !(p.roomId === rid && p.userId === uid));
        const nextCount = nextPresences.filter((p) => p.roomId === rid).length;
        return {
          ...prev,
          roomPresences: nextPresences,
          micInvites: prev.micInvites.filter((inv) => !(inv.roomId === rid && inv.toUserId === uid)),
          micSeats: prev.micSeats.map((s) =>
            s.roomId === rid && (s.occupantId === uid || s.isLocalUser)
              ? {
                  ...s,
                  occupantId: null,
                  occupantCode: null,
                  occupantName: null,
                  avatarIndex: 0,
                  avatarUri: null,
                  frameId: null,
                  vipLevel: 0,
                  isHost: false,
                  isMuted: false,
                  isLocalUser: false,
                }
              : s
          ),
          rooms: prev.rooms.map((r) => (r.id === rid ? { ...r, onlineCount: nextCount } : r)),
        };
      });
    }
    setCurrentRoomId(null);
    setIsRoomMinimized(false);
  }, [db.activeAccountId, currentRoomId, commitDb]);

  const signOut = useCallback(() => {
    leaveCurrentRoom();
    setActiveOverlay('NONE' as SubOverlay);
    setSelectedTab('ROOMS' as MainTab);
    setSelectedUserProfile(null);
    setSelectedPeerForChat(null);
    commitDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === prev.activeAccountId ? { ...p, isOnline: false } : p)),
      activeAccountId: null,
    }));
  }, [leaveCurrentRoom, commitDb]);

  // ==================== Profile & Settings ====================

  const updateProfile = useCallback<SadaContextValue['updateProfile']>(
    (displayName, bio, country, gender) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      const cleanName = displayName.trim();
      if (!cleanName) return { ok: false, message: 'الاسم لا يمكن أن يكون فارغاً' };
      const updated: UserProfile = {
        ...userProfile,
        displayName: cleanName,
        bio: bio.trim(),
        country,
        gender,
      };
      commitDb((prev) => {
        const nextProfiles = prev.profiles.map((p) => (p.id === updated.id ? updated : p));
        return syncUserToSeatsAndClubs({ ...prev, profiles: nextProfiles }, updated);
      });
      showSnackbar('تم حفظ تعديلات الملف الشخصي ✓');
      return { ok: true };
    },
    [userProfile, commitDb, showSnackbar]
  );

  const updateAvatarUri = useCallback(
    (dataUrl: string) => {
      if (!userProfile) return;
      const updated: UserProfile = { ...userProfile, avatarUri: dataUrl };
      commitDb((prev) => {
        const nextProfiles = prev.profiles.map((p) => (p.id === updated.id ? updated : p));
        return syncUserToSeatsAndClubs({ ...prev, profiles: nextProfiles }, updated);
      });
      showSnackbar('تم تحديث الصورة الشخصية ✓');
    },
    [userProfile, commitDb, showSnackbar]
  );

  const updateProfileBackground = useCallback(
    (dataUrl: string | null) => {
      if (!userProfile) return;
      const updated: UserProfile = { ...userProfile, profileBackgroundUri: dataUrl };
      commitDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === updated.id ? updated : p)),
      }));
      showSnackbar(dataUrl ? 'تم تحديث خلفية صفحة الحساب ✓' : 'تمت استعادة خلفية الحساب الافتراضية');
    },
    [userProfile, commitDb, showSnackbar]
  );

  const updateAppSettings = useCallback(
    (language: string, notificationsEnabled: boolean, soundEffectsEnabled: boolean) => {
      if (!userProfile) return;
      commitDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === userProfile.id ? { ...p, language, notificationsEnabled, soundEffectsEnabled } : p
        ),
      }));
      showSnackbar('تم حفظ إعدادات التطبيق');
    },
    [userProfile, commitDb, showSnackbar]
  );

  const claimDailyCheckIn = useCallback<SadaContextValue['claimDailyCheckIn']>(() => {
    if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
    const now = Date.now();
    const todayStart = startOfDayMillis(now);
    if (userProfile.lastCheckInAt >= todayStart) {
      showSnackbar('لقد حصلت على مكافأتك اليومية بالفعل!');
      return { ok: false, message: 'لقد حصلت على مكافأتك اليومية بالفعل!' };
    }
    const newStreak = userProfile.checkInStreak >= 7 ? 1 : userProfile.checkInStreak + 1;
    const reward = 120 + (newStreak - 1) * 40;
    commitDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === userProfile.id
          ? { ...p, coins: p.coins + reward, lastCheckInAt: now, checkInStreak: newStreak }
          : p
      ),
      transactions: [
        ...prev.transactions,
        {
          id: makeId('tx'),
          ownerId: userProfile.id,
          title: `مكافأة الدخول اليومي (يوم ${newStreak})`,
          category: 'BONUS',
          amount: reward,
          isCredit: true,
          currency: 'COINS',
          timestamp: now,
        },
      ],
    }));
    showSnackbar(`مبروك! حصلت على +${reward} عملة (اليوم ${newStreak}) 🎁`);
    return { ok: true, data: reward };
  }, [userProfile, commitDb, showSnackbar]);

  const topUpCoins = useCallback<SadaContextValue['topUpCoins']>(
    (packageId) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      const pkg = COIN_PACKAGES.find((p) => p.id === packageId);
      if (!pkg) return { ok: false, message: 'الباقة غير صالحة' };
      const total = pkg.coins + pkg.bonusCoins;
      commitDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === userProfile.id ? { ...p, coins: p.coins + total } : p
        ),
        transactions: [
          ...prev.transactions,
          {
            id: makeId('tx'),
            ownerId: userProfile.id,
            title: `شحن باقة ${pkg.coins} + ${pkg.bonusCoins} هدية`,
            category: 'TOPUP',
            amount: total,
            isCredit: true,
            currency: 'COINS',
            timestamp: Date.now(),
          },
        ],
      }));
      showSnackbar(`تم شحن +${total} عملة في محفظتك! 💰`);
      return { ok: true, data: total };
    },
    [userProfile, commitDb, showSnackbar]
  );

  const convertDiamondsToCoins = useCallback<SadaContextValue['convertDiamondsToCoins']>(
    (diamondsAmount) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      if (diamondsAmount <= 0 || userProfile.diamonds < diamondsAmount) {
        showSnackbar('رصيد الألماس غير كافٍ');
        return { ok: false, message: 'رصيد الألماس غير كافٍ' };
      }
      commitDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === userProfile.id
            ? { ...p, diamonds: p.diamonds - diamondsAmount, coins: p.coins + diamondsAmount }
            : p
        ),
        transactions: [
          ...prev.transactions,
          {
            id: makeId('tx'),
            ownerId: userProfile.id,
            title: `تحويل ${diamondsAmount} ماسة إلى عملات`,
            category: 'CONVERT',
            amount: diamondsAmount,
            isCredit: true,
            currency: 'COINS',
            timestamp: Date.now(),
          },
        ],
      }));
      showSnackbar(`تم تحويل ${diamondsAmount} 💎 إلى عملات! ✨`);
      return { ok: true, data: diamondsAmount };
    },
    [userProfile, commitDb, showSnackbar]
  );

  const buyStoreItem = useCallback<SadaContextValue['buyStoreItem']>(
    (item) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      if (userProfile.vipLevel < item.vipRequired) {
        const msg = `يتطلب هذا العنصر VIP${item.vipRequired} على الأقل`;
        showSnackbar(msg);
        return { ok: false, message: msg };
      }
      const alreadyOwned = db.ownedItems.some(
        (o) => o.ownerId === userProfile.id && o.itemId === item.id
      );
      if (alreadyOwned) {
        showSnackbar('العنصر مملوك بالفعل، تم تجهيزه!');
        return { ok: true };
      }
      if (userProfile.coins < item.priceCoins) {
        showSnackbar('رصيد العملات غير كافٍ للشراء');
        return { ok: false, message: 'رصيد العملات غير كافٍ للشراء' };
      }
      const now = Date.now();
      const expiresAt = now + item.durationDays * 86_400_000;
      const updatedProfile: UserProfile = {
        ...userProfile,
        coins: userProfile.coins - item.priceCoins,
        equippedFrameId: item.category === 'FRAME' ? item.id : userProfile.equippedFrameId,
        equippedVehicleId: item.category === 'VEHICLE' ? item.id : userProfile.equippedVehicleId,
      };
      commitDb((prev) => {
        const nextOwned = prev.ownedItems.map((o) =>
          o.ownerId === userProfile.id && o.category === item.category
            ? { ...o, isEquipped: false }
            : o
        );
        nextOwned.push({
          id: `${userProfile.id}_${item.id}`,
          ownerId: userProfile.id,
          itemId: item.id,
          category: item.category,
          isEquipped: true,
          purchasedAt: now,
          expiresAt,
        });
        const nextProfiles = prev.profiles.map((p) => (p.id === updatedProfile.id ? updatedProfile : p));
        return syncUserToSeatsAndClubs(
          {
            ...prev,
            profiles: nextProfiles,
            ownedItems: nextOwned,
            transactions: [
              ...prev.transactions,
              {
                id: makeId('tx'),
                ownerId: userProfile.id,
                title: `شراء ${item.name}`,
                category: 'STORE',
                amount: item.priceCoins,
                isCredit: false,
                currency: 'COINS',
                timestamp: now,
              },
            ],
          },
          updatedProfile
        );
      });
      showSnackbar(`تم شراء وتجهيز ${item.name} ✨`);
      return { ok: true };
    },
    [userProfile, db.ownedItems, commitDb, showSnackbar]
  );

  const equipStoreItem = useCallback<SadaContextValue['equipStoreItem']>(
    (item) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      const owned = db.ownedItems.find(
        (o) => o.ownerId === userProfile.id && o.itemId === item.id
      );
      if (!owned) {
        showSnackbar('قم بشراء العنصر أولاً');
        return { ok: false, message: 'قم بشراء العنصر أولاً' };
      }
      const updatedProfile: UserProfile = {
        ...userProfile,
        equippedFrameId: item.category === 'FRAME' ? item.id : userProfile.equippedFrameId,
        equippedVehicleId: item.category === 'VEHICLE' ? item.id : userProfile.equippedVehicleId,
      };
      commitDb((prev) => {
        const nextOwned = prev.ownedItems.map((o) =>
          o.ownerId === userProfile.id && o.category === item.category
            ? { ...o, isEquipped: o.itemId === item.id }
            : o
        );
        const nextProfiles = prev.profiles.map((p) => (p.id === updatedProfile.id ? updatedProfile : p));
        return syncUserToSeatsAndClubs(
          { ...prev, profiles: nextProfiles, ownedItems: nextOwned },
          updatedProfile
        );
      });
      showSnackbar(`تم تجهيز ${item.name} ✓`);
      return { ok: true };
    },
    [userProfile, db.ownedItems, commitDb, showSnackbar]
  );

  const unequipStoreItem = useCallback<SadaContextValue['unequipStoreItem']>(
    (category) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      const updatedProfile: UserProfile = {
        ...userProfile,
        equippedFrameId: category === 'FRAME' ? null : userProfile.equippedFrameId,
        equippedVehicleId: category === 'VEHICLE' ? null : userProfile.equippedVehicleId,
      };
      commitDb((prev) => {
        const nextOwned = prev.ownedItems.map((o) =>
          o.ownerId === userProfile.id && o.category === category
            ? { ...o, isEquipped: false }
            : o
        );
        const nextProfiles = prev.profiles.map((p) => (p.id === updatedProfile.id ? updatedProfile : p));
        return syncUserToSeatsAndClubs(
          { ...prev, profiles: nextProfiles, ownedItems: nextOwned },
          updatedProfile
        );
      });
      showSnackbar(category === 'FRAME' ? 'تم إزالة الإطار ✓' : 'تم إيقاف المركبة ✓');
      return { ok: true };
    },
    [userProfile, commitDb, showSnackbar]
  );

  const upgradeVip = useCallback<SadaContextValue['upgradeVip']>(
    (level) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      const tier = VIP_TIERS.find((t) => t.level === level);
      if (!tier) return { ok: false, message: 'المستوى غير صالح' };
      if (userProfile.vipLevel >= level) {
        showSnackbar(`أنت بالفعل بمستوى VIP${userProfile.vipLevel}`);
        return { ok: false, message: `أنت بالفعل بمستوى VIP${userProfile.vipLevel}` };
      }
      if (userProfile.coins < tier.priceCoins) {
        showSnackbar(`تحتاج ${tier.priceCoins} عملة لتفعيل ${tier.badgeLabel}`);
        return { ok: false, message: 'رصيد غير كافٍ' };
      }
      const updatedProfile: UserProfile = {
        ...userProfile,
        coins: userProfile.coins - tier.priceCoins,
        vipLevel: level,
        vipExpiresAt: Date.now() + 30 * 86_400_000,
      };
      commitDb((prev) => {
        const nextProfiles = prev.profiles.map((p) => (p.id === updatedProfile.id ? updatedProfile : p));
        return syncUserToSeatsAndClubs(
          {
            ...prev,
            profiles: nextProfiles,
            transactions: [
              ...prev.transactions,
              {
                id: makeId('tx'),
                ownerId: userProfile.id,
                title: `تفعيل عضوية ${tier.name}`,
                category: 'VIP',
                amount: tier.priceCoins,
                isCredit: false,
                currency: 'COINS',
                timestamp: Date.now(),
              },
            ],
          },
          updatedProfile
        );
      });
      if (userProfile.soundEffectsEnabled) voiceAudioEngine.playChime('VIP_ENTRANCE');
      showSnackbar(`تمت الترقية إلى ${tier.name} بنجاح! 👑`);
      return { ok: true };
    },
    [userProfile, commitDb, showSnackbar]
  );

  // ==================== Rooms ====================

  const triggerEntranceUi = useCallback(
    (user: UserProfile, stateSnapshot: DbSnapshot) => {
      if (!user.showEntryAndGiftEffects) return;
      const veh = user.equippedVehicleId
        ? stateSnapshot.storeItems.find((i) => i.id === user.equippedVehicleId)
        : null;
      if (user.vipLevel > 0 || veh) {
        setEntranceBanner({
          userName: user.displayName,
          vipLevel: user.vipLevel,
          vehicleName: veh?.name ?? null,
          vehicleKey: veh?.assetKey ?? null,
        });
        if (user.soundEffectsEnabled) {
          voiceAudioEngine.playChime('VIP_ENTRANCE');
        }
        if (entranceTimerRef.current) window.clearTimeout(entranceTimerRef.current);
        entranceTimerRef.current = window.setTimeout(() => {
          setEntranceBanner(null);
        }, 4600);
      }
    },
    []
  );

  const enterRoom = useCallback<SadaContextValue['enterRoom']>(
    (roomId, enteredPin = null) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      const room = db.rooms.find((r) => r.id === roomId);
      if (!room) return { ok: false, message: 'الغرفة غير موجودة' };
      const isBanned = db.roomBans.some((b) => b.roomId === roomId && b.userId === userProfile.id);
      if (isBanned) {
        showSnackbar('تم حظرك من دخول هذه الغرفة');
        return { ok: false, message: 'تم حظرك من دخول هذه الغرفة' };
      }
      if (room.pinCode && room.ownerId !== userProfile.id && room.pinCode !== enteredPin) {
        showSnackbar('رمز الغرفة السري غير صحيح');
        return { ok: false, message: 'رمز الغرفة السري غير صحيح' };
      }

      const now = Date.now();
      const veh = userProfile.equippedVehicleId
        ? db.storeItems.find((i) => i.id === userProfile.equippedVehicleId)
        : null;

      commitDb((prev) => {
        // Leave any previous room presence/seat
        const cleanedPresences = prev.roomPresences.filter((p) => p.userId !== userProfile.id);
        cleanedPresences.push({
          id: `${roomId}_${userProfile.id}`,
          roomId,
          userId: userProfile.id,
          joinedAt: now,
          lastHeartbeatAt: now,
        });
        const newOnlineCount = cleanedPresences.filter((p) => p.roomId === roomId).length;
        const cleanedSeats = prev.micSeats.map((s) =>
          s.roomId !== roomId && (s.occupantId === userProfile.id || s.isLocalUser)
            ? {
                ...s,
                occupantId: null,
                occupantCode: null,
                occupantName: null,
                avatarIndex: 0,
                avatarUri: null,
                frameId: null,
                vipLevel: 0,
                isHost: false,
                isMuted: false,
                isLocalUser: false,
              }
            : s
        );
        const entranceMsg: RoomMessage = {
          id: makeId('msg'),
          roomId,
          senderId: userProfile.id,
          senderName: userProfile.displayName,
          senderVipLevel: userProfile.vipLevel,
          senderWealthLevel: userProfile.wealthLevel,
          senderCharmLevel: userProfile.charmLevel,
          senderAvatarIndex: userProfile.avatarIndex,
          senderAvatarUri: userProfile.avatarUri,
          isSenderRoomOwner: room.ownerId === userProfile.id,
          content: veh
            ? `دخل ${userProfile.displayName} راكباً ${veh.name} ✨`
            : `انضم ${userProfile.displayName} إلى الغرفة 👋`,
          messageType: veh || userProfile.vipLevel >= 2 ? 'ENTRANCE' : 'SYSTEM',
          giftEmoji: null,
          timestamp: now,
        };
        return {
          ...prev,
          roomPresences: cleanedPresences,
          micSeats: cleanedSeats,
          rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, onlineCount: newOnlineCount } : r)),
          messages: [...prev.messages, entranceMsg],
        };
      });

      setCurrentRoomId(roomId);
      setIsRoomMinimized(false);
      setActiveOverlay('NONE' as SubOverlay);
      triggerEntranceUi(userProfile, db);
      return { ok: true };
    },
    [userProfile, db, commitDb, showSnackbar, triggerEntranceUi]
  );

  const createAndEnterRoom = useCallback<SadaContextValue['createAndEnterRoom']>(
    (title, topic, country, backgroundIndex, seatCount) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      const existingOwned = db.rooms.find((r) => r.ownerId === userProfile.id);
      if (existingOwned) {
        showSnackbar('لديك غرفة مسجلة بالفعل، يتم الدخول إليها...');
        const res = enterRoom(existingOwned.id);
        return { ok: res.ok, message: res.message, data: existingOwned.id };
      }
      const cleanTitle = title.trim() || `غرفة ${userProfile.displayName}`;
      const cleanTopic = topic.trim() || 'أهلاً وسهلاً بالجميع في غرفة Masoudi الصوتية ✨';
      const roomId = generateRoomId(new Set(db.rooms.map((r) => r.id)));
      const safeSeatCount = seatCount === 12 ? 12 : 8;
      const now = Date.now();

      const newRoom: VoiceRoom = {
        id: roomId,
        title: cleanTitle,
        topic: cleanTopic,
        ownerId: userProfile.id,
        hostName: userProfile.displayName,
        hostAvatarIndex: userProfile.avatarIndex,
        hostAvatarUri: userProfile.avatarUri,
        roomAvatarUri: null,
        category: 'دردشة',
        country,
        seatCount: safeSeatCount,
        onlineCount: 1,
        backgroundIndex,
        pinCode: null,
        isLive: true,
        showMicTarget: true,
        allowPkInvite: true,
        pkActive: false,
        pkTitle: 'تحدي PK',
        pkLeftLabel: 'الفريق الأزرق',
        pkRightLabel: 'الفريق الأحمر',
        pkLeftScore: 0,
        pkRightScore: 0,
        pkStartAt: 0,
        pkEndAt: 0,
        createdAt: now,
      };

      const seats: MicSeat[] = Array.from({ length: safeSeatCount }, (_, idx) => {
        if (idx === 0) {
          return {
            id: `${roomId}_seat_0`,
            roomId,
            seatIndex: 0,
            occupantId: userProfile.id,
            occupantCode: userProfile.userCode,
            occupantName: userProfile.displayName,
            avatarIndex: userProfile.avatarIndex,
            avatarUri: userProfile.avatarUri,
            frameId: userProfile.equippedFrameId,
            vipLevel: userProfile.vipLevel,
            isHost: true,
            isMuted: true,
            isLocked: false,
            isLocalUser: true,
            isModeratorSeat: false,
            isVipSeat: true,
            charismaPoints: 0,
          };
        }
        return {
          id: `${roomId}_seat_${idx}`,
          roomId,
          seatIndex: idx,
          occupantId: null,
          occupantCode: null,
          occupantName: null,
          avatarIndex: 0,
          avatarUri: null,
          frameId: null,
          vipLevel: 0,
          isHost: false,
          isMuted: false,
          isLocked: false,
          isLocalUser: false,
          isModeratorSeat: false,
          isVipSeat: false,
          charismaPoints: 0,
        };
      });

      const welcomeMsg: RoomMessage = {
        id: makeId('msg'),
        roomId,
        senderId: 'system',
        senderName: 'النظام',
        senderVipLevel: 0,
        senderWealthLevel: 1,
        senderCharmLevel: 1,
        senderAvatarIndex: 0,
        senderAvatarUri: null,
        isSenderRoomOwner: false,
        content: `مرحباً بكم في ${cleanTitle} • ID الغرفة: ${roomId}`,
        messageType: 'SYSTEM',
        giftEmoji: null,
        timestamp: now,
      };

      commitDb((prev) => ({
        ...prev,
        rooms: [newRoom, ...prev.rooms],
        micSeats: [...prev.micSeats, ...seats],
        messages: [...prev.messages, welcomeMsg],
        roomPresences: [
          ...prev.roomPresences.filter((p) => p.userId !== userProfile.id),
          {
            id: `${roomId}_${userProfile.id}`,
            roomId,
            userId: userProfile.id,
            joinedAt: now,
            lastHeartbeatAt: now,
          },
        ],
      }));

      setCurrentRoomId(roomId);
      setIsRoomMinimized(false);
      setActiveOverlay('NONE' as SubOverlay);
      triggerEntranceUi(userProfile, db);
      showSnackbar(`تم إنشاء غرفتك #${roomId} بنجاح 🎙️`);
      return { ok: true, data: roomId };
    },
    [userProfile, db, enterRoom, commitDb, triggerEntranceUi, showSnackbar]
  );

  const minimizeRoom = useCallback(() => {
    setIsRoomMinimized(true);
  }, []);

  const restoreMinimizedRoom = useCallback(() => {
    setIsRoomMinimized(false);
    setActiveOverlay('NONE' as SubOverlay);
  }, []);

  const deleteRoom = useCallback<SadaContextValue['deleteRoom']>(
    (roomId) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      const room = db.rooms.find((r) => r.id === roomId);
      if (!room || room.ownerId !== userProfile.id) {
        return { ok: false, message: 'يمكن لمالك الغرفة فقط حذفها' };
      }
      if (currentRoomId === roomId) {
        voiceAudioEngine.stopMicCapture();
        setCurrentRoomId(null);
        setIsRoomMinimized(false);
      }
      commitDb((prev) => ({
        ...prev,
        rooms: prev.rooms.filter((r) => r.id !== roomId),
        micSeats: prev.micSeats.filter((s) => s.roomId !== roomId),
        messages: prev.messages.filter((m) => m.roomId !== roomId),
        roomBans: prev.roomBans.filter((b) => b.roomId !== roomId),
        roomPresences: prev.roomPresences.filter((p) => p.roomId !== roomId),
        micInvites: prev.micInvites.filter((i) => i.roomId !== roomId),
        roomUserCharisma: prev.roomUserCharisma.filter((c) => c.roomId !== roomId),
        followedRooms: prev.followedRooms.filter((f) => f.roomId !== roomId),
      }));
      showSnackbar('تم حذف الغرفة بنجاح');
      return { ok: true };
    },
    [userProfile, db.rooms, currentRoomId, commitDb, showSnackbar]
  );

  const updateRoomDetails = useCallback<SadaContextValue['updateRoomDetails']>(
    (roomId, title, topic, seatCount, pinCode, allowPkInvite) => {
      const room = db.rooms.find((r) => r.id === roomId);
      if (!room) return { ok: false, message: 'الغرفة غير موجودة' };
      const safeSeatCount = seatCount === 12 ? 12 : 8;
      const cleanPin = pinCode?.trim() ? pinCode.trim().slice(0, 6) : null;
      commitDb((prev) => {
        let nextSeats = prev.micSeats;
        const existingRoomSeats = prev.micSeats.filter((s) => s.roomId === roomId);
        if (safeSeatCount > existingRoomSeats.length) {
          const extras: MicSeat[] = [];
          for (let i = existingRoomSeats.length; i < safeSeatCount; i++) {
            extras.push({
              id: `${roomId}_seat_${i}`,
              roomId,
              seatIndex: i,
              occupantId: null,
              occupantCode: null,
              occupantName: null,
              avatarIndex: 0,
              avatarUri: null,
              frameId: null,
              vipLevel: 0,
              isHost: false,
              isMuted: false,
              isLocked: false,
              isLocalUser: false,
              isModeratorSeat: false,
              isVipSeat: false,
              charismaPoints: 0,
            });
          }
          nextSeats = [...nextSeats, ...extras];
        } else if (safeSeatCount < existingRoomSeats.length) {
          nextSeats = nextSeats.filter((s) => s.roomId !== roomId || s.seatIndex < safeSeatCount);
        }
        return {
          ...prev,
          micSeats: nextSeats,
          rooms: prev.rooms.map((r) =>
            r.id === roomId
              ? {
                  ...r,
                  title: title.trim() || r.title,
                  topic: topic.trim() || r.topic,
                  seatCount: safeSeatCount,
                  pinCode: cleanPin,
                  allowPkInvite: allowPkInvite ?? r.allowPkInvite,
                }
              : r
          ),
        };
      });
      showSnackbar('تم تحديث إعدادات الغرفة ✓');
      return { ok: true };
    },
    [db.rooms, commitDb, showSnackbar]
  );

  const updateRoomAvatar = useCallback(
    (roomId: string, dataUrl: string) => {
      commitDb((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, roomAvatarUri: dataUrl } : r)),
      }));
      showSnackbar('تم تحديث صورة الغرفة ✓');
    },
    [commitDb, showSnackbar]
  );

  const updateRoomBackground = useCallback(
    (roomId: string, backgroundIndex: number, customBackgroundUri: string | null = null) => {
      commitDb((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) =>
          r.id === roomId
            ? {
                ...r,
                backgroundIndex,
                customBackgroundUri,
              }
            : r
        ),
      }));
      showSnackbar(customBackgroundUri ? 'تم تعيين خلفية مخصصة للغرفة ✓' : 'تم تغيير خلفية الغرفة ✓');
    },
    [commitDb, showSnackbar]
  );

  const toggleShowMicTarget = useCallback(
    (roomId: string) => {
      commitDb((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, showMicTarget: !r.showMicTarget } : r)),
      }));
    },
    [commitDb]
  );

  const reportRoom = useCallback(
    (roomId: string, reason: string) => {
      if (!userProfile) return;
      commitDb((prev) => ({
        ...prev,
        roomReports: [
          ...prev.roomReports,
          {
            id: makeId('rep'),
            roomId,
            reporterId: userProfile.id,
            reason: reason.trim() || 'مخالفة',
            createdAt: Date.now(),
          },
        ],
      }));
      showSnackbar('تم إرسال البلاغ لمراجعة الإدارة');
    },
    [userProfile, commitDb, showSnackbar]
  );

  // ==================== Mic & Room Controls ====================

  const hopOnMic = useCallback<SadaContextValue['hopOnMic']>(
    async (seatIndex) => {
      if (!currentRoomId || !userProfile) return { ok: false, message: 'ادخل غرفة أولاً' };
      const targetSeat = db.micSeats.find(
        (s) => s.roomId === currentRoomId && s.seatIndex === seatIndex
      );
      if (!targetSeat) return { ok: false, message: 'المقعد غير موجود' };
      if (targetSeat.isLocked && currentRoom?.ownerId !== userProfile.id) {
        showSnackbar('هذا المقعد مقفل حالياً');
        return { ok: false, message: 'هذا المقعد مقفل حالياً' };
      }
      if (targetSeat.occupantId && targetSeat.occupantId !== userProfile.id) {
        showSnackbar('المقعد مشغول');
        return { ok: false, message: 'المقعد مشغول' };
      }

      const captured = await voiceAudioEngine.startMicCapture();
      if (userProfile.soundEffectsEnabled) voiceAudioEngine.playChime('MIC_ON');

      commitDb((prev) => ({
        ...prev,
        micSeats: prev.micSeats.map((s) => {
          if (s.roomId !== currentRoomId) return s;
          if (s.seatIndex === seatIndex) {
            return {
              ...s,
              occupantId: userProfile.id,
              occupantCode: userProfile.userCode,
              occupantName: userProfile.displayName,
              avatarIndex: userProfile.avatarIndex,
              avatarUri: userProfile.avatarUri,
              frameId: userProfile.equippedFrameId,
              vipLevel: userProfile.vipLevel,
              isHost: currentRoom?.ownerId === userProfile.id,
              isMuted: !captured,
              isLocked: false,
              isLocalUser: true,
            };
          }
          if (s.occupantId === userProfile.id || s.isLocalUser) {
            return {
              ...s,
              occupantId: null,
              occupantCode: null,
              occupantName: null,
              avatarIndex: 0,
              avatarUri: null,
              frameId: null,
              vipLevel: 0,
              isHost: false,
              isMuted: false,
              isLocalUser: false,
            };
          }
          return s;
        }),
      }));

      if (!captured) {
        showSnackbar('تم الصعود للمايك (مكتوم — فعّل إذن الميكروفون من المتصفح)');
      } else {
        showSnackbar(`صعدت على المايك رقم ${seatIndex + 1} 🎙️`);
      }
      return { ok: true };
    },
    [currentRoomId, currentRoom, userProfile, db.micSeats, commitDb, showSnackbar]
  );

  const leaveSeat = useCallback(
    (seatIndex: number) => {
      if (!currentRoomId) return;
      const seat = db.micSeats.find(
        (s) => s.roomId === currentRoomId && s.seatIndex === seatIndex
      );
      if (seat?.occupantId === userProfile?.id || seat?.isLocalUser) {
        voiceAudioEngine.stopMicCapture();
      }
      commitDb((prev) => ({
        ...prev,
        micSeats: prev.micSeats.map((s) =>
          s.roomId === currentRoomId && s.seatIndex === seatIndex
            ? {
                ...s,
                occupantId: null,
                occupantCode: null,
                occupantName: null,
                avatarIndex: 0,
                avatarUri: null,
                frameId: null,
                vipLevel: 0,
                isHost: false,
                isMuted: false,
                isLocalUser: false,
              }
            : s
        ),
      }));
    },
    [currentRoomId, db.micSeats, userProfile?.id, commitDb]
  );

  const toggleLocalMicMute = useCallback(async () => {
    if (!currentRoomId || !userProfile) return;
    const seat = db.micSeats.find(
      (s) => s.roomId === currentRoomId && (s.occupantId === userProfile.id || s.isLocalUser)
    );
    if (!seat) return;
    const willUnmute = seat.isMuted;
    let finalMuted = !willUnmute;
    if (willUnmute) {
      const ok = await voiceAudioEngine.startMicCapture();
      if (!ok) {
        finalMuted = true;
        showSnackbar('تعذر الوصول إلى الميكروفون — تحقق من أذونات المتصفح');
      } else if (userProfile.soundEffectsEnabled) {
        voiceAudioEngine.playChime('MIC_ON');
      }
    } else {
      voiceAudioEngine.stopMicCapture();
    }
    commitDb((prev) => ({
      ...prev,
      micSeats: prev.micSeats.map((s) =>
        s.id === seat.id ? { ...s, isMuted: finalMuted } : s
      ),
    }));
  }, [currentRoomId, userProfile, db.micSeats, commitDb, showSnackbar]);

  const toggleSeatMute = useCallback(
    (seatIndex: number) => {
      if (!currentRoomId) return;
      const seat = db.micSeats.find((s) => s.roomId === currentRoomId && s.seatIndex === seatIndex);
      if (!seat) return;
      const nextMuted = !seat.isMuted;
      if (seat.occupantId === userProfile?.id || seat.isLocalUser) {
        if (nextMuted) voiceAudioEngine.stopMicCapture();
        else void voiceAudioEngine.startMicCapture();
      }
      commitDb((prev) => ({
        ...prev,
        micSeats: prev.micSeats.map((s) =>
          s.id === seat.id ? { ...s, isMuted: nextMuted } : s
        ),
      }));
    },
    [currentRoomId, db.micSeats, userProfile?.id, commitDb]
  );

  const toggleSeatLock = useCallback(
    (seatIndex: number) => {
      if (!currentRoomId) return;
      commitDb((prev) => ({
        ...prev,
        micSeats: prev.micSeats.map((s) =>
          s.roomId === currentRoomId && s.seatIndex === seatIndex
            ? { ...s, isLocked: !s.isLocked }
            : s
        ),
      }));
    },
    [currentRoomId, commitDb]
  );

  const lockOrUnlockAllMics = useCallback(
    (lock: boolean) => {
      if (!currentRoomId) return;
      commitDb((prev) => ({
        ...prev,
        micSeats: prev.micSeats.map((s) =>
          s.roomId === currentRoomId && s.occupantId == null ? { ...s, isLocked: lock } : s
        ),
      }));
      showSnackbar(lock ? 'تم قفل جميع المقاعد الفارغة 🔒' : 'تم فتح جميع المقاعد 🔓');
    },
    [currentRoomId, commitDb, showSnackbar]
  );

  const muteAllMics = useCallback(
    (mute: boolean) => {
      if (!currentRoomId) return;
      if (mute) voiceAudioEngine.stopMicCapture();
      commitDb((prev) => ({
        ...prev,
        micSeats: prev.micSeats.map((s) =>
          s.roomId === currentRoomId && s.occupantId != null && !s.isHost
            ? { ...s, isMuted: mute }
            : s
        ),
      }));
      showSnackbar(mute ? 'تم كتم جميع المايكات' : 'تم فك كتم جميع المايكات');
    },
    [currentRoomId, commitDb, showSnackbar]
  );

  const toggleSeatModerator = useCallback(
    (seatIndex: number) => {
      if (!currentRoomId) return;
      commitDb((prev) => ({
        ...prev,
        micSeats: prev.micSeats.map((s) =>
          s.roomId === currentRoomId && s.seatIndex === seatIndex
            ? { ...s, isModeratorSeat: !s.isModeratorSeat }
            : s
        ),
      }));
    },
    [currentRoomId, commitDb]
  );

  const toggleSeatVipMode = useCallback(
    (seatIndex: number) => {
      if (!currentRoomId) return;
      commitDb((prev) => ({
        ...prev,
        micSeats: prev.micSeats.map((s) =>
          s.roomId === currentRoomId && s.seatIndex === seatIndex
            ? { ...s, isVipSeat: !s.isVipSeat }
            : s
        ),
      }));
    },
    [currentRoomId, commitDb]
  );

  const sendMicInvite = useCallback<SadaContextValue['sendMicInvite']>(
    (targetUserId, seatIndex) => {
      if (!currentRoomId || !userProfile) return { ok: false, message: 'لا توجد غرفة نشطة' };
      const freeSeat =
        seatIndex != null
          ? db.micSeats.find((s) => s.roomId === currentRoomId && s.seatIndex === seatIndex && !s.occupantId)
          : db.micSeats.find((s) => s.roomId === currentRoomId && !s.occupantId && !s.isLocked);
      if (!freeSeat) {
        showSnackbar('لا توجد مقاعد فارغة للدعوة');
        return { ok: false, message: 'لا توجد مقاعد فارغة' };
      }
      const targetUser = db.profiles.find((p) => p.id === targetUserId);
      commitDb((prev) => ({
        ...prev,
        micInvites: [
          ...prev.micInvites.filter(
            (i) => !(i.roomId === currentRoomId && i.toUserId === targetUserId)
          ),
          {
            id: makeId('inv'),
            roomId: currentRoomId,
            fromUserId: userProfile.id,
            fromName: userProfile.displayName,
            toUserId: targetUserId,
            seatIndex: freeSeat.seatIndex,
            createdAt: Date.now(),
          },
        ],
      }));
      showSnackbar(`تم إرسال دعوة المايك إلى ${targetUser?.displayName ?? 'المستخدم'}`);
      return { ok: true };
    },
    [currentRoomId, userProfile, db.micSeats, db.profiles, commitDb, showSnackbar]
  );

  const pullUserToMic = useCallback<SadaContextValue['pullUserToMic']>(
    (targetCodeOrId, seatIndex) => {
      const target = db.profiles.find(
        (p) => p.userCode === targetCodeOrId.trim() || p.id === targetCodeOrId.trim()
      );
      if (!target) {
        showSnackbar('لم يتم العثور على الحساب');
        return { ok: false, message: 'الحساب غير موجود' };
      }
      return sendMicInvite(target.id, seatIndex);
    },
    [db.profiles, sendMicInvite, showSnackbar]
  );

  const respondToMicInvite = useCallback(
    async (accept: boolean) => {
      if (!pendingMicInvite) return;
      const seatIdx = pendingMicInvite.seatIndex;
      commitDb((prev) => ({
        ...prev,
        micInvites: prev.micInvites.filter((i) => i.id !== pendingMicInvite.id),
      }));
      if (accept) {
        await hopOnMic(seatIdx);
      }
    },
    [pendingMicInvite, commitDb, hopOnMic]
  );

  const kickAndBanUserFromRoom = useCallback<SadaContextValue['kickAndBanUserFromRoom']>(
    (targetUserId, targetName, targetCode) => {
      if (!currentRoomId || !userProfile) return { ok: false };
      commitDb((prev) => ({
        ...prev,
        micSeats: prev.micSeats.map((s) =>
          s.roomId === currentRoomId && s.occupantId === targetUserId
            ? {
                ...s,
                occupantId: null,
                occupantCode: null,
                occupantName: null,
                avatarIndex: 0,
                avatarUri: null,
                frameId: null,
                vipLevel: 0,
                isHost: false,
                isMuted: false,
                isLocalUser: false,
              }
            : s
        ),
        roomPresences: prev.roomPresences.filter(
          (p) => !(p.roomId === currentRoomId && p.userId === targetUserId)
        ),
        roomBans: [
          ...prev.roomBans.filter((b) => !(b.roomId === currentRoomId && b.userId === targetUserId)),
          {
            id: `${currentRoomId}_${targetUserId}`,
            roomId: currentRoomId,
            userId: targetUserId,
            userName: targetName,
            userCode: targetCode,
            bannedAt: Date.now(),
          },
        ],
      }));
      showSnackbar(`تم طرد وحظر ${targetName} من الغرفة`);
      return { ok: true };
    },
    [currentRoomId, userProfile, commitDb, showSnackbar]
  );

  const unbanUserFromRoom = useCallback(
    (targetUserId: string) => {
      if (!currentRoomId) return;
      commitDb((prev) => ({
        ...prev,
        roomBans: prev.roomBans.filter(
          (b) => !(b.roomId === currentRoomId && b.userId === targetUserId)
        ),
      }));
      showSnackbar('تم إلغاء الحظر بنجاح');
    },
    [currentRoomId, commitDb, showSnackbar]
  );

  const clearRoomMessages = useCallback(() => {
    if (!currentRoomId) return;
    commitDb((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.roomId !== currentRoomId),
    }));
    showSnackbar('تم مسح سجل دردشة الغرفة');
  }, [currentRoomId, commitDb, showSnackbar]);

  const clearUserRoomCharisma = useCallback(
    (targetUserId: string, targetName: string) => {
      if (!currentRoomId) return;
      commitDb((prev) => ({
        ...prev,
        roomUserCharisma: prev.roomUserCharisma.filter(
          (c) => !(c.roomId === currentRoomId && c.userId === targetUserId)
        ),
      }));
      showSnackbar(`تم تصفير كاريزما ${targetName} في الغرفة`);
    },
    [currentRoomId, commitDb, showSnackbar]
  );

  const toggleMonitor = useCallback(() => {
    voiceAudioEngine.setMonitorEnabled(!voiceAudioEngine.getSnapshot().isMonitorEnabled);
  }, []);

  const toggleLanBroadcast = useCallback(() => {
    voiceAudioEngine.setLanBroadcastEnabled(!voiceAudioEngine.getSnapshot().isLanBroadcastEnabled);
  }, []);

  const toggleSpeakerMute = useCallback(() => {
    voiceAudioEngine.setSpeakerMuted(!voiceAudioEngine.getSnapshot().isSpeakerMuted);
  }, []);

  const toggleEntryAndGiftEffects = useCallback(() => {
    if (!userProfile) return;
    commitDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === userProfile.id
          ? { ...p, showEntryAndGiftEffects: !p.showEntryAndGiftEffects }
          : p
      ),
    }));
  }, [userProfile, commitDb]);

  const toggleMicSeatEffects = useCallback(() => {
    if (!userProfile) return;
    commitDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === userProfile.id ? { ...p, showMicSeatEffects: !p.showMicSeatEffects } : p
      ),
    }));
  }, [userProfile, commitDb]);

  const toggleHideRoomChatText = useCallback(() => {
    if (!userProfile) return;
    commitDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === userProfile.id ? { ...p, hideRoomChatText: !p.hideRoomChatText } : p
      ),
    }));
  }, [userProfile, commitDb]);

  const triggerSeatEmoji = useCallback(
    (emoji: string) => {
      if (!currentRoomId || !userProfile) return;
      const mySeat = db.micSeats.find(
        (s) => s.roomId === currentRoomId && (s.occupantId === userProfile.id || s.isLocalUser)
      );
      if (!mySeat) {
        showSnackbar('اصعد على المايك أولاً لإرسال الإيموجي');
        return;
      }
      setSeatEmojiReactions((prev) => ({
        ...prev,
        [mySeat.seatIndex]: { emoji, expiresAt: Date.now() + 3500 },
      }));
    },
    [currentRoomId, userProfile, db.micSeats, showSnackbar]
  );

  // ==================== Messaging, Gifts, PK, Lucky Wheel ====================

  const sendRoomMessage = useCallback(
    (content: string) => {
      if (!currentRoomId || !userProfile || !content.trim()) return;
      const msg: RoomMessage = {
        id: makeId('msg'),
        roomId: currentRoomId,
        senderId: userProfile.id,
        senderName: userProfile.displayName,
        senderVipLevel: userProfile.vipLevel,
        senderWealthLevel: userProfile.wealthLevel,
        senderCharmLevel: userProfile.charmLevel,
        senderAvatarIndex: userProfile.avatarIndex,
        senderAvatarUri: userProfile.avatarUri,
        isSenderRoomOwner: currentRoom?.ownerId === userProfile.id,
        content: content.trim(),
        messageType: 'CHAT',
        giftEmoji: null,
        timestamp: Date.now(),
      };
      commitDb((prev) => ({
        ...prev,
        messages: [...prev.messages, msg],
      }));
    },
    [currentRoomId, userProfile, currentRoom, commitDb]
  );

  const sendGiftInRoom = useCallback<SadaContextValue['sendGiftInRoom']>(
    (gift, seatIndex, quantity, allSeated) => {
      if (!currentRoomId || !userProfile) return { ok: false, message: 'ادخل غرفة أولاً' };
      if (userProfile.vipLevel < gift.vipRequired) {
        const m = `هذه الهدية تتطلب VIP${gift.vipRequired}`;
        showSnackbar(m);
        return { ok: false, message: m };
      }

      const targets = allSeated
        ? micSeats.filter((s) => s.occupantId != null)
        : micSeats.filter((s) => s.seatIndex === seatIndex && s.occupantId != null);

      if (targets.length === 0) {
        showSnackbar('اختر مستلماً على المايك أولاً');
        return { ok: false, message: 'اختر مستلماً على المايك أولاً' };
      }

      const safeQty = Math.max(1, quantity);
      const discountPct = vipDiscountForLevel(userProfile.vipLevel);
      const unitAfterDiscount = Math.max(1, Math.round((gift.priceCoins * (100 - discountPct)) / 100));
      const costPerRecipient = unitAfterDiscount * safeQty;
      const totalCost = costPerRecipient * targets.length;

      if (userProfile.coins < totalCost) {
        showSnackbar(`رصيد العملات غير كافٍ (${totalCost} عملة)`);
        return { ok: false, message: 'رصيد العملات غير كافٍ' };
      }

      const now = Date.now();
      const diamondsPerRecipient = Math.max(1, Math.floor(costPerRecipient / 2));

      commitDb((prev) => {
        let nextProfiles = [...prev.profiles];
        const nextGiftLogs = [...prev.giftLogs];
        const nextMessages = [...prev.messages];
        const nextTransactions = [...prev.transactions];
        let nextCharisma = [...prev.roomUserCharisma];
        let nextAgencies = [...prev.agencies];
        let nextAgencyMembers = [...prev.agencyMembers];
        let nextRooms = [...prev.rooms];

        // Deduct sender coins & update wealth level
        const sender = nextProfiles.find((p) => p.id === userProfile.id)!;
        const newTotalSpent = sender.totalCoinsSpent + totalCost;
        const newWealthLevel = calculateLevelFromTotalCoins(newTotalSpent);
        let senderUpdated: UserProfile = {
          ...sender,
          coins: sender.coins - totalCost,
          totalCoinsSpent: newTotalSpent,
          wealthLevel: newWealthLevel,
        };
        nextProfiles = nextProfiles.map((p) => (p.id === sender.id ? senderUpdated : p));

        nextTransactions.push({
          id: makeId('tx'),
          ownerId: sender.id,
          title: `إرسال ${gift.name} x${safeQty}`,
          category: 'GIFT',
          amount: totalCost,
          isCredit: false,
          currency: 'COINS',
          timestamp: now,
        });

        const room = nextRooms.find((r) => r.id === currentRoomId);
        let pkLeftAdd = 0;
        let pkRightAdd = 0;
        const halfSeats = Math.floor((room?.seatCount ?? 8) / 2);

        for (const tSeat of targets) {
          const rid = tSeat.occupantId!;
          const rec = nextProfiles.find((p) => p.id === rid);
          if (rec) {
            const newDiamondsEarned = rec.totalDiamondsEarned + diamondsPerRecipient;
            const newCharmLevel = calculateLevelFromTotalCoins(newDiamondsEarned);
            let updatedRec: UserProfile = {
              ...rec,
              diamonds: rec.diamonds + diamondsPerRecipient,
              totalDiamondsEarned: newDiamondsEarned,
              charmLevel: newCharmLevel,
            };

            // CP Intimacy XP boost if sender & recipient are CP partners
            if (senderUpdated.cpPartnerId === updatedRec.id && updatedRec.id !== senderUpdated.id) {
              const newCpXp = senderUpdated.cpXp + costPerRecipient;
              const newCpLvl = calculateCpLevelFromXp(newCpXp);
              senderUpdated = { ...senderUpdated, cpXp: newCpXp, cpLevel: newCpLvl };
              updatedRec = { ...updatedRec, cpXp: newCpXp, cpLevel: newCpLvl };
              nextProfiles = nextProfiles.map((p) => (p.id === senderUpdated.id ? senderUpdated : p));
            }

            nextProfiles = nextProfiles.map((p) => (p.id === updatedRec.id ? updatedRec : p));

            // Agency commission if recipient belongs to an agency
            if (updatedRec.agencyId) {
              const ag = nextAgencies.find((a) => a.id === updatedRec.agencyId);
              if (ag) {
                const comm = Math.max(5, Math.floor((costPerRecipient * ag.commissionPercent) / 100));
                const newTotalD = ag.totalDiamonds + diamondsPerRecipient;
                const newLevel = Math.min(20, 1 + Math.floor(newTotalD / 25000));
                nextAgencies = nextAgencies.map((a) =>
                  a.id === ag.id
                    ? {
                        ...a,
                        totalDiamonds: newTotalD,
                        claimableDiamonds: a.claimableDiamonds + comm,
                        level: newLevel,
                      }
                    : a
                );
                nextAgencyMembers = nextAgencyMembers.map((m) =>
                  m.agencyId === ag.id && m.userId === updatedRec.id
                    ? { ...m, diamondsEarned: m.diamondsEarned + diamondsPerRecipient }
                    : m
                );
              }
            }
          }

          // 24h Room User Charisma
          const charKey = `${currentRoomId}_${rid}`;
          const existingChar = nextCharisma.find((c) => c.id === charKey && c.expiresAt > now);
          if (existingChar) {
            nextCharisma = nextCharisma.map((c) =>
              c.id === charKey ? { ...c, points: c.points + costPerRecipient } : c
            );
          } else {
            nextCharisma = [
              ...nextCharisma.filter((c) => c.id !== charKey),
              {
                id: charKey,
                roomId: currentRoomId,
                userId: rid,
                points: costPerRecipient,
                windowStartAt: now,
                expiresAt: now + 24 * 60 * 60 * 1000,
              },
            ];
          }

          // PK Team scoring
          if (room?.pkActive) {
            if (tSeat.seatIndex < halfSeats) pkLeftAdd += costPerRecipient;
            else pkRightAdd += costPerRecipient;
          }

          nextGiftLogs.push({
            id: makeId('glog'),
            roomId: currentRoomId,
            senderId: sender.id,
            senderName: sender.displayName,
            senderAvatarIndex: sender.avatarIndex,
            senderAvatarUri: sender.avatarUri,
            senderFrameId: sender.equippedFrameId,
            recipientId: rid,
            recipientName: tSeat.occupantName ?? 'عضو',
            recipientAvatarIndex: tSeat.avatarIndex,
            recipientAvatarUri: tSeat.avatarUri,
            recipientFrameId: tSeat.frameId,
            giftId: gift.id,
            giftName: gift.name,
            giftEmoji: gift.emoji,
            coinsSpent: costPerRecipient,
            diamondsAwarded: diamondsPerRecipient,
            timestamp: now,
          });
        }

        if (room?.pkActive && (pkLeftAdd > 0 || pkRightAdd > 0)) {
          nextRooms = nextRooms.map((r) =>
            r.id === currentRoomId
              ? { ...r, pkLeftScore: r.pkLeftScore + pkLeftAdd, pkRightScore: r.pkRightScore + pkRightAdd }
              : r
          );
        }

        const recipientSummary =
          targets.length > 1 ? `الجميع (${targets.length})` : targets[0].occupantName ?? 'عضو';

        nextMessages.push({
          id: makeId('msg'),
          roomId: currentRoomId,
          senderId: sender.id,
          senderName: sender.displayName,
          senderVipLevel: sender.vipLevel,
          senderWealthLevel: senderUpdated.wealthLevel,
          senderCharmLevel: senderUpdated.charmLevel,
          senderAvatarIndex: sender.avatarIndex,
          senderAvatarUri: sender.avatarUri,
          isSenderRoomOwner: room?.ownerId === sender.id,
          content: `أهدى ${gift.name} x${safeQty} إلى ${recipientSummary} (${totalCost} 🪙)`,
          messageType: 'GIFT',
          giftEmoji: gift.emoji,
          timestamp: now,
        });

        return {
          ...prev,
          profiles: nextProfiles,
          giftLogs: nextGiftLogs,
          messages: nextMessages,
          transactions: nextTransactions,
          roomUserCharisma: nextCharisma,
          agencies: nextAgencies,
          agencyMembers: nextAgencyMembers,
          rooms: nextRooms,
        };
      });

      const recipientSummary =
        targets.length > 1 ? `الجميع (${targets.length})` : targets[0].occupantName ?? 'عضو';
      if (userProfile.showEntryAndGiftEffects) {
        setGiftBanner({
          senderName: userProfile.displayName,
          recipientName: recipientSummary,
          giftName: gift.name,
          giftEmoji: gift.emoji,
          quantity: safeQty,
          coinsSpent: totalCost,
        });
        if (giftTimerRef.current) window.clearTimeout(giftTimerRef.current);
        giftTimerRef.current = window.setTimeout(() => setGiftBanner(null), 4200);
      }
      if (userProfile.soundEffectsEnabled) voiceAudioEngine.playChime('GIFT');

      return { ok: true };
    },
    [currentRoomId, userProfile, micSeats, commitDb, showSnackbar]
  );

  const startRoomPk = useCallback<SadaContextValue['startRoomPk']>(
    (durationMinutes, title, leftLabel, rightLabel) => {
      if (!currentRoomId || !userProfile) return { ok: false };
      if (currentRoom?.ownerId !== userProfile.id) {
        showSnackbar('فقط مالك الغرفة يمكنه بدء تحدي PK');
        return { ok: false };
      }
      const now = Date.now();
      const endAt = now + durationMinutes * 60 * 1000;
      commitDb((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) =>
          r.id === currentRoomId
            ? {
                ...r,
                pkActive: true,
                pkTitle: title.trim() || 'تحدي PK',
                pkLeftLabel: leftLabel.trim() || 'الفريق الأزرق',
                pkRightLabel: rightLabel.trim() || 'الفريق الأحمر',
                pkLeftScore: 0,
                pkRightScore: 0,
                pkStartAt: now,
                pkEndAt: endAt,
              }
            : r
        ),
        messages: [
          ...prev.messages,
          {
            id: makeId('msg'),
            roomId: currentRoomId,
            senderId: 'system',
            senderName: 'النظام',
            senderVipLevel: 0,
            senderWealthLevel: 1,
            senderCharmLevel: 1,
            senderAvatarIndex: 0,
            senderAvatarUri: null,
            isSenderRoomOwner: false,
            content: `⚔️ بدأ تحدي PK: ${title.trim() || 'تحدي PK'} (${durationMinutes} دقيقة)!`,
            messageType: 'SYSTEM',
            giftEmoji: null,
            timestamp: now,
          },
        ],
      }));
      showSnackbar('بدأ تحدي PK الموقّت! ⚔️');
      return { ok: true };
    },
    [currentRoomId, currentRoom, userProfile, commitDb, showSnackbar]
  );

  const finishRoomPk = useCallback(
    (endedByOwner: boolean) => {
      if (!currentRoomId || !currentRoom?.pkActive) return;
      const l = currentRoom.pkLeftScore;
      const r = currentRoom.pkRightScore;
      const resultText =
        l === r
          ? `انتهى تحدي PK بالتعادل (${l} - ${r}) 🤝`
          : l > r
            ? `فاز ${currentRoom.pkLeftLabel} بنتيجة ${l} مقابل ${r} 🏆`
            : `فاز ${currentRoom.pkRightLabel} بنتيجة ${r} مقابل ${l} 🏆`;
      commitDb((prev) => ({
        ...prev,
        rooms: prev.rooms.map((rm) =>
          rm.id === currentRoomId ? { ...rm, pkActive: false } : rm
        ),
        messages: [
          ...prev.messages,
          {
            id: makeId('msg'),
            roomId: currentRoomId,
            senderId: 'system',
            senderName: 'النظام',
            senderVipLevel: 0,
            senderWealthLevel: 1,
            senderCharmLevel: 1,
            senderAvatarIndex: 0,
            senderAvatarUri: null,
            isSenderRoomOwner: false,
            content: endedByOwner ? `أنهى المضيف التحدي: ${resultText}` : resultText,
            messageType: 'SYSTEM',
            giftEmoji: null,
            timestamp: Date.now(),
          },
        ],
      }));
      showSnackbar(resultText);
    },
    [currentRoomId, currentRoom, commitDb, showSnackbar]
  );

  const playLuckyWheel = useCallback<SadaContextValue['playLuckyWheel']>(
    (betCoins) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      if (userProfile.coins < betCoins) {
        showSnackbar('رصيد العملات غير كافٍ');
        return { ok: false, message: 'رصيد غير كافٍ' };
      }
      const multipliers = [0, 0.5, 1, 1.5, 2, 3];
      const mult = multipliers[Math.floor(Math.random() * multipliers.length)];
      const won = Math.round(betCoins * mult);
      const now = Date.now();
      commitDb((prev) => {
        const sender = prev.profiles.find((p) => p.id === userProfile.id)!;
        const newSpent = sender.totalCoinsSpent + betCoins;
        const newWealth = calculateLevelFromTotalCoins(newSpent);
        const existingBadges = sender.earnedBadges ?? [];
        const earnedIds = new Set(existingBadges.map((b) => b.badgeId));
        const nextBadges = [...existingBadges];
        if (mult >= 2 && !earnedIds.has('badge_weekly_game')) {
          nextBadges.push({ badgeId: 'badge_weekly_game', earnedAt: now });
        }
        if (mult >= 3 && !earnedIds.has('badge_lucky_crystal')) {
          nextBadges.push({ badgeId: 'badge_lucky_crystal', earnedAt: now });
        }
        return {
          ...prev,
          profiles: prev.profiles.map((p) =>
            p.id === sender.id
              ? {
                  ...p,
                  coins: p.coins - betCoins + won,
                  totalCoinsSpent: newSpent,
                  wealthLevel: newWealth,
                  earnedBadges: nextBadges,
                }
              : p
          ),
          transactions: [
            ...prev.transactions,
            {
              id: makeId('tx'),
              ownerId: sender.id,
              title: won > 0 ? `ربح عجلة الحظ (+${won} عملة)` : `دوران عجلة الحظ (-${betCoins})`,
              category: 'GAME',
              amount: won > 0 ? won : betCoins,
              isCredit: won > 0,
              currency: 'COINS',
              timestamp: now,
            },
          ],
        };
      });
      if (won > betCoins) showSnackbar(`مبروك! ربحت ${won} عملة من عجلة الحظ 🎉`);
      else if (won > 0) showSnackbar(`حصلت على ${won} عملة من العجلة 🎰`);
      else showSnackbar('حظاً أوفر في الدوران القادم!');
      return { ok: true, data: won };
    },
    [userProfile, commitDb, showSnackbar]
  );

  // ==================== Relations & Direct Chat ====================

  const followByCode = useCallback<SadaContextValue['followByCode']>(
    (targetCodeOrId) => {
      if (!userProfile) return { ok: false };
      const clean = targetCodeOrId.trim();
      const target = db.profiles.find((p) => p.userCode === clean || p.id === clean);
      if (!target) {
        showSnackbar('لم يتم العثور على المستخدم');
        return { ok: false, message: 'غير موجود' };
      }
      if (target.id === userProfile.id) return { ok: false };

      const existing = db.relations.find(
        (r) => r.ownerId === userProfile.id && r.targetId === target.id
      );
      const nextFollow = !(existing?.isFollowing ?? false);
      const delta = nextFollow ? 1 : -1;

      commitDb((prev) => {
        const nextRels = existing
          ? prev.relations.map((r) =>
              r.id === existing.id ? { ...r, isFollowing: nextFollow, updatedAt: Date.now() } : r
            )
          : [
              ...prev.relations,
              {
                id: `${userProfile.id}_${target.id}`,
                ownerId: userProfile.id,
                targetId: target.id,
                targetName: target.displayName,
                targetCode: target.userCode,
                targetAvatarIndex: target.avatarIndex,
                targetAvatarUri: target.avatarUri,
                targetVipLevel: target.vipLevel,
                isFollowing: true,
                isFriend: false,
                isBlocked: false,
                updatedAt: Date.now(),
              },
            ];
        return {
          ...prev,
          relations: nextRels,
          profiles: prev.profiles.map((p) => {
            if (p.id === userProfile.id) {
              return { ...p, followingCount: Math.max(0, p.followingCount + delta) };
            }
            if (p.id === target.id) {
              return { ...p, followersCount: Math.max(0, p.followersCount + delta) };
            }
            return p;
          }),
        };
      });
      showSnackbar(nextFollow ? `تمت متابعة ${target.displayName} ✓` : `تم إلغاء متابعة ${target.displayName}`);
      return { ok: true };
    },
    [userProfile, db.profiles, db.relations, commitDb, showSnackbar]
  );

  const toggleFriendByCode = useCallback<SadaContextValue['toggleFriendByCode']>(
    (targetCodeOrId) => {
      if (!userProfile) return { ok: false };
      const clean = targetCodeOrId.trim();
      const target = db.profiles.find((p) => p.userCode === clean || p.id === clean);
      if (!target || target.id === userProfile.id) return { ok: false };
      const existing = db.relations.find(
        (r) => r.ownerId === userProfile.id && r.targetId === target.id
      );
      const nextFriend = !(existing?.isFriend ?? false);
      const delta = nextFriend ? 1 : -1;

      commitDb((prev) => {
        const nextRels = existing
          ? prev.relations.map((r) =>
              r.id === existing.id ? { ...r, isFriend: nextFriend, updatedAt: Date.now() } : r
            )
          : [
              ...prev.relations,
              {
                id: `${userProfile.id}_${target.id}`,
                ownerId: userProfile.id,
                targetId: target.id,
                targetName: target.displayName,
                targetCode: target.userCode,
                targetAvatarIndex: target.avatarIndex,
                targetAvatarUri: target.avatarUri,
                targetVipLevel: target.vipLevel,
                isFollowing: false,
                isFriend: true,
                isBlocked: false,
                updatedAt: Date.now(),
              },
            ];
        return {
          ...prev,
          relations: nextRels,
          profiles: prev.profiles.map((p) =>
            p.id === userProfile.id ? { ...p, friendsCount: Math.max(0, p.friendsCount + delta) } : p
          ),
        };
      });
      showSnackbar(nextFriend ? `تمت إضافة ${target.displayName} كصديق 🤝` : `تمت إزالة ${target.displayName} من الأصدقاء`);
      return { ok: true };
    },
    [userProfile, db.profiles, db.relations, commitDb, showSnackbar]
  );

  const toggleBlockByCode = useCallback<SadaContextValue['toggleBlockByCode']>(
    (targetCodeOrId) => {
      if (!userProfile) return { ok: false };
      const clean = targetCodeOrId.trim();
      const target = db.profiles.find((p) => p.userCode === clean || p.id === clean);
      if (!target || target.id === userProfile.id) return { ok: false };
      const existing = db.relations.find(
        (r) => r.ownerId === userProfile.id && r.targetId === target.id
      );
      const nextBlocked = !(existing?.isBlocked ?? false);
      commitDb((prev) => ({
        ...prev,
        relations: existing
          ? prev.relations.map((r) =>
              r.id === existing.id
                ? {
                    ...r,
                    isBlocked: nextBlocked,
                    isFollowing: nextBlocked ? false : r.isFollowing,
                    isFriend: nextBlocked ? false : r.isFriend,
                    updatedAt: Date.now(),
                  }
                : r
            )
          : [
              ...prev.relations,
              {
                id: `${userProfile.id}_${target.id}`,
                ownerId: userProfile.id,
                targetId: target.id,
                targetName: target.displayName,
                targetCode: target.userCode,
                targetAvatarIndex: target.avatarIndex,
                targetAvatarUri: target.avatarUri,
                targetVipLevel: target.vipLevel,
                isFollowing: false,
                isFriend: false,
                isBlocked: true,
                updatedAt: Date.now(),
              },
            ],
      }));
      showSnackbar(nextBlocked ? `تم حظر ${target.displayName}` : `تم فك الحظر عن ${target.displayName}`);
      return { ok: true };
    },
    [userProfile, db.profiles, db.relations, commitDb, showSnackbar]
  );

  const toggleFollowRoom = useCallback(
    (roomId: string) => {
      if (!userProfile) return;
      const exists = db.followedRooms.some(
        (f) => f.userId === userProfile.id && f.roomId === roomId
      );
      commitDb((prev) => ({
        ...prev,
        followedRooms: exists
          ? prev.followedRooms.filter((f) => !(f.userId === userProfile.id && f.roomId === roomId))
          : [
              ...prev.followedRooms,
              { id: `${userProfile.id}_${roomId}`, userId: userProfile.id, roomId, followedAt: Date.now() },
            ],
      }));
      showSnackbar(exists ? 'تم إلغاء متابعة الغرفة' : 'تمت متابعة الغرفة ✓');
    },
    [userProfile, db.followedRooms, commitDb, showSnackbar]
  );

  const sendDirectMessage = useCallback<SadaContextValue['sendDirectMessage']>(
    (peer, content) => {
      if (!userProfile || !content.trim()) return { ok: false };
      const now = Date.now();
      const text = content.trim();
      const senderCopy: DirectMessage = {
        id: makeId('dm'),
        ownerId: userProfile.id,
        peerId: peer.id,
        peerName: peer.displayName,
        peerCode: peer.userCode,
        peerAvatarIndex: peer.avatarIndex,
        peerAvatarUri: peer.avatarUri,
        peerVipLevel: peer.vipLevel,
        senderId: userProfile.id,
        content: text,
        timestamp: now,
      };
      const receiverCopy: DirectMessage = {
        id: makeId('dm'),
        ownerId: peer.id,
        peerId: userProfile.id,
        peerName: userProfile.displayName,
        peerCode: userProfile.userCode,
        peerAvatarIndex: userProfile.avatarIndex,
        peerAvatarUri: userProfile.avatarUri,
        peerVipLevel: userProfile.vipLevel,
        senderId: userProfile.id,
        content: text,
        timestamp: now,
      };
      commitDb((prev) => ({
        ...prev,
        directMessages: [...prev.directMessages, senderCopy, receiverCopy],
      }));
      return { ok: true };
    },
    [userProfile, commitDb]
  );

  // ==================== Agency ====================

  const createAgency = useCallback<SadaContextValue['createAgency']>(
    (name, description) => {
      if (!userProfile) return { ok: false, message: 'سجل الدخول أولاً' };
      const cleanName = name.trim();
      if (!cleanName) return { ok: false, message: 'أدخل اسم الوكالة' };
      if (userProfile.agencyId) {
        showSnackbar('أنت منضم بالفعل إلى وكالة، غادرها أولاً');
        return { ok: false, message: 'منضم لوكالة بالفعل' };
      }
      const agId = makeId('ag');
      const code = `AG-${1000 + Math.floor(Math.random() * 9000)}`;
      const agency: Agency = {
        id: agId,
        name: cleanName,
        code,
        ownerId: userProfile.id,
        ownerName: userProfile.displayName,
        level: 1,
        commissionPercent: 15,
        memberCount: 1,
        totalDiamonds: 0,
        claimableDiamonds: 0,
        isJoined: true,
        description: description.trim() || 'وكالة مضيفين رسمية في Masoudi',
      };
      const ownerMember: AgencyMember = {
        id: `${agId}_${userProfile.id}`,
        agencyId: agId,
        userId: userProfile.id,
        userCode: userProfile.userCode,
        name: userProfile.displayName,
        avatarIndex: userProfile.avatarIndex,
        avatarUri: userProfile.avatarUri,
        role: 'OWNER',
        diamondsEarned: 0,
        micHours: 0,
        micSecondsTotal: 0,
        isLocalUser: true,
      };
      commitDb((prev) => ({
        ...prev,
        agencies: [...prev.agencies, agency],
        agencyMembers: [...prev.agencyMembers, ownerMember],
        profiles: prev.profiles.map((p) =>
          p.id === userProfile.id ? { ...p, agencyId: agId, agencyRole: 'OWNER' } : p
        ),
      }));
      showSnackbar(`تم إنشاء وكالة ${cleanName} • كود: ${code}`);
      return { ok: true };
    },
    [userProfile, commitDb, showSnackbar]
  );

  const joinAgencyByCode = useCallback<SadaContextValue['joinAgencyByCode']>(
    (code) => {
      if (!userProfile) return { ok: false };
      if (userProfile.agencyId) {
        showSnackbar('غادر وكالتك الحالية أولاً');
        return { ok: false };
      }
      const clean = code.trim().toUpperCase();
      const ag = db.agencies.find((a) => a.code.toUpperCase() === clean);
      if (!ag) {
        showSnackbar('كود الوكالة غير صحيح');
        return { ok: false, message: 'كود غير صحيح' };
      }
      commitDb((prev) => ({
        ...prev,
        agencies: prev.agencies.map((a) =>
          a.id === ag.id ? { ...a, memberCount: a.memberCount + 1, isJoined: true } : a
        ),
        agencyMembers: [
          ...prev.agencyMembers.filter((m) => !(m.agencyId === ag.id && m.userId === userProfile.id)),
          {
            id: `${ag.id}_${userProfile.id}`,
            agencyId: ag.id,
            userId: userProfile.id,
            userCode: userProfile.userCode,
            name: userProfile.displayName,
            avatarIndex: userProfile.avatarIndex,
            avatarUri: userProfile.avatarUri,
            role: 'HOST',
            diamondsEarned: 0,
            micHours: 0,
            micSecondsTotal: 0,
            isLocalUser: true,
          },
        ],
        profiles: prev.profiles.map((p) =>
          p.id === userProfile.id ? { ...p, agencyId: ag.id, agencyRole: 'HOST' } : p
        ),
      }));
      showSnackbar(`انضممت إلى ${ag.name} كمضيف بنجاح ✓`);
      return { ok: true };
    },
    [userProfile, db.agencies, commitDb, showSnackbar]
  );

  const inviteHostByCode = useCallback<SadaContextValue['inviteHostByCode']>(
    (codeOrId) => {
      if (!userProfile?.agencyId || userProfile.agencyRole !== 'OWNER') {
        showSnackbar('فقط مالك الوكالة يمكنه دعوة مضيفين');
        return { ok: false };
      }
      const clean = codeOrId.trim();
      const target = db.profiles.find((p) => p.userCode === clean || p.id === clean);
      if (!target) {
        showSnackbar('لم يتم العثور على الحساب');
        return { ok: false };
      }
      if (target.agencyId) {
        showSnackbar(`${target.displayName} منضم بالفعل إلى وكالة أخرى`);
        return { ok: false };
      }
      const agId = userProfile.agencyId;
      commitDb((prev) => ({
        ...prev,
        agencies: prev.agencies.map((a) =>
          a.id === agId ? { ...a, memberCount: a.memberCount + 1 } : a
        ),
        agencyMembers: [
          ...prev.agencyMembers,
          {
            id: `${agId}_${target.id}`,
            agencyId: agId,
            userId: target.id,
            userCode: target.userCode,
            name: target.displayName,
            avatarIndex: target.avatarIndex,
            avatarUri: target.avatarUri,
            role: 'HOST',
            diamondsEarned: 0,
            micHours: 0,
            micSecondsTotal: 0,
            isLocalUser: false,
          },
        ],
        profiles: prev.profiles.map((p) =>
          p.id === target.id ? { ...p, agencyId: agId, agencyRole: 'HOST' } : p
        ),
      }));
      showSnackbar(`تمت إضافة ${target.displayName} للوكالة بنجاح ✓`);
      return { ok: true };
    },
    [userProfile, db.profiles, commitDb, showSnackbar]
  );

  const removeHostFromAgency = useCallback<SadaContextValue['removeHostFromAgency']>(
    (memberId) => {
      if (!userProfile?.agencyId || userProfile.agencyRole !== 'OWNER') return { ok: false };
      const member = db.agencyMembers.find((m) => m.id === memberId);
      if (!member || member.role === 'OWNER') return { ok: false };
      commitDb((prev) => ({
        ...prev,
        agencyMembers: prev.agencyMembers.filter((m) => m.id !== memberId),
        agencies: prev.agencies.map((a) =>
          a.id === member.agencyId ? { ...a, memberCount: Math.max(1, a.memberCount - 1) } : a
        ),
        profiles: prev.profiles.map((p) =>
          p.id === member.userId && p.agencyId === member.agencyId
            ? { ...p, agencyId: null, agencyRole: 'NONE' }
            : p
        ),
      }));
      showSnackbar(`تمت إزالة ${member.name} من الوكالة`);
      return { ok: true };
    },
    [userProfile, db.agencyMembers, commitDb, showSnackbar]
  );

  const claimAgencyCommission = useCallback<SadaContextValue['claimAgencyCommission']>(
    (agencyId) => {
      if (!userProfile) return { ok: false };
      const ag = db.agencies.find((a) => a.id === agencyId);
      if (!ag || ag.claimableDiamonds <= 0) {
        showSnackbar('لا توجد أرباح معلقة للتحصيل حالياً');
        return { ok: false };
      }
      const amount = ag.claimableDiamonds;
      commitDb((prev) => ({
        ...prev,
        agencies: prev.agencies.map((a) =>
          a.id === agencyId ? { ...a, claimableDiamonds: 0 } : a
        ),
        profiles: prev.profiles.map((p) =>
          p.id === userProfile.id ? { ...p, diamonds: p.diamonds + amount } : p
        ),
        transactions: [
          ...prev.transactions,
          {
            id: makeId('tx'),
            ownerId: userProfile.id,
            title: `تحصيل عمولة ${ag.name}`,
            category: 'AGENCY',
            amount,
            isCredit: true,
            currency: 'DIAMONDS',
            timestamp: Date.now(),
          },
        ],
      }));
      showSnackbar(`تم تحصيل +${amount} ماسة من عمولة الوكالة 💎`);
      return { ok: true, data: amount };
    },
    [userProfile, db.agencies, commitDb, showSnackbar]
  );

  const leaveCurrentAgency = useCallback<SadaContextValue['leaveCurrentAgency']>(() => {
    if (!userProfile?.agencyId) return { ok: false };
    const agId = userProfile.agencyId;
    commitDb((prev) => ({
      ...prev,
      agencyMembers: prev.agencyMembers.filter(
        (m) => !(m.agencyId === agId && m.userId === userProfile.id)
      ),
      agencies: prev.agencies.map((a) =>
        a.id === agId ? { ...a, isJoined: false, memberCount: Math.max(1, a.memberCount - 1) } : a
      ),
      profiles: prev.profiles.map((p) =>
        p.id === userProfile.id ? { ...p, agencyId: null, agencyRole: 'NONE' } : p
      ),
    }));
    showSnackbar('تمت مغادرة الوكالة');
    return { ok: true };
  }, [userProfile, commitDb, showSnackbar]);

  // ==================== Family ====================

  const createFamily = useCallback<SadaContextValue['createFamily']>(
    (name, slogan, emblemEmoji) => {
      if (!userProfile) return { ok: false };
      const cleanName = name.trim();
      if (!cleanName) {
        showSnackbar('أدخل اسم العائلة');
        return { ok: false };
      }
      if (userProfile.familyId) {
        showSnackbar('أنت منضم بالفعل إلى عائلة');
        return { ok: false };
      }
      const famId = makeId('fam');
      const code = `FAM-${1000 + Math.floor(Math.random() * 9000)}`;
      const now = Date.now();
      const newFam: Family = {
        id: famId,
        name: cleanName,
        code,
        slogan: slogan.trim() || 'عائلة متعاونة على المحبة والدعم اليومي',
        emblemEmoji: emblemEmoji || '🛡️',
        leaderId: userProfile.id,
        leaderName: userProfile.displayName,
        memberCount: 1,
        familyLevel: 1,
        familyXp: 0,
        dailyRewardCoins: 200,
        createdAt: now,
      };
      const newMem: FamilyMember = {
        id: `${famId}_${userProfile.id}`,
        familyId: famId,
        userId: userProfile.id,
        userCode: userProfile.userCode,
        name: userProfile.displayName,
        avatarIndex: userProfile.avatarIndex,
        avatarUri: userProfile.avatarUri,
        vipLevel: userProfile.vipLevel,
        wealthLevel: userProfile.wealthLevel,
        contributionXp: 0,
        role: 'LEADER',
        joinedAt: now,
      };
      commitDb((prev) => ({
        ...prev,
        families: [...prev.families, newFam],
        familyMembers: [...prev.familyMembers, newMem],
        profiles: prev.profiles.map((p) =>
          p.id === userProfile.id ? { ...p, familyId: famId, familyRole: 'LEADER' } : p
        ),
      }));
      showSnackbar(`تم تأسيس عائلة ${cleanName} • كود: ${code}`);
      return { ok: true };
    },
    [userProfile, commitDb, showSnackbar]
  );

  const joinFamily = useCallback<SadaContextValue['joinFamily']>(
    (familyId) => {
      if (!userProfile) return { ok: false };
      if (userProfile.familyId) {
        showSnackbar('غادر عائلتك الحالية أولاً');
        return { ok: false };
      }
      const fam = db.families.find((f) => f.id === familyId);
      if (!fam) {
        showSnackbar('العائلة غير موجودة');
        return { ok: false };
      }
      commitDb((prev) => ({
        ...prev,
        families: prev.families.map((f) =>
          f.id === familyId ? { ...f, memberCount: f.memberCount + 1 } : f
        ),
        familyMembers: [
          ...prev.familyMembers.filter((m) => m.id !== `${familyId}_${userProfile.id}`),
          {
            id: `${familyId}_${userProfile.id}`,
            familyId,
            userId: userProfile.id,
            userCode: userProfile.userCode,
            name: userProfile.displayName,
            avatarIndex: userProfile.avatarIndex,
            avatarUri: userProfile.avatarUri,
            vipLevel: userProfile.vipLevel,
            wealthLevel: userProfile.wealthLevel,
            contributionXp: 0,
            role: 'MEMBER',
            joinedAt: Date.now(),
          },
        ],
        profiles: prev.profiles.map((p) =>
          p.id === userProfile.id ? { ...p, familyId, familyRole: 'MEMBER' } : p
        ),
      }));
      showSnackbar(`انضممت إلى عائلة ${fam.name} ✓`);
      return { ok: true };
    },
    [userProfile, db.families, commitDb, showSnackbar]
  );

  const joinFamilyByCode = useCallback<SadaContextValue['joinFamilyByCode']>(
    (code) => {
      const fam = db.families.find((f) => f.code.toUpperCase() === code.trim().toUpperCase());
      if (!fam) {
        showSnackbar('كود العائلة غير صحيح');
        return { ok: false };
      }
      return joinFamily(fam.id);
    },
    [db.families, joinFamily, showSnackbar]
  );

  const leaveCurrentFamily = useCallback<SadaContextValue['leaveCurrentFamily']>(() => {
    if (!userProfile?.familyId) return { ok: false };
    const famId = userProfile.familyId;
    commitDb((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((m) => m.id !== `${famId}_${userProfile.id}`),
      families: prev.families.map((f) =>
        f.id === famId ? { ...f, memberCount: Math.max(1, f.memberCount - 1) } : f
      ),
      profiles: prev.profiles.map((p) =>
        p.id === userProfile.id ? { ...p, familyId: null, familyRole: 'NONE' } : p
      ),
    }));
    showSnackbar('تمت مغادرة العائلة');
    return { ok: true };
  }, [userProfile, commitDb, showSnackbar]);

  const claimDailyFamilyReward = useCallback<SadaContextValue['claimDailyFamilyReward']>(() => {
    if (!userProfile?.familyId) {
      showSnackbar('انضم لعائلة أولاً');
      return { ok: false };
    }
    const fam = db.families.find((f) => f.id === userProfile.familyId);
    if (!fam) return { ok: false };
    const now = Date.now();
    if (userProfile.lastFamilyRewardAt > 0 && now - userProfile.lastFamilyRewardAt < 86_400_000) {
      showSnackbar('تم استلام مكافأة العائلة اليومية بالفعل');
      return { ok: false };
    }
    const reward = Math.max(100, fam.dailyRewardCoins + (fam.familyLevel - 1) * 50);
    const newXp = fam.familyXp + 100;
    const newLevel = Math.min(50, 1 + Math.floor(newXp / 500));
    commitDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === userProfile.id ? { ...p, coins: p.coins + reward, lastFamilyRewardAt: now } : p
      ),
      families: prev.families.map((f) =>
        f.id === fam.id ? { ...f, familyXp: newXp, familyLevel: newLevel } : f
      ),
      familyMembers: prev.familyMembers.map((m) =>
        m.id === `${fam.id}_${userProfile.id}`
          ? { ...m, contributionXp: m.contributionXp + 100 }
          : m
      ),
      transactions: [
        ...prev.transactions,
        {
          id: makeId('tx'),
          ownerId: userProfile.id,
          title: `مكافأة العائلة اليومية (${fam.name})`,
          category: 'FAMILY',
          amount: reward,
          isCredit: true,
          currency: 'COINS',
          timestamp: now,
        },
      ],
    }));
    showSnackbar(`حصلت على +${reward} عملة مكافأة العائلة! 🎁`);
    return { ok: true, data: reward };
  }, [userProfile, db.families, commitDb, showSnackbar]);

  // ==================== CP System ====================

  const sendCpRequest = useCallback<SadaContextValue['sendCpRequest']>(
    (targetCodeOrId) => {
      if (!userProfile) return { ok: false };
      if (userProfile.cpPartnerId) {
        showSnackbar('لديك شريك CP بالفعل');
        return { ok: false };
      }
      const clean = targetCodeOrId.trim();
      const target = db.profiles.find((p) => p.userCode === clean || p.id === clean);
      if (!target) {
        showSnackbar('لم يتم العثور على المستخدم');
        return { ok: false };
      }
      if (target.id === userProfile.id) {
        showSnackbar('لا يمكنك إرسال طلب CP لنفسك');
        return { ok: false };
      }
      if (target.cpPartnerId) {
        showSnackbar(`${target.displayName} مرتبط بشريك CP حالياً`);
        return { ok: false };
      }
      const reqId = `${userProfile.id}_${target.id}`;
      commitDb((prev) => ({
        ...prev,
        cpRequests: [
          ...prev.cpRequests.filter((r) => r.id !== reqId),
          {
            id: reqId,
            fromUserId: userProfile.id,
            fromName: userProfile.displayName,
            fromCode: userProfile.userCode,
            fromAvatarIndex: userProfile.avatarIndex,
            fromAvatarUri: userProfile.avatarUri,
            fromFrameId: userProfile.equippedFrameId,
            toUserId: target.id,
            toName: target.displayName,
            toCode: target.userCode,
            status: 'PENDING',
            createdAt: Date.now(),
          },
        ],
      }));
      showSnackbar(`تم إرسال طلب ارتباط CP إلى ${target.displayName} 💞`);
      return { ok: true };
    },
    [userProfile, db.profiles, commitDb, showSnackbar]
  );

  const respondToCpRequest = useCallback<SadaContextValue['respondToCpRequest']>(
    (requestId, accept) => {
      if (!userProfile) return { ok: false };
      const req = db.cpRequests.find((r) => r.id === requestId);
      if (!req) return { ok: false };
      if (!accept) {
        commitDb((prev) => ({
          ...prev,
          cpRequests: prev.cpRequests.filter((r) => r.id !== requestId),
        }));
        showSnackbar(`تم رفض طلب الارتباط من ${req.fromName}`);
        return { ok: true };
      }
      const partner = db.profiles.find((p) => p.id === req.fromUserId);
      if (!partner || userProfile.cpPartnerId || partner.cpPartnerId) {
        showSnackbar('تعذر إتمام الارتباط');
        return { ok: false };
      }
      const now = Date.now();
      commitDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => {
          if (p.id === userProfile.id) {
            return {
              ...p,
              cpPartnerId: partner.id,
              cpPartnerName: partner.displayName,
              cpPartnerAvatarIndex: partner.avatarIndex,
              cpPartnerAvatarUri: partner.avatarUri,
              cpPartnerFrameId: partner.equippedFrameId,
              cpLevel: 1,
              cpXp: 0,
              cpStartedAt: now,
            };
          }
          if (p.id === partner.id) {
            return {
              ...p,
              cpPartnerId: userProfile.id,
              cpPartnerName: userProfile.displayName,
              cpPartnerAvatarIndex: userProfile.avatarIndex,
              cpPartnerAvatarUri: userProfile.avatarUri,
              cpPartnerFrameId: userProfile.equippedFrameId,
              cpLevel: 1,
              cpXp: 0,
              cpStartedAt: now,
            };
          }
          return p;
        }),
        cpRequests: prev.cpRequests.filter(
          (r) =>
            r.fromUserId !== userProfile.id &&
            r.toUserId !== userProfile.id &&
            r.fromUserId !== partner.id &&
            r.toUserId !== partner.id
        ),
      }));
      showSnackbar(`تم تفعيل ارتباط CP مع ${partner.displayName} 💞`);
      return { ok: true };
    },
    [userProfile, db.cpRequests, db.profiles, commitDb, showSnackbar]
  );

  const boostCpIntimacy = useCallback<SadaContextValue['boostCpIntimacy']>(
    (coinsAmount) => {
      if (!userProfile?.cpPartnerId) return { ok: false };
      if (userProfile.coins < coinsAmount) {
        showSnackbar(`رصيد العملات غير كافٍ (${coinsAmount})`);
        return { ok: false };
      }
      const partnerId = userProfile.cpPartnerId;
      const newXp = userProfile.cpXp + coinsAmount;
      const newCpLevel = calculateCpLevelFromXp(newXp);
      commitDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => {
          if (p.id === userProfile.id) {
            return { ...p, coins: p.coins - coinsAmount, cpXp: newXp, cpLevel: newCpLevel };
          }
          if (p.id === partnerId) {
            return { ...p, cpXp: newXp, cpLevel: newCpLevel };
          }
          return p;
        }),
        transactions: [
          ...prev.transactions,
          {
            id: makeId('tx'),
            ownerId: userProfile.id,
            title: `تعزيز مودة CP مع ${userProfile.cpPartnerName ?? 'الشريك'}`,
            category: 'CP',
            amount: coinsAmount,
            isCredit: false,
            currency: 'COINS',
            timestamp: Date.now(),
          },
        ],
      }));
      showSnackbar(`تم تعزيز المودة! مستوى CP الآن Lv.${newCpLevel} 💕`);
      return { ok: true, data: newCpLevel };
    },
    [userProfile, commitDb, showSnackbar]
  );

  const dissolveCp = useCallback<SadaContextValue['dissolveCp']>(() => {
    if (!userProfile) return { ok: false };
    const partnerId = userProfile.cpPartnerId;
    commitDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === userProfile.id || p.id === partnerId
          ? {
              ...p,
              cpPartnerId: null,
              cpPartnerName: null,
              cpPartnerAvatarIndex: 0,
              cpPartnerAvatarUri: null,
              cpPartnerFrameId: null,
              cpLevel: 1,
              cpXp: 0,
              cpStartedAt: 0,
            }
          : p
      ),
    }));
    showSnackbar('تم فك ارتباط CP');
    return { ok: true };
  }, [userProfile, commitDb, showSnackbar]);

  // ==================== Badges & Close Friends ====================

  const updateDisplayedBadges = useCallback<SadaContextValue['updateDisplayedBadges']>(
    (badgeIds) => {
      if (!userProfile) return;
      const uniqueLimited = Array.from(new Set(badgeIds)).slice(0, 8);
      commitDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === userProfile.id ? { ...p, displayedBadgeIds: uniqueLimited } : p
        ),
      }));
      showSnackbar('تم حفظ شريط الشارات المعروضة في ملفك ✓');
    },
    [userProfile, commitDb, showSnackbar]
  );

  const sendCloseFriendRequest = useCallback<SadaContextValue['sendCloseFriendRequest']>(
    (targetCodeOrId, slotLabel = 'صديق مقرب') => {
      if (!userProfile) return { ok: false };
      const myFriends = userProfile.closeFriendIds ?? [];
      if (myFriends.length >= 3) {
        showSnackbar('لقد وصلت للحد الأقصى (3 أصدقاء مقربين)');
        return { ok: false };
      }
      const clean = targetCodeOrId.trim();
      const target = db.profiles.find((p) => p.userCode === clean || p.id === clean);
      if (!target) {
        showSnackbar('لم يتم العثور على الحساب بهذا المعرف');
        return { ok: false };
      }
      if (target.id === userProfile.id) {
        showSnackbar('لا يمكنك إرسال دعوة لنفسك');
        return { ok: false };
      }
      if (myFriends.includes(target.id)) {
        showSnackbar(`${target.displayName} في قائمة أصدقائك المقربين بالفعل`);
        return { ok: false };
      }
      if ((target.closeFriendIds ?? []).length >= 3) {
        showSnackbar(`قائمة الأصدقاء المقربين لدى ${target.displayName} مكتملة`);
        return { ok: false };
      }
      const reqId = `cf_${userProfile.id}_${target.id}`;
      commitDb((prev) => ({
        ...prev,
        closeFriendRequests: [
          ...(prev.closeFriendRequests ?? []).filter((r) => r.id !== reqId),
          {
            id: reqId,
            fromUserId: userProfile.id,
            fromName: userProfile.displayName,
            fromCode: userProfile.userCode,
            fromAvatarIndex: userProfile.avatarIndex,
            fromAvatarUri: userProfile.avatarUri,
            fromFrameId: userProfile.equippedFrameId,
            toUserId: target.id,
            toName: target.displayName,
            toCode: target.userCode,
            slotLabel,
            status: 'PENDING',
            createdAt: Date.now(),
          },
        ],
      }));
      showSnackbar(`تم إرسال دعوة صديق مقرب إلى ${target.displayName} 🤝`);
      return { ok: true };
    },
    [userProfile, db.profiles, commitDb, showSnackbar]
  );

  const respondToCloseFriendRequest = useCallback<
    SadaContextValue['respondToCloseFriendRequest']
  >(
    (requestId, accept) => {
      if (!userProfile) return { ok: false };
      const req = (db.closeFriendRequests ?? []).find((r) => r.id === requestId);
      if (!req) return { ok: false };
      if (!accept) {
        commitDb((prev) => ({
          ...prev,
          closeFriendRequests: (prev.closeFriendRequests ?? []).filter((r) => r.id !== requestId),
        }));
        showSnackbar(`تم رفض دعوة ${req.fromName}`);
        return { ok: true };
      }
      const sender = db.profiles.find((p) => p.id === req.fromUserId);
      const myList = userProfile.closeFriendIds ?? [];
      const senderList = sender?.closeFriendIds ?? [];
      if (!sender || myList.length >= 3 || senderList.length >= 3) {
        showSnackbar('تعذر إتمام الربط لاكتمال الخانات');
        return { ok: false };
      }
      commitDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => {
          if (p.id === userProfile.id) {
            return {
              ...p,
              closeFriendIds: Array.from(new Set([...(p.closeFriendIds ?? []), sender.id])).slice(0, 3),
            };
          }
          if (p.id === sender.id) {
            return {
              ...p,
              closeFriendIds: Array.from(new Set([...(p.closeFriendIds ?? []), userProfile.id])).slice(
                0,
                3
              ),
            };
          }
          return p;
        }),
        closeFriendRequests: (prev.closeFriendRequests ?? []).filter((r) => r.id !== requestId),
      }));
      showSnackbar(`أصبح ${sender.displayName} صديقاً مقرباً لك ✓`);
      return { ok: true };
    },
    [userProfile, db.closeFriendRequests, db.profiles, commitDb, showSnackbar]
  );

  const removeCloseFriend = useCallback<SadaContextValue['removeCloseFriend']>(
    (friendId) => {
      if (!userProfile) return { ok: false };
      commitDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => {
          if (p.id === userProfile.id) {
            return {
              ...p,
              closeFriendIds: (p.closeFriendIds ?? []).filter((id) => id !== friendId),
            };
          }
          if (p.id === friendId) {
            return {
              ...p,
              closeFriendIds: (p.closeFriendIds ?? []).filter((id) => id !== userProfile.id),
            };
          }
          return p;
        }),
      }));
      showSnackbar('تمت إزالة الصديق المقرب');
      return { ok: true };
    },
    [userProfile, commitDb, showSnackbar]
  );

  const value: SadaContextValue = {
    db,
    isAuthReady: true,
    loggedInAccount,
    userProfile,
    otherRegisteredUsers,
    registeredAccounts: db.accounts,
    allUsers: db.profiles,
    rooms: db.rooms,
    storeItems: db.storeItems,
    ownedItems,
    allOwnedItems: db.ownedItems,
    transactions,
    agencies: db.agencies,
    families: db.families,
    familyMembers,
    incomingCpRequests,
    outgoingCpRequests,
    incomingCloseFriendRequests,
    outgoingCloseFriendRequests,
    relations,
    directMessages,
    giftLogs: db.giftLogs,
    followedRoomIds,
    currentRoomId,
    currentRoom,
    micSeats,
    messages,
    roomBans,
    roomAttendees,
    pendingMicInvite,
    roomCharismaByUser,
    agencyMembers,
    todayMicSeconds,
    selectedTab,
    activeOverlay,
    selectedUserProfile,
    selectedPeerForChat,
    storeInitialTab,
    rankingsInitialTab,
    isRoomMinimized,
    snackbarMessage,
    entranceBanner,
    giftBanner,
    seatEmojiReactions,
    audioState,

    setSelectedTab,
    setActiveOverlay,
    openStoreOverlay,
    openRankingsOverlay,
    openBadgesOverlay,
    badgesReturnOverlay,
    openUserProfileDetail,
    openDirectChat,
    showSnackbar,
    dismissSnackbar,

    registerWithMasoudiId,
    signInWithMasoudiId,
    signInWithGoogleEmail,
    signInWithPhoneNumber,
    signOut,

    updateProfile,
    updateAvatarUri,
    updateProfileBackground,
    updateAppSettings,
    claimDailyCheckIn,
    topUpCoins,
    convertDiamondsToCoins,
    buyStoreItem,
    equipStoreItem,
    unequipStoreItem,
    upgradeVip,

    createAndEnterRoom,
    enterRoom,
    leaveCurrentRoom,
    minimizeRoom,
    restoreMinimizedRoom,
    deleteRoom,
    updateRoomDetails,
    updateRoomAvatar,
    updateRoomBackground,
    toggleShowMicTarget,
    reportRoom,

    hopOnMic,
    leaveSeat,
    toggleLocalMicMute,
    toggleSeatMute,
    toggleSeatLock,
    lockOrUnlockAllMics,
    muteAllMics,
    toggleSeatModerator,
    toggleSeatVipMode,
    pullUserToMic,
    sendMicInvite,
    respondToMicInvite,
    kickAndBanUserFromRoom,
    unbanUserFromRoom,
    clearRoomMessages,
    clearUserRoomCharisma,
    toggleMonitor,
    toggleLanBroadcast,
    toggleSpeakerMute,
    toggleEntryAndGiftEffects,
    toggleMicSeatEffects,
    toggleHideRoomChatText,
    triggerSeatEmoji,

    sendRoomMessage,
    sendGiftInRoom,
    startRoomPk,
    finishRoomPk,
    playLuckyWheel,

    followByCode,
    toggleFriendByCode,
    toggleBlockByCode,
    toggleFollowRoom,
    sendDirectMessage,

    createAgency,
    joinAgencyByCode,
    inviteHostByCode,
    removeHostFromAgency,
    claimAgencyCommission,
    leaveCurrentAgency,

    createFamily,
    joinFamily,
    joinFamilyByCode,
    leaveCurrentFamily,
    claimDailyFamilyReward,

    updateDisplayedBadges,
    sendCloseFriendRequest,
    respondToCloseFriendRequest,
    removeCloseFriend,

    sendCpRequest,
    respondToCpRequest,
    boostCpIntimacy,
    dissolveCp,
  };

  return <SadaContext.Provider value={value}>{children}</SadaContext.Provider>;
};

export function useSada(): SadaContextValue {
  const ctx = useContext(SadaContext);
  if (!ctx) throw new Error('useSada must be used within SadaProvider');
  return ctx;
}

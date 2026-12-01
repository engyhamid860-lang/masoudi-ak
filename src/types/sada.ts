export type GenderCode = 'M' | 'F';

export interface RegisteredAccount {
  id: string;
  userCode: string;
  email: string;
  phone: string;
  passwordHash: string;
  authProvider: 'MASOUDI' | 'GOOGLE' | 'PHONE' | string;
  createdAt: number;
}

export interface UserProfile {
  id: string;
  userCode: string;
  displayName: string;
  bio: string;
  gender: GenderCode | string;
  country: string;
  avatarIndex: number;
  avatarUri: string | null;
  profileBackgroundUri?: string | null;
  coins: number;
  diamonds: number;
  wealthLevel: number;
  charmLevel: number;
  vipLevel: number;
  vipExpiresAt: number;
  totalCoinsSpent: number;
  totalDiamondsEarned: number;
  equippedFrameId: string | null;
  equippedVehicleId: string | null;
  agencyId: string | null;
  agencyRole: 'NONE' | 'OWNER' | 'HOST' | string;
  familyId: string | null;
  familyRole: 'NONE' | 'LEADER' | 'MEMBER' | string;
  cpPartnerId: string | null;
  cpPartnerName: string | null;
  cpPartnerAvatarIndex: number;
  cpPartnerAvatarUri: string | null;
  cpPartnerFrameId: string | null;
  cpLevel: number;
  cpXp: number;
  cpStartedAt: number;
  lastFamilyRewardAt: number;
  displayedBadgeIds?: string[];
  earnedBadges?: EarnedBadge[];
  closeFriendIds?: string[];
  followersCount: number;
  followingCount: number;
  friendsCount: number;
  isOnline: boolean;
  lastCheckInAt: number;
  checkInStreak: number;
  micTargetEnabled: boolean;
  micTargetProgress: number;
  micTargetGoal: number;
  showEntryAndGiftEffects: boolean;
  showMicSeatEffects: boolean;
  hideRoomChatText: boolean;
  language: string;
  notificationsEnabled: boolean;
  soundEffectsEnabled: boolean;
}

export interface VoiceRoom {
  id: string;
  title: string;
  topic: string;
  ownerId: string;
  hostName: string;
  hostAvatarIndex: number;
  hostAvatarUri: string | null;
  roomAvatarUri: string | null;
  category: string;
  country: string;
  seatCount: number;
  onlineCount: number;
  backgroundIndex: number;
  customBackgroundUri?: string | null;
  pinCode: string | null;
  isLive: boolean;
  showMicTarget: boolean;
  allowPkInvite: boolean;
  pkActive: boolean;
  pkTitle: string;
  pkLeftLabel: string;
  pkRightLabel: string;
  pkLeftScore: number;
  pkRightScore: number;
  pkStartAt: number;
  pkEndAt: number;
  createdAt: number;
}

export interface MicSeat {
  id: string;
  roomId: string;
  seatIndex: number;
  occupantId: string | null;
  occupantCode: string | null;
  occupantName: string | null;
  avatarIndex: number;
  avatarUri: string | null;
  frameId: string | null;
  vipLevel: number;
  isHost: boolean;
  isMuted: boolean;
  isLocked: boolean;
  isLocalUser: boolean;
  isModeratorSeat: boolean;
  isVipSeat: boolean;
  charismaPoints: number;
}

export interface RoomMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderVipLevel: number;
  senderWealthLevel: number;
  senderCharmLevel: number;
  senderAvatarIndex: number;
  senderAvatarUri: string | null;
  isSenderRoomOwner: boolean;
  content: string;
  messageType: 'CHAT' | 'GIFT' | 'ENTRANCE' | 'SYSTEM' | string;
  giftEmoji: string | null;
  timestamp: number;
}

export interface StoreItem {
  id: string;
  name: string;
  description: string;
  category: 'FRAME' | 'VEHICLE' | string;
  priceCoins: number;
  vipRequired: number;
  durationDays: number;
  badgeText: string;
  accentHex: string;
  assetKey: string;
}

export interface OwnedStoreItem {
  id: string;
  ownerId: string;
  itemId: string;
  category: 'FRAME' | 'VEHICLE' | string;
  isEquipped: boolean;
  purchasedAt: number;
  expiresAt: number;
}

export interface WalletTransaction {
  id: string;
  ownerId: string;
  title: string;
  category: string;
  amount: number;
  isCredit: boolean;
  currency: 'COINS' | 'DIAMONDS' | string;
  timestamp: number;
}

export interface Agency {
  id: string;
  name: string;
  code: string;
  ownerId: string;
  ownerName: string;
  level: number;
  commissionPercent: number;
  memberCount: number;
  totalDiamonds: number;
  claimableDiamonds: number;
  isJoined: boolean;
  description: string;
}

export interface AgencyMember {
  id: string;
  agencyId: string;
  userId: string;
  userCode: string;
  name: string;
  avatarIndex: number;
  avatarUri: string | null;
  role: 'OWNER' | 'HOST' | string;
  diamondsEarned: number;
  micHours: number;
  micSecondsTotal: number;
  isLocalUser: boolean;
}

export interface UserRelation {
  id: string;
  ownerId: string;
  targetId: string;
  targetName: string;
  targetCode: string;
  targetAvatarIndex: number;
  targetAvatarUri: string | null;
  targetVipLevel: number;
  isFollowing: boolean;
  isFriend: boolean;
  isBlocked: boolean;
  updatedAt: number;
}

export interface RoomBan {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  userCode: string;
  bannedAt: number;
}

export interface RoomReport {
  id: string;
  roomId: string;
  reporterId: string;
  reason: string;
  createdAt: number;
}

export interface DirectMessage {
  id: string;
  ownerId: string;
  peerId: string;
  peerName: string;
  peerCode: string;
  peerAvatarIndex: number;
  peerAvatarUri: string | null;
  peerVipLevel: number;
  senderId: string;
  content: string;
  timestamp: number;
}

export interface GiftLog {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatarIndex: number;
  senderAvatarUri: string | null;
  senderFrameId: string | null;
  recipientId: string;
  recipientName: string;
  recipientAvatarIndex: number;
  recipientAvatarUri: string | null;
  recipientFrameId: string | null;
  giftId: string;
  giftName: string;
  giftEmoji: string;
  coinsSpent: number;
  diamondsAwarded: number;
  timestamp: number;
}

export interface FollowRoom {
  id: string;
  userId: string;
  roomId: string;
  followedAt: number;
}

export interface RoomPresence {
  id: string;
  roomId: string;
  userId: string;
  joinedAt: number;
  lastHeartbeatAt: number;
}

export interface MicInvite {
  id: string;
  roomId: string;
  fromUserId: string;
  fromName: string;
  toUserId: string;
  seatIndex: number;
  createdAt: number;
}

export interface RoomUserCharisma {
  id: string;
  roomId: string;
  userId: string;
  points: number;
  windowStartAt: number;
  expiresAt: number;
}

export interface Family {
  id: string;
  name: string;
  code: string;
  slogan: string;
  emblemEmoji: string;
  leaderId: string;
  leaderName: string;
  memberCount: number;
  familyLevel: number;
  familyXp: number;
  dailyRewardCoins: number;
  createdAt: number;
}

export interface FamilyMember {
  id: string;
  familyId: string;
  userId: string;
  userCode: string;
  name: string;
  avatarIndex: number;
  avatarUri: string | null;
  vipLevel: number;
  wealthLevel: number;
  contributionXp: number;
  role: 'LEADER' | 'MEMBER' | string;
  joinedAt: number;
}

export interface CpRequest {
  id: string;
  fromUserId: string;
  fromName: string;
  fromCode: string;
  fromAvatarIndex: number;
  fromAvatarUri: string | null;
  fromFrameId: string | null;
  toUserId: string;
  toName: string;
  toCode: string;
  status: string;
  createdAt: number;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  subtitle: string;
  source: 'COMPETITION' | 'EVENT' | 'MILESTONE' | 'AGENCY';
  sourceLabel: string;
  stars: number;
  maxStars: number;
  tierColor: string;
  ribbonLabel?: string;
  iconKey:
    | 'LION_EMPEROR'
    | 'CROWN_100M'
    | 'CROWN_50M'
    | 'CROWN_20M'
    | 'CROWN_10M'
    | 'CROWN_5M'
    | 'COIN_SELLER'
    | 'NEWYEAR_TOP'
    | 'WEEKLY_GAME'
    | 'LUCKY_CRYSTAL'
    | 'LUCKY_GOLD'
    | 'HOST_WINGS';
}

export interface EarnedBadge {
  badgeId: string;
  earnedAt: number;
}

export interface CloseFriendRequest {
  id: string;
  fromUserId: string;
  fromName: string;
  fromCode: string;
  fromAvatarIndex: number;
  fromAvatarUri: string | null;
  fromFrameId: string | null;
  toUserId: string;
  toName: string;
  toCode: string;
  slotLabel: string;
  status: string;
  createdAt: number;
}

export interface MicSessionLog {
  id: string;
  userId: string;
  agencyId: string | null;
  dayStartMs: number;
  seconds: number;
  updatedAt: number;
}

export interface GiftCatalogItem {
  id: string;
  name: string;
  emoji: string;
  priceCoins: number;
  category: string;
  vipRequired: number;
  isFullScreenEffect: boolean;
}

export interface CoinPackage {
  id: string;
  coins: number;
  bonusCoins: number;
  priceLabel: string;
  tag: string;
}

export interface VipTierSpec {
  id: string;
  level: number;
  name: string;
  priceCoins: number;
  colorHex: string;
  badgeLabel: string;
  giftDiscountPercent: number;
  perks: string[];
}

export interface RankingEntry {
  userId: string;
  name: string;
  code: string;
  avatarIndex: number;
  avatarUri: string | null;
  frameId: string | null;
  vipLevel: number;
  level: number;
  score: number;
  gender: string;
}

export interface RoomRankingEntry {
  roomId: string;
  roomTitle: string;
  hostName: string;
  avatarIndex: number;
  avatarUri: string | null;
  score: number;
}

export interface EntranceBannerEvent {
  userName: string;
  vipLevel: number;
  vehicleName: string | null;
  vehicleKey: string | null;
}

export interface GiftBannerEvent {
  senderName: string;
  recipientName: string;
  giftName: string;
  giftEmoji: string;
  quantity: number;
  coinsSpent: number;
}

export type Sada3DIconType =
  | 'WALLET'
  | 'BACKPACK'
  | 'LEVELS'
  | 'VIP'
  | 'STORE'
  | 'AGENCY'
  | 'FAMILY'
  | 'CP'
  | 'RANKINGS'
  | 'BADGES'
  | 'SEARCH'
  | 'SETTINGS';

export enum MainTab {
  ROOMS = 'ROOMS',
  CHAT = 'CHAT',
  PROFILE = 'PROFILE',
}

export enum SubOverlay {
  NONE = 'NONE',
  PROFILE_DETAIL = 'PROFILE_DETAIL',
  CP = 'CP',
  WALLET = 'WALLET',
  BACKPACK = 'BACKPACK',
  LEVELS = 'LEVELS',
  STORE_VIP = 'STORE_VIP',
  AGENCY = 'AGENCY',
  FAMILY = 'FAMILY',
  SEARCH = 'SEARCH',
  SETTINGS = 'SETTINGS',
  IN_ROOM_CHAT = 'IN_ROOM_CHAT',
  RANKINGS = 'RANKINGS',
  BADGES = 'BADGES',
}

export interface DbSnapshot {
  accounts: RegisteredAccount[];
  profiles: UserProfile[];
  rooms: VoiceRoom[];
  micSeats: MicSeat[];
  messages: RoomMessage[];
  storeItems: StoreItem[];
  ownedItems: OwnedStoreItem[];
  transactions: WalletTransaction[];
  agencies: Agency[];
  agencyMembers: AgencyMember[];
  relations: UserRelation[];
  roomBans: RoomBan[];
  roomReports: RoomReport[];
  directMessages: DirectMessage[];
  giftLogs: GiftLog[];
  followedRooms: FollowRoom[];
  roomPresences: RoomPresence[];
  micInvites: MicInvite[];
  roomUserCharisma: RoomUserCharisma[];
  families: Family[];
  familyMembers: FamilyMember[];
  cpRequests: CpRequest[];
  closeFriendRequests?: CloseFriendRequest[];
  micSessionLogs: MicSessionLog[];
  activeAccountId: string | null;
}

import type {
  BadgeDefinition,
  CoinPackage,
  EarnedBadge,
  GiftCatalogItem,
  GiftLog,
  RankingEntry,
  RoomRankingEntry,
  StoreItem,
  UserProfile,
  VipTierSpec,
  VoiceRoom,
} from '../types/sada';

export const COUNTRIES: Array<[string, string]> = [
  ['السعودية', '🇸🇦'],
  ['الإمارات', '🇦🇪'],
  ['مصر', '🇪🇬'],
  ['الكويت', '🇰🇼'],
  ['قطر', '🇶🇦'],
  ['الأردن', '🇯🇴'],
  ['العراق', '🇮🇶'],
  ['المغرب', '🇲🇦'],
  ['عمان', '🇴🇲'],
];

export const VIP_TIERS: VipTierSpec[] = [
  {
    id: 'vip_1',
    level: 1,
    name: 'VIP1 • الفارس',
    priceCoins: 1000,
    colorHex: '#CD7F32',
    badgeLabel: 'VIP1',
    giftDiscountPercent: 3,
    perks: ['شارة VIP1 المضيئة', 'دخولية ترحيبية خفيفة', 'خصم 3% على الهدايا'],
  },
  {
    id: 'vip_2',
    level: 2,
    name: 'VIP2 • الأمير',
    priceCoins: 3000,
    colorHex: '#94A3B8',
    badgeLabel: 'VIP2',
    giftDiscountPercent: 6,
    perks: ['شارة VIP2 الفضية', 'إطار مميز في قائمة المتصلين', 'خصم 6% على الهدايا'],
  },
  {
    id: 'vip_3',
    level: 3,
    name: 'VIP3 • القيصر',
    priceCoins: 8000,
    colorHex: '#D99A1E',
    badgeLabel: 'VIP3',
    giftDiscountPercent: 10,
    perks: ['شارة VIP3 الذهبية', 'بنر دخول خاص للغرف', 'أولوية في قائمة الغرفة', 'خصم 10% على الهدايا'],
  },
  {
    id: 'vip_4',
    level: 4,
    name: 'VIP4 • السلطان',
    priceCoins: 20000,
    colorHex: '#0EA5E9',
    badgeLabel: 'VIP4',
    giftDiscountPercent: 15,
    perks: ['شارة VIP4 الياقوتية', 'تأثير دخولية متحرك', 'مضاعفة نقاط الكاريزما', 'خصم 15% على الهدايا'],
  },
  {
    id: 'vip_5',
    level: 5,
    name: 'VIP5 • الإمبراطور',
    priceCoins: 50000,
    colorHex: '#7C3AED',
    badgeLabel: 'VIP5',
    giftDiscountPercent: 20,
    perks: ['تاج VIP5 الإمبراطوري', 'مركبة شرفية خاصة', 'حماية من الطرد الفوري', 'خصم 20% على جميع الهدايا'],
  },
];

export const GIFTS: GiftCatalogItem[] = [
  // الغرفة
  { id: 'gift_candy', name: 'مصاصة الحلوى', emoji: '🍭', priceCoins: 9, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: false },
  { id: 'gift_rose', name: 'وردة الحب', emoji: '🌹', priceCoins: 19, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: false },
  { id: 'gift_tea', name: 'شاي الضيافة', emoji: '🍵', priceCoins: 29, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: false },
  { id: 'gift_kiss', name: 'قبلة ملكية', emoji: '💋', priceCoins: 99, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: false },
  { id: 'gift_perfume', name: 'عطر العود', emoji: '⚱️', priceCoins: 199, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: false },
  { id: 'gift_bouquet', name: 'باقة الورد', emoji: '💐', priceCoins: 299, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: false },
  { id: 'gift_cake', name: 'كيكة الاحتفال', emoji: '🎂', priceCoins: 499, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: true },
  { id: 'gift_lion', name: 'أسد الصحراء', emoji: '🦁', priceCoins: 999, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: true },
  { id: 'gift_palace', name: 'قصر الذهب', emoji: '🏰', priceCoins: 2999, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: true },
  { id: 'gift_yacht', name: 'يخت الخليج', emoji: '🛥️', priceCoins: 4999, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: true },
  { id: 'gift_falcon', name: 'صقر العروبة', emoji: '🦅', priceCoins: 6999, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: true },
  { id: 'gift_dragon', name: 'تنين الأسطورة', emoji: '🐉', priceCoins: 9999, category: 'الغرفة', vipRequired: 0, isFullScreenEffect: true },
  // VIP
  { id: 'gift_vip_ring', name: 'خاتم الألماس', emoji: '💍', priceCoins: 1200, category: 'VIP', vipRequired: 1, isFullScreenEffect: true },
  { id: 'gift_vip_crown', name: 'تاج VIP الملكي', emoji: '👑', priceCoins: 2500, category: 'VIP', vipRequired: 2, isFullScreenEffect: true },
  { id: 'gift_vip_scepter', name: 'صولجان الإمبراطور', emoji: '🔱', priceCoins: 5500, category: 'VIP', vipRequired: 3, isFullScreenEffect: true },
  { id: 'gift_vip_jet', name: 'طائرة VIP الخاصة', emoji: '🛩️', priceCoins: 12000, category: 'VIP', vipRequired: 4, isFullScreenEffect: true },
  // الدول
  { id: 'gift_sa', name: 'نخلة المملكة', emoji: '🇸🇦', priceCoins: 150, category: 'الدول', vipRequired: 0, isFullScreenEffect: false },
  { id: 'gift_ae', name: 'برج العرب', emoji: '🇦🇪', priceCoins: 350, category: 'الدول', vipRequired: 0, isFullScreenEffect: true },
  { id: 'gift_eg', name: 'هرم النيل', emoji: '🇪🇬', priceCoins: 200, category: 'الدول', vipRequired: 0, isFullScreenEffect: false },
  { id: 'gift_kw', name: 'أبراج الكويت', emoji: '🇰🇼', priceCoins: 250, category: 'الدول', vipRequired: 0, isFullScreenEffect: false },
  // المتجر
  { id: 'gift_box', name: 'صندوق الحظ', emoji: '🎁', priceCoins: 99, category: 'المتجر', vipRequired: 0, isFullScreenEffect: false },
  { id: 'gift_gem', name: 'جوهرة Masoudi', emoji: '💎', priceCoins: 399, category: 'المتجر', vipRequired: 0, isFullScreenEffect: true },
  { id: 'gift_car', name: 'سيارة رياضية', emoji: '🏎️', priceCoins: 1999, category: 'المتجر', vipRequired: 0, isFullScreenEffect: true },
  { id: 'gift_rocket', name: 'صاروخ الفضاء', emoji: '🚀', priceCoins: 3999, category: 'المتجر', vipRequired: 0, isFullScreenEffect: true },
];

export const COIN_PACKAGES: CoinPackage[] = [
  { id: 'pkg_1', coins: 500, bonusCoins: 50, priceLabel: '$0.99', tag: 'بداية سريعة' },
  { id: 'pkg_2', coins: 2000, bonusCoins: 300, priceLabel: '$3.99', tag: 'الأكثر مبيعاً' },
  { id: 'pkg_3', coins: 10000, bonusCoins: 2000, priceLabel: '$17.99', tag: 'باقة الداعمين' },
  { id: 'pkg_4', coins: 50000, bonusCoins: 12000, priceLabel: '$79.99', tag: 'VIP ملكي' },
];

export const ROOM_GIF_BACKGROUNDS: Array<{ index: number; title: string; subtitle: string; url: string }> = [
  { index: 0, title: 'نيون الحفلات', subtitle: 'إضاءة سهرة', url: '/assets/media/bg_room_neon_party.gif' },
  { index: 1, title: 'الذهب الملكي', subtitle: 'فخامة ذهبية', url: '/assets/media/bg_room_royal_gold.gif' },
  { index: 2, title: 'قلوب رومانسية', subtitle: 'أجواء دافئة', url: '/assets/media/bg_room_romantic_hearts.gif' },
];

export const SEEDED_STORE_ITEMS: StoreItem[] = [
  // Frames
  {
    id: 'frame_gold_crown',
    name: 'إطار التاج الذهبي',
    description: 'هالة ملكية تدور حول صورتك الشخصية في كل الغرف',
    category: 'FRAME',
    priceCoins: 600,
    vipRequired: 0,
    durationDays: 30,
    badgeText: 'شائع',
    accentHex: '#F5B041',
    assetKey: 'gold_crown',
  },
  {
    id: 'frame_neon_cyber',
    name: 'إطار النيون السماوي',
    description: 'توهج سماوي متنبض يتفاعل مع صوتك على المايك',
    category: 'FRAME',
    priceCoins: 1200,
    vipRequired: 0,
    durationDays: 30,
    badgeText: 'متفاعل',
    accentHex: '#00E5FF',
    assetKey: 'neon_cyber',
  },
  {
    id: 'frame_emerald_phoenix',
    name: 'إطار العنقاء الزمردي',
    description: 'إطار أسطوري بأجنحة زمردية مضيئة',
    category: 'FRAME',
    priceCoins: 2500,
    vipRequired: 1,
    durationDays: 30,
    badgeText: 'VIP1+',
    accentHex: '#10B981',
    assetKey: 'emerald_phoenix',
  },
  {
    id: 'frame_rose_galaxy',
    name: 'إطار مجرة الياقوت',
    description: 'حلقات مجرية وردية وبنفسجية ساحرة',
    category: 'FRAME',
    priceCoins: 4500,
    vipRequired: 2,
    durationDays: 30,
    badgeText: 'نادر',
    accentHex: '#FF4081',
    assetKey: 'rose_galaxy',
  },
  {
    id: 'frame_imperial_dragon',
    name: 'إطار الإمبراطور الذهبي',
    description: 'أفخم إطار ذهبي ملكي مرصع بالنجوم',
    category: 'FRAME',
    priceCoins: 9000,
    vipRequired: 3,
    durationDays: 30,
    badgeText: 'VIP3+',
    accentHex: '#7C4DFF',
    assetKey: 'imperial_dragon',
  },
  // Vehicles
  {
    id: 'veh_desert_falcon',
    name: 'مركبة صقر الصحراء',
    description: 'دخولية فاخرة ببنر ذهبي يعلن حضورك في الغرفة',
    category: 'VEHICLE',
    priceCoins: 1500,
    vipRequired: 0,
    durationDays: 30,
    badgeText: 'دخولية',
    accentHex: '#F5B041',
    assetKey: 'desert_falcon',
  },
  {
    id: 'veh_royal_lambo',
    name: 'لامبورغيني الملكية',
    description: 'دخولية سيارة خارقة بمحرك ناري وشعار ذهبي',
    category: 'VEHICLE',
    priceCoins: 3500,
    vipRequired: 1,
    durationDays: 30,
    badgeText: 'سوبر كار',
    accentHex: '#FF4081',
    assetKey: 'royal_lambo',
  },
  {
    id: 'veh_cyber_jet',
    name: 'مقاتلة السماء',
    description: 'طائرة نفاثة تعبر الشاشة عند دخولك أي غرفة صوتية',
    category: 'VEHICLE',
    priceCoins: 7000,
    vipRequired: 2,
    durationDays: 30,
    badgeText: 'VIP2+',
    accentHex: '#00E5FF',
    assetKey: 'cyber_jet',
  },
  {
    id: 'veh_gold_yacht',
    name: 'اليخت الذهبي',
    description: 'دخولية اليخت الإمبراطوري مع أمواج ومؤثرات',
    category: 'VEHICLE',
    priceCoins: 12000,
    vipRequired: 3,
    durationDays: 30,
    badgeText: 'VIP3+',
    accentHex: '#FDE08D',
    assetKey: 'gold_yacht',
  },
  {
    id: 'veh_phoenix_dragon',
    name: 'التنين المجنح الأسطوري',
    description: 'أقوى دخولية في Masoudi تضيء الغرفة بالكامل',
    category: 'VEHICLE',
    priceCoins: 25000,
    vipRequired: 4,
    durationDays: 30,
    badgeText: 'أسطوري',
    accentHex: '#7C4DFF',
    assetKey: 'phoenix_dragon',
  },
];

// ==================== Medals & Event Badges ====================

export const CLOSE_FRIEND_SLOTS = ['صديق مقرب', 'رفيق الدرب', 'كفو وأخوة'] as const;

export const MEDAL_BADGES: BadgeDefinition[] = [
  {
    id: 'badge_lion_emperor',
    title: 'أسد المسابقات',
    subtitle: 'تُمنح لأبطال المسابقات الرسمية الكبرى وتحديات الغرف',
    source: 'COMPETITION',
    sourceLabel: 'المسابقات الرسمية',
    stars: 5,
    maxStars: 5,
    tierColor: '#EA580C',
    ribbonLabel: 'TOP 1',
    iconKey: 'LION_EMPEROR',
  },
  {
    id: 'badge_100m',
    title: 'تاج الملوك 100M',
    subtitle: 'وسام أسطوري لأعلى الداعمين في الأحداث الكبرى',
    source: 'EVENT',
    sourceLabel: 'الأحداث الموسمية',
    stars: 5,
    maxStars: 5,
    tierColor: '#D99A1E',
    ribbonLabel: '100M',
    iconKey: 'CROWN_100M',
  },
  {
    id: 'badge_50m',
    title: 'تاج الياقوت 50M',
    subtitle: 'شارة مميزة تمنح في فعاليات الدعم الماسي',
    source: 'EVENT',
    sourceLabel: 'فعالية الماس',
    stars: 4,
    maxStars: 5,
    tierColor: '#0EA5E9',
    ribbonLabel: '50M',
    iconKey: 'CROWN_50M',
  },
  {
    id: 'badge_20m',
    title: 'وسام النخبة 20M',
    subtitle: 'شارة الفائزين في سباقات الكاريزما والثروة',
    source: 'COMPETITION',
    sourceLabel: 'سباق المتصدرين',
    stars: 4,
    maxStars: 5,
    tierColor: '#10B981',
    ribbonLabel: '20M',
    iconKey: 'CROWN_20M',
  },
  {
    id: 'badge_coin_seller',
    title: 'وكيل شحن معتمد',
    subtitle: 'شارة خاصة بمالكي ومضيفي الوكالات المعتمدة في Masoudi',
    source: 'AGENCY',
    sourceLabel: 'برنامج الوكالات',
    stars: 5,
    maxStars: 5,
    tierColor: '#F59E0B',
    ribbonLabel: 'وكيل الشحن',
    iconKey: 'COIN_SELLER',
  },
  {
    id: 'badge_newyear_top',
    title: 'نخبة الموسم Top 10',
    subtitle: 'تُمنح لأفضل 10 متسابقين في حدث الموسم السنوي',
    source: 'EVENT',
    sourceLabel: 'حدث الموسم السنوي',
    stars: 5,
    maxStars: 5,
    tierColor: '#EAB308',
    ribbonLabel: 'TOP 4-10',
    iconKey: 'NEWYEAR_TOP',
  },
  {
    id: 'badge_10m',
    title: 'تاج التميز 10M',
    subtitle: 'تُمنح عند بلوغ مستويات متقدمة في الدعم والهدايا',
    source: 'MILESTONE',
    sourceLabel: 'إنجاز الدعم',
    stars: 3,
    maxStars: 5,
    tierColor: '#FB923C',
    ribbonLabel: '10M',
    iconKey: 'CROWN_10M',
  },
  {
    id: 'badge_5m',
    title: 'نجم البداية 5M',
    subtitle: 'أول وسام في رحلة النجومية داخل غرف Masoudi',
    source: 'MILESTONE',
    sourceLabel: 'إنجاز التفاعل',
    stars: 3,
    maxStars: 5,
    tierColor: '#CD7F32',
    ribbonLabel: '5M',
    iconKey: 'CROWN_5M',
  },
  {
    id: 'badge_weekly_game',
    title: 'بطل التحدي الأسبوعي',
    subtitle: 'تُمنح للفائزين في بطولات الألعاب وعجلة الحظ الأسبوعية',
    source: 'COMPETITION',
    sourceLabel: 'بطولة الأسبوع',
    stars: 4,
    maxStars: 5,
    tierColor: '#10B981',
    ribbonLabel: 'GAME',
    iconKey: 'WEEKLY_GAME',
  },
  {
    id: 'badge_lucky_crystal',
    title: 'نجم الكنوز الملكي',
    subtitle: 'شارة حصرية لأحداث الصناديق الماسية والمفاجآت',
    source: 'EVENT',
    sourceLabel: 'حدث الكنوز',
    stars: 4,
    maxStars: 5,
    tierColor: '#38BDF8',
    ribbonLabel: 'LUCKY',
    iconKey: 'LUCKY_CRYSTAL',
  },
  {
    id: 'badge_lucky_gold',
    title: 'كنز الذهب المضيء',
    subtitle: 'تُمنح في مسابقات كبار الداعمين والاحتفالات الكبرى',
    source: 'EVENT',
    sourceLabel: 'مسابقة الاحتفال',
    stars: 5,
    maxStars: 5,
    tierColor: '#FBBF24',
    ribbonLabel: 'GOLD',
    iconKey: 'LUCKY_GOLD',
  },
  {
    id: 'badge_host_wings',
    title: 'مضيف الغرف المميز',
    subtitle: 'تُمنح لمضيفي الغرف النشطين وأصحاب الغرف التفاعلية',
    source: 'MILESTONE',
    sourceLabel: 'تفاعل الغرف',
    stars: 4,
    maxStars: 5,
    tierColor: '#E11D48',
    ribbonLabel: 'HOST',
    iconKey: 'HOST_WINGS',
  },
];

export function resolveUserBadgeState(profile: UserProfile): {
  earnedMap: Map<string, EarnedBadge>;
  displayedIds: string[];
} {
  const earnedMap = new Map<string, EarnedBadge>();
  const now = Date.now();
  for (const b of profile.earnedBadges ?? []) {
    earnedMap.set(b.badgeId, b);
  }
  const ensure = (badgeId: string) => {
    if (!earnedMap.has(badgeId)) {
      earnedMap.set(badgeId, { badgeId, earnedAt: now });
    }
  };

  if (profile.agencyId) ensure('badge_coin_seller');
  if (profile.totalCoinsSpent >= 500 || profile.wealthLevel >= 2) ensure('badge_5m');
  if (profile.totalCoinsSpent >= 5000 || profile.wealthLevel >= 5) ensure('badge_10m');
  if (profile.totalCoinsSpent >= 20000 || profile.wealthLevel >= 10) ensure('badge_20m');
  if (profile.totalCoinsSpent >= 50000 || profile.wealthLevel >= 20) ensure('badge_50m');
  if (profile.totalCoinsSpent >= 100000 || profile.wealthLevel >= 35) ensure('badge_100m');
  if (profile.vipLevel >= 2 || profile.charmLevel >= 3) ensure('badge_host_wings');
  if (profile.vipLevel >= 4) ensure('badge_lion_emperor');
  if (profile.cpPartnerId && profile.cpLevel >= 2) ensure('badge_lucky_gold');

  const explicitDisplayed = (profile.displayedBadgeIds ?? []).filter((id) => earnedMap.has(id));
  const displayedIds =
    explicitDisplayed.length > 0
      ? explicitDisplayed.slice(0, 8)
      : Array.from(earnedMap.keys()).slice(0, 8);

  return { earnedMap, displayedIds };
}

export function formatBadgeDate(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

// ==================== Level Progression (1..100) ====================

export function cumulativeCoinsForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.min(100, level));
  if (safeLevel <= 1) return 0;
  const k = safeLevel - 1;
  return 1500 * k + 500 * k * (k - 1);
}

export function calculateLevelFromTotalCoins(totalCoins: number): number {
  if (totalCoins <= 0) return 1;
  let lvl = 1;
  while (lvl < 100 && totalCoins >= cumulativeCoinsForLevel(lvl + 1)) {
    lvl++;
  }
  return lvl;
}

export function coinsNeededForNextLevel(totalCoins: number): number {
  const lvl = calculateLevelFromTotalCoins(totalCoins);
  if (lvl >= 100) return 0;
  return Math.max(0, cumulativeCoinsForLevel(lvl + 1) - totalCoins);
}

export function progressInCurrentLevel(totalCoins: number): number {
  const lvl = calculateLevelFromTotalCoins(totalCoins);
  if (lvl >= 100) return 1;
  const start = cumulativeCoinsForLevel(lvl);
  const end = cumulativeCoinsForLevel(lvl + 1);
  const span = Math.max(1, end - start);
  return Math.max(0, Math.min(1, (totalCoins - start) / span));
}

// ==================== CP Intimacy Progression (1..50) ====================

export function cpXpForLevel(level: number): number {
  const safe = Math.max(1, Math.min(50, level));
  if (safe <= 1) return 0;
  const k = safe - 1;
  return 800 * k + 350 * k * (k - 1);
}

export function calculateCpLevelFromXp(xp: number): number {
  if (xp <= 0) return 1;
  let lvl = 1;
  while (lvl < 50 && xp >= cpXpForLevel(lvl + 1)) {
    lvl++;
  }
  return lvl;
}

export function cpXpNeededForNextLevel(xp: number): number {
  const lvl = calculateCpLevelFromXp(xp);
  if (lvl >= 50) return 0;
  return Math.max(0, cpXpForLevel(lvl + 1) - xp);
}

export function cpProgressInCurrentLevel(xp: number): number {
  const lvl = calculateCpLevelFromXp(xp);
  if (lvl >= 50) return 1;
  const start = cpXpForLevel(lvl);
  const end = cpXpForLevel(lvl + 1);
  const span = Math.max(1, end - start);
  return Math.max(0, Math.min(1, (xp - start) / span));
}

export function vipDiscountForLevel(vipLevel: number): number {
  const found = VIP_TIERS.find((t) => t.level === vipLevel);
  return found ? found.giftDiscountPercent : 0;
}

export function startOfDayMillis(nowMs: number = Date.now()): number {
  const d = new Date(nowMs);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

// ==================== Rankings & 24h Room Support ====================

export function computeWealthRankings(users: UserProfile[], giftLogs: GiftLog[]): RankingEntry[] {
  const giftTotalsByUser = new Map<string, number>();
  for (const log of giftLogs) {
    giftTotalsByUser.set(log.senderId, (giftTotalsByUser.get(log.senderId) ?? 0) + log.coinsSpent);
  }
  return users
    .map((u) => {
      const score = Math.max(u.totalCoinsSpent, giftTotalsByUser.get(u.id) ?? 0);
      return {
        userId: u.id,
        name: u.displayName,
        code: u.userCode,
        avatarIndex: u.avatarIndex,
        avatarUri: u.avatarUri,
        frameId: u.equippedFrameId,
        vipLevel: u.vipLevel,
        level: u.wealthLevel,
        score,
        gender: u.gender,
      };
    })
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score);
}

export function computeCharmRankings(users: UserProfile[], giftLogs: GiftLog[]): RankingEntry[] {
  const giftDiamondsByUser = new Map<string, number>();
  for (const log of giftLogs) {
    giftDiamondsByUser.set(
      log.recipientId,
      (giftDiamondsByUser.get(log.recipientId) ?? 0) + log.diamondsAwarded
    );
  }
  return users
    .map((u) => {
      const score = Math.max(u.totalDiamondsEarned, giftDiamondsByUser.get(u.id) ?? 0);
      return {
        userId: u.id,
        name: u.displayName,
        code: u.userCode,
        avatarIndex: u.avatarIndex,
        avatarUri: u.avatarUri,
        frameId: u.equippedFrameId,
        vipLevel: u.vipLevel,
        level: u.charmLevel,
        score,
        gender: u.gender,
      };
    })
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score);
}

export function computeRoom24hRankings(
  rooms: VoiceRoom[],
  giftLogs: GiftLog[],
  nowMs: number = Date.now()
): RoomRankingEntry[] {
  const cutoff = nowMs - 24 * 60 * 60 * 1000;
  const roomScores = new Map<string, number>();
  for (const log of giftLogs) {
    if (log.timestamp >= cutoff) {
      roomScores.set(log.roomId, (roomScores.get(log.roomId) ?? 0) + log.coinsSpent);
    }
  }
  return rooms
    .map((room) => ({
      roomId: room.id,
      roomTitle: room.title,
      hostName: room.hostName,
      avatarIndex: room.hostAvatarIndex,
      avatarUri: room.roomAvatarUri ?? room.hostAvatarUri,
      score: roomScores.get(room.id) ?? 0,
    }))
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score);
}

export function computeRoom24hSupportScore(
  roomId: string,
  giftLogs: GiftLog[],
  nowMs: number = Date.now()
): number {
  const cutoff = nowMs - 24 * 60 * 60 * 1000;
  return giftLogs
    .filter((l) => l.roomId === roomId && l.timestamp >= cutoff)
    .reduce((sum, l) => sum + l.coinsSpent, 0);
}

// ==================== Visual Helpers ====================

const AVATAR_PALETTE = ['#D99A1E', '#E11D48', '#0EA5E9', '#F59E0B', '#10B981', '#7C3AED'];

export function avatarPaletteColor(index: number): string {
  const safe = Math.abs(index) % AVATAR_PALETTE.length;
  return AVATAR_PALETTE[safe];
}

export function vipColorForLevel(level: number): string {
  switch (level) {
    case 1:
      return '#CD7F32';
    case 2:
      return '#94A3B8';
    case 3:
      return '#E5A122';
    case 4:
      return '#0EA5E9';
    case 5:
      return '#8B5CF6';
    default:
      return '#7A7367';
  }
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(value);
}

export function formatTimeAgoOrClock(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export async function sha256Hex(raw: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(raw);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback for restricted non-secure contexts
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export async function resizeImageFileToDataUrl(file: File, maxSize = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result);
      const isGif =
        file.type === 'image/gif' ||
        file.name.toLowerCase().endsWith('.gif') ||
        rawDataUrl.startsWith('data:image/gif');
      if (isGif) {
        if (file.size > 6 * 1024 * 1024) {
          reject(new Error('حجم ملف GIF كبير جداً (الحد الأقصى 6 ميجابايت)'));
          return;
        }
        resolve(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('تنسيق الصورة غير مدعوم'));
      img.onload = () => {
        const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
        resolve(canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.85));
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

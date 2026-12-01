import React, { useState } from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { AnimatedCoinSvgIcon } from '../components/AnimatedSadaIcons';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import { VehicleIllustration } from '../components/EntranceAndGiftBanners';
import {
  GoldenHeaderBackdrop,
  VipHeroEmblem3D,
  VipPrivilegeMedallionIcon,
} from '../components/Sada3DArtwork';
import { VIP_TIERS, formatCompactNumber } from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay } from '../types/sada';

export const StoreAndVipScreen: React.FC = () => {
  const {
    userProfile,
    storeItems,
    ownedItems,
    storeInitialTab,
    setActiveOverlay,
    buyStoreItem,
    equipStoreItem,
    upgradeVip,
  } = useSada();

  const [activeTab, setActiveTab] = useState<number>(storeInitialTab); // 0=إطارات, 1=مركبات, 2=VIP
  const [selectedVipLevel, setSelectedVipLevel] = useState<number>(
    Math.max(1, userProfile?.vipLevel ?? 1)
  );

  if (!userProfile) return null;

  const isVipDark = activeTab === 2;
  const frames = storeItems.filter((i) => i.category === 'FRAME');
  const vehicles = storeItems.filter((i) => i.category === 'VEHICLE');
  const activeTier = VIP_TIERS.find((t) => t.level === selectedVipLevel) ?? VIP_TIERS[0];

  const renderStoreGrid = (items: typeof storeItems) => (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item) => {
        const owned = ownedItems.find((o) => o.itemId === item.id);
        const isEquipped =
          (item.category === 'FRAME' && userProfile.equippedFrameId === item.id) ||
          (item.category === 'VEHICLE' && userProfile.equippedVehicleId === item.id);
        const vipLocked = userProfile.vipLevel < item.vipRequired;

        return (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3.5 shadow-xs"
          >
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded-full bg-[#FFF4D6] px-2 py-0.5 text-[10px] font-extrabold text-[#A66607]">
                  {item.badgeText}
                </span>
                <span className="text-[10px] font-bold text-[#7A7367]">{item.durationDays} يوم</span>
              </div>

              <div className="my-2 flex h-20 items-center justify-center rounded-2xl bg-[#14182B]">
                {item.category === 'FRAME' ? (
                  <AvatarWithFrame
                    name={userProfile.displayName}
                    avatarIndex={userProfile.avatarIndex}
                    frameId={item.id}
                    avatarUri={userProfile.avatarUri}
                    size={52}
                  />
                ) : (
                  <VehicleIllustration vehicleKey={item.assetKey} width={110} height={54} />
                )}
              </div>

              <h3 className="text-xs font-extrabold text-[#111111]">{item.name}</h3>
              <p className="mt-1 line-clamp-2 text-[10px] text-[#7A7367]">{item.description}</p>
            </div>

            <div className="mt-3">
              <div className="mb-2 flex items-center gap-1 text-xs font-black text-[#111111]">
                <AnimatedCoinSvgIcon size={14} />
                <span>{item.priceCoins.toLocaleString()}</span>
              </div>

              {isEquipped ? (
                <div className="flex h-9 items-center justify-center gap-1 rounded-xl bg-[#10B981]/15 text-xs font-extrabold text-[#047857]">
                  <Check className="h-3.5 w-3.5" />
                  <span>مُجهَّز</span>
                </div>
              ) : owned ? (
                <button
                  type="button"
                  onClick={() => equipStoreItem(item)}
                  className="h-9 w-full rounded-xl bg-[#D99A1E] text-xs font-extrabold text-white"
                >
                  تجهيز الآن
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => buyStoreItem(item)}
                  className={`flex h-9 w-full items-center justify-center gap-1 rounded-xl text-xs font-extrabold text-white ${
                    vipLocked ? 'bg-[#7A7367]' : 'bg-[#121212]'
                  }`}
                >
                  {vipLocked && <Lock className="h-3 w-3" />}
                  <span>{vipLocked ? `يتطلب VIP${item.vipRequired}` : 'شراء وتجهيز'}</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className={`relative flex h-full flex-col overflow-y-auto pb-8 transition-colors ${
        isVipDark ? 'bg-[#0E0F14] text-white' : 'bg-[#FFF8F1] text-[#111111]'
      }`}
    >
      {!isVipDark && <GoldenHeaderBackdrop height={190} />}

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => setActiveOverlay(SubOverlay.NONE)}
          className={`flex h-9 w-9 items-center justify-center rounded-full shadow ${
            isVipDark ? 'border border-white/15 bg-white/10 text-white' : 'bg-[#121212] text-white'
          }`}
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <h1 className="text-base font-black">المتجر وعضوية VIP</h1>
        <div
          className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-extrabold ${
            isVipDark
              ? 'border-[#D99A1E]/40 bg-white/10 text-[#FFDF8E]'
              : 'border-[#EBD6A4] bg-white text-[#111111]'
          }`}
        >
          <AnimatedCoinSvgIcon size={14} />
          <span>{formatCompactNumber(userProfile.coins)}</span>
        </div>
      </div>

      {/* Category Tabs */}
      <div
        className={`relative z-10 mx-4 mt-2 grid grid-cols-3 rounded-2xl border p-1 shadow-xs ${
          isVipDark ? 'border-white/10 bg-white/5' : 'border-[#E6E2D8] bg-white'
        }`}
      >
        {[
          { idx: 0, label: 'الإطارات' },
          { idx: 1, label: 'المركبات' },
          { idx: 2, label: 'VIP' },
        ].map((t) => (
          <button
            type="button"
            key={t.idx}
            onClick={() => setActiveTab(t.idx)}
            className={`rounded-xl py-2 text-xs font-extrabold transition ${
              activeTab === t.idx
                ? isVipDark
                  ? 'bg-gradient-to-l from-[#B47A0C] to-[#E6B54A] text-[#111111]'
                  : 'bg-[#121212] text-white'
                : isVipDark
                  ? 'text-white/60'
                  : 'text-[#7A7367]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="relative z-10 flex-1 px-4 pt-4">
        {activeTab === 0 && renderStoreGrid(frames)}
        {activeTab === 1 && renderStoreGrid(vehicles)}
        {activeTab === 2 && (
          <div className="space-y-5 pb-20">
            {/* Dark Gold VIP Hero Card (matching b0d3d9c1 screenshot) */}
            <div
              className="relative flex items-center justify-between overflow-hidden rounded-3xl border border-[#D99A1E]/55 p-5 shadow-xl"
              style={{
                background: 'linear-gradient(125deg, #8F6F31 0%, #3E3016 55%, #1E1910 100%)',
              }}
            >
              <div>
                <div className="text-2xl font-black italic tracking-wide text-[#FFE082]">
                  {activeTier.badgeLabel}
                </div>
                <div className="mt-0.5 text-xs font-bold text-[#FCE9B8]/90">{activeTier.name}</div>
                <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-bold text-[#FFDF8E]">
                  <span>خصم {activeTier.giftDiscountPercent}% على جميع الهدايا</span>
                </div>
              </div>
              <VipHeroEmblem3D vipLevel={activeTier.level} size={76} />
            </div>

            {/* VIP 1..7 Selector Timeline */}
            <div className="flex items-center justify-between gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {VIP_TIERS.map((tier) => {
                const selected = selectedVipLevel === tier.level;
                return (
                  <button
                    type="button"
                    key={tier.id}
                    onClick={() => setSelectedVipLevel(tier.level)}
                    className={`flex shrink-0 flex-col items-center gap-1 rounded-2xl border px-3 py-2 transition ${
                      selected
                        ? 'border-[#F7CA63] bg-[#2B2212] text-[#FFE082]'
                        : 'border-white/10 bg-white/5 text-white/55'
                    }`}
                  >
                    <span className="text-xs font-black">{tier.badgeLabel}</span>
                    {selected && <span className="h-0.5 w-5 rounded-full bg-[#F7CA63]" />}
                  </button>
                );
              })}
            </div>

            {/* VIP Privileges Medallion Grid */}
            <div>
              <div className="mb-3 text-center text-xs font-extrabold text-[#FCE9B8]">
                امتيازات VIP الحصرية ({activeTier.perks.length})
              </div>
              <div className="grid grid-cols-2 gap-3">
                {activeTier.perks.map((perk, idx) => (
                  <div
                    key={perk}
                    className="flex items-center gap-2.5 rounded-2xl border border-[#D99A1E]/25 bg-[#171922] p-3"
                  >
                    <VipPrivilegeMedallionIcon
                      emoji={['👑', '🚗', '💎', '🛡️'][idx % 4]}
                      size={38}
                    />
                    <span className="text-[11px] font-bold text-white/90">{perk}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sticky Bottom Activation Bar */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#D99A1E]/40 bg-[#171820] px-4 py-3 shadow-lg">
              <div>
                <div className="flex items-center gap-1 text-sm font-black text-[#FFE082]">
                  <AnimatedCoinSvgIcon size={16} />
                  <span>{activeTier.priceCoins.toLocaleString()}</span>
                  <span className="text-[10px] font-normal text-white/60">/ 30 يوم</span>
                </div>
                <div className="text-[10px] text-white/60">
                  {userProfile.vipLevel >= activeTier.level
                    ? `عضويتك الحالية VIP${userProfile.vipLevel}`
                    : 'غير مفعل بعد'}
                </div>
              </div>
              <button
                type="button"
                disabled={userProfile.vipLevel >= activeTier.level}
                onClick={() => upgradeVip(activeTier.level)}
                className={`rounded-full px-6 py-2.5 text-xs font-black shadow ${
                  userProfile.vipLevel >= activeTier.level
                    ? 'bg-[#10B981]/20 text-[#34D399]'
                    : 'bg-gradient-to-l from-[#B47A0C] to-[#F5C451] text-[#111111]'
                }`}
              >
                {userProfile.vipLevel >= activeTier.level ? 'مفعل ✓' : 'شراء وتفعيل'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

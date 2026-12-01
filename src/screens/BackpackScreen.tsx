import React, { useState } from 'react';
import { ArrowRight, Backpack, Check, Crown, ShoppingBag, Sparkles } from 'lucide-react';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import { VehicleIllustration } from '../components/EntranceAndGiftBanners';
import {
  GoldenHeaderBackdrop,
  VipHeroEmblem3D,
  VipPrivilegeMedallionIcon,
} from '../components/Sada3DArtwork';
import { VIP_TIERS } from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay } from '../types/sada';

export const BackpackScreen: React.FC = () => {
  const {
    userProfile,
    storeItems,
    ownedItems,
    setActiveOverlay,
    openStoreOverlay,
    equipStoreItem,
    unequipStoreItem,
  } = useSada();

  const [tab, setTab] = useState<'ALL' | 'FRAMES' | 'VEHICLES' | 'VIP'>('ALL');

  if (!userProfile) return null;

  const ownedJoined = ownedItems
    .map((owned) => {
      const item = storeItems.find((s) => s.id === owned.itemId);
      return item ? { owned, item } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const filteredOwned = ownedJoined.filter(({ item }) => {
    if (tab === 'FRAMES') return item.category === 'FRAME';
    if (tab === 'VEHICLES') return item.category === 'VEHICLE';
    if (tab === 'VIP') return false;
    return true;
  });

  const activeVipTier =
    userProfile.vipLevel > 0
      ? VIP_TIERS.find((t) => t.level === userProfile.vipLevel) ?? null
      : null;

  const daysRemaining = (expiresAt: number) => {
    const diff = Math.max(0, expiresAt - Date.now());
    return Math.max(1, Math.ceil(diff / 86_400_000));
  };

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#FFF8F1] pb-8 text-[#111111]">
      <GoldenHeaderBackdrop height={190} />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => setActiveOverlay(SubOverlay.NONE)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121212] text-white shadow"
          aria-label="رجوع"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-1.5">
          <Backpack className="h-4.5 w-4.5 text-[#EA580C]" />
          <h1 className="text-base font-black text-[#111111]">حقيبتي</h1>
        </div>
        <button
          type="button"
          onClick={() => openStoreOverlay(0)}
          className="flex items-center gap-1 rounded-full bg-[#121212] px-3 py-1.5 text-[11px] font-extrabold text-[#FFE082] shadow"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>المتجر</span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="relative z-10 mx-4 mt-2 grid grid-cols-4 rounded-2xl border border-[#F2CFA0] bg-white p-1 shadow-xs">
        {(
          [
            ['ALL', 'الكل'],
            ['FRAMES', 'الإطارات'],
            ['VEHICLES', 'المركبات'],
            ['VIP', 'VIP'],
          ] as const
        ).map(([key, label]) => (
          <button
            type="button"
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-xl py-2 text-xs font-extrabold transition ${
              tab === key ? 'bg-[#121212] text-white' : 'text-[#7A7367]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="relative z-10 flex-1 space-y-4 px-4 pt-4">
        {/* VIP Items & Privileges Section */}
        {(tab === 'ALL' || tab === 'VIP') && (
          <div className="rounded-3xl border border-[#D99A1E]/45 bg-[#12131A] p-4 text-white shadow-md">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <VipHeroEmblem3D vipLevel={Math.max(1, userProfile.vipLevel)} size={54} />
                <div>
                  <div className="flex items-center gap-1.5">
                    <Crown className="h-4 w-4 text-[#F5C451]" />
                    <h2 className="text-sm font-black text-[#FFE082]">
                      {activeVipTier ? `${activeVipTier.badgeLabel} - ${activeVipTier.name}` : 'مقتنيات VIP'}
                    </h2>
                  </div>
                  <p className="mt-0.5 text-[11px] text-white/75">
                    {activeVipTier
                      ? `متبقي ${daysRemaining(userProfile.vipExpiresAt)} يوم • خصم ${activeVipTier.giftDiscountPercent}% على الهدايا`
                      : 'لم تقم بتفعيل عضوية VIP بعد'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openStoreOverlay(2)}
                className="shrink-0 rounded-full bg-gradient-to-l from-[#D99A1E] to-[#F5C451] px-3.5 py-1.5 text-[11px] font-black text-[#111111]"
              >
                {activeVipTier ? 'ترقية' : 'تفعيل VIP'}
              </button>
            </div>

            {activeVipTier && (
              <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                {activeVipTier.perks.map((perk, idx) => (
                  <div
                    key={perk}
                    className="flex items-center gap-2 rounded-xl border border-[#D99A1E]/25 bg-white/5 px-2.5 py-2"
                  >
                    <VipPrivilegeMedallionIcon
                      emoji={['👑', '🚗', '💎', '🛡️'][idx % 4]}
                      size={28}
                    />
                    <span className="text-[10px] font-bold text-white/90">{perk}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Purchased Store Items (Frames & Vehicles) */}
        {tab !== 'VIP' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-black text-[#111111]">
                <Sparkles className="h-3.5 w-3.5 text-[#EA580C]" />
                <span>المقتنيات المشتراة ({filteredOwned.length})</span>
              </h3>
            </div>

            {filteredOwned.length === 0 ? (
              <div className="rounded-3xl border border-[#EFE4D6] bg-white p-7 text-center shadow-xs">
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-[#FFEEDD] text-2xl">
                  🎒
                </div>
                <p className="text-xs font-extrabold text-[#111111]">
                  لا توجد عناصر في حقيبتك حالياً
                </p>
                <p className="mt-1 text-[11px] text-[#7A7367]">
                  قم بشراء الإطارات والمركبات الفاخرة من المتجر وستظهر هنا لتجهيزها في أي وقت.
                </p>
                <button
                  type="button"
                  onClick={() => openStoreOverlay(tab === 'VEHICLES' ? 1 : 0)}
                  className="mt-3 rounded-2xl bg-[#121212] px-5 py-2.5 text-xs font-extrabold text-white"
                >
                  تصفح المتجر الآن
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {filteredOwned.map(({ owned, item }) => {
                  const isEquipped =
                    (item.category === 'FRAME' && userProfile.equippedFrameId === item.id) ||
                    (item.category === 'VEHICLE' && userProfile.equippedVehicleId === item.id);
                  return (
                    <div
                      key={owned.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#EFE4D6] bg-white p-3.5 shadow-xs"
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="rounded-full bg-[#FFEEDD] px-2 py-0.5 text-[10px] font-extrabold text-[#C2410C]">
                            {item.category === 'FRAME' ? 'إطار' : 'مركبة'}
                          </span>
                          <span className="text-[10px] font-bold text-[#7A7367]">
                            {daysRemaining(owned.expiresAt)} يوم
                          </span>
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

                        <h4 className="text-xs font-extrabold text-[#111111]">{item.name}</h4>
                        <p className="mt-0.5 line-clamp-2 text-[10px] text-[#7A7367]">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-3">
                        {isEquipped ? (
                          <button
                            type="button"
                            onClick={() =>
                              unequipStoreItem(item.category === 'FRAME' ? 'FRAME' : 'VEHICLE')
                            }
                            className="flex h-9 w-full items-center justify-center gap-1 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 text-xs font-extrabold text-[#047857]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>مُجهَّز (إلغاء)</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => equipStoreItem(item)}
                            className="h-9 w-full rounded-xl bg-[#EA580C] text-xs font-extrabold text-white"
                          >
                            تجهيز الآن
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

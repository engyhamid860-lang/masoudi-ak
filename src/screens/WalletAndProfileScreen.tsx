import React, { useState } from 'react';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Calendar, RefreshCw } from 'lucide-react';
import {
  Coins3DStackArtwork,
  Diamonds3DPairArtwork,
  GoldenHeaderBackdrop,
} from '../components/Sada3DArtwork';
import { COIN_PACKAGES, formatCompactNumber, formatTimeAgoOrClock } from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay } from '../types/sada';

export const WalletAndProfileScreen: React.FC = () => {
  const {
    userProfile,
    transactions,
    setActiveOverlay,
    topUpCoins,
    convertDiamondsToCoins,
    claimDailyCheckIn,
  } = useSada();

  const [convertInput, setConvertInput] = useState('100');

  if (!userProfile) return null;

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#FFF8F1] pb-8">
      <GoldenHeaderBackdrop height={190} />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => setActiveOverlay(SubOverlay.NONE)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121212] text-white shadow"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <h1 className="text-base font-black text-[#111111]">المحفظة والرصيد</h1>
        <div className="w-9" />
      </div>

      <div className="relative z-10 space-y-4 px-4 pt-2">
        {/* Balances Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-[#EBD6A4] bg-white p-3.5 shadow-sm">
            <Coins3DStackArtwork size={42} />
            <div>
              <div className="text-[11px] font-bold text-[#7A7367]">عملاتي</div>
              <div className="text-lg font-black text-[#111111]">
                {formatCompactNumber(userProfile.coins)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-[#BAE6FD] bg-white p-3.5 shadow-sm">
            <Diamonds3DPairArtwork size={42} />
            <div>
              <div className="text-[11px] font-bold text-[#7A7367]">الألماس</div>
              <div className="text-lg font-black text-[#0EA5E9]">
                {formatCompactNumber(userProfile.diamonds)}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Check-In Banner */}
        <div className="flex items-center justify-between rounded-2xl border border-[#EBD6A4] bg-gradient-to-l from-[#FFF4D6] to-white p-3.5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D99A1E] text-white">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-[#111111]">مكافأة الحضور اليومي</div>
              <div className="text-[11px] text-[#7A7367]">
                سلسلة الأيام: {userProfile.checkInStreak}/7
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => claimDailyCheckIn()}
            className="rounded-full bg-[#121212] px-4 py-2 text-xs font-extrabold text-white"
          >
            استلام
          </button>
        </div>

        {/* Coin Top-Up Packages */}
        <div>
          <h2 className="mb-2 text-xs font-extrabold text-[#4A443B]">باقات شحن العملات</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {COIN_PACKAGES.map((pkg) => (
              <button
                type="button"
                key={pkg.id}
                onClick={() => topUpCoins(pkg.id)}
                className="flex flex-col items-start justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3.5 text-right shadow-xs transition hover:border-[#D99A1E] active:scale-[0.98]"
              >
                <span className="rounded-full bg-[#FFF4D6] px-2 py-0.5 text-[10px] font-extrabold text-[#A66607]">
                  {pkg.tag}
                </span>
                <div className="my-2">
                  <div className="text-base font-black text-[#111111]">
                    {pkg.coins.toLocaleString()} 🪙
                  </div>
                  <div className="text-[11px] font-bold text-[#10B981]">
                    +{pkg.bonusCoins} عملة مجانية
                  </div>
                </div>
                <div className="w-full rounded-xl bg-[#121212] py-1.5 text-center text-xs font-extrabold text-white">
                  {pkg.priceLabel} • شحن الآن
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Convert Diamonds to Coins */}
        <div className="rounded-2xl border border-[#E6E2D8] bg-white p-4 shadow-xs">
          <div className="mb-2 flex items-center gap-2 text-xs font-extrabold text-[#111111]">
            <RefreshCw className="h-4 w-4 text-[#0EA5E9]" />
            <span>تحويل الألماس إلى عملات (1 💎 = 1 🪙)</span>
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              value={convertInput}
              onChange={(e) => setConvertInput(e.target.value)}
              className="h-10 flex-1 rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm font-bold outline-none focus:border-[#D99A1E]"
            />
            <button
              type="button"
              onClick={() => convertDiamondsToCoins(Number(convertInput) || 0)}
              className="rounded-xl bg-[#121212] px-4 text-xs font-extrabold text-white"
            >
              تحويل
            </button>
          </div>
          <div className="mt-2 flex gap-2">
            {[100, 500, 1000].map((amt) => (
              <button
                type="button"
                key={amt}
                onClick={() => setConvertInput(String(amt))}
                className="rounded-full border border-[#E6E2D8] bg-[#FFF8F1] px-3 py-1 text-[11px] font-bold text-[#4A443B]"
              >
                {amt} 💎
              </button>
            ))}
          </div>
        </div>

        {/* Transaction History */}
        <div>
          <h2 className="mb-2 text-xs font-extrabold text-[#4A443B]">سجل العمليات المالية</h2>
          {transactions.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-5 text-center text-xs text-[#7A7367]">
              لا توجد عمليات مالية مسجلة حتى الآن
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white px-3.5 py-2.5 shadow-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        tx.isCredit
                          ? 'bg-[#10B981]/15 text-[#10B981]'
                          : 'bg-[#E11D48]/15 text-[#E11D48]'
                      }`}
                    >
                      {tx.isCredit ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#111111]">{tx.title}</div>
                      <div className="text-[10px] text-[#7A7367]">
                        {formatTimeAgoOrClock(tx.timestamp)}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-black ${
                      tx.isCredit ? 'text-[#10B981]' : 'text-[#E11D48]'
                    }`}
                  >
                    {tx.isCredit ? '+' : '-'}
                    {tx.amount.toLocaleString()} {tx.currency === 'DIAMONDS' ? '💎' : '🪙'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

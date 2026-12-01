import React, { useState } from 'react';
import { ArrowRight, Check, Heart, HeartHandshake, Sparkles, X } from 'lucide-react';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import {
  cpProgressInCurrentLevel,
  cpXpNeededForNextLevel,
  formatCompactNumber,
} from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay } from '../types/sada';

export const CpSystemScreen: React.FC = () => {
  const {
    userProfile,
    incomingCpRequests,
    outgoingCpRequests,
    setActiveOverlay,
    sendCpRequest,
    respondToCpRequest,
    boostCpIntimacy,
    dissolveCp,
  } = useSada();

  const [targetCode, setTargetCode] = useState('');

  if (!userProfile) return null;

  const hasPartner = Boolean(userProfile.cpPartnerId);
  const progress = cpProgressInCurrentLevel(userProfile.cpXp);
  const needed = cpXpNeededForNextLevel(userProfile.cpXp);
  const pct = Math.round(progress * 100);

  return (
    <div
      className="relative flex h-full flex-col overflow-y-auto pb-8"
      style={{
        background:
          'linear-gradient(180deg, #FFD4F0 0%, #FFE8D6 38%, #FFF8F1 100%)',
      }}
    >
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
        <h1 className="text-base font-black text-[#7E1D5B]">نظام الشريك CP</h1>
        <div className="w-9" />
      </div>

      <div className="relative z-10 space-y-4 px-4 pt-2">
        {/* Royal Pink-Gold Winged CP Stage Card matching uploaded reference image */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-[#F9A8D4] bg-white shadow-lg">
          <div className="relative aspect-[736/528] w-full overflow-hidden" dir="ltr">
            <img
              src="/assets/aistudio/a69bb987e59657be787e7d2d8acd2533_d528c433.jpg"
              alt="CP Stage"
              className="h-full w-full object-cover"
            />

            {/* Left Winged Frame Avatar (User) */}
            <div
              className="pointer-events-none absolute flex aspect-square w-[17.5%] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full ring-2 ring-[#FDE047] shadow-md"
              style={{ left: '32.5%', top: '38.8%' }}
            >
              <AvatarWithFrame
                name={userProfile.displayName}
                avatarIndex={userProfile.avatarIndex}
                frameId={userProfile.equippedFrameId}
                avatarUri={userProfile.avatarUri}
                size={68}
              />
            </div>

            {/* Right Winged Frame Avatar (Partner) */}
            <div
              className="pointer-events-none absolute flex aspect-square w-[17.5%] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full ring-2 ring-[#FDE047] shadow-md"
              style={{ left: '67.5%', top: '38.8%' }}
            >
              {hasPartner ? (
                <AvatarWithFrame
                  name={userProfile.cpPartnerName || 'شريك'}
                  avatarIndex={userProfile.cpPartnerAvatarIndex}
                  frameId={userProfile.cpPartnerFrameId}
                  avatarUri={userProfile.cpPartnerAvatarUri}
                  size={68}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#FFF5FA]/90 text-2xl text-[#EC4899]">
                  💞
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-[#F9A8D4]/40 bg-gradient-to-l from-[#FFF1F7] via-[#FFF8F1] to-[#FFF1F7] px-4 py-2.5">
            <div className="flex items-center justify-between text-xs font-black text-[#831843]">
              <span className="truncate max-w-[40%]">{userProfile.displayName}</span>
              <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] text-[#DB2777] shadow-xs">
                <Heart className="h-3 w-3 fill-current" />
                <span>{hasPartner ? `Lv.${userProfile.cpLevel}` : 'NO.1'}</span>
              </span>
              <span className="truncate max-w-[40%] text-left">
                {hasPartner ? userProfile.cpPartnerName : 'في انتظار الشريك'}
              </span>
            </div>
          </div>

          {hasPartner && (
            <div className="bg-white/95 px-4 py-3 backdrop-blur-xs">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-black text-[#9F1239]">
                <span className="flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5 fill-current text-[#E11D48]" />
                  <span>Lv.{userProfile.cpLevel} • مودة {formatCompactNumber(userProfile.cpXp)}</span>
                </span>
                <span>
                  {userProfile.cpLevel >= 50
                    ? 'المستوى الأقصى 50'
                    : `متبقي: ${formatCompactNumber(needed)}`}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FFE4E6]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {hasPartner ? (
          <>
            {/* Boost Intimacy */}
            <div className="rounded-2xl border border-[#F9A8D4]/60 bg-white p-4 shadow-xs">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold text-[#111111]">
                <Sparkles className="h-4 w-4 text-[#E11D48]" />
                <span>تعزيز مستوى المودة CP (أو بإرسال الهدايا داخل الغرف)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[100, 500, 1000, 5000].map((amt) => (
                  <button
                    type="button"
                    key={amt}
                    onClick={() => boostCpIntimacy(amt)}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#F9A8D4] bg-[#FFF1F7] text-xs font-extrabold text-[#831843] transition active:scale-95"
                  >
                    <span>+{amt} مودة</span>
                    <span>({amt} 🪙)</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => dissolveCp()}
              className="h-11 w-full rounded-2xl border border-[#DC2626]/30 bg-white text-xs font-extrabold text-[#DC2626]"
            >
              فك ارتباط CP
            </button>
          </>
        ) : (
          <>
            {/* Send CP Request */}
            <div className="rounded-2xl border border-[#F9A8D4]/70 bg-white p-4 shadow-xs">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#111111]">
                <HeartHandshake className="h-4 w-4 text-[#E11D48]" />
                <span>إرسال طلب ارتباط CP بالـ ID</span>
              </div>
              <p className="mb-3 text-[11px] text-[#7A7367]">
                ارتبط بشريكك المفضل لرفع مستوى المودة معاً حتى Lv.50 واحتل صدارة منصة NO.1
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={targetCode}
                  onChange={(e) => setTargetCode(e.target.value)}
                  placeholder="أدخل ID الشريك"
                  className="h-10 flex-1 rounded-xl border border-[#F3D0E2] bg-[#FFF8FC] px-3 text-sm outline-none focus:border-[#E11D48]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = sendCpRequest(targetCode);
                    if (res.ok) setTargetCode('');
                  }}
                  className="rounded-xl bg-gradient-to-l from-[#DB2777] to-[#EC4899] px-4 text-xs font-extrabold text-white shadow"
                >
                  إرسال طلب
                </button>
              </div>
            </div>

            {/* Incoming CP Requests */}
            {incomingCpRequests.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-[#831843]">طلبات ارتباط واردة</h3>
                {incomingCpRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between rounded-2xl border border-[#FDA4AF] bg-white p-3 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <AvatarWithFrame
                        name={req.fromName}
                        avatarIndex={req.fromAvatarIndex}
                        frameId={req.fromFrameId}
                        avatarUri={req.fromAvatarUri}
                        size={40}
                      />
                      <div>
                        <div className="text-xs font-extrabold text-[#111111]">{req.fromName}</div>
                        <div className="text-[10px] text-[#7A7367]">ID: {req.fromCode}</div>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => respondToCpRequest(req.id, true)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#10B981] text-white"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => respondToCpRequest(req.id, false)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DC2626] text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Outgoing Requests */}
            {outgoingCpRequests.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-[#831843]">طلبات قيد الانتظار</h3>
                {outgoingCpRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between rounded-2xl border border-[#F3D0E2] bg-white px-4 py-3 text-xs shadow-xs"
                  >
                    <span className="font-bold text-[#111111]">
                      إلى {req.toName} (ID: {req.toCode})
                    </span>
                    <span className="rounded-full bg-[#FFF1F7] px-2.5 py-0.5 text-[10px] font-bold text-[#9D174D]">
                      قيد الانتظار
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

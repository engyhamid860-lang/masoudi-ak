import React, { useMemo, useState } from 'react';
import { ArrowRight, Copy, Gift, LogOut, Shield } from 'lucide-react';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import { GoldenHeaderBackdrop } from '../components/Sada3DArtwork';
import { VipBadge } from '../components/VipBadge';
import { useSada } from '../data/store';
import { SubOverlay } from '../types/sada';

const EMBLEMS = ['🛡️', '🦁', '👑', '🦅', '🔥', '💎', '⚔️', '🌟'];

export const FamilyScreen: React.FC = () => {
  const {
    userProfile,
    families,
    familyMembers,
    setActiveOverlay,
    createFamily,
    joinFamily,
    joinFamilyByCode,
    leaveCurrentFamily,
    claimDailyFamilyReward,
    showSnackbar,
  } = useSada();

  const [newName, setNewName] = useState('');
  const [newSlogan, setNewSlogan] = useState('');
  const [emblem, setEmblem] = useState(EMBLEMS[0]);
  const [joinCode, setJoinCode] = useState('');

  const myFamily = useMemo(
    () => (userProfile?.familyId ? families.find((f) => f.id === userProfile.familyId) ?? null : null),
    [families, userProfile?.familyId]
  );

  if (!userProfile) return null;

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#FFF8F1] pb-8">
      <GoldenHeaderBackdrop height={190} />

      <div className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => setActiveOverlay(SubOverlay.NONE)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121212] text-white shadow"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <h1 className="text-base font-black text-[#111111]">نظام العائلة</h1>
        <div className="w-9" />
      </div>

      <div className="relative z-10 space-y-4 px-4 pt-2">
        {!myFamily ? (
          <>
            {/* Join by Code */}
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-4 shadow-xs">
              <h2 className="mb-2 text-xs font-extrabold text-[#111111]">الانضمام لعائلة بالكود</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="مثال: FAM-1234"
                  className="h-10 flex-1 rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm font-bold uppercase outline-none focus:border-[#D99A1E]"
                />
                <button
                  type="button"
                  onClick={() => joinFamilyByCode(joinCode)}
                  className="rounded-xl bg-[#121212] px-4 text-xs font-extrabold text-white"
                >
                  انضمام
                </button>
              </div>
            </div>

            {/* Create Family */}
            <div className="space-y-3 rounded-2xl border border-[#E6E2D8] bg-white p-4 shadow-xs">
              <h2 className="text-xs font-extrabold text-[#111111]">تأسيس عائلة جديدة</h2>
              <div className="flex flex-wrap gap-2">
                {EMBLEMS.map((em) => (
                  <button
                    type="button"
                    key={em}
                    onClick={() => setEmblem(em)}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border text-xl ${
                      emblem === em
                        ? 'border-[#121212] bg-[#FFF4D6]'
                        : 'border-[#E6E2D8] bg-[#FFF8F1]'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="اسم العائلة"
                className="h-10 w-full rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm outline-none focus:border-[#D99A1E]"
              />
              <input
                type="text"
                value={newSlogan}
                onChange={(e) => setNewSlogan(e.target.value)}
                placeholder="شعار العائلة (اختياري)"
                className="h-10 w-full rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm outline-none focus:border-[#D99A1E]"
              />
              <button
                type="button"
                onClick={() => createFamily(newName, newSlogan, emblem)}
                className="h-11 w-full rounded-2xl bg-[#121212] text-xs font-extrabold text-white"
              >
                إنشاء العائلة مجاناً {emblem}
              </button>
            </div>

            {/* Existing Families */}
            {families.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-[#7A7367]">العائلات النشطة</h3>
                {families.map((fam) => (
                  <div
                    key={fam.id}
                    className="flex items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3.5 shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF4D6] text-2xl">
                        {fam.emblemEmoji}
                      </div>
                      <div>
                        <div className="text-xs font-black text-[#111111]">
                          {fam.name} • Lv.{fam.familyLevel}
                        </div>
                        <div className="text-[10px] text-[#7A7367]">
                          {fam.memberCount} عضو • كود: {fam.code}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => joinFamily(fam.id)}
                      className="rounded-full bg-[#121212] px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      انضمام
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            {/* Family Hero Card */}
            <div className="rounded-3xl border border-[#EBD6A4] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EBD6A4] bg-[#FFF4D6] text-3xl">
                    {myFamily.emblemEmoji}
                  </div>
                  <div>
                    <h2 className="text-base font-black text-[#111111]">{myFamily.name}</h2>
                    <p className="text-[11px] text-[#7A7367]">{myFamily.slogan}</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#121212] px-3 py-1 text-xs font-extrabold text-[#FFDF8E]">
                  Lv.{myFamily.familyLevel}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#FFF8F1] px-3.5 py-2.5 text-xs font-bold">
                <span>كود العائلة: {myFamily.code}</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(myFamily.code);
                      showSnackbar(`تم نسخ كود العائلة ${myFamily.code}`);
                    } catch {
                      showSnackbar(myFamily.code);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-extrabold shadow-xs"
                >
                  <Copy className="h-3 w-3" />
                  <span>نسخ</span>
                </button>
              </div>
            </div>

            {/* Daily Family Reward */}
            <div className="flex items-center justify-between rounded-2xl border border-[#EBD6A4] bg-gradient-to-l from-[#FFF4D6] to-white p-3.5 shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10B981] text-white">
                  <Gift className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[#111111]">مكافأة العائلة اليومية</div>
                  <div className="text-[11px] text-[#7A7367]">
                    ترفع خبرة العائلة +100 XP وتمنحك عملات يومية
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => claimDailyFamilyReward()}
                className="rounded-full bg-[#121212] px-4 py-2 text-xs font-extrabold text-white"
              >
                استلام
              </button>
            </div>

            {/* Members */}
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold text-[#7A7367]">
                أعضاء العائلة ({familyMembers.length})
              </h3>
              {familyMembers.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <AvatarWithFrame
                      name={m.name}
                      avatarIndex={m.avatarIndex}
                      frameId={null}
                      avatarUri={m.avatarUri}
                      size={40}
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-[#111111]">{m.name}</span>
                        <VipBadge vipLevel={m.vipLevel} compact />
                      </div>
                      <span className="text-[10px] text-[#7A7367]">
                        {m.role === 'LEADER' ? 'قائد العائلة 👑' : 'عضو'} • مساهمة: {m.contributionXp} XP
                      </span>
                    </div>
                  </div>
                  <Shield className="h-4 w-4 text-[#D99A1E]" />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => leaveCurrentFamily()}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[#DC2626]/30 bg-white text-xs font-extrabold text-[#DC2626]"
            >
              <LogOut className="h-4 w-4" />
              <span>مغادرة العائلة</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { ArrowRight, Clock, Copy, LogOut, Trash2, UserPlus } from 'lucide-react';
import { AnimatedAgencyShieldIcon } from '../components/AnimatedSadaIcons';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import { GoldenHeaderBackdrop } from '../components/Sada3DArtwork';
import { formatCompactNumber } from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay } from '../types/sada';

export const AgencyScreen: React.FC = () => {
  const {
    userProfile,
    agencies,
    agencyMembers,
    todayMicSeconds,
    setActiveOverlay,
    createAgency,
    joinAgencyByCode,
    inviteHostByCode,
    removeHostFromAgency,
    claimAgencyCommission,
    leaveCurrentAgency,
    showSnackbar,
  } = useSada();

  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  const myAgency = useMemo(
    () => (userProfile?.agencyId ? agencies.find((a) => a.id === userProfile.agencyId) ?? null : null),
    [agencies, userProfile?.agencyId]
  );

  if (!userProfile) return null;

  const isOwner = myAgency?.ownerId === userProfile.id;
  const todayMins = Math.floor(todayMicSeconds / 60);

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
        <h1 className="text-base font-black text-[#111111]">مركز الوكالة والمضيفين</h1>
        <div className="w-9" />
      </div>

      <div className="relative z-10 space-y-4 px-4 pt-2">
        {/* Luxury Agency Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-[#EBD6A4] shadow-md">
          <img
            src="/assets/media/img_agency_header_1795984671112.jpg"
            alt="الوكالة"
            className="h-32 w-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-between bg-gradient-to-l from-[#0A0D18]/85 via-[#0A0D18]/55 to-transparent p-4 text-white">
            <div>
              <h2 className="text-base font-black text-[#FFDF8E]">
                {myAgency ? myAgency.name : 'وكالات Masoudi المعتمدة'}
              </h2>
              <p className="mt-1 text-xs text-white/85">
                {myAgency
                  ? `المستوى ${myAgency.level} • عمولة ${myAgency.commissionPercent}%`
                  : 'أنشئ وكالتك أو انضم كمضيف واربح الألماس'}
              </p>
            </div>
            <AnimatedAgencyShieldIcon size={46} />
          </div>
        </div>

        {!myAgency ? (
          <>
            {/* Join By Code */}
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-4 shadow-xs">
              <h3 className="mb-2 text-xs font-extrabold text-[#111111]">الانضمام لوكالة بالكود</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="مثال: AG-1234"
                  className="h-10 flex-1 rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm font-bold uppercase outline-none focus:border-[#D99A1E]"
                />
                <button
                  type="button"
                  onClick={() => joinAgencyByCode(joinCode)}
                  className="rounded-xl bg-[#121212] px-4 text-xs font-extrabold text-white"
                >
                  انضمام
                </button>
              </div>
            </div>

            {/* Create Agency */}
            <div className="space-y-3 rounded-2xl border border-[#E6E2D8] bg-white p-4 shadow-xs">
              <h3 className="text-xs font-extrabold text-[#111111]">تأسيس وكالة جديدة</h3>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="اسم الوكالة"
                className="h-10 w-full rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm outline-none focus:border-[#D99A1E]"
              />
              <textarea
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="وصف الوكالة وشروط المضيفين..."
                className="w-full rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] p-3 text-sm outline-none focus:border-[#D99A1E]"
              />
              <button
                type="button"
                onClick={() => createAgency(newName, newDesc)}
                className="h-11 w-full rounded-2xl bg-[#121212] text-xs font-extrabold text-white"
              >
                إنشاء الوكالة مجاناً 🛡️
              </button>
            </div>

            {agencies.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-[#7A7367]">الوكالات المتاحة</h3>
                {agencies.map((ag) => (
                  <div
                    key={ag.id}
                    className="flex items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3.5 shadow-xs"
                  >
                    <div>
                      <div className="text-xs font-black text-[#111111]">{ag.name}</div>
                      <div className="text-[10px] text-[#7A7367]">
                        الكود: {ag.code} • {ag.memberCount} مضيف • عمولة {ag.commissionPercent}%
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => joinAgencyByCode(ag.code)}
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
            {/* Agency Dashboard */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-[#E6E2D8] bg-white p-3 text-center shadow-xs">
                <div className="text-sm font-black text-[#111111]">
                  {formatCompactNumber(myAgency.totalDiamonds)} 💎
                </div>
                <div className="text-[10px] font-bold text-[#7A7367]">إجمالي الألماس</div>
              </div>
              <div className="rounded-2xl border border-[#E6E2D8] bg-white p-3 text-center shadow-xs">
                <div className="text-sm font-black text-[#10B981]">
                  {formatCompactNumber(myAgency.claimableDiamonds)} 💎
                </div>
                <div className="text-[10px] font-bold text-[#7A7367]">أرباح معلقة</div>
              </div>
              <div className="rounded-2xl border border-[#E6E2D8] bg-white p-3 text-center shadow-xs">
                <div className="text-sm font-black text-[#D99A1E]">{myAgency.memberCount}</div>
                <div className="text-[10px] font-bold text-[#7A7367]">الأعضاء</div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[#EBD6A4] bg-[#FFF4D6] px-4 py-2.5 text-xs font-bold text-[#111111]">
              <span>كود الوكالة: {myAgency.code}</span>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(myAgency.code);
                    showSnackbar(`تم نسخ كود الوكالة ${myAgency.code}`);
                  } catch {
                    showSnackbar(myAgency.code);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-extrabold"
              >
                <Copy className="h-3 w-3" />
                <span>نسخ</span>
              </button>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white px-4 py-3 text-xs shadow-xs">
              <div className="flex items-center gap-2 font-bold text-[#111111]">
                <Clock className="h-4 w-4 text-[#0EA5E9]" />
                <span>مدة المايك اليوم: {todayMins} دقيقة</span>
              </div>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => claimAgencyCommission(myAgency.id)}
                  className="rounded-full bg-[#121212] px-3.5 py-1.5 text-[11px] font-extrabold text-white"
                >
                  تحصيل الأرباح
                </button>
              )}
            </div>

            {isOwner && (
              <div className="rounded-2xl border border-[#E6E2D8] bg-white p-4 shadow-xs">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#111111]">
                  <UserPlus className="h-4 w-4 text-[#D99A1E]" />
                  <span>دعوة مضيف جديد بالـ ID</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="أدخل ID المستخدم"
                    className="h-10 flex-1 rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm outline-none focus:border-[#D99A1E]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const res = inviteHostByCode(inviteCode);
                      if (res.ok) setInviteCode('');
                    }}
                    className="rounded-xl bg-[#121212] px-4 text-xs font-extrabold text-white"
                  >
                    إضافة
                  </button>
                </div>
              </div>
            )}

            {/* Members List */}
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold text-[#7A7367]">أعضاء ومضيفو الوكالة</h3>
              {agencyMembers.map((mem) => (
                <div
                  key={mem.id}
                  className="flex items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <AvatarWithFrame
                      name={mem.name}
                      avatarIndex={mem.avatarIndex}
                      frameId={null}
                      avatarUri={mem.avatarUri}
                      size={40}
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-[#111111]">{mem.name}</span>
                        <span className="rounded-full bg-[#FFF4D6] px-2 py-0.5 text-[9px] font-bold text-[#A66607]">
                          {mem.role === 'OWNER' ? 'مالك' : 'مضيف'}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#7A7367]">
                        ID: {mem.userCode} • {mem.micHours} ساعة • {mem.diamondsEarned} 💎
                      </div>
                    </div>
                  </div>
                  {isOwner && mem.role !== 'OWNER' && (
                    <button
                      type="button"
                      onClick={() => removeHostFromAgency(mem.id)}
                      className="rounded-full p-2 text-[#DC2626] hover:bg-[#DC2626]/10"
                      aria-label="إزالة المضيف"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {!isOwner && (
              <button
                type="button"
                onClick={() => leaveCurrentAgency()}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[#DC2626]/30 bg-white text-xs font-extrabold text-[#DC2626]"
              >
                <LogOut className="h-4 w-4" />
                <span>مغادرة الوكالة</span>
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

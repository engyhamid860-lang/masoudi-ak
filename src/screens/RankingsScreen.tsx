import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Crown, Trophy } from 'lucide-react';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import { GenderPillBadge } from '../components/Sada3DArtwork';
import { VipBadge } from '../components/VipBadge';
import {
  COUNTRIES,
  computeCharmRankings,
  computeRoom24hRankings,
  computeWealthRankings,
  formatCompactNumber,
} from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay, type RankingEntry } from '../types/sada';

export const RankingsScreen: React.FC = () => {
  const {
    allUsers,
    rooms,
    giftLogs,
    rankingsInitialTab,
    setActiveOverlay,
    openUserProfileDetail,
    enterRoom,
  } = useSada();

  const [tab, setTab] = useState<'WEALTH' | 'CHARM' | 'ROOMS'>(rankingsInitialTab);
  const [period, setPeriod] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY'>('DAILY');
  const [countdownText, setCountdownText] = useState('05:59:14');

  useEffect(() => {
    setTab(rankingsInitialTab);
  }, [rankingsInitialTab]);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const endOfDay = new Date(now);
      endOfDay.setHours(24, 0, 0, 0);
      const sec = Math.max(0, Math.floor((endOfDay.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(sec / 3600)).padStart(2, '0');
      const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      setCountdownText(`${h}:${m}:${s}`);
    };
    updateTimer();
    const id = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(id);
  }, []);

  const filteredLogs = useMemo(() => {
    const now = Date.now();
    const spanMs =
      period === 'DAILY'
        ? 24 * 60 * 60 * 1000
        : period === 'WEEKLY'
          ? 7 * 24 * 60 * 60 * 1000
          : 30 * 24 * 60 * 60 * 1000;
    const within = giftLogs.filter((l) => l.timestamp >= now - spanMs);
    return within.length > 0 ? within : giftLogs;
  }, [giftLogs, period]);

  const wealthRanks = useMemo(
    () => computeWealthRankings(allUsers, filteredLogs),
    [allUsers, filteredLogs]
  );
  const charmRanks = useMemo(
    () => computeCharmRankings(allUsers, filteredLogs),
    [allUsers, filteredLogs]
  );
  const roomRanks = useMemo(
    () => computeRoom24hRankings(rooms, filteredLogs),
    [rooms, filteredLogs]
  );

  const activeUserRanks = tab === 'WEALTH' ? wealthRanks : charmRanks;
  const scoreIcon = tab === 'WEALTH' ? '🪙' : '💎';

  const renderPodiumCard = (rank: 1 | 2 | 3, entry: RankingEntry | null) => {
    const isFirst = rank === 1;
    const palette =
      rank === 1
        ? {
            bannerBg: 'linear-gradient(180deg, #991B1B 0%, #6B0F0F 100%)',
            plateBg: 'linear-gradient(180deg, #FEF08A 0%, #E5A122 55%, #A16207 100%)',
            ring: '#FDE047',
            wingStart: '#FEF08A',
            wingEnd: '#B45309',
            badgeBg: '#991B1B',
          }
        : rank === 2
          ? {
              bannerBg: 'linear-gradient(180deg, #6B21A8 0%, #3B0764 100%)',
              plateBg: 'linear-gradient(180deg, #F8FAFC 0%, #CBD5E1 60%, #64748B 100%)',
              ring: '#E2E8F0',
              wingStart: '#F8FAFC',
              wingEnd: '#64748B',
              badgeBg: '#475569',
            }
          : {
              bannerBg: 'linear-gradient(180deg, #1E40AF 0%, #172554 100%)',
              plateBg: 'linear-gradient(180deg, #FED7AA 0%, #EA580C 60%, #9A3412 100%)',
              ring: '#FDBA74',
              wingStart: '#FFEDD5',
              wingEnd: '#9A3412',
              badgeBg: '#9A3412',
            };

    const profile = entry ? allUsers.find((u) => u.id === entry.userId) : undefined;
    const flag = profile
      ? COUNTRIES.find(([c]) => c === profile.country)?.[1] ?? '🌍'
      : '🌍';

    return (
      <div
        key={rank}
        onClick={() => profile && openUserProfileDetail(profile)}
        className={`relative flex min-w-0 flex-1 flex-col items-center ${
          isFirst ? '-mt-3 z-20' : 'mt-4 z-10'
        } ${profile ? 'cursor-pointer' : ''}`}
      >
        {/* Compact Winged Crest + Centered Circular Avatar */}
        <div
          className={`relative flex items-center justify-center ${
            isFirst ? 'h-[62px] w-[96px]' : 'h-[52px] w-[82px]'
          }`}
          dir="ltr"
        >
          <svg viewBox="0 0 100 66" className="pointer-events-none h-full w-full drop-shadow-md">
            <defs>
              <linearGradient id={`podiumWing-${rank}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={palette.wingStart} />
                <stop offset="100%" stopColor={palette.wingEnd} />
              </linearGradient>
            </defs>
            {/* Symmetrical Compact Wings */}
            <path d="M30 34L6 18L20 38L10 41L28 47Z" fill={`url(#podiumWing-${rank})`} />
            <path d="M70 34L94 18L80 38L90 41L72 47Z" fill={`url(#podiumWing-${rank})`} />
            {isFirst && (
              <path
                d="M40 13L44 4L50 9L56 4L60 13Z"
                fill="#FDE047"
                stroke="#92400E"
                strokeWidth="1"
              />
            )}
          </svg>

          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[#191208] shadow-lg"
            style={{
              width: isFirst ? 44 : 36,
              height: isFirst ? 44 : 36,
              border: `2px solid ${palette.ring}`,
            }}
          >
            {entry ? (
              <AvatarWithFrame
                name={entry.name}
                avatarIndex={entry.avatarIndex}
                frameId={null}
                avatarUri={entry.avatarUri}
                size={isFirst ? 40 : 32}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-[#FDE047]">
                <Crown className="h-4 w-4 opacity-70" />
              </div>
            )}
          </div>

          <span
            className="absolute -bottom-0.5 left-1/2 flex h-4.5 w-4.5 -translate-x-1/2 items-center justify-center rounded-full border border-[#FFE082] text-[9px] font-black text-white shadow"
            style={{ backgroundColor: palette.badgeBg }}
          >
            {rank}
          </span>
        </div>

        {/* Clean Hanging Royal Banner Plaque */}
        <div
          className="mt-1 w-full rounded-t-md p-[3px] shadow-lg"
          style={{
            background: palette.bannerBg,
            clipPath: 'polygon(0 0, 100% 0, 100% 88%, 50% 100%, 0 88%)',
          }}
        >
          <div
            className="flex min-h-[88px] flex-col items-center justify-between rounded-t-xs px-1.5 pt-2 pb-3.5 text-center"
            style={{ background: palette.plateBg }}
          >
            <div className="w-full truncate text-[11px] font-black text-[#1E1205]">
              {entry ? entry.name : 'بانتظار متصدر'}
            </div>

            {entry ? (
              <>
                <div className="mt-0.5 flex items-center justify-center gap-1">
                  <span className="text-[11px]">{flag}</span>
                  <GenderPillBadge gender={entry.gender} />
                </div>
                <div className="mt-0.5 flex flex-wrap items-center justify-center gap-1">
                  <span className="rounded-full bg-[#1E1408]/85 px-1.5 py-0.5 text-[8px] font-extrabold text-[#FFE082]">
                    Lv.{entry.level}
                  </span>
                  <VipBadge vipLevel={entry.vipLevel} compact />
                </div>
                <div className="mt-1 flex items-center justify-center gap-0.5 text-[10px] font-black text-[#1E1205]">
                  <span>{formatCompactNumber(entry.score)}</span>
                  <span>{scoreIcon}</span>
                </div>
              </>
            ) : (
              <div className="my-auto text-[9px] font-bold text-[#4A2E07]/75">
                لا توجد نقاط
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="relative flex h-full flex-col overflow-y-auto pb-8 text-white"
      style={{
        background: 'linear-gradient(180deg, #2A1B0A 0%, #160F06 38%, #0C0803 100%)',
      }}
    >
      {/* Subtle Top Ornamental Arch Accent */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-44 opacity-30"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(245,158,11,0.45) 0%, rgba(245,158,11,0) 70%)',
        }}
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3.5 pb-2">
        <button
          type="button"
          onClick={() => setActiveOverlay(SubOverlay.NONE)}
          className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[#F5C451]/60 bg-[#FDE68A] text-[#1E1205] shadow"
          aria-label="رجوع"
        >
          <ArrowRight className="h-4 w-4" />
        </button>

        <h1 className="text-sm font-black tracking-wide text-[#FFE082]">لوحة المتصدرين</h1>

        <div className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[#F5C451]/50 bg-[#2C1E0B] text-[#F5C451]">
          <Trophy className="h-4 w-4" />
        </div>
      </div>

      {/* Category Tabs (أثرياء | جاذبية | غرفة) */}
      <div className="relative z-10 mx-4 mt-1 grid grid-cols-3 gap-2">
        {(
          [
            ['WEALTH', 'أثرياء'],
            ['CHARM', 'جاذبية'],
            ['ROOMS', 'غرفة'],
          ] as const
        ).map(([k, label]) => {
          const active = tab === k;
          return (
            <button
              type="button"
              key={k}
              onClick={() => setTab(k)}
              className={`rounded-full border py-1.5 text-xs font-black transition shadow-sm ${
                active
                  ? 'border-[#FDE047] bg-gradient-to-b from-[#991B1B] to-[#581111] text-[#FFE082]'
                  : 'border-[#A16207]/70 bg-[#261A0A] text-[#E7D4AD]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Period Filter (يومي | أسبوعي | شهري) */}
      <div className="relative z-10 mx-10 mt-2.5 grid grid-cols-3 rounded-full border border-[#A16207]/50 bg-black/50 p-0.5">
        {(
          [
            ['DAILY', 'يومي'],
            ['WEEKLY', 'أسبوعي'],
            ['MONTHLY', 'شهري'],
          ] as const
        ).map(([k, label]) => (
          <button
            type="button"
            key={k}
            onClick={() => setPeriod(k)}
            className={`rounded-full py-1 text-[10px] font-extrabold transition ${
              period === k
                ? 'bg-gradient-to-l from-[#D99A1E] to-[#FDE68A] text-[#1E1205]'
                : 'text-[#D6C5A3]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="relative z-10 flex-1 px-3 pt-4">
        {tab === 'ROOMS' ? (
          roomRanks.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-[#A16207]/50 bg-[#1B1206]/90 p-7 text-center">
              <Trophy className="mx-auto mb-2 h-9 w-9 text-[#F5C451]" />
              <p className="text-xs font-bold text-[#FFE082]">
                لا توجد نقاط غرف مسجلة في هذه الفترة بعد
              </p>
              <p className="mt-1 text-[11px] text-[#D6C5A3]">
                تتصدر الغرف القائمة عند إرسال الهدايا داخلها.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {roomRanks.map((r, idx) => (
                <button
                  type="button"
                  key={r.roomId}
                  onClick={() => enterRoom(r.roomId)}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#A16207]/60 bg-gradient-to-l from-[#2A1B08] to-[#1A1105] p-3 text-right shadow-md"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#F5C451] bg-[#3A240B] text-[11px] font-black text-[#FFE082]">
                      #{idx + 1}
                    </span>
                    <AvatarWithFrame
                      name={r.hostName}
                      avatarIndex={r.avatarIndex}
                      frameId={null}
                      avatarUri={r.avatarUri}
                      size={40}
                    />
                    <div>
                      <div className="text-xs font-extrabold text-[#FFE082]">{r.roomTitle}</div>
                      <div className="text-[10px] text-[#D6C5A3]">المضيف: {r.hostName}</div>
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#F5C451]">
                    🪙 {formatCompactNumber(r.score)}
                  </span>
                </button>
              ))}
            </div>
          )
        ) : activeUserRanks.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-[#A16207]/50 bg-[#1B1206]/90 p-7 text-center">
            <Trophy className="mx-auto mb-2 h-9 w-9 text-[#F5C451]" />
            <p className="text-xs font-bold text-[#FFE082]">لا توجد بيانات تصدر مسجلة بعد</p>
            <p className="mt-1 text-[11px] text-[#D6C5A3]">
              أرسل أو استقبل الهدايا داخل الغرف الصوتية لدخول لوحة الشرف.
            </p>
          </div>
        ) : (
          <>
            {/* Compact Podium (Rank 2 | Rank 1 | Rank 3) */}
            <div className="grid grid-cols-3 items-start gap-2 pt-2 pb-3">
              {renderPodiumCard(2, activeUserRanks[1] ?? null)}
              {renderPodiumCard(1, activeUserRanks[0] ?? null)}
              {renderPodiumCard(3, activeUserRanks[2] ?? null)}
            </div>

            <div className="mb-2.5 text-left text-[10px] font-bold text-[#D6C5A3]">
              التحديث: {countdownText}
            </div>

            {/* Ranks 4+ */}
            <div className="space-y-2">
              {activeUserRanks.slice(3).map((entry, idx) => {
                const profile = allUsers.find((u) => u.id === entry.userId);
                return (
                  <div
                    key={entry.userId}
                    onClick={() => profile && openUserProfileDetail(profile)}
                    className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#A16207]/55 bg-gradient-to-l from-[#2E1E0A] to-[#1A1105] px-3 py-2 shadow"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 text-center text-xs font-black text-[#F5C451]">
                        #{idx + 4}
                      </span>
                      <AvatarWithFrame
                        name={entry.name}
                        avatarIndex={entry.avatarIndex}
                        frameId={entry.frameId}
                        avatarUri={entry.avatarUri}
                        size={36}
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-extrabold text-[#FFE082]">
                            {entry.name}
                          </span>
                          <VipBadge vipLevel={entry.vipLevel} compact />
                        </div>
                        <span className="text-[10px] text-[#D6C5A3]">Lv.{entry.level}</span>
                      </div>
                    </div>
                    <span className="text-xs font-black text-[#FFE082]">
                      {scoreIcon} {formatCompactNumber(entry.score)}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

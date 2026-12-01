import React, { useMemo, useState } from 'react';
import { ArrowRight, Mic, Search } from 'lucide-react';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import { GoldenHeaderBackdrop } from '../components/Sada3DArtwork';
import { VipBadge } from '../components/VipBadge';
import { useSada } from '../data/store';
import { SubOverlay } from '../types/sada';

export const SearchScreen: React.FC = () => {
  const { rooms, allUsers, setActiveOverlay, enterRoom, openUserProfileDetail } = useSada();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const matchedRooms = useMemo(() => {
    if (!q) return rooms;
    return rooms.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.hostName.toLowerCase().includes(q) ||
        r.topic.toLowerCase().includes(q)
    );
  }, [rooms, q]);

  const matchedUsers = useMemo(() => {
    if (!q) return allUsers;
    return allUsers.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.userCode.toLowerCase().includes(q) ||
        u.country.toLowerCase().includes(q)
    );
  }, [allUsers, q]);

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#FFF8F1] pb-8">
      <GoldenHeaderBackdrop height={150} />

      <div className="relative z-10 flex items-center gap-2 px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => setActiveOverlay(SubOverlay.NONE)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#121212] text-white shadow"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A7367]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن غرفة أو مستخدم بالاسم أو ID..."
            className="h-10 w-full rounded-full border border-[#E6E2D8] bg-white pr-9 pl-4 text-xs font-medium outline-none focus:border-[#D99A1E]"
          />
        </div>
      </div>

      <div className="relative z-10 space-y-4 px-4 pt-3">
        {/* Rooms */}
        <div className="space-y-2">
          <h2 className="text-xs font-extrabold text-[#4A443B]">الغرف ({matchedRooms.length})</h2>
          {matchedRooms.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-4 text-center text-xs text-[#7A7367]">
              لا توجد غرف مطابقة للبحث
            </div>
          ) : (
            matchedRooms.map((r) => (
              <button
                type="button"
                key={r.id}
                onClick={() => enterRoom(r.id)}
                className="flex w-full items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3 text-right shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <AvatarWithFrame
                    name={r.hostName}
                    avatarIndex={r.hostAvatarIndex}
                    frameId={null}
                    avatarUri={r.roomAvatarUri ?? r.hostAvatarUri}
                    size={40}
                  />
                  <div>
                    <div className="text-xs font-extrabold text-[#111111]">{r.title}</div>
                    <div className="text-[10px] text-[#7A7367]">
                      ID: {r.id} • {r.hostName}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#121212] px-3 py-1 text-[10px] font-bold text-white">
                  <Mic className="h-3 w-3 text-[#E6B54A]" />
                  <span>دخول</span>
                </span>
              </button>
            ))
          )}
        </div>

        {/* Users */}
        <div className="space-y-2">
          <h2 className="text-xs font-extrabold text-[#4A443B]">الأعضاء ({matchedUsers.length})</h2>
          {matchedUsers.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-4 text-center text-xs text-[#7A7367]">
              لا يوجد أعضاء مطابقون للبحث
            </div>
          ) : (
            matchedUsers.map((u) => (
              <button
                type="button"
                key={u.id}
                onClick={() => openUserProfileDetail(u)}
                className="flex w-full items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3 text-right shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <AvatarWithFrame
                    name={u.displayName}
                    avatarIndex={u.avatarIndex}
                    frameId={u.equippedFrameId}
                    avatarUri={u.avatarUri}
                    size={40}
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-extrabold text-[#111111]">{u.displayName}</span>
                      <VipBadge vipLevel={u.vipLevel} compact />
                    </div>
                    <div className="text-[10px] text-[#7A7367]">
                      ID: {u.userCode} • {u.country}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#D99A1E]">عرض الملف</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

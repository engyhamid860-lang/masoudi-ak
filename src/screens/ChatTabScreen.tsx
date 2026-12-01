import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, MessageCircle, Search, Send, User } from 'lucide-react';
import { AvatarWithFrame } from '../components/AvatarWithFrame';
import { GoldenHeaderBackdrop } from '../components/Sada3DArtwork';
import { VipBadge } from '../components/VipBadge';
import { formatTimeAgoOrClock } from '../data/catalog';
import { useSada } from '../data/store';
import { SubOverlay, type UserProfile } from '../types/sada';

export const ChatTabScreen: React.FC = () => {
  const {
    userProfile,
    otherRegisteredUsers,
    directMessages,
    selectedPeerForChat,
    openDirectChat,
    openUserProfileDetail,
    sendDirectMessage,
    setActiveOverlay,
  } = useSada();

  const [activePeer, setActivePeer] = useState<UserProfile | null>(selectedPeerForChat);
  const [msgText, setMsgText] = useState('');
  const listEndRef = useRef<HTMLDivElement | null>(null);

  const effectivePeer = selectedPeerForChat ?? activePeer;

  const threads = useMemo(() => {
    const map = new Map<
      string,
      {
        peerId: string;
        peerName: string;
        peerCode: string;
        peerAvatarIndex: number;
        peerAvatarUri: string | null;
        peerVipLevel: number;
        lastMessage: string;
        lastTimestamp: number;
      }
    >();
    for (const dm of directMessages) {
      const existing = map.get(dm.peerId);
      if (!existing || dm.timestamp > existing.lastTimestamp) {
        map.set(dm.peerId, {
          peerId: dm.peerId,
          peerName: dm.peerName,
          peerCode: dm.peerCode,
          peerAvatarIndex: dm.peerAvatarIndex,
          peerAvatarUri: dm.peerAvatarUri,
          peerVipLevel: dm.peerVipLevel,
          lastMessage: dm.content,
          lastTimestamp: dm.timestamp,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.lastTimestamp - a.lastTimestamp);
  }, [directMessages]);

  const conversation = useMemo(() => {
    if (!effectivePeer) return [];
    return directMessages
      .filter((m) => m.peerId === effectivePeer.id)
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [directMessages, effectivePeer]);

  const handleSelectPeer = (peer: UserProfile) => {
    setActivePeer(peer);
    openDirectChat(peer);
  };

  if (effectivePeer) {
    return (
      <div className="flex h-full flex-col bg-[#FFF8F1]">
        {/* Chat Thread Header */}
        <div className="flex items-center justify-between border-b border-[#E6E2D8] bg-gradient-to-l from-[#C28215] to-[#E6B54A] px-3 py-3 text-[#111111]">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setActivePeer(null);
                openDirectChat(null);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121212] text-white"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <AvatarWithFrame
              name={effectivePeer.displayName}
              avatarIndex={effectivePeer.avatarIndex}
              frameId={effectivePeer.equippedFrameId}
              avatarUri={effectivePeer.avatarUri}
              size={38}
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold">{effectivePeer.displayName}</span>
                <VipBadge vipLevel={effectivePeer.vipLevel} compact />
              </div>
              <span className="text-[10px] font-bold text-[#4A443B]">
                ID: {effectivePeer.userCode}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openUserProfileDetail(effectivePeer)}
            className="flex h-9 items-center gap-1 rounded-full bg-white px-3 text-xs font-bold text-[#111111] shadow-xs"
          >
            <User className="h-3.5 w-3.5" />
            <span>الملف</span>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4 pb-6">
          {conversation.length === 0 ? (
            <div className="mt-12 text-center text-xs text-[#7A7367]">
              ابدأ المحادثة مع {effectivePeer.displayName} بإرسال رسالة ترحيبية 👋
            </div>
          ) : (
            conversation.map((m) => {
              const isMine = m.senderId === userProfile?.id;
              return (
                <div key={m.id} className={`flex flex-col ${isMine ? 'items-start' : 'items-end'}`}>
                  <div
                    className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs font-medium shadow-xs ${
                      isMine
                        ? 'rounded-tr-sm bg-[#121212] text-white'
                        : 'rounded-tl-sm border border-[#E6E2D8] bg-white text-[#111111]'
                    }`}
                  >
                    {m.content}
                  </div>
                  <span className="mt-0.5 px-1 text-[9px] text-[#7A7367]">
                    {formatTimeAgoOrClock(m.timestamp)}
                  </span>
                </div>
              );
            })
          )}
          <div ref={listEndRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!msgText.trim()) return;
            sendDirectMessage(effectivePeer, msgText);
            setMsgText('');
            setTimeout(() => listEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 40);
          }}
          className="flex items-center gap-2 border-t border-[#E6E2D8] bg-white px-3 py-2.5 pb-20"
        >
          <input
            type="text"
            value={msgText}
            onChange={(e) => setMsgText(e.target.value)}
            placeholder="اكتب رسالتك الخاصة..."
            className="h-10 flex-1 rounded-full border border-[#E6E2D8] bg-[#FFF8F1] px-4 text-xs outline-none focus:border-[#121212]"
          />
          <button
            type="submit"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#121212] text-white"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#FFF8F1]">
      <GoldenHeaderBackdrop height={140} />

      <div className="relative z-10 flex items-center justify-between px-4 pt-5 pb-3">
        <div>
          <h1 className="text-xl font-black text-[#111111]">الدردشة</h1>
          <p className="text-[11px] font-bold text-[#4A443B]">المراسلات الفورية بين الأعضاء</p>
        </div>
        <button
          type="button"
          onClick={() => setActiveOverlay(SubOverlay.SEARCH)}
          className="flex h-9 items-center gap-1.5 rounded-full bg-[#121212] px-3.5 text-xs font-bold text-white shadow-xs"
        >
          <Search className="h-3.5 w-3.5 text-[#E6B54A]" />
          <span>بحث</span>
        </button>
      </div>

      <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-24 pt-2">
        {threads.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-extrabold text-[#7A7367]">المحادثات الأخيرة</h2>
            {threads.map((t) => {
              const peerObj = otherRegisteredUsers.find((u) => u.id === t.peerId);
              return (
                <button
                  type="button"
                  key={t.peerId}
                  onClick={() => {
                    if (peerObj) handleSelectPeer(peerObj);
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3 text-right shadow-xs transition hover:border-[#D99A1E]"
                >
                  <div className="flex items-center gap-3">
                    <AvatarWithFrame
                      name={t.peerName}
                      avatarIndex={t.peerAvatarIndex}
                      frameId={peerObj?.equippedFrameId ?? null}
                      avatarUri={t.peerAvatarUri}
                      size={44}
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-extrabold text-[#111111]">{t.peerName}</span>
                        <VipBadge vipLevel={t.peerVipLevel} compact />
                      </div>
                      <p className="mt-0.5 max-w-[210px] truncate text-xs text-[#7A7367]">
                        {t.lastMessage}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-[#7A7367]">
                    {formatTimeAgoOrClock(t.lastTimestamp)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Registered Users Directory for starting real chats */}
        <div className="space-y-2">
          <h2 className="text-xs font-extrabold text-[#7A7367]">الأعضاء المسجلون</h2>
          {otherRegisteredUsers.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-6 text-center shadow-xs">
              <MessageCircle className="mx-auto mb-2 h-8 w-8 text-[#D99A1E]" />
              <p className="text-xs font-bold text-[#111111]">لا يوجد أعضاء آخرون مسجلون بعد</p>
              <p className="mt-1 text-[11px] text-[#7A7367]">
                عند تسجيل حسابات أخرى على هذا الجهاز أو عبر البحث بالـ ID ستظهر هنا للمراسلة الفورية.
              </p>
            </div>
          ) : (
            otherRegisteredUsers.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-2xl border border-[#E6E2D8] bg-white p-3 shadow-xs"
              >
                <div
                  onClick={() => openUserProfileDetail(u)}
                  className="flex cursor-pointer items-center gap-3"
                >
                  <AvatarWithFrame
                    name={u.displayName}
                    avatarIndex={u.avatarIndex}
                    frameId={u.equippedFrameId}
                    avatarUri={u.avatarUri}
                    size={42}
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-extrabold text-[#111111]">{u.displayName}</span>
                      <VipBadge vipLevel={u.vipLevel} compact />
                    </div>
                    <span className="text-[10px] text-[#7A7367]">
                      ID: {u.userCode} • {u.country}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectPeer(u)}
                  className="rounded-full bg-[#121212] px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  مراسلة
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

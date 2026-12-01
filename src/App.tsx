import React, { useState } from 'react';
import { AudioWaveform, X } from 'lucide-react';
import {
  AnimatedChatNavIcon,
  AnimatedProfileNavIcon,
  AnimatedRoomsNavIcon,
} from './components/AnimatedSadaIcons';
import { AvatarWithFrame } from './components/AvatarWithFrame';
import { SadaProvider, useSada } from './data/store';
import { AccountHubScreen } from './screens/AccountHubScreen';
import { AgencyScreen } from './screens/AgencyScreen';
import { AuthScreen } from './screens/AuthScreen';
import { BackpackScreen } from './screens/BackpackScreen';
import { BadgesScreen } from './screens/BadgesScreen';
import { ChatTabScreen } from './screens/ChatTabScreen';
import { CpSystemScreen } from './screens/CpSystemScreen';
import { FamilyScreen } from './screens/FamilyScreen';
import { LevelsScreen } from './screens/LevelsScreen';
import { RankingsScreen } from './screens/RankingsScreen';
import { RoomsLobbyScreen } from './screens/RoomsLobbyScreen';
import { SearchScreen } from './screens/SearchScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StoreAndVipScreen } from './screens/StoreAndVipScreen';
import { UserProfileDetailScreen } from './screens/UserProfileDetailScreen';
import { VoiceRoomScreen } from './screens/VoiceRoomScreen';
import { WalletAndProfileScreen } from './screens/WalletAndProfileScreen';
import { MainTab, SubOverlay } from './types/sada';

const MasoudiShell: React.FC = () => {
  const {
    loggedInAccount,
    userProfile,
    currentRoom,
    micSeats,
    isRoomMinimized,
    selectedTab,
    activeOverlay,
    snackbarMessage,
    setSelectedTab,
    setActiveOverlay,
    restoreMinimizedRoom,
    leaveCurrentRoom,
    dismissSnackbar,
  } = useSada();
  const [navTapTick, setNavTapTick] = useState(0);

  const isLocalSeated = Boolean(
    userProfile &&
      micSeats.some((s) => s.occupantId === userProfile.id || s.isLocalUser)
  );

  const renderContent = () => {
    if (!loggedInAccount || !userProfile) {
      return <AuthScreen />;
    }

    if (currentRoom && !isRoomMinimized && activeOverlay === SubOverlay.NONE) {
      return <VoiceRoomScreen />;
    }

    if (activeOverlay !== SubOverlay.NONE) {
      switch (activeOverlay) {
        case SubOverlay.PROFILE_DETAIL:
          return <UserProfileDetailScreen />;
        case SubOverlay.CP:
          return <CpSystemScreen />;
        case SubOverlay.WALLET:
          return <WalletAndProfileScreen />;
        case SubOverlay.BACKPACK:
          return <BackpackScreen />;
        case SubOverlay.LEVELS:
          return <LevelsScreen />;
        case SubOverlay.STORE_VIP:
          return <StoreAndVipScreen />;
        case SubOverlay.AGENCY:
          return <AgencyScreen />;
        case SubOverlay.FAMILY:
          return <FamilyScreen />;
        case SubOverlay.SEARCH:
          return <SearchScreen />;
        case SubOverlay.SETTINGS:
          return <SettingsScreen />;
        case SubOverlay.IN_ROOM_CHAT:
          return <ChatTabScreen />;
        case SubOverlay.RANKINGS:
          return <RankingsScreen />;
        case SubOverlay.BADGES:
          return <BadgesScreen />;
        default:
          return null;
      }
    }

    return (
      <div className="relative flex h-full flex-col">
        <div className="min-h-0 flex-1 overflow-hidden">
          {selectedTab === MainTab.ROOMS && <RoomsLobbyScreen />}
          {selectedTab === MainTab.CHAT && <ChatTabScreen />}
          {selectedTab === MainTab.PROFILE && <AccountHubScreen />}
        </div>

        {/* Minimized Room Floating Bubble */}
        {currentRoom && isRoomMinimized && (
          <div className="absolute right-3 bottom-20 z-30 flex items-center gap-2 rounded-full border border-[#D99A1E] bg-[#14182B]/95 py-1.5 pr-1.5 pl-2.5 text-white shadow-xl backdrop-blur-md">
            <button
              type="button"
              onClick={restoreMinimizedRoom}
              className="flex items-center gap-2 text-right"
            >
              <div className="animate-sada-pulse">
                <AvatarWithFrame
                  name={currentRoom.hostName}
                  avatarIndex={currentRoom.hostAvatarIndex}
                  frameId={null}
                  avatarUri={currentRoom.roomAvatarUri ?? currentRoom.hostAvatarUri}
                  size={34}
                />
              </div>
              <div className="max-w-[125px]">
                <div className="truncate text-[11px] font-extrabold">{currentRoom.title}</div>
                <div className="flex items-center gap-1 text-[9px] text-[#10B981]">
                  <AudioWaveform className="h-3 w-3" />
                  <span>{isLocalSeated ? 'على المايك • عودة' : 'في الغرفة • عودة'}</span>
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={leaveCurrentRoom}
              aria-label="إغلاق الغرفة"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#121212] text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Bottom Navigation Bar */}
        <nav className="z-20 grid grid-cols-3 border-t border-[#F2CFA0]/60 bg-white/95 py-1.5 backdrop-blur-md">
          {(
            [
              {
                tab: MainTab.ROOMS,
                label: 'الغرف',
                icon: (sel: boolean) => <AnimatedRoomsNavIcon selected={sel} size={27} />,
              },
              {
                tab: MainTab.CHAT,
                label: 'الدردشة',
                icon: (sel: boolean) => <AnimatedChatNavIcon selected={sel} size={27} />,
              },
              {
                tab: MainTab.PROFILE,
                label: 'حسابي',
                icon: (sel: boolean) => <AnimatedProfileNavIcon selected={sel} size={27} />,
              },
            ] as const
          ).map((item) => {
            const active = selectedTab === item.tab;
            return (
              <button
                type="button"
                key={item.tab}
                onClick={() => {
                  setActiveOverlay(SubOverlay.NONE);
                  setSelectedTab(item.tab);
                  setNavTapTick((t) => t + 1);
                }}
                className="flex flex-col items-center gap-0.5 py-0.5 transition active:scale-90"
              >
                <span key={active ? `${item.tab}-${navTapTick}` : item.tab}>
                  {item.icon(active)}
                </span>
                <span
                  className={`text-[10px] ${
                    active ? 'font-black text-[#EA580C]' : 'font-bold text-[#7A7367]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  };

  return (
    <div className="flex h-dvh w-full items-center justify-center bg-[#F4E4D4]">
      <div className="relative h-full w-full max-w-[460px] overflow-hidden bg-[#FFF8F1] shadow-2xl sm:h-[94dvh] sm:rounded-[32px] sm:border sm:border-[#F2CFA0]">
        {renderContent()}

        {/* Top-Center Snackbar Toast */}
        {snackbarMessage && (
          <div className="pointer-events-auto absolute inset-x-4 top-4 z-[60] flex justify-center">
            <div
              onClick={dismissSnackbar}
              className="animate-sada-banner flex max-w-full cursor-pointer items-center gap-2 rounded-2xl border border-[#FFDF8E]/60 bg-[#121212]/95 px-4 py-2.5 text-center text-xs font-extrabold text-white shadow-xl"
            >
              <span>{snackbarMessage}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const App: React.FC = () => (
  <SadaProvider>
    <MasoudiShell />
  </SadaProvider>
);

export default App;

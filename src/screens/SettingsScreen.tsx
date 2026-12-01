import React from 'react';
import { ArrowRight, Bell, Globe, LogOut, Volume2 } from 'lucide-react';
import { GoldenHeaderBackdrop } from '../components/Sada3DArtwork';
import { useSada } from '../data/store';
import { SubOverlay } from '../types/sada';

export const SettingsScreen: React.FC = () => {
  const { userProfile, loggedInAccount, setActiveOverlay, updateAppSettings, signOut } = useSada();

  if (!userProfile) return null;

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#FFF8F1] pb-8">
      <GoldenHeaderBackdrop height={150} />

      <div className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => setActiveOverlay(SubOverlay.NONE)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121212] text-white shadow"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <h1 className="text-base font-black text-[#111111]">إعدادات التطبيق</h1>
        <div className="w-9" />
      </div>

      <div className="relative z-10 space-y-4 px-4 pt-3">
        {/* Account Details */}
        <div className="space-y-2 rounded-2xl border border-[#E6E2D8] bg-white p-4 shadow-xs">
          <h2 className="text-xs font-extrabold text-[#7A7367]">بيانات الحساب</h2>
          <div className="flex justify-between text-xs">
            <span className="text-[#7A7367]">معرف Masoudi ID</span>
            <span className="font-extrabold text-[#111111]">{userProfile.userCode}</span>
          </div>
          {loggedInAccount?.email && (
            <div className="flex justify-between text-xs">
              <span className="text-[#7A7367]">البريد الإلكتروني</span>
              <span className="font-bold text-[#111111]">{loggedInAccount.email}</span>
            </div>
          )}
          {loggedInAccount?.phone && (
            <div className="flex justify-between text-xs">
              <span className="text-[#7A7367]">الهاتف</span>
              <span className="font-bold text-[#111111]">{loggedInAccount.phone}</span>
            </div>
          )}
        </div>

        {/* Preferences */}
        <div className="divide-y divide-[#F1E6CA] rounded-2xl border border-[#E6E2D8] bg-white shadow-xs">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-[#D99A1E]" />
              <span className="text-xs font-extrabold text-[#111111]">لغة التطبيق</span>
            </div>
            <div className="flex gap-1.5">
              {['العربية', 'English'].map((lang) => (
                <button
                  type="button"
                  key={lang}
                  onClick={() =>
                    updateAppSettings(
                      lang,
                      userProfile.notificationsEnabled,
                      userProfile.soundEffectsEnabled
                    )
                  }
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    userProfile.language === lang
                      ? 'bg-[#121212] text-white'
                      : 'border border-[#E6E2D8] bg-[#FFF8F1] text-[#4A443B]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-2.5">
              <Bell className="h-4 w-4 text-[#D99A1E]" />
              <span className="text-xs font-extrabold text-[#111111]">الإشعارات والتنبيهات</span>
            </div>
            <input
              type="checkbox"
              checked={userProfile.notificationsEnabled}
              onChange={(e) =>
                updateAppSettings(
                  userProfile.language,
                  e.target.checked,
                  userProfile.soundEffectsEnabled
                )
              }
              className="h-4 w-4 accent-[#121212]"
            />
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-2.5">
              <Volume2 className="h-4 w-4 text-[#D99A1E]" />
              <span className="text-xs font-extrabold text-[#111111]">المؤثرات الصوتية</span>
            </div>
            <input
              type="checkbox"
              checked={userProfile.soundEffectsEnabled}
              onChange={(e) =>
                updateAppSettings(
                  userProfile.language,
                  userProfile.notificationsEnabled,
                  e.target.checked
                )
              }
              className="h-4 w-4 accent-[#121212]"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#121212] text-xs font-extrabold text-white shadow"
        >
          <LogOut className="h-4 w-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );
};

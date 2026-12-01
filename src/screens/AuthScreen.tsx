import React, { useRef, useState } from 'react';
import { Check, ChevronLeft, Eye, EyeOff, Mail, Phone, Plus, ShieldCheck, Upload, X } from 'lucide-react';
import { AnimatedGifBackground } from '../components/AnimatedGifBackground';
import { AnimatedFireworkBurstIcon, GoogleGLogoIcon } from '../components/AnimatedSadaIcons';
import { COUNTRIES, resizeImageFileToDataUrl } from '../data/catalog';
import { useSada } from '../data/store';

export const AuthScreen: React.FC = () => {
  const {
    registeredAccounts,
    allUsers,
    registerWithMasoudiId,
    signInWithMasoudiId,
    signInWithGoogleEmail,
    signInWithPhoneNumber,
    showSnackbar,
  } = useSada();

  const [agreedTerms, setAgreedTerms] = useState(true);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showMasoudiModal, setShowMasoudiModal] = useState(false);
  const [isRegisterTab, setIsRegisterTab] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);

  // Masoudi form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [country, setCountry] = useState(COUNTRIES[0][0]);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Google form
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');

  // Phone form
  const [phoneInput, setPhoneInput] = useState('');
  const [phoneName, setPhoneName] = useState('');

  const googleAccounts = registeredAccounts.filter((a) => a.authProvider === 'GOOGLE' || a.email);

  const requireTerms = (): boolean => {
    if (!agreedTerms) {
      showSnackbar('الرجاء الموافقة على شروط الخدمة وسياسة الخصوصية أولاً');
      return false;
    }
    return true;
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 420);
      setAvatarPreview(dataUrl);
    } catch {
      showSnackbar('تعذر تحميل الصورة المختارة');
    }
  };

  const handleMasoudiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireTerms() || submitting) return;
    setSubmitting(true);
    try {
      if (isRegisterTab) {
        const res = await registerWithMasoudiId({
          displayName,
          email,
          password,
          phone,
          gender,
          country,
          avatarUri: avatarPreview,
        });
        if (!res.ok && res.message) showSnackbar(res.message);
      } else {
        const res = await signInWithMasoudiId(identifier, password);
        if (!res.ok && res.message) showSnackbar(res.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex h-full w-full touch-none select-none flex-col justify-between overflow-hidden bg-[#0A0D18] text-white">
      <AnimatedGifBackground src="/assets/media/bg_auth_animated.gif" scrimAlpha={0.36} />

      {/* Brand Header */}
      <div className="relative z-10 flex flex-col items-center pt-16 text-center">
        <div className="mb-3 flex h-20 w-20 items-center justify-center overflow-hidden rounded-3xl border-2 border-[#FFBA7A] bg-white p-1 shadow-xl">
          <img
            src="/assets/aistudio/687ac66f4e9e30a46f9922e0b807ef75_e23e013a.jpg"
            alt="Masoudi"
            className="h-full w-full rounded-2xl object-contain"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <h1 className="text-5xl font-black italic tracking-wide text-white drop-shadow-lg">
            Masoudi
          </h1>
          <AnimatedFireworkBurstIcon size={32} />
        </div>
        <p className="mt-2.5 max-w-[260px] text-xs font-medium text-[#FFE4C4]/90">
          غرف صوتية مباشرة، هدايا وتجمعات مميزة
        </p>
      </div>

      {/* Bottom Auth Controls */}
      <div className="relative z-10 flex flex-col items-center gap-4 px-7 pb-10">
        <button
          type="button"
          onClick={() => {
            if (requireTerms()) {
              setIsRegisterTab(false);
              setShowMasoudiModal(true);
            }
          }}
          className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#D99A1E] to-[#E6B54A] text-sm font-black text-[#111111] shadow-xl transition active:scale-[0.98]"
        >
          <ShieldCheck className="h-5 w-5" />
          <span>تسجيل الدخول بحساب Masoudi ID</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (requireTerms()) setShowGoogleModal(true);
          }}
          className="flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-white/25 bg-white/10 text-sm font-bold text-white backdrop-blur-xs transition active:scale-[0.98]"
        >
          <GoogleGLogoIcon size={20} />
          <span>تسجيل الدخول عبر Google</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (requireTerms()) setShowPhoneModal(true);
          }}
          aria-label="تسجيل الدخول برقم الهاتف"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#10B981] shadow-lg transition active:scale-95"
        >
          <Phone className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            if (requireTerms()) {
              setIsRegisterTab(true);
              setShowMasoudiModal(true);
            }
          }}
          className="text-center text-xs font-bold text-[#FFDF8E] underline underline-offset-4"
        >
          ليس لديك حساب؟ أنشئ حساب Masoudi ID جديد
        </button>

        {/* Terms Checkbox */}
        <div className="mt-1 flex items-center justify-center gap-2 text-[11px] text-white/80">
          <button
            type="button"
            onClick={() => setAgreedTerms((v) => !v)}
            className={`flex h-5 w-5 items-center justify-center rounded-full border transition ${
              agreedTerms
                ? 'border-[#D99A1E] bg-[#D99A1E] text-white'
                : 'border-white/50 bg-black/30'
            }`}
          >
            {agreedTerms && <Check className="h-3.5 w-3.5" />}
          </button>
          <span>أوافق على</span>
          <button
            type="button"
            onClick={() => setShowTermsModal(true)}
            className="font-bold text-[#FFDF8E] underline"
          >
            شروط الخدمة وسياسة الخصوصية
          </button>
        </div>
      </div>

      {/* Masoudi ID Sign In / Register Sheet */}
      {showMasoudiModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-[460px] touch-pan-y select-text overflow-y-auto rounded-t-3xl bg-[#FFF8F1] p-5 text-[#111111] shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold">
                {isRegisterTab ? 'إنشاء حساب Masoudi ID' : 'تسجيل الدخول بـ Masoudi ID'}
              </h2>
              <button
                type="button"
                onClick={() => setShowMasoudiModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#121212] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="mb-4 grid grid-cols-2 rounded-2xl border border-[#E6E2D8] bg-white p-1">
              <button
                type="button"
                onClick={() => setIsRegisterTab(false)}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  !isRegisterTab ? 'bg-[#121212] text-white' : 'text-[#7A7367]'
                }`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => setIsRegisterTab(true)}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  isRegisterTab ? 'bg-[#121212] text-white' : 'text-[#7A7367]'
                }`}
              >
                إنشاء حساب جديد
              </button>
            </div>

            <form onSubmit={handleMasoudiSubmit} className="flex flex-col gap-3">
              {isRegisterTab && (
                <>
                  <div className="flex flex-col items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,image/gif,.gif"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[#D99A1E] bg-white shadow-sm"
                    >
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
                      ) : (
                        <Upload className="h-6 w-6 text-[#D99A1E]" />
                      )}
                    </button>
                    <span className="text-[11px] font-semibold text-[#7A7367]">
                      صورة الملف الشخصي (اختياري)
                    </span>
                  </div>

                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="الاسم الظاهر في الغرف"
                    className="h-11 rounded-xl border border-[#E6E2D8] bg-white px-3.5 text-sm outline-none focus:border-[#D99A1E]"
                  />

                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="البريد الإلكتروني"
                    className="h-11 rounded-xl border border-[#E6E2D8] bg-white px-3.5 text-sm outline-none focus:border-[#D99A1E]"
                  />

                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="رقم الهاتف (اختياري)"
                    className="h-11 rounded-xl border border-[#E6E2D8] bg-white px-3.5 text-sm outline-none focus:border-[#D99A1E]"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGender('M')}
                      className={`h-10 rounded-xl border text-xs font-bold ${
                        gender === 'M'
                          ? 'border-[#121212] bg-[#121212] text-white'
                          : 'border-[#E6E2D8] bg-white text-[#4A443B]'
                      }`}
                    >
                      ♂ ذكر
                    </button>
                    <button
                      type="button"
                      onClick={() => setGender('F')}
                      className={`h-10 rounded-xl border text-xs font-bold ${
                        gender === 'F'
                          ? 'border-[#E11D48] bg-[#E11D48] text-white'
                          : 'border-[#E6E2D8] bg-white text-[#4A443B]'
                      }`}
                    >
                      ♀ أنثى
                    </button>
                  </div>

                  <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {COUNTRIES.map(([cName, flag]) => (
                      <button
                        type="button"
                        key={cName}
                        onClick={() => setCountry(cName)}
                        className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${
                          country === cName
                            ? 'border-[#D99A1E] bg-[#FFF4D6] text-[#111111]'
                            : 'border-[#E6E2D8] bg-white text-[#7A7367]'
                        }`}
                      >
                        {flag} {cName}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {!isRegisterTab && (
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="البريد الإلكتروني أو رقم ID"
                  className="h-11 rounded-xl border border-[#E6E2D8] bg-white px-3.5 text-sm outline-none focus:border-[#D99A1E]"
                />
              )}

              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="كلمة المرور"
                  className="h-11 w-full rounded-xl border border-[#E6E2D8] bg-white px-3.5 pl-10 text-sm outline-none focus:border-[#D99A1E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A7367]"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 h-12 rounded-2xl bg-[#121212] text-sm font-extrabold text-white shadow-md transition active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? 'جاري التحقق...' : isRegisterTab ? 'إنشاء الحساب والدخول' : 'دخول'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Google Quick Picker Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[400px] touch-pan-y select-text rounded-3xl border border-[#E6E2D8] bg-white p-5 text-[#111111] shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GoogleGLogoIcon size={22} />
                <h3 className="text-base font-extrabold">اختيار حساب Google</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                className="rounded-full p-1 text-[#7A7367] hover:bg-[#FFF8F1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {googleAccounts.length > 0 && (
              <div className="mb-3 flex max-h-40 flex-col gap-2 overflow-y-auto">
                {googleAccounts.map((acc) => {
                  const prof = allUsers.find((u) => u.id === acc.id);
                  return (
                    <button
                      type="button"
                      key={acc.id}
                      onClick={async () => {
                        await signInWithGoogleEmail(acc.email, prof?.displayName ?? 'مستخدم');
                        setShowGoogleModal(false);
                      }}
                      className="flex items-center justify-between rounded-2xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 py-2.5 text-right hover:border-[#D99A1E]"
                    >
                      <div className="flex items-center gap-2.5">
                        <Mail className="h-4 w-4 text-[#D99A1E]" />
                        <div>
                          <div className="text-xs font-bold">{prof?.displayName ?? acc.email}</div>
                          <div className="text-[11px] text-[#7A7367]">{acc.email}</div>
                        </div>
                      </div>
                      <ChevronLeft className="h-4 w-4 text-[#7A7367]" />
                    </button>
                  );
                })}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await signInWithGoogleEmail(googleEmail, googleName);
                if (res.ok) setShowGoogleModal(false);
                else if (res.message) showSnackbar(res.message);
              }}
              className="flex flex-col gap-2.5 border-t border-[#F1E6CA] pt-3"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#4A443B]">
                <Plus className="h-4 w-4 text-[#D99A1E]" />
                <span>المتابعة ببريد Google جديد</span>
              </div>
              <input
                type="email"
                required
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="h-10 rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm outline-none focus:border-[#D99A1E]"
              />
              <input
                type="text"
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                placeholder="الاسم الظاهر (اختياري)"
                className="h-10 rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm outline-none focus:border-[#D99A1E]"
              />
              <button
                type="submit"
                className="h-11 rounded-xl bg-[#121212] text-xs font-extrabold text-white"
              >
                دخول سريع عبر Google
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Phone Modal */}
      {showPhoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[380px] touch-pan-y select-text rounded-3xl border border-[#E6E2D8] bg-white p-5 text-[#111111] shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-extrabold">الدخول برقم الهاتف</h3>
              <button
                type="button"
                onClick={() => setShowPhoneModal(false)}
                className="rounded-full p-1 text-[#7A7367]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await signInWithPhoneNumber(phoneInput, phoneName);
                if (res.ok) setShowPhoneModal(false);
                else if (res.message) showSnackbar(res.message);
              }}
              className="flex flex-col gap-3"
            >
              <input
                type="tel"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+966 5X XXX XXXX"
                className="h-11 rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm outline-none focus:border-[#D99A1E]"
              />
              <input
                type="text"
                value={phoneName}
                onChange={(e) => setPhoneName(e.target.value)}
                placeholder="الاسم الظاهر (للحسابات الجديدة)"
                className="h-11 rounded-xl border border-[#E6E2D8] bg-[#FFF8F1] px-3 text-sm outline-none focus:border-[#D99A1E]"
              />
              <button
                type="submit"
                className="h-11 rounded-xl bg-[#121212] text-sm font-extrabold text-white"
              >
                تأكيد والدخول
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Terms Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-[390px] touch-pan-y select-text rounded-3xl bg-white p-5 text-[#111111] shadow-2xl">
            <h3 className="mb-2 text-base font-extrabold">شروط الخدمة وسياسة الخصوصية</h3>
            <p className="text-xs leading-relaxed text-[#4A443B]">
              تطبيق Masoudi منصة دردشة صوتية جماعية تحترم خصوصية المستخدمين. يُمنع نشر أي محتوى
              مخالف أو مسيء داخل الغرف الصوتية أو الدردشات الخاصة. يتم حفظ بيانات الحساب والمحفظة
              والغرف محلياً على متصفحك بأمان.
            </p>
            <button
              type="button"
              onClick={() => {
                setAgreedTerms(true);
                setShowTermsModal(false);
              }}
              className="mt-4 h-10 w-full rounded-xl bg-[#121212] text-xs font-extrabold text-white"
            >
              موافق وإغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

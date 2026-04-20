import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Eye, EyeOff, CheckCircle, Clock } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

interface AuthPageProps {
  onBack: () => void;
}

type RegisterStep = 1 | 2;

export default function AuthPage({ onBack }: AuthPageProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<RegisterStep>(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [personalInfo, setPersonalInfo] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    date_of_birth: '',
    citizenship: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [resetSent, setResetSent] = useState(false);
  const [registrationSubmitted, setRegistrationSubmitted] = useState(() => {
    return sessionStorage.getItem('reg_submitted') === '1';
  });

  function handleModeSwitch(m: 'login' | 'register') {
    setMode(m);
    setStep(1);
    setError('');
  }

  async function handleStep1(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (mode === 'login') {
      setLoading(true);
      const { data: signInData, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        if (error.message.toLowerCase().includes('breach') || error.message.toLowerCase().includes('compromised') || error.message.toLowerCase().includes('leaked')) {
          setError('Your password has been found in a known data breach. Please reset your password to continue.');
        } else if (error.message.toLowerCase().includes('invalid') || error.message.toLowerCase().includes('credentials')) {
          setError('Invalid email or password. Please try again.');
        } else {
          setError(error.message);
        }
      } else if (signInData.user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('account_status')
          .eq('id', signInData.user.id)
          .maybeSingle();
        if (profileData?.account_status === 'pending') {
          await supabase.auth.signOut();
          setError('Your account is pending administrator approval. You will be able to log in once your account has been activated.');
        }
      }
      setLoading(false);
    } else {
      setStep(2);
    }
  }

  async function handlePasswordReset(e: React.MouseEvent) {
    e.preventDefault();
    if (!email) { setError('Please enter your email address first.'); return; }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) {
      setError(error.message);
    } else {
      setError('');
      setResetSent(true);
    }
    setLoading(false);
  }

  function validateDob(value: string): string {
    if (!value) return 'Date of birth is required.';
    const parts = value.split('.');
    if (parts.length !== 3) return 'Enter date as DD.MM.YYYY';
    const [d, m, y] = parts.map(Number);
    if (!d || !m || !y || y < 1900 || y > new Date().getFullYear() - 18) return 'Enter a valid date (DD.MM.YYYY)';
    const date = new Date(y, m - 1, d);
    if (date.getMonth() !== m - 1 || date.getDate() !== d) return 'Enter a valid date (DD.MM.YYYY)';
    return '';
  }

  function dobToIso(value: string): string {
    const [d, m, y] = value.split('.');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const { first_name, last_name, phone, date_of_birth, citizenship } = personalInfo;
    const errors: Record<string, string> = {};
    if (!first_name.trim()) errors.first_name = 'First name is required.';
    if (!last_name.trim()) errors.last_name = 'Last name is required.';
    if (!phone.trim()) errors.phone = 'Phone number is required.';
    if (!citizenship.trim()) errors.citizenship = 'Citizenship is required.';
    const dobError = validateDob(date_of_birth);
    if (dobError) errors.date_of_birth = dobError;
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    const isoDate = dobToIso(date_of_birth);

    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/register-user`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ email, password, first_name, last_name, phone, date_of_birth: isoDate, citizenship }),
    });

    const json = await res.json();
    if (!res.ok || json.error) {
      setError(json.error || 'Registration failed. Please try again.');
      setLoading(false);
      return;
    }

    sessionStorage.setItem('reg_submitted', '1');
    setRegistrationSubmitted(true);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[#6b7280] hover:text-white transition-colors mb-8"
        >
          <ArrowLeft size={18} />
          <span className="text-sm">{t('auth.backToHome')}</span>
        </button>

        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center">
              <span className="text-black font-black text-lg">C</span>
            </div>
            <div>
              <h1 className="text-white font-bold text-xl">CHAIN NORD BANK</h1>
              <p className="text-[#6b7280] text-xs">Private Banking Platform</p>
            </div>
          </div>

          {registrationSubmitted ? (
            <div className="flex flex-col items-center text-center gap-5 py-4">
              <div className="w-16 h-16 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center">
                <Clock size={28} className="text-[#C9A84C]" />
              </div>
              <div className="space-y-2">
                <h2 className="text-white font-bold text-xl">Application Received</h2>
                <p className="text-[#9ca3af] text-sm leading-relaxed max-w-xs">
                  Your registration has been submitted and is currently under review. An administrator will verify your details and activate your account.
                </p>
              </div>
              <div className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-left space-y-1">
                <p className="text-[#6b7280] text-xs uppercase tracking-wider">What happens next</p>
                <p className="text-[#9ca3af] text-sm">Once approved, you will be able to log in using the email and password you provided.</p>
              </div>
              <button
                onClick={() => { sessionStorage.removeItem('reg_submitted'); setRegistrationSubmitted(false); handleModeSwitch('login'); }}
                className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity text-sm"
              >
                Back to Sign In
              </button>
            </div>
          ) : (
          <>

          {/* Tab switcher */}
          <div className="flex gap-1 p-1 bg-[#0e0f14] rounded-xl mb-6">
            {(['login', 'register'] as const).map(m => (
              <button
                key={m}
                onClick={() => handleModeSwitch(m)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  mode === m ? 'bg-[#C9A84C] text-black' : 'text-[#6b7280] hover:text-white'
                }`}
              >
                {m === 'login' ? t('auth.signin') : t('auth.signup')}
              </button>
            ))}
          </div>

          {/* Register step indicator */}
          {mode === 'register' && (
            <div className="flex items-center gap-2 mb-6">
              {([1, 2] as const).map(s => (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                    step > s ? 'bg-emerald-500 text-white' : step === s ? 'bg-[#C9A84C] text-black' : 'bg-[#1a1b22] text-[#6b7280]'
                  }`}>
                    {step > s ? <CheckCircle size={14} /> : s}
                  </div>
                  <span className={`text-xs ${step === s ? 'text-white' : 'text-[#6b7280]'}`}>
                    {s === 1 ? t('auth.step1') : t('auth.step2')}
                  </span>
                  {s < 2 && <div className={`flex-1 h-px ${step > s ? 'bg-emerald-500/50' : 'bg-[#1e2128]'}`} />}
                </div>
              ))}
            </div>
          )}

          {/* Step 1: Email + Password */}
          {(mode === 'login' || step === 1) && (
            <form onSubmit={handleStep1} className="space-y-4">
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">
                  {t('auth.email')}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors"
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4b5563] hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="space-y-2">
                  <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                    {error}
                  </p>
                  {mode === 'login' && (error.toLowerCase().includes('breach') || error.toLowerCase().includes('reset') || error.toLowerCase().includes('password')) && (
                    <button
                      type="button"
                      onClick={handlePasswordReset}
                      disabled={loading}
                      className="w-full text-sm text-[#C9A84C] hover:text-[#D4AF37] transition-colors py-1 disabled:opacity-50"
                    >
                      Send password reset email
                    </button>
                  )}
                </div>
              )}

              {resetSent && (
                <p className="text-emerald-400 text-sm bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
                  Password reset email sent. Please check your inbox.
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? t('auth.pleaseWait') : mode === 'login' ? t('auth.signin') : t('auth.continue')}
              </button>

              {mode === 'login' && (
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={loading}
                  className="w-full text-xs text-[#4b5563] hover:text-[#9ca3af] transition-colors py-1 disabled:opacity-50"
                >
                  Forgot password?
                </button>
              )}
            </form>
          )}

          {/* Step 2: Personal info (register only) */}
          {mode === 'register' && step === 2 && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">
                    {t('auth.firstname')}
                  </label>
                  <input
                    type="text"
                    value={personalInfo.first_name}
                    onChange={e => { setPersonalInfo(p => ({ ...p, first_name: e.target.value })); setFieldErrors(fe => ({ ...fe, first_name: '' })); }}
                    placeholder="John"
                    className={`w-full bg-[#0e0f14] border rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.first_name ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
                  />
                  {fieldErrors.first_name && <p className="text-red-400 text-xs mt-1">{fieldErrors.first_name}</p>}
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">
                    {t('auth.lastname')}
                  </label>
                  <input
                    type="text"
                    value={personalInfo.last_name}
                    onChange={e => { setPersonalInfo(p => ({ ...p, last_name: e.target.value })); setFieldErrors(fe => ({ ...fe, last_name: '' })); }}
                    placeholder="Doe"
                    className={`w-full bg-[#0e0f14] border rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.last_name ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
                  />
                  {fieldErrors.last_name && <p className="text-red-400 text-xs mt-1">{fieldErrors.last_name}</p>}
                </div>
              </div>

              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">
                  {t('auth.phone')}
                </label>
                <input
                  type="tel"
                  value={personalInfo.phone}
                  onChange={e => { setPersonalInfo(p => ({ ...p, phone: e.target.value })); setFieldErrors(fe => ({ ...fe, phone: '' })); }}
                  placeholder="+1 555 000 0000"
                  className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.phone ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
                />
                {fieldErrors.phone && <p className="text-red-400 text-xs mt-1">{fieldErrors.phone}</p>}
              </div>

              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">
                  {t('auth.dob')}
                </label>
                <input
                  type="text"
                  value={personalInfo.date_of_birth}
                  onChange={e => { setPersonalInfo(p => ({ ...p, date_of_birth: e.target.value })); setFieldErrors(fe => ({ ...fe, date_of_birth: '' })); }}
                  placeholder="DD.MM.YYYY"
                  maxLength={10}
                  className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.date_of_birth ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
                />
                {fieldErrors.date_of_birth && <p className="text-red-400 text-xs mt-1">{fieldErrors.date_of_birth}</p>}
              </div>

              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">
                  {t('auth.citizenship')}
                </label>
                <input
                  type="text"
                  value={personalInfo.citizenship}
                  onChange={e => { setPersonalInfo(p => ({ ...p, citizenship: e.target.value })); setFieldErrors(fe => ({ ...fe, citizenship: '' })); }}
                  placeholder="Germany"
                  className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.citizenship ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
                />
                {fieldErrors.citizenship && <p className="text-red-400 text-xs mt-1">{fieldErrors.citizenship}</p>}
              </div>

              {error && (
                <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => { setStep(1); setError(''); }}
                  className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white hover:border-[#2e3038] transition-all text-sm font-medium"
                >
                  {t('common.back')}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {loading ? t('auth.pleaseWait') : t('auth.createAccount')}
                </button>
              </div>

              <p className="text-[#4b5563] text-xs text-center">{t('auth.terms')}</p>
            </form>
          )}
          </>
          )}
        </div>
      </div>
    </div>
  );
}

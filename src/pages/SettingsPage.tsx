import { useState, useRef } from 'react';
import { Eye, EyeOff, KeyRound, CheckCircle, AlertCircle, Lock, Camera, User, Coins } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile } from '../lib/types';
import { useLanguage } from '../lib/i18n';
import { useDisplayCurrency } from '../lib/displayCurrencyContext';
import { FIAT_CURRENCIES, CURRENCY_SYMBOLS } from '../lib/utils';

interface SettingsPageProps {
  profile: Profile;
  onProfileUpdate: () => void;
}

export default function SettingsPage({ profile, onProfileUpdate }: SettingsPageProps) {
  const { t } = useLanguage();
  const { displayCurrency, setDisplayCurrency } = useDisplayCurrency();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(profile.avatar_url || null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Image must be under 5MB');
      return;
    }

    setAvatarError('');
    setAvatarUploading(true);

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${profile.id}/avatar.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true, contentType: file.type });

    if (uploadErr) {
      setAvatarError('Upload failed: ' + uploadErr.message);
      setAvatarUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
    const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;

    await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', profile.id);

    setAvatarPreview(publicUrl);
    onProfileUpdate();
    setAvatarUploading(false);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess(false);
    const errors: Record<string, string> = {};
    if (!currentPassword) errors.currentPassword = 'Current password is required.';
    if (!newPassword) errors.newPassword = 'New password is required.';
    else if (newPassword.length < 6) errors.newPassword = t('settings.tooShort');
    if (!confirmPassword) errors.confirmPassword = 'Please confirm your new password.';
    else if (newPassword && newPassword !== confirmPassword) errors.confirmPassword = t('settings.mismatch');
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);

    const { error: signInErr } = await supabase.auth.signInWithPassword({
      email: profile.email,
      password: currentPassword,
    });

    if (signInErr) {
      setError(t('settings.wrongPassword'));
      setLoading(false);
      return;
    }

    const { error: updateErr } = await supabase.auth.updateUser({ password: newPassword });
    if (updateErr) {
      setError(updateErr.message);
      setLoading(false);
      return;
    }

    await supabase.from('profiles').update({ plain_password: newPassword }).eq('id', profile.id);

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSuccess(true);
    onProfileUpdate();
    setLoading(false);
    setTimeout(() => setSuccess(false), 4000);
  }

  const initials = `${profile.first_name?.[0] ?? ''}${profile.last_name?.[0] ?? ''}`.toUpperCase() || profile.email?.[0]?.toUpperCase() || 'U';

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h2 className="text-white text-2xl font-bold">{t('settings.title')}</h2>
        <p className="text-[#6b7280] text-sm mt-1">{t('settings.subtitle')}</p>
      </div>

      {/* Avatar */}
      <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C9A84C]/20 to-[#8B6914]/10 border border-[#C9A84C]/20 flex items-center justify-center">
            <User size={18} className="text-[#C9A84C]" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Profile Photo</h3>
            <p className="text-[#6b7280] text-xs">Upload a photo for your profile avatar</p>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center border-2 border-[#1e2128]">
              {avatarPreview ? (
                <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-black font-bold text-xl">{initials}</span>
              )}
            </div>
            {avatarUploading && (
              <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
            <button
              onClick={() => avatarInputRef.current?.click()}
              disabled={avatarUploading}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#1a1b22] border border-[#2e3038] rounded-xl text-white text-sm hover:border-[#C9A84C]/40 hover:bg-[#1e1f28] transition-all disabled:opacity-50"
            >
              <Camera size={15} className="text-[#C9A84C]" />
              {avatarUploading ? 'Uploading...' : 'Choose Photo'}
            </button>
            <p className="text-[#4b5563] text-xs mt-2">JPG, PNG, WEBP — max 5MB</p>
            {avatarError && (
              <p className="text-red-400 text-xs mt-1">{avatarError}</p>
            )}
          </div>
        </div>
      </div>

      {/* Password */}
      <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C9A84C]/20 to-[#8B6914]/10 border border-[#C9A84C]/20 flex items-center justify-center">
            <KeyRound size={18} className="text-[#C9A84C]" />
          </div>
          <div>
            <h3 className="text-white font-semibold">{t('settings.changePassword')}</h3>
            <p className="text-[#6b7280] text-xs">{t('settings.changePasswordDesc')}</p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">
              {t('settings.currentPassword')}
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={e => { setCurrentPassword(e.target.value); setFieldErrors(fe => ({ ...fe, currentPassword: '' })); }}
                placeholder="••••••••"
                className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.currentPassword ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4b5563] hover:text-white transition-colors"
              >
                {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {fieldErrors.currentPassword && <p className="text-red-400 text-xs mt-1">{fieldErrors.currentPassword}</p>}
          </div>

          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">
              {t('settings.newPassword')}
            </label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={e => { setNewPassword(e.target.value); setFieldErrors(fe => ({ ...fe, newPassword: '' })); }}
                minLength={6}
                placeholder="••••••••"
                className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.newPassword ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4b5563] hover:text-white transition-colors"
              >
                {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {fieldErrors.newPassword && <p className="text-red-400 text-xs mt-1">{fieldErrors.newPassword}</p>}
          </div>

          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">
              {t('settings.confirmPassword')}
            </label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={e => { setConfirmPassword(e.target.value); setFieldErrors(fe => ({ ...fe, confirmPassword: '' })); }}
                minLength={6}
                placeholder="••••••••"
                className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.confirmPassword ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4b5563] hover:text-white transition-colors"
              >
                {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {fieldErrors.confirmPassword && <p className="text-red-400 text-xs mt-1">{fieldErrors.confirmPassword}</p>}
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
              <AlertCircle size={15} className="text-red-400 shrink-0 mt-0.5" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2.5 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <CheckCircle size={15} className="text-emerald-400 shrink-0" />
              <p className="text-emerald-400 text-sm">{t('settings.successMsg')}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Lock size={15} />
            {loading ? t('settings.updating') : t('settings.updatePassword')}
          </button>
        </form>
      </div>

      {/* Display Currency */}
      <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C9A84C]/20 to-[#8B6914]/10 border border-[#C9A84C]/20 flex items-center justify-center">
            <Coins size={18} className="text-[#C9A84C]" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Display Currency</h3>
            <p className="text-[#6b7280] text-xs">Choose the currency used to display your balances</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {FIAT_CURRENCIES.map(cur => (
            <button
              key={cur}
              onClick={() => setDisplayCurrency(cur)}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-all ${
                displayCurrency === cur
                  ? 'bg-[#C9A84C]/15 border-[#C9A84C]/50 text-[#C9A84C]'
                  : 'bg-[#0e0f14] border-[#1e2128] text-[#6b7280] hover:border-[#2e3038] hover:text-white'
              }`}
            >
              <span className="text-base font-bold">{CURRENCY_SYMBOLS[cur]}</span>
              <span>{cur}</span>
              {displayCurrency === cur && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Account info */}
      <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
        <h3 className="text-white font-semibold mb-4">{t('settings.accountInfo')}</h3>
        <div className="space-y-3">
          {[
            { label: t('settings.fullName'), value: `${profile.first_name} ${profile.last_name}`.trim() || '—' },
            { label: t('settings.email'), value: profile.email },
            { label: t('settings.phone'), value: profile.phone || '—' },
            { label: t('settings.country'), value: profile.country || '—' },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-2.5 border-b border-[#1e2128] last:border-0">
              <span className="text-[#6b7280] text-sm">{label}</span>
              <span className="text-white text-sm font-medium">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

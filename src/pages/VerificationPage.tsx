import { useState, useEffect } from 'react';
import { CheckCircle, Upload, AlertCircle, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile, VerificationDocument } from '../lib/types';
import { useLanguage } from '../lib/i18n';

interface VerificationPageProps {
  profile: Profile;
  onProfileUpdate: () => void;
}

export default function VerificationPage({ profile, onProfileUpdate }: VerificationPageProps) {
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [personalInfo, setPersonalInfo] = useState({
    address: profile.address || '',
    city: profile.city || '',
    postal_code: profile.postal_code || '',
  });
  const [selectedDocType, setSelectedDocType] = useState('');
  const [documents, setDocuments] = useState<VerificationDocument[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const DOCUMENT_TYPES = [
    { id: 'passport', label: t('verification.passport') },
    { id: 'national_id', label: t('verification.nationalId') },
    { id: 'drivers_license', label: t('verification.driversLicense') },
    { id: 'residence_permit', label: t('verification.residencePermit') },
  ];

  useEffect(() => {
    supabase.from('verification_documents').select('*').eq('user_id', profile.id)
      .then(({ data }) => { if (data) setDocuments(data); });
  }, [profile.id]);

  const status = profile.verification_status;

  if (status === 'approved') {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-[#111215] border border-emerald-500/20 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-white text-xl font-semibold mb-2">{t('verification.approvedTitle')}</h2>
          <p className="text-[#6b7280] text-sm">{t('verification.approvedDesc')}</p>
        </div>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-[#111215] border border-amber-500/20 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock size={32} className="text-amber-400" />
          </div>
          <h2 className="text-white text-xl font-semibold mb-2">{t('verification.pendingTitle')}</h2>
          <p className="text-[#6b7280] text-sm">{t('verification.pendingDesc')}</p>
        </div>
      </div>
    );
  }

  async function uploadDocument(file: File) {
    if (!selectedDocType) return;
    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `${profile.id}/${selectedDocType}_${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('verification-docs')
      .upload(path, file, { upsert: true });

    if (!uploadError) {
      const { data: signedData } = await supabase.storage
        .from('verification-docs')
        .createSignedUrl(path, 60 * 60 * 24 * 365);

      const fileUrl = signedData?.signedUrl ?? path;

      const existing = documents.find(d => d.document_type === selectedDocType);
      if (existing) {
        await supabase.from('verification_documents').delete().eq('id', existing.id);
      }

      await supabase.from('verification_documents').insert({
        user_id: profile.id,
        document_type: selectedDocType,
        file_url: fileUrl,
        file_name: file.name,
        status: 'pending',
      });

      const { data } = await supabase.from('verification_documents').select('*').eq('user_id', profile.id);
      if (data) setDocuments(data);
    }
    setUploading(false);
  }

  async function handleSavePersonalInfo() {
    setSaving(true);
    await supabase.from('profiles').update(personalInfo).eq('id', profile.id);
    onProfileUpdate();
    setSaving(false);
    setStep(2);
  }

  async function handleSubmit() {
    if (!confirmed) return;
    setSaving(true);
    await supabase.from('profiles').update({ verification_status: 'pending' }).eq('id', profile.id);
    onProfileUpdate();
    setSaving(false);
  }

  const uploadedDoc = documents.find(d => d.document_type === selectedDocType);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Steps */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
              step > s ? 'bg-emerald-500 text-white' : step === s ? 'bg-[#C9A84C] text-black' : 'bg-[#1a1b22] text-[#6b7280]'
            }`}>
              {step > s ? <CheckCircle size={16} /> : s}
            </div>
            <span className={`text-sm hidden sm:block ${step === s ? 'text-white' : 'text-[#6b7280]'}`}>
              {s === 1 ? t('verification.step1') : s === 2 ? t('verification.step2') : t('verification.step3')}
            </span>
            {s < 3 && <div className={`flex-1 h-px ${step > s ? 'bg-emerald-500/50' : 'bg-[#1e2128]'}`} />}
          </div>
        ))}
      </div>

      {status === 'rejected' && (
        <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
          <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-red-400 text-sm">{t('verification.rejectedBanner')}</p>
        </div>
      )}

      {/* Step 1: Additional personal info */}
      {step === 1 && (
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 space-y-4">
          <h2 className="text-white font-semibold text-lg">{t('verification.personalInfo')}</h2>

          <div className="grid grid-cols-2 gap-4 p-3 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
            <div>
              <p className="text-[#6b7280] text-xs">Name</p>
              <p className="text-white text-sm font-medium">{profile.first_name} {profile.last_name}</p>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs">DOB</p>
              <p className="text-white text-sm">{profile.date_of_birth}</p>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs">Phone</p>
              <p className="text-white text-sm">{profile.phone}</p>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs">Citizenship</p>
              <p className="text-white text-sm">{profile.country}</p>
            </div>
          </div>

          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Address</label>
            <input type="text" value={personalInfo.address}
              onChange={e => setPersonalInfo(p => ({ ...p, address: e.target.value }))}
              placeholder="123 Main Street"
              className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">City</label>
              <input type="text" value={personalInfo.city}
                onChange={e => setPersonalInfo(p => ({ ...p, city: e.target.value }))}
                placeholder="Berlin"
                className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>
            <div>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Postal Code</label>
              <input type="text" value={personalInfo.postal_code}
                onChange={e => setPersonalInfo(p => ({ ...p, postal_code: e.target.value }))}
                placeholder="10115"
                className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>
          </div>

          <button onClick={handleSavePersonalInfo} disabled={saving}
            className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50">
            {saving ? t('common.saving') : t('verification.saveAndContinue')}
          </button>
        </div>
      )}

      {/* Step 2: Document upload */}
      {step === 2 && (
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 space-y-5">
          <h2 className="text-white font-semibold text-lg">{t('verification.uploadDocs')}</h2>
          <p className="text-[#6b7280] text-sm">{t('verification.uploadDesc')}</p>

          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">{t('verification.chooseDocType')}</label>
            <div className="grid grid-cols-2 gap-2">
              {DOCUMENT_TYPES.map(dt => (
                <button key={dt.id} onClick={() => setSelectedDocType(dt.id)}
                  className={`px-3 py-3 rounded-xl border text-sm text-left transition-all ${
                    selectedDocType === dt.id
                      ? 'border-[#C9A84C]/50 bg-[#C9A84C]/5 text-white'
                      : 'border-[#1e2128] bg-[#0e0f14] text-[#6b7280] hover:border-[#2e3038]'
                  }`}>
                  <div className="flex items-center justify-between">
                    <span>{dt.label}</span>
                    {documents.find(d => d.document_type === dt.id) && (
                      <CheckCircle size={14} className="text-emerald-400 shrink-0" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedDocType && (
            <div className="p-4 bg-[#0e0f14] border border-[#1e2128] rounded-xl">
              {uploadedDoc ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle size={16} />
                    <span className="text-sm">{uploadedDoc.file_name}</span>
                  </div>
                  <label className="flex items-center gap-1.5 text-[#C9A84C] text-xs cursor-pointer hover:underline">
                    <Upload size={12} /> Replace
                    <input type="file" className="hidden"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={e => { const f = e.target.files?.[0]; if (f) uploadDocument(f); }} />
                  </label>
                </div>
              ) : (
                <label className={`flex flex-col items-center justify-center gap-2 py-6 cursor-pointer ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                  <Upload size={24} className="text-[#C9A84C]" />
                  <span className="text-white text-sm font-medium">{uploading ? 'Uploading...' : t('verification.upload')}</span>
                  <span className="text-[#6b7280] text-xs">JPG, PNG, PDF — max 10MB</span>
                  <input type="file" className="hidden"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={e => { const f = e.target.files?.[0]; if (f) uploadDocument(f); }} />
                </label>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button onClick={() => setStep(1)}
              className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white hover:border-[#2e3038] transition-all text-sm font-medium">
              {t('common.back')}
            </button>
            <button onClick={() => setStep(3)} disabled={documents.length === 0}
              className="flex-1 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50">
              {t('common.continue')}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Submit */}
      {step === 3 && (
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 space-y-5">
          <h2 className="text-white font-semibold text-lg">{t('verification.review')}</h2>

          <div className="space-y-3">
            <div className="p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-2">Personal Info</p>
              <p className="text-white text-sm">{profile.first_name} {profile.last_name}</p>
              <p className="text-[#6b7280] text-xs mt-1">{personalInfo.address}, {personalInfo.city} {personalInfo.postal_code}, {profile.country}</p>
            </div>
            <div className="p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-2">Documents ({documents.length})</p>
              {documents.map(d => (
                <div key={d.id} className="flex items-center gap-2 text-sm mt-1">
                  <CheckCircle size={12} className="text-emerald-400" />
                  <span className="text-white">{DOCUMENT_TYPES.find(dt => dt.id === d.document_type)?.label}</span>
                  <span className="text-[#6b7280] text-xs">— {d.file_name}</span>
                </div>
              ))}
            </div>
          </div>

          <label className="flex items-start gap-3 cursor-pointer">
            <div className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-all ${confirmed ? 'bg-[#C9A84C] border-[#C9A84C]' : 'border-[#2e3038] bg-[#0e0f14]'}`}
              onClick={() => setConfirmed(!confirmed)}>
              {confirmed && <CheckCircle size={12} className="text-black" />}
            </div>
            <span className="text-[#9ca3af] text-sm leading-relaxed">{t('verification.confirm')}</span>
          </label>

          <div className="flex gap-3">
            <button onClick={() => setStep(2)}
              className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white hover:border-[#2e3038] transition-all text-sm font-medium">
              {t('common.back')}
            </button>
            <button onClick={handleSubmit} disabled={saving || !confirmed}
              className="flex-1 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50">
              {saving ? t('common.submitting') : t('verification.submitForReview')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

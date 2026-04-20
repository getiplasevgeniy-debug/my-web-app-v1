import { useState, useEffect, useRef } from 'react';
import { Upload, CheckCircle, Clock, XCircle, AlertTriangle, FileText, DollarSign, Briefcase, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile, CreditApplication } from '../lib/types';

interface CreditPageProps {
  profile: Profile;
}

const PURPOSES = [
  'Business Development',
  'Real Estate',
  'Vehicle Purchase',
  'Education',
  'Medical Expenses',
  'Home Renovation',
  'Debt Consolidation',
  'Travel',
  'Other',
];

const EMPLOYMENT_TYPES = [
  { value: 'employed', label: 'Employed' },
  { value: 'self_employed', label: 'Self-Employed' },
  { value: 'business_owner', label: 'Business Owner' },
  { value: 'freelancer', label: 'Freelancer' },
  { value: 'retired', label: 'Retired' },
  { value: 'other', label: 'Other' },
];

const DURATIONS = ['Less than 1 year', '1–2 years', '2–5 years', '5–10 years', 'More than 10 years'];

export default function CreditPage({ profile }: CreditPageProps) {
  const [existing, setExisting] = useState<CreditApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [empType, setEmpType] = useState('employed');
  const [income, setIncome] = useState('');
  const [employer, setEmployer] = useState('');
  const [empDuration, setEmpDuration] = useState('');

  const [stmt1, setStmt1] = useState<File | null>(null);
  const [stmt2, setStmt2] = useState<File | null>(null);
  const [stmt3, setStmt3] = useState<File | null>(null);
  const [uploadingStmts, setUploadingStmts] = useState(false);

  const f1Ref = useRef<HTMLInputElement>(null);
  const f2Ref = useRef<HTMLInputElement>(null);
  const f3Ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    supabase.from('credit_applications').select('*').eq('user_id', profile.id)
      .order('created_at', { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => { if (data) setExisting(data); setLoading(false); });
  }, [profile.id]);

  async function uploadStatement(file: File, index: number): Promise<string> {
    const ext = file.name.split('.').pop();
    const path = `credit/${profile.id}/statement_${index}_${Date.now()}.${ext}`;
    await supabase.storage.from('documents').upload(path, file, { upsert: true });
    const { data } = supabase.storage.from('documents').getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stmt1 || !stmt2 || !stmt3) return;
    setSubmitting(true);
    setUploadingStmts(true);
    const [u1, u2, u3] = await Promise.all([
      uploadStatement(stmt1, 1),
      uploadStatement(stmt2, 2),
      uploadStatement(stmt3, 3),
    ]);
    setUploadingStmts(false);
    const { data } = await supabase.from('credit_applications').insert({
      user_id: profile.id,
      amount_requested: parseFloat(amount),
      purpose,
      employment_type: empType,
      monthly_income: parseFloat(income),
      employer_name: employer,
      employment_duration: empDuration,
      statement_1_url: u1,
      statement_2_url: u2,
      statement_3_url: u3,
    }).select().maybeSingle();
    if (data) setExisting(data);
    setSubmitted(true);
    setSubmitting(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statusConfig = {
    pending: { icon: <Clock size={20} className="text-amber-400" />, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', label: 'Under Review' },
    approved: { icon: <CheckCircle size={20} className="text-emerald-400" />, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', label: 'Approved' },
    rejected: { icon: <XCircle size={20} className="text-red-400" />, color: 'text-red-400 bg-red-500/10 border-red-500/20', label: 'Rejected' },
  };

  if (existing && !submitted) {
    const cfg = statusConfig[existing.status];
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h2 className="text-white text-2xl font-bold">Credit Application</h2>
          <p className="text-[#6b7280] text-sm mt-1">Review your application status</p>
        </div>

        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-[#1e2128]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                  <FileText size={18} className="text-[#C9A84C]" />
                </div>
                <div>
                  <p className="text-white font-semibold">Credit Application</p>
                  <p className="text-[#6b7280] text-xs">{new Date(existing.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
              </div>
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${cfg.color}`}>
                {cfg.icon} {cfg.label}
              </span>
            </div>
          </div>

          <div className="p-6 grid grid-cols-2 gap-4">
            {[
              { label: 'Requested Amount', value: `€${existing.amount_requested.toLocaleString()}` },
              { label: 'Purpose', value: existing.purpose },
              { label: 'Employment', value: EMPLOYMENT_TYPES.find(e => e.value === existing.employment_type)?.label ?? existing.employment_type },
              { label: 'Monthly Income', value: `€${existing.monthly_income.toLocaleString()}` },
              { label: 'Employer', value: existing.employer_name || '—' },
              { label: 'Employment Duration', value: existing.employment_duration },
            ].map(({ label, value }) => (
              <div key={label} className="bg-[#0e0f14] rounded-xl p-4 border border-[#1e2128]">
                <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">{label}</p>
                <p className="text-white text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>

          {existing.status === 'approved' && existing.approved_amount && (
            <div className="mx-6 mb-6 p-5 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
              <p className="text-emerald-400 font-semibold mb-3 flex items-center gap-2">
                <CheckCircle size={16} /> Loan Approved
              </p>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Approved Amount</p>
                  <p className="text-white font-bold text-lg">€{existing.approved_amount.toLocaleString()}</p>
                </div>
                {existing.interest_rate && (
                  <div>
                    <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Interest Rate</p>
                    <p className="text-white font-bold text-lg">{existing.interest_rate}%</p>
                  </div>
                )}
                {existing.term_months && (
                  <div>
                    <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Term</p>
                    <p className="text-white font-bold text-lg">{existing.term_months} months</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {existing.admin_notes && (
            <div className="mx-6 mb-6 p-4 bg-[#0e0f14] border border-[#1e2128] rounded-xl">
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Administrator Notes</p>
              <p className="text-white text-sm">{existing.admin_notes}</p>
            </div>
          )}

          {existing.status === 'rejected' && (
            <div className="mx-6 mb-6">
              <button
                onClick={() => { setExisting(null); setStep(1); }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity">
                Submit New Application
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={36} className="text-emerald-400" />
        </div>
        <h2 className="text-white text-2xl font-bold mb-3">Application Submitted!</h2>
        <p className="text-[#6b7280] leading-relaxed">Your credit application has been submitted and will be reviewed by our team within 1–3 business days. You will be notified of the decision.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-2xl font-bold">Apply for Credit</h2>
          <p className="text-[#6b7280] text-sm mt-1">Step {step} of 3</p>
        </div>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map(s => (
            <div key={s} className={`h-1.5 rounded-full transition-all ${s <= step ? 'bg-[#C9A84C] w-8' : 'bg-[#1e2128] w-4'}`} />
          ))}
        </div>
      </div>

      <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
        {/* Step 1: Loan Details */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                <DollarSign size={18} className="text-[#C9A84C]" />
              </div>
              <div>
                <p className="text-white font-semibold">Loan Details</p>
                <p className="text-[#6b7280] text-xs">Tell us how much you need and why</p>
              </div>
            </div>

            <div>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Requested Amount (EUR)</label>
              <input type="number" min="1000" max="500000" value={amount} onChange={e => setAmount(e.target.value)} required
                placeholder="e.g. 25000"
                className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>

            <div>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Loan Purpose</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PURPOSES.map(p => (
                  <button key={p} type="button" onClick={() => setPurpose(p)}
                    className={`py-2 px-3 rounded-xl border text-sm text-left transition-all ${purpose === p ? 'border-[#C9A84C]/50 bg-[#C9A84C]/10 text-[#C9A84C]' : 'border-[#1e2128] text-[#6b7280] hover:border-[#2e3038] hover:text-white'}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!amount || !purpose}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40">
              Continue <ChevronRight size={16} />
            </button>
          </div>
        )}

        {/* Step 2: Employment */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                <Briefcase size={18} className="text-[#C9A84C]" />
              </div>
              <div>
                <p className="text-white font-semibold">Employment Information</p>
                <p className="text-[#6b7280] text-xs">Required for credit assessment</p>
              </div>
            </div>

            <div>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Employment Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {EMPLOYMENT_TYPES.map(et => (
                  <button key={et.value} type="button" onClick={() => setEmpType(et.value)}
                    className={`py-2 px-3 rounded-xl border text-sm transition-all ${empType === et.value ? 'border-[#C9A84C]/50 bg-[#C9A84C]/10 text-[#C9A84C]' : 'border-[#1e2128] text-[#6b7280] hover:border-[#2e3038] hover:text-white'}`}>
                    {et.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Monthly Income (EUR)</label>
              <input type="number" min="0" value={income} onChange={e => setIncome(e.target.value)} required
                placeholder="e.g. 5000"
                className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>

            <div>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Employer / Company Name</label>
              <input type="text" value={employer} onChange={e => setEmployer(e.target.value)}
                placeholder="e.g. Google Inc."
                className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>

            <div>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Employment Duration</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DURATIONS.map(d => (
                  <button key={d} type="button" onClick={() => setEmpDuration(d)}
                    className={`py-2 px-3 rounded-xl border text-xs transition-all ${empDuration === d ? 'border-[#C9A84C]/50 bg-[#C9A84C]/10 text-[#C9A84C]' : 'border-[#1e2128] text-[#6b7280] hover:border-[#2e3038] hover:text-white'}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)}
                className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!income || !empDuration}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40">
                Continue <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Bank Statements */}
        {step === 3 && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                <FileText size={18} className="text-[#C9A84C]" />
              </div>
              <div>
                <p className="text-white font-semibold">Bank Statements</p>
                <p className="text-[#6b7280] text-xs">Upload last 3 months (PDF only)</p>
              </div>
            </div>

            <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-start gap-2">
              <AlertTriangle size={14} className="text-amber-400 mt-0.5 shrink-0" />
              <p className="text-amber-400/80 text-xs leading-relaxed">
                Please upload official bank statements in PDF format. Statements must cover the last 3 consecutive months and show your account holder name.
              </p>
            </div>

            {[
              { label: 'Month 1 (most recent)', state: stmt1, setter: setStmt1, ref: f1Ref },
              { label: 'Month 2', state: stmt2, setter: setStmt2, ref: f2Ref },
              { label: 'Month 3 (3 months ago)', state: stmt3, setter: setStmt3, ref: f3Ref },
            ].map(({ label, state, setter, ref }) => (
              <div key={label}>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">{label}</label>
                <input type="file" accept=".pdf" className="hidden" ref={ref} onChange={e => setter(e.target.files?.[0] ?? null)} />
                <button type="button" onClick={() => ref.current?.click()}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border transition-all ${state ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-[#1e2128] bg-[#0e0f14] hover:border-[#C9A84C]/30'}`}>
                  {state ? (
                    <>
                      <CheckCircle size={16} className="text-emerald-400 shrink-0" />
                      <span className="text-emerald-400 text-sm font-medium truncate">{state.name}</span>
                    </>
                  ) : (
                    <>
                      <Upload size={16} className="text-[#6b7280] shrink-0" />
                      <span className="text-[#6b7280] text-sm">Click to upload PDF</span>
                    </>
                  )}
                </button>
              </div>
            ))}

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(2)}
                className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                Back
              </button>
              <button type="submit" disabled={!stmt1 || !stmt2 || !stmt3 || submitting}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40">
                {submitting ? (uploadingStmts ? 'Uploading...' : 'Submitting...') : 'Submit Application'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

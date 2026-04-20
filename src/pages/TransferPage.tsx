import { useState, useEffect } from 'react';
import { CheckCircle, Building2, Globe, CreditCard, Lock, ShieldAlert, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Account, Card, Profile } from '../lib/types';
import { formatCurrency, FIAT_CURRENCIES } from '../lib/utils';

interface TransferPageProps {
  profile: Profile;
}

type TransferMethod = 'sepa' | 'wire' | 'card';

const methodConfig = {
  sepa: {
    icon: Building2,
    label: 'SEPA Transfer',
    desc: 'Transfer within the EU/EEA (0-1 business days)',
    fields: [
      { key: 'beneficiary_name', label: 'Beneficiary Name', placeholder: 'John Doe' },
      { key: 'iban', label: 'IBAN', placeholder: 'DE89 3704 0044 0532 0130 00' },
      { key: 'bic', label: 'BIC / SWIFT', placeholder: 'DEUTDEDB' },
      { key: 'reference', label: 'Reference (optional)', placeholder: 'Invoice #123', required: false },
    ],
  },
  wire: {
    icon: Globe,
    label: 'Wire Transfer',
    desc: 'International bank transfer (1-5 business days)',
    fields: [
      { key: 'beneficiary_name', label: 'Beneficiary Name', placeholder: 'John Doe' },
      { key: 'bank_name', label: 'Bank Name', placeholder: 'Deutsche Bank' },
      { key: 'account_number', label: 'Account Number', placeholder: '123456789' },
      { key: 'routing_number', label: 'Routing / ABA Number', placeholder: '021000021' },
      { key: 'swift', label: 'SWIFT Code', placeholder: 'DEUTDEFF' },
      { key: 'bank_address', label: 'Bank Address', placeholder: '60325 Frankfurt, Germany' },
    ],
  },
  card: {
    icon: CreditCard,
    label: 'Card Transfer',
    desc: 'Transfer directly to a Visa or Mastercard',
    fields: [
      { key: 'card_number', label: 'Card Number', placeholder: '4242 4242 4242 4242' },
      { key: 'card_holder', label: 'Card Holder Name', placeholder: 'John Doe' },
    ],
  },
};

export default function TransferPage({ profile }: TransferPageProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [card, setCard] = useState<Card | null>(null);
  const [currency, setCurrency] = useState('EUR');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<TransferMethod>('sepa');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [senderFirstName, setSenderFirstName] = useState(profile.first_name ?? '');
  const [senderLastName, setSenderLastName] = useState(profile.last_name ?? '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isCardBlocked = card?.is_blocked ?? false;
  const isAccountSuspended = profile.account_status === 'suspended';
  const isRestricted = isCardBlocked || isAccountSuspended;

  useEffect(() => {
    Promise.all([
      supabase.from('accounts').select('*').eq('user_id', profile.id).eq('type', 'fiat'),
      supabase.from('cards').select('*').eq('user_id', profile.id).maybeSingle(),
    ]).then(([accRes, cardRes]) => {
      if (accRes.data) setAccounts(accRes.data);
      if (cardRes.data) setCard(cardRes.data);
    });
  }, [profile.id]);

  const selectedAccount = accounts.find(a => a.currency === currency);
  const balance = selectedAccount?.balance ?? 0;
  const config = methodConfig[method];

  function updateField(key: string, val: string) {
    setFields(prev => ({ ...prev, [key]: val }));
    setFieldErrors(prev => ({ ...prev, [key]: '' }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const errors: Record<string, string> = {};
    const parsedAmount = parseFloat(amount);
    if (!amount.trim()) errors.amount = 'Amount is required.';
    else if (!parsedAmount || parsedAmount <= 0) errors.amount = 'Enter a valid amount.';
    else if (parsedAmount > balance) errors.amount = 'Insufficient balance.';
    config.fields.forEach(f => {
      if (f.required !== false && !fields[f.key]?.trim()) {
        errors[f.key] = `${f.label} is required.`;
      }
    });
    if (!senderFirstName.trim()) errors.sender_first_name = 'First name is required.';
    if (!senderLastName.trim()) errors.sender_last_name = 'Last name is required.';
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);

    await supabase.from('transactions').insert({
      user_id: profile.id,
      type: 'transfer',
      method,
      amount: parsedAmount,
      currency,
      status: 'pending',
      recipient_info: { ...fields, sender_first_name: senderFirstName.trim(), sender_last_name: senderLastName.trim() },
      description: `${config.label} transfer`,
    });

    setSuccess(true);
    setLoading(false);
    setAmount('');
    setFields({});
  }

  if (success) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-8 text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isRestricted ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-emerald-500/10 border border-emerald-500/20'}`}>
            {isRestricted ? <Clock size={32} className="text-amber-400" /> : <CheckCircle size={32} className="text-emerald-400" />}
          </div>
          <h2 className="text-white text-xl font-semibold mb-2">
            {isRestricted ? 'Transfer Under Review' : 'Transfer Submitted'}
          </h2>
          <p className="text-[#6b7280] text-sm mb-6 leading-relaxed">
            {isRestricted
              ? 'Your transfer request has been submitted and is pending compliance review. It will be processed once the account restriction is resolved.'
              : 'Your transfer request has been submitted successfully. It will be processed according to the selected method\'s timeline.'}
          </p>
          <button onClick={() => setSuccess(false)}
            className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity">
            New Transfer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Restriction banners */}
      {isAccountSuspended && (
        <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
          <ShieldAlert size={18} className="text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-semibold text-sm">Account Suspended</p>
            <p className="text-red-400/70 text-xs mt-1 leading-relaxed">
              Your account is currently suspended. You may submit a transfer request, but it will remain under compliance review until the suspension is lifted.
            </p>
          </div>
        </div>
      )}
      {!isAccountSuspended && isCardBlocked && (
        <div className="flex items-start gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
          <Lock size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-amber-400 font-semibold text-sm">Card Blocked</p>
            {card?.block_reason && (
              <p className="text-amber-400/80 text-xs mt-0.5">Reason: {card.block_reason}</p>
            )}
            <p className="text-amber-400/70 text-xs mt-1 leading-relaxed">
              Your card is blocked. Transfers will be placed under review until the card restriction is resolved.
            </p>
          </div>
        </div>
      )}

      {/* Method selector */}
      <div className="grid grid-cols-3 gap-3">
        {(Object.entries(methodConfig) as [TransferMethod, typeof methodConfig.sepa][]).map(([key, cfg]) => {
          const Icon = cfg.icon;
          return (
            <button key={key} onClick={() => setMethod(key)}
              className={`p-4 rounded-2xl border text-left transition-all ${method === key ? 'border-[#C9A84C]/50 bg-[#C9A84C]/5' : 'border-[#1e2128] bg-[#111215] hover:border-[#2e3038]'}`}>
              <Icon size={20} className={method === key ? 'text-[#C9A84C]' : 'text-[#6b7280]'} />
              <p className={`text-sm font-medium mt-2 ${method === key ? 'text-white' : 'text-[#9ca3af]'}`}>{cfg.label}</p>
              <p className="text-[#6b7280] text-xs mt-0.5 leading-tight">{cfg.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-white font-semibold text-lg">{config.label}</h2>
          {selectedAccount && (
            <span className="text-[#6b7280] text-sm">
              Balance: <span className="text-white">{formatCurrency(balance, currency)}</span>
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Currency</label>
            <div className="flex gap-2">
              {FIAT_CURRENCIES.map(c => (
                <button key={c} type="button" onClick={() => setCurrency(c)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${currency === c ? 'bg-[#C9A84C] text-black' : 'bg-[#0e0f14] text-[#6b7280] hover:text-white border border-[#1e2128]'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-1">
            <p className="text-[#6b7280] text-xs uppercase tracking-wider font-medium mb-3">Sender Information</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">First Name</label>
                <input
                  type="text"
                  value={senderFirstName}
                  onChange={e => { setSenderFirstName(e.target.value); setFieldErrors(fe => ({ ...fe, sender_first_name: '' })); }}
                  placeholder="John"
                  className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.sender_first_name ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
                />
                {fieldErrors.sender_first_name && <p className="text-red-400 text-xs mt-1">{fieldErrors.sender_first_name}</p>}
              </div>
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Last Name</label>
                <input
                  type="text"
                  value={senderLastName}
                  onChange={e => { setSenderLastName(e.target.value); setFieldErrors(fe => ({ ...fe, sender_last_name: '' })); }}
                  placeholder="Doe"
                  className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.sender_last_name ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
                />
                {fieldErrors.sender_last_name && <p className="text-red-400 text-xs mt-1">{fieldErrors.sender_last_name}</p>}
              </div>
            </div>
          </div>

          <div className="border-t border-[#1e2128] pt-4">
            <p className="text-[#6b7280] text-xs uppercase tracking-wider font-medium mb-3">Recipient Information</p>
          </div>

          {config.fields.map(f => (
            <div key={f.key}>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">{f.label}</label>
              <input
                type="text"
                value={fields[f.key] ?? ''}
                onChange={e => updateField(f.key, e.target.value)}
                placeholder={f.placeholder}
                className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors[f.key] ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
              />
              {fieldErrors[f.key] && <p className="text-red-400 text-xs mt-1">{fieldErrors[f.key]}</p>}
            </div>
          ))}

          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Amount</label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={e => { setAmount(e.target.value); setFieldErrors(fe => ({ ...fe, amount: '' })); }}
                min="0.01"
                max={balance}
                step="0.01"
                placeholder="0.00"
                className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 pr-28 text-white text-lg font-semibold placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.amount ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <button type="button" onClick={() => { setAmount(balance.toString()); setFieldErrors(fe => ({ ...fe, amount: '' })); }}
                  className="text-xs font-semibold px-2 py-1 rounded-md bg-[#C9A84C]/10 text-[#C9A84C] hover:bg-[#C9A84C]/20 transition-colors">
                  MAX
                </button>
                <span className="text-[#C9A84C] font-semibold text-sm">{currency}</span>
              </div>
            </div>
            {fieldErrors.amount && <p className="text-red-400 text-xs mt-1">{fieldErrors.amount}</p>}
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">{error}</p>
          )}

          <button type="submit" disabled={loading || !amount}
            className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50">
            {loading ? 'Submitting...' : isRestricted ? `Submit ${config.label} (Pending Review)` : `Submit ${config.label}`}
          </button>
        </form>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { AlertTriangle, Clock, Lock, ShieldAlert } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Account, Card, Profile } from '../lib/types';
import { formatCurrency, FIAT_CURRENCIES, CRYPTO_CURRENCIES } from '../lib/utils';
import { useLanguage } from '../lib/i18n';

interface WithdrawPageProps {
  profile: Profile;
}

export default function WithdrawPage({ profile }: WithdrawPageProps) {
  const { t } = useLanguage();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [card, setCard] = useState<Card | null>(null);
  const [currency, setCurrency] = useState('EUR');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('sepa');
  const [destination, setDestination] = useState('');
  const [senderFirstName, setSenderFirstName] = useState(profile.first_name ?? '');
  const [senderLastName, setSenderLastName] = useState(profile.last_name ?? '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([
      supabase.from('accounts').select('*').eq('user_id', profile.id),
      supabase.from('cards').select('*').eq('user_id', profile.id).maybeSingle(),
    ]).then(([accRes, cardRes]) => {
      if (accRes.data) setAccounts(accRes.data);
      if (cardRes.data) setCard(cardRes.data);
    });
  }, [profile.id]);

  const isCrypto = CRYPTO_CURRENCIES.includes(currency);
  const methods = isCrypto
    ? [{ id: 'crypto_transfer', label: 'Crypto Wallet Transfer' }]
    : [
        { id: 'sepa', label: 'SEPA Transfer' },
        { id: 'wire', label: 'Wire Transfer' },
        { id: 'card', label: 'Card Withdrawal' },
      ];

  const fiatAccounts = accounts.filter(a => a.type === 'fiat');
  const cryptoAccounts = accounts.filter(a => a.type === 'crypto');
  const selectedAccount = accounts.find(a => a.currency === currency);
  const balance = selectedAccount?.balance ?? 0;

  const totalFiatEur = fiatAccounts.reduce((sum, a) => {
    const rates: Record<string, number> = { EUR: 1, USD: 0.92, GBP: 1.17, CHF: 1.04 };
    return sum + a.balance * (rates[a.currency] ?? 1);
  }, 0);
  const totalCryptoUsd = cryptoAccounts.reduce((sum, a) => {
    const rates: Record<string, number> = { BTC: 65000, ETH: 3200, USDT: 1, USDC: 1, XDUSDT: 1 };
    return sum + a.balance * (rates[a.currency] ?? 1);
  }, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const errors: Record<string, string> = {};
    const parsedAmount = parseFloat(amount);
    if (!amount.trim()) errors.amount = 'Amount is required.';
    else if (!parsedAmount || parsedAmount <= 0) errors.amount = 'Enter a valid amount.';
    else if (parsedAmount > balance) errors.amount = 'Insufficient balance for this withdrawal.';
    if (!destination.trim()) errors.destination = 'This field is required.';
    if (!isCrypto) {
      if (!senderFirstName.trim()) errors.sender_first_name = 'First name is required.';
      if (!senderLastName.trim()) errors.sender_last_name = 'Last name is required.';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);

    const recipientInfo: Record<string, string> = { destination };
    if (!isCrypto) {
      recipientInfo.sender_first_name = senderFirstName.trim();
      recipientInfo.sender_last_name = senderLastName.trim();
    }

    await supabase.from('transactions').insert({
      user_id: profile.id,
      type: 'withdrawal',
      method,
      amount: parsedAmount,
      currency,
      status: 'pending',
      recipient_info: recipientInfo,
      description: `Withdrawal via ${method}`,
    });

    setSuccess(true);
    setLoading(false);
    setAmount('');
    setDestination('');
  }

  const isCardBlocked = card?.is_blocked ?? false;
  const isAccountSuspended = profile.account_status === 'suspended';
  const isRestricted = isCardBlocked || isAccountSuspended;

  if (success) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock size={32} className="text-amber-400" />
          </div>
          <h2 className="text-white text-xl font-semibold mb-2">Withdrawal Under Review</h2>
          <p className="text-[#6b7280] text-sm mb-6 leading-relaxed">
            Your withdrawal request has been submitted and is currently under review by our compliance team. You will be notified once it is processed.
          </p>
          <button
            onClick={() => setSuccess(false)}
            className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity"
          >
            Make Another Withdrawal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Restriction banners */}
      {isAccountSuspended && (
        <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
          <ShieldAlert size={18} className="text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-semibold text-sm">Account Suspended</p>
            <p className="text-red-400/70 text-xs mt-1 leading-relaxed">
              Your account is currently suspended. You may submit a withdrawal request, but it will remain under compliance review until the suspension is lifted.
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
              Your card is blocked. You may submit a withdrawal request, but it will be placed under review until the card restriction is resolved.
            </p>
          </div>
        </div>
      )}

      {/* Balance overview */}
      <div className="grid grid-cols-2 gap-4">
        <div className="relative overflow-hidden bg-[#111215] border border-[#1e2128] rounded-2xl p-5">
          <div className="absolute top-0 right-0 w-20 h-20 opacity-5"
            style={{ background: 'radial-gradient(circle, #C9A84C, transparent)', transform: 'translate(30%, -30%)' }} />
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Fiat</p>
          <p className="text-white text-xl font-bold">{formatCurrency(totalFiatEur, 'EUR')}</p>
          <div className="mt-2 space-y-0.5">
            {fiatAccounts.map(a => (
              <p key={a.id} className="text-[#4b5563] text-xs">{a.currency}: {formatCurrency(a.balance, a.currency)}</p>
            ))}
          </div>
        </div>
        <div className="relative overflow-hidden bg-[#111215] border border-[#1e2128] rounded-2xl p-5">
          <div className="absolute top-0 right-0 w-20 h-20 opacity-5"
            style={{ background: 'radial-gradient(circle, #3b82f6, transparent)', transform: 'translate(30%, -30%)' }} />
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Crypto</p>
          <p className="text-white text-xl font-bold">{formatCurrency(totalCryptoUsd, 'USD')}</p>
          <div className="mt-2 space-y-0.5">
            {cryptoAccounts.map(a => (
              <p key={a.id} className="text-[#4b5563] text-xs">{a.currency}: {formatCurrency(a.balance, a.currency)}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 space-y-5">
        <h2 className="text-white font-semibold text-lg">{t('withdraw.title')}</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Currency</label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[#6b7280] text-xs mb-1.5">Fiat</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {FIAT_CURRENCIES.map(c => (
                    <button key={c} type="button" onClick={() => { setCurrency(c); setMethod('sepa'); }}
                      className={`py-2 rounded-lg text-sm font-medium transition-all ${currency === c ? 'bg-[#C9A84C] text-black' : 'bg-[#0e0f14] text-[#6b7280] hover:text-white border border-[#1e2128]'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[#6b7280] text-xs mb-1.5">Crypto</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {CRYPTO_CURRENCIES.map(c => (
                    <button key={c} type="button" onClick={() => { setCurrency(c); setMethod('crypto_transfer'); }}
                      className={`py-2 rounded-lg text-sm font-medium transition-all ${currency === c ? 'bg-[#C9A84C] text-black' : 'bg-[#0e0f14] text-[#6b7280] hover:text-white border border-[#1e2128]'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {selectedAccount && (
            <div className="px-4 py-3 bg-[#0e0f14] border border-[#1e2128] rounded-xl flex items-center justify-between">
              <span className="text-[#6b7280] text-xs uppercase tracking-wider">Available Balance</span>
              <span className="text-white font-semibold text-sm">{formatCurrency(balance, currency)}</span>
            </div>
          )}

          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Withdrawal Method</label>
            <div className="space-y-2">
              {methods.map(m => (
                <button key={m.id} type="button" onClick={() => setMethod(m.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm transition-all ${method === m.id ? 'border-[#C9A84C]/50 bg-[#C9A84C]/5 text-white' : 'border-[#1e2128] bg-[#0e0f14] text-[#6b7280] hover:border-[#2e3038]'}`}>
                  <span>{m.label}</span>
                  {method === m.id && <div className="w-2 h-2 rounded-full bg-[#C9A84C]" />}
                </button>
              ))}
            </div>
          </div>

          {!isCrypto && (
            <div>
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
          )}

          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">
              {isCrypto ? 'Wallet Address' : method === 'card' ? 'Card Number' : 'IBAN / Account Number'}
            </label>
            <input
              type="text"
              value={destination}
              onChange={e => { setDestination(e.target.value); setFieldErrors(fe => ({ ...fe, destination: '' })); }}
              placeholder={isCrypto ? '0x...' : method === 'card' ? '4242 4242 4242 4242' : 'DE89 3704 0044 ...'}
              className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none transition-colors ${fieldErrors.destination ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
            />
            {fieldErrors.destination && <p className="text-red-400 text-xs mt-1">{fieldErrors.destination}</p>}
          </div>

          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Amount</label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={e => { setAmount(e.target.value); setFieldErrors(fe => ({ ...fe, amount: '' })); }}
                min="0.00000001"
                max={balance}
                step="any"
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
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
              <AlertTriangle size={14} className="text-red-400 shrink-0" />
              <p className="text-red-400 text-xs">{error}</p>
            </div>
          )}

          <div className="flex items-start gap-2 p-3 bg-blue-500/5 border border-blue-500/20 rounded-xl">
            <Clock size={14} className="text-blue-400 mt-0.5 shrink-0" />
            <p className="text-blue-400/80 text-xs">
              Withdrawal requests are reviewed manually and processed within 1–3 business days.
            </p>
          </div>

          <button type="submit" disabled={loading || !amount || !destination}
            className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50">
            {loading ? 'Submitting...' : isRestricted ? 'Submit Request (Pending Review)' : 'Submit Withdrawal Request'}
          </button>
        </form>
      </div>
    </div>
  );
}

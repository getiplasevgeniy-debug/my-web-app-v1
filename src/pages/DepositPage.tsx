import { useState, useEffect } from 'react';
import { Clock, Copy, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Account, Profile } from '../lib/types';
import { formatCurrency, FIAT_CURRENCIES, CRYPTO_CURRENCIES } from '../lib/utils';

interface DepositPageProps {
  profile: Profile;
}

export default function DepositPage({ profile }: DepositPageProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [currency, setCurrency] = useState('EUR');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('bank_transfer');
  const [loading, setLoading] = useState(false);
  const [fiatSuccess, setFiatSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [amountError, setAmountError] = useState('');

  useEffect(() => {
    supabase.from('accounts').select('*').eq('user_id', profile.id).then(({ data }) => {
      if (data) setAccounts(data);
    });
  }, [profile.id]);

  const isCrypto = CRYPTO_CURRENCIES.includes(currency);
  const cryptoAddresses: Record<string, string> = profile.crypto_deposit_addresses ?? {};
  const walletAddress = cryptoAddresses[currency] ?? '';

  const methods = isCrypto
    ? [{ id: 'crypto_transfer', label: 'Crypto Transfer' }]
    : [
        { id: 'bank_transfer', label: 'Bank Transfer' },
        { id: 'sepa', label: 'SEPA Transfer' },
        { id: 'wire', label: 'Wire Transfer' },
        { id: 'card', label: 'Credit / Debit Card' },
      ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!amount.trim()) { setAmountError('Amount is required.'); return; }
    if (parseFloat(amount) <= 0) { setAmountError('Enter a valid amount.'); return; }
    setAmountError('');
    setLoading(true);

    await supabase.from('transactions').insert({
      user_id: profile.id,
      type: 'deposit',
      method,
      amount: parseFloat(amount),
      currency,
      status: 'pending',
      description: `Deposit via ${method}`,
    });

    setFiatSuccess(true);
    setLoading(false);
    setAmount('');
  }

  function copyAddress() {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const selectedAccount = accounts.find(a => a.currency === currency);

  if (fiatSuccess) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock size={32} className="text-amber-400" />
          </div>
          <h2 className="text-white text-xl font-semibold mb-2">Application Under Review</h2>
          <p className="text-[#6b7280] text-sm mb-6 leading-relaxed">
            Your deposit request has been received and is currently under review by our team. Funds will be credited to your account once verified. This usually takes 1–3 business days.
          </p>
          <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl mb-6 text-left">
            <p className="text-amber-400/70 text-xs uppercase tracking-wider mb-1">Reference</p>
            <p className="text-amber-400 text-sm font-medium">{currency} deposit — {parseFloat('0').toFixed(2) || amount} via {method.replace('_', ' ')}</p>
          </div>
          <button
            onClick={() => setFiatSuccess(false)}
            className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity"
          >
            Make Another Deposit
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {selectedAccount && (
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Current Balance</p>
          <p className="text-white text-3xl font-bold">
            {formatCurrency(selectedAccount.balance, selectedAccount.currency)}
          </p>
        </div>
      )}

      <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 space-y-5">
        <h2 className="text-white font-semibold text-lg">Deposit Funds</h2>

        <div>
          <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Currency</label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[#6b7280] text-xs mb-1.5">Fiat</p>
              <div className="grid grid-cols-2 gap-1.5">
                {FIAT_CURRENCIES.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => { setCurrency(c); setMethod('bank_transfer'); setFiatSuccess(false); }}
                    className={`py-2 rounded-lg text-sm font-medium transition-all ${
                      currency === c
                        ? 'bg-[#C9A84C] text-black'
                        : 'bg-[#0e0f14] text-[#6b7280] hover:text-white border border-[#1e2128]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs mb-1.5">Crypto</p>
              <div className="grid grid-cols-2 gap-1.5">
                {CRYPTO_CURRENCIES.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => { setCurrency(c); setMethod('crypto_transfer'); setFiatSuccess(false); }}
                    className={`py-2 rounded-lg text-sm font-medium transition-all ${
                      currency === c
                        ? 'bg-[#C9A84C] text-black'
                        : 'bg-[#0e0f14] text-[#6b7280] hover:text-white border border-[#1e2128]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Crypto: show wallet address */}
        {isCrypto ? (
          <div className="space-y-4">
            <div className="p-4 bg-[#0e0f14] border border-[#1e2128] rounded-xl">
              <p className="text-[#9ca3af] text-xs uppercase tracking-wider mb-3">
                Send {currency} to this address
              </p>
              {walletAddress ? (
                <>
                  <div className="flex items-center gap-3 p-3 bg-[#09090b] border border-[#1e2128] rounded-xl">
                    <p className="text-white text-sm font-mono break-all flex-1">{walletAddress}</p>
                    <button
                      onClick={copyAddress}
                      className="shrink-0 w-8 h-8 rounded-lg bg-[#1a1b22] border border-[#1e2128] flex items-center justify-center hover:border-[#C9A84C]/50 transition-colors"
                    >
                      {copied ? <CheckCircle size={14} className="text-emerald-400" /> : <Copy size={14} className="text-[#6b7280]" />}
                    </button>
                  </div>
                  <p className="text-[#6b7280] text-xs mt-3 leading-relaxed">
                    Send only {currency} to this address. Sending any other asset may result in permanent loss.
                    Once confirmed on the blockchain, your balance will be updated automatically.
                  </p>
                </>
              ) : (
                <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                  <p className="text-amber-400 text-sm">
                    Wallet address for {currency} has not been configured yet. Please contact support.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Fiat: show deposit form */
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Deposit Method</label>
              <div className="space-y-2">
                {methods.map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm transition-all ${
                      method === m.id
                        ? 'border-[#C9A84C]/50 bg-[#C9A84C]/5 text-white'
                        : 'border-[#1e2128] bg-[#0e0f14] text-[#6b7280] hover:border-[#2e3038]'
                    }`}
                  >
                    <span>{m.label}</span>
                    {method === m.id && <div className="w-2 h-2 rounded-full bg-[#C9A84C]" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Amount</label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={e => { setAmount(e.target.value); setAmountError(''); }}
                  min="0.01"
                  step="any"
                  placeholder="0.00"
                  className={`w-full bg-[#0e0f14] border rounded-xl px-4 py-3 pr-20 text-white text-lg font-semibold placeholder-[#4b5563] focus:outline-none transition-colors ${amountError ? 'border-red-500/60 focus:border-red-500' : 'border-[#1e2128] focus:border-[#C9A84C]/50'}`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#C9A84C] font-semibold text-sm">
                  {currency}
                </span>
              </div>
              {amountError && <p className="text-red-400 text-xs mt-1">{amountError}</p>}
            </div>

            <div className="flex items-start gap-2 p-3 bg-blue-500/5 border border-blue-500/20 rounded-xl">
              <Clock size={14} className="text-blue-400 mt-0.5 shrink-0" />
              <p className="text-blue-400/80 text-xs">
                Deposit requests are reviewed manually. Funds will be credited to your account once verified by our team.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !amount}
              className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Deposit Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

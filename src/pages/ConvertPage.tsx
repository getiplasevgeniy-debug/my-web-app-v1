import { useState, useEffect, useCallback } from 'react';
import { ArrowDownUp, TrendingUp, Clock, CheckCircle, AlertCircle, RefreshCw, ChevronDown, Hourglass } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile, Account, Conversion } from '../lib/types';
import { formatCurrency, formatDate, FIAT_CURRENCIES, CRYPTO_CURRENCIES } from '../lib/utils';
import { usePrices } from '../lib/pricesContext';

interface ConvertPageProps {
  profile: Profile;
}

const COMMISSION_RATE = 0.005;

function formatRate(rate: number, toCurrency: string): string {
  if (CRYPTO_CURRENCIES.includes(toCurrency)) {
    if (rate < 0.00001) return rate.toFixed(10);
    if (rate < 0.001) return rate.toFixed(8);
    return rate.toFixed(8);
  }
  if (rate >= 1000) return rate.toFixed(2);
  if (rate >= 1) return rate.toFixed(4);
  return rate.toFixed(6);
}

function CurrencySelect({
  value,
  onChange,
  exclude,
  accounts,
}: {
  value: string;
  onChange: (v: string) => void;
  exclude?: string;
  accounts: Account[];
}) {
  const [open, setOpen] = useState(false);
  const balanceMap: Record<string, number> = {};
  accounts.forEach(a => { balanceMap[a.currency] = a.balance; });

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-4 py-2.5 bg-[#1a1b22] border border-[#2a2b35] rounded-xl text-white hover:border-[#C9A84C]/40 transition-colors min-w-[110px] justify-between"
      >
        <span className="font-semibold text-sm">{value}</span>
        <ChevronDown size={14} className={`text-[#6b7280] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full mt-1 right-0 bg-[#13141a] border border-[#2a2b35] rounded-xl shadow-2xl z-[100] w-[240px]">
          {FIAT_CURRENCIES.length > 0 && (
            <div className="px-3 pt-2 pb-1">
              <p className="text-[#4b5563] text-[10px] font-semibold uppercase tracking-wider">Fiat</p>
            </div>
          )}
          {FIAT_CURRENCIES.map(c => (
            <button
              key={c}
              type="button"
              disabled={c === exclude}
              onClick={() => { onChange(c); setOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors ${c === exclude ? 'text-[#3b4050] cursor-not-allowed' : c === value ? 'text-[#C9A84C] bg-[#C9A84C]/5' : 'text-white hover:bg-[#1a1b22]'}`}
            >
              <span className="font-medium">{c}</span>
              {balanceMap[c] !== undefined && <span className="text-[#6b7280] text-xs">{formatCurrency(balanceMap[c], c)}</span>}
            </button>
          ))}
          <div className="px-3 pt-2 pb-1 border-t border-[#1e2128] mt-1">
            <p className="text-[#4b5563] text-[10px] font-semibold uppercase tracking-wider">Crypto</p>
          </div>
          {CRYPTO_CURRENCIES.map(c => (
            <button
              key={c}
              type="button"
              disabled={c === exclude}
              onClick={() => { onChange(c); setOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors ${c === exclude ? 'text-[#3b4050] cursor-not-allowed' : c === value ? 'text-[#C9A84C] bg-[#C9A84C]/5' : 'text-white hover:bg-[#1a1b22]'}`}
            >
              <span className="font-medium">{c}</span>
              {balanceMap[c] !== undefined && <span className="text-[#6b7280] text-xs">{formatCurrency(balanceMap[c], c)}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ConvertPage({ profile }: ConvertPageProps) {
  const { cryptoPrices, fiatRates, lastUpdated } = usePrices();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [history, setHistory] = useState<Conversion[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  const [fromCurrency, setFromCurrency] = useState('EUR');
  const [toCurrency, setToCurrency] = useState('USD');
  const [fromAmount, setFromAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAccounts();
    loadHistory();
  }, []);

  async function loadAccounts() {
    setLoadingAccounts(true);
    const { data } = await supabase.from('accounts').select('*').eq('user_id', profile.id);
    if (data) setAccounts(data);
    setLoadingAccounts(false);
  }

  async function loadHistory() {
    const { data } = await supabase
      .from('conversions')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(20);
    if (data) setHistory(data);
  }

  function getUsdPrice(currency: string): number {
    if (CRYPTO_CURRENCIES.includes(currency)) {
      const found = cryptoPrices.find(p => p.symbol === currency);
      return found?.price ?? 1;
    }
    if (currency === 'USD') return 1;
    const pair = fiatRates.find(r => r.pair === `${currency}/USD`);
    return pair ? pair.rate : 1;
  }

  function computeRate(from: string, to: string): number {
    const fromUsd = getUsdPrice(from);
    const toUsd = getUsdPrice(to);
    if (toUsd === 0) return 0;
    return fromUsd / toUsd;
  }

  const rate = computeRate(fromCurrency, toCurrency);
  const parsedFrom = parseFloat(fromAmount) || 0;
  const feeAmount = parsedFrom * COMMISSION_RATE;
  const netFrom = parsedFrom - feeAmount;
  const toAmount = netFrom * rate;

  const fromAccount = accounts.find(a => a.currency === fromCurrency);
  const toAccount = accounts.find(a => a.currency === toCurrency);
  const fromBalance = fromAccount?.balance ?? 0;
  const insufficientBalance = parsedFrom > 0 && parsedFrom > fromBalance;

  function swapCurrencies() {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setFromAmount('');
    setError('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!parsedFrom || parsedFrom <= 0) {
      setError('Enter a valid amount.');
      return;
    }
    if (fromCurrency === toCurrency) {
      setError('Source and target currencies must be different.');
      return;
    }
    if (!fromAccount) {
      setError(`You don't have a ${fromCurrency} account.`);
      return;
    }
    if (!toAccount) {
      setError(`You don't have a ${toCurrency} account.`);
      return;
    }
    if (parsedFrom > fromBalance) {
      setError('Insufficient balance.');
      return;
    }

    setSubmitting(true);

    const involvesXdusdt = fromCurrency === 'XDUSDT' || toCurrency === 'XDUSDT';

    if (involvesXdusdt) {
      const { error: convError } = await supabase.from('conversions').insert({
        user_id: profile.id,
        from_currency: fromCurrency,
        to_currency: toCurrency,
        from_amount: parsedFrom,
        to_amount: toAmount,
        rate,
        fee_amount: feeAmount,
        status: 'pending',
      });

      if (convError) {
        setError('Failed to submit conversion request. Please try again.');
        setSubmitting(false);
        return;
      }

      await loadHistory();
      setPendingApproval(true);
      setFromAmount('');
      setSubmitting(false);
      setTimeout(() => setPendingApproval(false), 6000);
      return;
    }

    const newFromBalance = fromBalance - parsedFrom;
    const newToBalance = (toAccount.balance ?? 0) + toAmount;

    const [debit, credit] = await Promise.all([
      supabase.from('accounts').update({ balance: newFromBalance }).eq('id', fromAccount.id),
      supabase.from('accounts').update({ balance: newToBalance }).eq('id', toAccount.id),
    ]);

    if (debit.error || credit.error) {
      setError('Conversion failed. Please try again.');
      setSubmitting(false);
      return;
    }

    await supabase.from('conversions').insert({
      user_id: profile.id,
      from_currency: fromCurrency,
      to_currency: toCurrency,
      from_amount: parsedFrom,
      to_amount: toAmount,
      rate,
      fee_amount: feeAmount,
      status: 'completed',
    });

    await loadAccounts();
    await loadHistory();
    setSuccess(true);
    setFromAmount('');
    setSubmitting(false);
    setTimeout(() => setSuccess(false), 4000);
  }

  const conversionType = useCallback(() => {
    const fromIsFiat = FIAT_CURRENCIES.includes(fromCurrency);
    const toIsFiat = FIAT_CURRENCIES.includes(toCurrency);
    if (fromIsFiat && toIsFiat) return 'Fiat → Fiat';
    if (!fromIsFiat && !toIsFiat) return 'Crypto → Crypto';
    if (fromIsFiat && !toIsFiat) return 'Fiat → Crypto';
    return 'Crypto → Fiat';
  }, [fromCurrency, toCurrency]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Currency Conversion</h1>
        <p className="text-[#6b7280] text-sm mt-1">Instantly exchange between fiat and crypto at live market rates</p>
      </div>

      <div className="bg-[#0e0f14] border border-[#1e2128] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-[#9ca3af]">{conversionType()}</span>
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-xs text-[#4b5563] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Binance live rates
            </span>
            {lastUpdated && (
              <span className="text-[10px] text-[#374151]">
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs text-[#6b7280] font-medium uppercase tracking-wider">You send</label>
            <div className="flex gap-3 items-stretch">
              <div className="flex-1 relative">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={fromAmount}
                  onChange={e => { setFromAmount(e.target.value); setError(''); setSuccess(false); }}
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-[#13141a] border border-[#2a2b35] rounded-xl text-white text-lg font-semibold placeholder-[#374151] focus:outline-none focus:border-[#C9A84C]/60 transition-colors"
                />
                {fromAccount && (
                  <button
                    type="button"
                    onClick={() => setFromAmount(String(fromBalance))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-[#C9A84C] hover:text-[#C9A84C]/80 uppercase tracking-wide"
                  >
                    Max
                  </button>
                )}
              </div>
              <CurrencySelect
                value={fromCurrency}
                onChange={v => { setFromCurrency(v); setFromAmount(''); setError(''); }}
                exclude={toCurrency}
                accounts={accounts}
              />
            </div>
            {fromAccount && (
              <p className="text-xs text-[#4b5563]">
                Available: <span className="text-[#6b7280]">{formatCurrency(fromBalance, fromCurrency)}</span>
              </p>
            )}
            {!fromAccount && !loadingAccounts && (
              <p className="text-xs text-amber-500">No {fromCurrency} account found.</p>
            )}
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={swapCurrencies}
              className="w-10 h-10 rounded-full bg-[#1a1b22] border border-[#2a2b35] flex items-center justify-center text-[#6b7280] hover:text-[#C9A84C] hover:border-[#C9A84C]/40 transition-all hover:rotate-180 duration-300"
            >
              <ArrowDownUp size={16} />
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-[#6b7280] font-medium uppercase tracking-wider">You receive</label>
            <div className="flex gap-3 items-stretch">
              <div className="flex-1">
                <input
                  readOnly
                  value={toAmount > 0 ? (CRYPTO_CURRENCIES.includes(toCurrency) ? toAmount.toFixed(8) : toAmount.toFixed(2)) : ''}
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-[#0d0e13] border border-[#1e2128] rounded-xl text-[#C9A84C] text-lg font-semibold placeholder-[#374151] focus:outline-none cursor-default"
                />
              </div>
              <CurrencySelect
                value={toCurrency}
                onChange={v => { setToCurrency(v); setError(''); }}
                exclude={fromCurrency}
                accounts={accounts}
              />
            </div>
            {!toAccount && !loadingAccounts && (
              <p className="text-xs text-amber-500">No {toCurrency} account found.</p>
            )}
          </div>

          {parsedFrom > 0 && (
            <div className="bg-[#13141a] border border-[#1e2128] rounded-xl px-4 py-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#6b7280]">Exchange rate</span>
                <span className="text-white font-medium">
                  1 {fromCurrency} = {formatRate(rate, toCurrency)} {toCurrency}
                </span>
              </div>
              {CRYPTO_CURRENCIES.includes(fromCurrency) && !['USDT','USDC','XDUSDT'].includes(fromCurrency) && (
                <div className="flex justify-between text-xs">
                  <span className="text-[#6b7280]">Market price</span>
                  <span className="text-[#9ca3af] font-medium">
                    1 {fromCurrency} = ${getUsdPrice(fromCurrency).toLocaleString('en-US', { maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              {CRYPTO_CURRENCIES.includes(toCurrency) && !['USDT','USDC','XDUSDT'].includes(toCurrency) && (
                <div className="flex justify-between text-xs">
                  <span className="text-[#6b7280]">Market price</span>
                  <span className="text-[#9ca3af] font-medium">
                    1 {toCurrency} = ${getUsdPrice(toCurrency).toLocaleString('en-US', { maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-xs">
                <span className="text-[#6b7280]">Commission (0.5%)</span>
                <span className="text-amber-400 font-medium">
                  −{CRYPTO_CURRENCIES.includes(fromCurrency) ? feeAmount.toFixed(8) : feeAmount.toFixed(2)} {fromCurrency}
                </span>
              </div>
              <div className="flex justify-between text-xs pt-1 border-t border-[#1e2128]">
                <span className="text-[#6b7280]">You will receive</span>
                <span className="text-emerald-400 font-semibold">
                  {CRYPTO_CURRENCIES.includes(toCurrency) ? toAmount.toFixed(8) : toAmount.toFixed(2)} {toCurrency}
                </span>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl">
              <AlertCircle size={15} className="text-red-400 shrink-0" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 px-4 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <CheckCircle size={15} className="text-emerald-400 shrink-0" />
              <p className="text-emerald-400 text-sm">Conversion completed successfully!</p>
            </div>
          )}

          {pendingApproval && (
            <div className="flex items-center gap-2 px-4 py-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <Hourglass size={15} className="text-amber-400 shrink-0" />
              <p className="text-amber-400 text-sm">Conversion request submitted. It will be processed after admin approval.</p>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !parsedFrom || parsedFrom <= 0 || insufficientBalance || fromCurrency === toCurrency || !fromAccount || !toAccount}
            className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                Converting...
              </>
            ) : insufficientBalance ? (
              'Insufficient Balance'
            ) : (fromCurrency === 'XDUSDT' || toCurrency === 'XDUSDT') ? (
              'Submit for Approval'
            ) : (
              'Convert Now'
            )}
          </button>
        </form>
      </div>

      {history.length > 0 && (
        <div className="bg-[#0e0f14] border border-[#1e2128] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#1e2128] flex items-center gap-2">
            <Clock size={15} className="text-[#6b7280]" />
            <h2 className="text-sm font-semibold text-white">Conversion History</h2>
          </div>
          <div className="divide-y divide-[#1e2128]">
            {history.map(conv => (
              <div key={conv.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#C9A84C]/10 flex items-center justify-center shrink-0">
                    <TrendingUp size={14} className="text-[#C9A84C]" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">
                      {conv.from_currency} → {conv.to_currency}
                    </p>
                    <p className="text-[#4b5563] text-xs">{formatDate(conv.created_at)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white text-sm font-medium">
                    −{formatCurrency(conv.from_amount, conv.from_currency)}
                  </p>
                  <p className="text-emerald-400 text-xs font-medium">
                    +{formatCurrency(conv.to_amount, conv.to_currency)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {history.length === 0 && !loadingAccounts && (
        <div className="bg-[#0e0f14] border border-[#1e2128] rounded-2xl px-5 py-10 text-center">
          <TrendingUp size={32} className="text-[#2a2b35] mx-auto mb-3" />
          <p className="text-[#6b7280] text-sm">No conversions yet</p>
          <p className="text-[#4b5563] text-xs mt-1">Your conversion history will appear here</p>
        </div>
      )}
    </div>
  );
}

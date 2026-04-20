import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, ArrowLeftRight, Clock, CheckCircle, ChevronRight, Bell, AlertTriangle, Package, ShieldOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Account, Card, Transaction, Profile, PhysicalCardOrder } from '../lib/types';
import { formatCurrency, formatDate, CURRENCY_SYMBOLS } from '../lib/utils';
import BankCard from '../components/card/BankCard';
import PhysicalCardModal from '../components/card/PhysicalCardModal';
import TransactionModal from '../components/ui/TransactionModal';
import { useLanguage } from '../lib/i18n';
import { usePrices } from '../lib/pricesContext';
import { useDisplayCurrency } from '../lib/displayCurrencyContext';

const FIAT_FLAGS: Record<string, string> = {
  EUR: 'eu',
  USD: 'us',
  GBP: 'gb',
  CHF: 'ch',
};

const CRYPTO_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  BTC: { bg: '#F7931A', text: '#fff', label: '₿' },
  ETH: { bg: '#627EEA', text: '#fff', label: 'Ξ' },
  USDT: { bg: '#26A17B', text: '#fff', label: '₮' },
  USDC: { bg: '#2775CA', text: '#fff', label: '$' },
};

function EthDiamond() {
  return (
    <svg viewBox="0 0 256 417" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4">
      <polygon fill="rgba(255,255,255,0.9)" points="127.9611,0 125.1661,9.5 125.1661,285.168 127.9611,287.958 255.9231,212.32"/>
      <polygon fill="rgba(255,255,255,0.6)" points="127.962,0 0,212.32 127.962,287.959 127.962,154.158"/>
      <polygon fill="rgba(255,255,255,0.9)" points="127.9611,312.1866 126.3861,314.1066 126.3861,412.3056 127.9611,416.9066 255.9991,236.5866"/>
      <polygon fill="rgba(255,255,255,0.6)" points="127.962,416.9052 127.962,312.1852 0,236.5852"/>
      <polygon fill="rgba(255,255,255,0.5)" points="127.9611,287.9591 255.9211,212.3211 127.9611,154.1591"/>
      <polygon fill="rgba(255,255,255,0.3)" points="0.0009,212.3211 127.9609,287.9591 127.9609,154.1591"/>
    </svg>
  );
}

function CryptoIcon({ symbol }: { symbol: string }) {
  const cfg = CRYPTO_COLORS[symbol];
  if (!cfg) return <span className="text-[#C9A84C] text-xs font-bold">{symbol.slice(0, 2)}</span>;
  return (
    <div className="w-full h-full flex items-center justify-center rounded-full" style={{ backgroundColor: cfg.bg }}>
      {symbol === 'ETH' ? (
        <EthDiamond />
      ) : (
        <span className="text-sm font-bold leading-none" style={{ color: cfg.text }}>{cfg.label}</span>
      )}
    </div>
  );
}

interface DashboardPageProps {
  profile: Profile;
  navigate: (page: any) => void;
}

export default function DashboardPage({ profile, navigate }: DashboardPageProps) {
  const { t } = useLanguage();
  const { convertAmountToDisplay } = usePrices();
  const { displayCurrency } = useDisplayCurrency();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [card, setCard] = useState<Card | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'fiat' | 'crypto'>('fiat');
  const [showCardModal, setShowCardModal] = useState(false);
  const [physicalCardOrder, setPhysicalCardOrder] = useState<PhysicalCardOrder | null>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const isPending = profile.account_status === 'pending';
  const isActive = profile.account_status === 'active';
  const needsKyc = isActive && profile.verification_status !== 'approved';

  useEffect(() => {
    async function load() {
      const [accRes, cardRes, txRes, pcRes] = await Promise.all([
        supabase.from('accounts').select('*').eq('user_id', profile.id),
        supabase.from('cards').select('*').eq('user_id', profile.id).maybeSingle(),
        supabase.from('transactions').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(10),
        supabase.from('physical_card_orders').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      ]);
      if (accRes.data) setAccounts(accRes.data);
      if (cardRes.data) setCard(cardRes.data);
      if (txRes.data) setTransactions(txRes.data);
      if (pcRes.data) setPhysicalCardOrder(pcRes.data);
      setLoading(false);
    }
    load();
  }, [profile.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isSuspended = profile.account_status === 'suspended';

  /* ── SUSPENDED ─────────────────────────────────────────────── */
  if (isSuspended) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-[#111215] border border-red-500/20 rounded-2xl p-10 text-center">
          <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle size={36} className="text-red-400" />
          </div>
          <h2 className="text-white text-2xl font-bold mb-3">Account Suspended</h2>
          <p className="text-[#6b7280] text-sm leading-relaxed max-w-sm mx-auto">
            Your account has been suspended. Please contact support for assistance.
          </p>
        </div>
      </div>
    );
  }

  /* ── LOCKED: Pending admin approval ─────────────────────────── */
  if (isPending) {
    return (
      <div className="max-w-lg mx-auto space-y-4">
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-10 text-center">
          <div className="w-20 h-20 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock size={36} className="text-amber-400" />
          </div>
          <h2 className="text-white text-2xl font-bold mb-3">{t('dashboard.pendingTitle')}</h2>
          <p className="text-[#6b7280] text-sm leading-relaxed max-w-sm mx-auto">
            {t('dashboard.pendingDesc')}
          </p>
          <div className="mt-8 p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
            <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Account</p>
            <p className="text-white text-sm font-medium">{profile.first_name} {profile.last_name}</p>
            <p className="text-[#6b7280] text-xs mt-0.5">{profile.email}</p>
          </div>
        </div>
        <div className="bg-gradient-to-r from-[#C9A84C]/10 to-[#8B6914]/5 border border-[#C9A84C]/30 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <Bell size={16} className="text-[#C9A84C] shrink-0 mt-0.5" />
            <p className="text-[#C9A84C] text-sm">
              While your account is being reviewed, you can already <strong>deposit funds</strong> to have them ready once activated.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const fiatAccounts = accounts.filter(a => a.type === 'fiat');
  const cryptoAccounts = accounts.filter(a => a.type === 'crypto');
  const displayAccounts = activeTab === 'fiat' ? fiatAccounts : cryptoAccounts;

  const totalFiatInDisplay = fiatAccounts.reduce((sum, a) =>
    sum + convertAmountToDisplay(a.balance, a.currency, displayCurrency), 0);

  const totalCryptoInDisplay = cryptoAccounts.reduce((sum, a) =>
    sum + convertAmountToDisplay(a.balance, a.currency, displayCurrency), 0);

  const isCardBlocked = card?.is_blocked ?? false;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-white text-2xl font-bold">
            {t('dashboard.welcome')}{profile.first_name ? `, ${profile.first_name}` : ''}
          </h2>
          <p className="text-[#6b7280] text-sm mt-1">{t('dashboard.overview')}</p>
        </div>
        {profile.verification_status === 'approved' && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-medium">
            <CheckCircle size={13} />
            {t('common.approved')}
          </div>
        )}
      </div>

      {/* Total Balance Widget */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#111215] to-[#0e0f14] border border-[#1e2128] rounded-2xl p-5">
          <div className="absolute top-0 right-0 w-24 h-24 opacity-5"
            style={{ background: 'radial-gradient(circle, #C9A84C, transparent)', transform: 'translate(30%, -30%)' }} />
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Fiat Balance</p>
          <p className="text-white text-2xl font-bold">{formatCurrency(totalFiatInDisplay, displayCurrency)}</p>
          <p className="text-[#4b5563] text-xs mt-1">{displayCurrency} equivalent across all fiat accounts</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-[#111215] to-[#0e0f14] border border-[#1e2128] rounded-2xl p-5">
          <div className="absolute top-0 right-0 w-24 h-24 opacity-5"
            style={{ background: 'radial-gradient(circle, #3b82f6, transparent)', transform: 'translate(30%, -30%)' }} />
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Crypto Balance</p>
          <p className="text-white text-2xl font-bold">{formatCurrency(totalCryptoInDisplay, displayCurrency)}</p>
          <p className="text-[#4b5563] text-xs mt-1">{displayCurrency} equivalent across all crypto accounts</p>
        </div>
      </div>

      {/* KYC Notification Banner */}
      {needsKyc && (
        <div className="relative overflow-hidden bg-gradient-to-r from-[#C9A84C]/10 to-[#8B6914]/5 border border-[#C9A84C]/30 rounded-2xl p-5">
          <div className="absolute top-0 right-0 w-32 h-32 opacity-5"
            style={{ background: 'radial-gradient(circle, #C9A84C, transparent)', transform: 'translate(30%, -30%)' }} />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#C9A84C]/20 flex items-center justify-center shrink-0">
                <Bell size={16} className="text-[#C9A84C]" />
              </div>
              <p className="text-white text-sm leading-relaxed">{t('dashboard.verifyBanner')}</p>
            </div>
            <button
              onClick={() => navigate('verification')}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity shrink-0"
            >
              {t('dashboard.startVerification')}
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Verification pending banner */}
      {isActive && profile.verification_status === 'pending' && (
        <div className="flex items-center gap-3 p-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl">
          <Clock size={16} className="text-amber-400 shrink-0" />
          <p className="text-amber-400 text-sm">{t('verification.pendingDesc')}</p>
        </div>
      )}
      {/* Verification rejected banner */}
      {isActive && profile.verification_status === 'rejected' && (
        <div className="flex items-center gap-3 p-4 bg-red-500/5 border border-red-500/20 rounded-2xl">
          <ShieldOff size={16} className="text-red-400 shrink-0" />
          <p className="text-red-400 text-sm">Your verification was rejected. Please re-submit your documents to unlock all features.</p>
        </div>
      )}

      {/* Card blocked notification */}
      {isCardBlocked && (
        <div className="relative overflow-hidden bg-red-500/5 border border-red-500/20 rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
              <AlertTriangle size={16} className="text-red-400" />
            </div>
            <div>
              <p className="text-red-400 font-semibold text-sm">Your card has been blocked</p>
              {card?.block_reason && (
                <p className="text-red-400/70 text-sm mt-1 leading-relaxed">
                  Reason: {card.block_reason}
                </p>
              )}
              <p className="text-[#6b7280] text-xs mt-2">
                Please contact support if you believe this is a mistake.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card */}
        <div className="space-y-4">
          {card ? (
            <BankCard card={card} profile={profile} accounts={accounts} />
          ) : (
            <div className="bg-[#111215] border border-[#1e2128] rounded-2xl h-48 flex items-center justify-center">
              <p className="text-[#6b7280] text-sm">No card issued</p>
            </div>
          )}

          {/* Quick actions */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: TrendingUp, label: t('nav.deposit'), page: 'deposit', color: 'text-emerald-400' },
              { icon: TrendingDown, label: t('nav.withdraw'), page: 'withdraw', color: 'text-red-400' },
              { icon: ArrowLeftRight, label: t('nav.transfer'), page: 'transfer', color: 'text-blue-400' },
            ].map(({ icon: Icon, label, page, color }) => (
              <button
                key={page}
                onClick={() => navigate(page)}
                className="bg-[#111215] border border-[#1e2128] rounded-xl p-4 flex flex-col items-center gap-2 hover:border-[#C9A84C]/30 hover:bg-[#1a1b22] transition-all group"
              >
                <div className={`${color} group-hover:scale-110 transition-transform`}>
                  <Icon size={20} />
                </div>
                <span className="text-[#9ca3af] text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>

          {/* Physical card order button */}
          <button
            onClick={() => setShowCardModal(true)}
            className="w-full flex items-center justify-between px-4 py-3.5 bg-[#111215] border border-[#1e2128] rounded-xl hover:border-[#C9A84C]/30 hover:bg-[#1a1b22] transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C9A84C]/20 to-[#8B6914]/10 flex items-center justify-center">
                <Package size={14} className="text-[#C9A84C]" />
              </div>
              <div className="text-left">
                <p className="text-white text-sm font-medium">Order Physical Card</p>
                <p className="text-[#6b7280] text-xs">
                  {physicalCardOrder
                    ? `Status: ${physicalCardOrder.status.charAt(0).toUpperCase() + physicalCardOrder.status.slice(1)}`
                    : '50 USDT · Delivered in 14 days'
                  }
                </p>
              </div>
            </div>
            <ChevronRight size={16} className="text-[#4b5563] group-hover:text-[#C9A84C] transition-colors" />
          </button>
        </div>

        {/* Account balances */}
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">{t('dashboard.accounts')}</h3>
            <div className="flex gap-1 p-1 bg-[#0e0f14] rounded-lg">
              {(['fiat', 'crypto'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    activeTab === tab ? 'bg-[#C9A84C] text-black' : 'text-[#6b7280] hover:text-white'
                  }`}
                >
                  {tab === 'fiat' ? t('dashboard.fiat') : t('dashboard.crypto')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {displayAccounts.map(account => (
              <div key={account.id} className="flex items-center justify-between p-3 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#1a1b22] border border-[#1e2128] flex items-center justify-center overflow-hidden">
                    {account.type === 'fiat' && FIAT_FLAGS[account.currency] ? (
                      <img
                        src={`https://flagcdn.com/w40/${FIAT_FLAGS[account.currency]}.png`}
                        alt={account.currency}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : account.type === 'crypto' ? (
                      <CryptoIcon symbol={account.currency} />
                    ) : (
                      <span className="text-[#C9A84C] text-xs font-bold">{account.currency.slice(0, 2)}</span>
                    )}
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{account.currency}</p>
                    <p className="text-[#6b7280] text-xs">{account.type === 'fiat' ? t('dashboard.fiat') : t('dashboard.crypto')}</p>
                  </div>
                </div>
                <p className="text-white text-sm font-semibold">
                  {formatCurrency(account.balance, account.currency)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
        <h3 className="text-white font-semibold mb-4">{t('dashboard.recentTx')}</h3>
        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#6b7280] text-sm">{t('dashboard.noTx')}</p>
            <p className="text-[#4b5563] text-xs mt-1">{t('dashboard.noTxSub')}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map(tx => {
              const isIn = tx.type === 'deposit';
              const isPend = tx.status === 'pending';
              const typeIcon = tx.type === 'transfer' ? (
                <ArrowLeftRight size={16} className="text-blue-400" />
              ) : isIn ? (
                <TrendingUp size={16} className="text-emerald-400" />
              ) : (
                <TrendingDown size={16} className="text-red-400" />
              );
              const typeBg = tx.type === 'transfer' ? 'bg-blue-500/10' : isIn ? 'bg-emerald-500/10' : 'bg-red-500/10';
              return (
                <button key={tx.id} onClick={() => setSelectedTx(tx)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-[#0e0f14] transition-colors text-left group">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center ${typeBg}`}>
                      {typeIcon}
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium capitalize">
                        {tx.type} <span className="text-[#6b7280] text-xs font-normal">via {tx.method?.replace(/_/g, ' ')}</span>
                      </p>
                      <p className="text-[#6b7280] text-xs">{formatDate(tx.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${tx.type === 'transfer' ? 'text-blue-400' : isIn ? 'text-emerald-400' : 'text-red-400'}`}>
                        {tx.type !== 'transfer' && (isIn ? '+' : '-')}{formatCurrency(tx.amount, tx.currency)}
                      </p>
                      <p className={`text-xs ${isPend ? 'text-amber-400' : tx.status === 'completed' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {tx.status}
                      </p>
                    </div>
                    <ChevronRight size={14} className="text-[#4b5563] group-hover:text-[#C9A84C] transition-colors shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {showCardModal && (
        <PhysicalCardModal
          profile={profile}
          existingOrder={physicalCardOrder}
          onClose={() => setShowCardModal(false)}
        />
      )}

      {selectedTx && (
        <TransactionModal tx={selectedTx} onClose={() => setSelectedTx(null)} />
      )}
    </div>
  );
}

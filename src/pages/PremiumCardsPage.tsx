import { useState, useEffect, useMemo } from 'react';
import { CheckCircle, Star, Zap, Shield, Crown, Copy, Check, Clock, CreditCard, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile, PremiumCardOrder, UserCardPricing } from '../lib/types';
import { useLanguage } from '../lib/i18n';

interface PremiumCardsPageProps {
  profile: Profile;
}

const CRYPTO_CURRENCIES_LIST = ['USDT', 'BTC', 'ETH', 'USDC'];

export default function PremiumCardsPage({ profile }: PremiumCardsPageProps) {
  const { t } = useLanguage();
  const [existingOrder, setExistingOrder] = useState<PremiumCardOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [pricingOverrides, setPricingOverrides] = useState<UserCardPricing[]>([]);
  const [selectedTier, setSelectedTier] = useState<null | {
    id: 'silver' | 'gold' | 'platinum' | 'black';
    nameKey: string;
    displayName: string | null;
    price: number;
    iconBg: string;
    accent: string;
    cardBg: string;
    popular?: boolean;
    features: string[];
  }>(null);
  const [selectedCrypto, setSelectedCrypto] = useState('USDT');
  const [paymentAddresses, setPaymentAddresses] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const TIERS = useMemo(() => [
    {
      id: 'silver' as const,
      nameKey: 'premium.silver',
      price: 150,
      icon: <Star size={24} className="text-gray-300" />,
      iconBg: 'from-gray-400 to-gray-600',
      accent: '#9ca3af',
      cardBg: 'from-gray-700 via-gray-800 to-gray-900',
      features: [
        t('premium.silverVisaCard'),
        t('premium.silverDailyLimit'),
        t('premium.silverAtm'),
        t('premium.silverSupport'),
        t('premium.silverCashback'),
      ],
    },
    {
      id: 'gold' as const,
      nameKey: 'premium.gold',
      price: 250,
      icon: <Star size={24} className="text-[#C9A84C]" />,
      iconBg: 'from-[#C9A84C] to-[#8B6914]',
      accent: '#C9A84C',
      cardBg: 'from-[#1a1a2e] via-[#C9A84C]/20 to-[#0f3460]',
      popular: true,
      features: [
        t('premium.goldPremiumVisa'),
        t('premium.goldDailyLimit'),
        t('premium.goldAtm'),
        t('premium.goldSupport'),
        t('premium.goldCashback'),
        t('premium.goldLounge'),
      ],
    },
    {
      id: 'platinum' as const,
      nameKey: 'premium.platinum',
      price: 500,
      icon: <Shield size={24} className="text-blue-300" />,
      iconBg: 'from-blue-400 to-blue-700',
      accent: '#93c5fd',
      cardBg: 'from-blue-950 via-blue-900 to-slate-900',
      features: [
        t('premium.platinumMetalVisa'),
        t('premium.platinumDailyLimit'),
        t('premium.platinumAtm'),
        t('premium.platinumManager'),
        t('premium.platinumCashback'),
        t('premium.platinumLounge'),
        t('premium.platinumTravel'),
      ],
    },
    {
      id: 'black' as const,
      nameKey: 'premium.black',
      price: 750,
      icon: <Crown size={24} className="text-[#C9A84C]" />,
      iconBg: 'from-black to-zinc-800',
      accent: '#C9A84C',
      cardBg: 'from-black via-zinc-900 to-black',
      features: [
        t('premium.blackExclusiveVisa'),
        t('premium.blackDailyLimit'),
        t('premium.blackAtm'),
        t('premium.blackConcierge'),
        t('premium.blackCashback'),
        t('premium.blackLounge'),
        t('premium.blackTravel'),
        t('premium.blackSwift'),
        t('premium.blackBanker'),
      ],
    },
  ], [t]);

  const EFFECTIVE_TIERS = useMemo(() => TIERS.map(tier => {
    const override = pricingOverrides.find(o => o.tier === tier.id);
    return {
      ...tier,
      price: override ? override.price : tier.price,
      displayName: override?.plan_name || null,
      features: override && override.features.length > 0 ? override.features : tier.features,
      popular: override ? override.is_popular : tier.popular,
    };
  }), [TIERS, pricingOverrides]);

  function getTierName(tier: typeof EFFECTIVE_TIERS[0]): string {
    return tier.displayName ?? t(tier.nameKey);
  }

  useEffect(() => {
    async function load() {
      const [orderRes, settingsRes, pricingRes] = await Promise.all([
        supabase.from('premium_card_orders').select('*').eq('user_id', profile.id)
          .order('created_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('app_settings').select('key,value').in('key', ['usdt_payment_address', 'btc_payment_address', 'eth_payment_address', 'usdc_payment_address']),
        supabase.from('user_card_pricing').select('*').eq('user_id', profile.id),
      ]);
      if (orderRes.data) setExistingOrder(orderRes.data);
      if (settingsRes.data) {
        const map: Record<string, string> = {};
        settingsRes.data.forEach(s => {
          const crypto = s.key.replace('_payment_address', '').toUpperCase();
          map[crypto] = s.value;
        });
        setPaymentAddresses(map);
      }
      if (pricingRes.data) setPricingOverrides(pricingRes.data as UserCardPricing[]);
      setLoading(false);
    }
    load();
  }, [profile.id]);

  async function placeOrder() {
    if (!selectedTier) return;
    const tier = selectedTier;
    const { data } = await supabase.from('premium_card_orders').insert({
      user_id: profile.id,
      tier: tier.id,
      payment_currency: selectedCrypto,
      payment_amount: tier.price,
    }).select().maybeSingle();
    if (data) setExistingOrder(data);
    setSelectedTier(null);
  }

  function copyAddress() {
    const addr = paymentAddresses[selectedCrypto] ?? '';
    navigator.clipboard.writeText(addr).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (existingOrder) {
    const tier = EFFECTIVE_TIERS.find(t => t.id === existingOrder.tier);
    const statusMap = {
      pending: { label: t('premium.pendingReview'), color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', icon: <Clock size={16} className="text-amber-400" /> },
      approved: { label: t('premium.approved'), color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: <CheckCircle size={16} className="text-emerald-400" /> },
      active: { label: t('premium.active'), color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: <Zap size={16} className="text-emerald-400" /> },
      rejected: { label: t('premium.rejected'), color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: null },
    };
    const st = statusMap[existingOrder.status];

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h2 className="text-white text-2xl font-bold">{t('premium.title')}</h2>
          <p className="text-[#6b7280] text-sm mt-1">{t('premium.cardStatus')}</p>
        </div>

        <div className={`relative overflow-hidden rounded-2xl aspect-video max-w-sm`}>
          <div className={`absolute inset-0 bg-gradient-to-br ${tier?.cardBg ?? 'from-gray-900 to-black'}`} />
          <div className="relative h-full p-6 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${tier?.iconBg ?? ''} flex items-center justify-center`}>
                  <span className="text-white font-black text-xs">C</span>
                </div>
                <span className="text-white/80 text-xs font-semibold tracking-widest">CHAIN NORD {tier ? getTierName(tier).toUpperCase() : ''}</span>
              </div>
            </div>
            <div>
              <p className="text-white/60 text-xs uppercase tracking-widest mb-1">{t('premium.cardholder')}</p>
              <p className="text-white font-medium text-sm">{profile.first_name} {profile.last_name}</p>
              <p className="text-white/40 text-xs mt-1">**** **** **** ****</p>
            </div>
          </div>
        </div>

        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-semibold text-lg">{tier ? getTierName(tier) : ''} {t('premium.card')}</p>
              <p className="text-[#6b7280] text-xs">{new Date(existingOrder.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${st.color}`}>
              {st.icon} {st.label}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#0e0f14] rounded-xl p-4 border border-[#1e2128]">
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">{t('premium.feePaid')}</p>
              <p className="text-white font-semibold">{existingOrder.payment_amount} {existingOrder.payment_currency}</p>
            </div>
            <div className="bg-[#0e0f14] rounded-xl p-4 border border-[#1e2128]">
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">{t('premium.tier')}</p>
              <p className="text-white font-semibold">{tier ? getTierName(tier) : ''}</p>
            </div>
          </div>
          {existingOrder.status === 'rejected' && (
            <button onClick={() => setExistingOrder(null)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity">
              {t('premium.applyNew')}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (selectedTier) {
    const address = paymentAddresses[selectedCrypto] ?? 'Address not configured';
    return (
      <div className="max-w-lg mx-auto space-y-6">
        <div>
          <button onClick={() => setSelectedTier(null)} className="text-[#6b7280] hover:text-white text-sm flex items-center gap-1 mb-4 transition-colors">
            ← {t('premium.backToTiers')}
          </button>
          <h2 className="text-white text-2xl font-bold">{t('premium.completePayment')}</h2>
          <p className="text-[#6b7280] text-sm mt-1">{t('premium.payToActivate')} {selectedTier.displayName ?? t(selectedTier.nameKey)} {t('premium.card')}</p>
        </div>

        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
            <span className="text-[#6b7280] text-sm">{t('premium.cardTier')}</span>
            <span className="text-white font-semibold">{selectedTier.displayName ?? t(selectedTier.nameKey)}</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
            <span className="text-[#6b7280] text-sm">{t('premium.oneTimeFee')}</span>
            <span className="text-[#C9A84C] font-bold text-lg">${selectedTier.price}</span>
          </div>

          <div>
            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-3">{t('premium.selectCurrency')}</label>
            <div className="grid grid-cols-4 gap-2">
              {CRYPTO_CURRENCIES_LIST.map(c => (
                <button key={c} onClick={() => setSelectedCrypto(c)}
                  className={`py-2 rounded-xl border text-xs font-semibold transition-all ${selectedCrypto === c ? 'border-[#C9A84C]/50 bg-[#C9A84C]/10 text-[#C9A84C]' : 'border-[#1e2128] text-[#6b7280] hover:border-[#2e3038] hover:text-white'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-[#0e0f14] border border-[#1e2128] rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[#6b7280] text-xs uppercase tracking-wider">{t('premium.send')}</span>
              <span className="text-[#C9A84C] font-bold">${selectedTier.price} {t('premium.equivalentIn')} {selectedCrypto}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#6b7280] text-xs uppercase tracking-wider">{t('premium.network')}</span>
              <span className="text-white text-xs font-semibold">{selectedCrypto === 'BTC' ? 'Bitcoin' : selectedCrypto === 'ETH' ? 'Ethereum (ERC-20)' : 'TRON (TRC-20)'}</span>
            </div>
            <div className="border-t border-[#1e2128] pt-3">
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-2">{t('premium.paymentAddress')}</p>
              <div className="flex items-center gap-2">
                <p className="flex-1 text-white font-mono text-xs break-all bg-[#09090b] border border-[#1e2128] rounded-lg px-3 py-2">{address}</p>
                <button onClick={copyAddress} className="w-9 h-9 shrink-0 rounded-lg bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center text-[#C9A84C] hover:bg-[#C9A84C]/20 transition-colors">
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          </div>

          <button onClick={placeOrder}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold text-sm hover:opacity-90 transition-opacity">
            {t('premium.madePayment')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-white text-2xl font-bold">{t('premium.title')}</h2>
        <p className="text-[#6b7280] text-sm mt-1">{t('premium.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {EFFECTIVE_TIERS.map(tier => (
          <div key={tier.id}
            className={`relative bg-[#111215] border rounded-2xl overflow-hidden transition-all hover:scale-[1.02] hover:-translate-y-1 duration-300 ${tier.popular ? 'border-[#C9A84C]/40' : 'border-[#1e2128]'}`}>
            {tier.popular && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#C9A84C] to-[#8B6914]" />
            )}
            {tier.popular && (
              <div className="absolute top-3 right-3">
                <span className="text-[10px] font-bold px-2 py-0.5 bg-[#C9A84C] text-black rounded-full">{t('premium.popular')}</span>
              </div>
            )}

            <div className={`h-24 bg-gradient-to-br ${tier.cardBg} p-4 flex items-end`}>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${tier.iconBg} flex items-center justify-center shadow-lg`}>
                  <span className="text-white font-black text-[10px]">C</span>
                </div>
                <span className="text-white text-xs font-bold tracking-wider">CHAIN NORD {getTierName(tier).toUpperCase()}</span>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-white text-2xl font-bold">${tier.price}</span>
                  <span className="text-[#6b7280] text-xs">{t('premium.oneTime')}</span>
                </div>
              </div>

              <div className="space-y-2">
                {tier.features.map(f => (
                  <div key={f} className="flex items-start gap-2">
                    <CheckCircle size={13} className="mt-0.5 shrink-0" style={{ color: tier.accent }} />
                    <span className="text-[#9ca3af] text-xs">{f}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setSelectedTier(tier)}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={{ background: `${tier.accent}15`, border: `1px solid ${tier.accent}30`, color: tier.accent }}>
                {t('premium.selectTier')} <ChevronRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
        {[
          { icon: <CreditCard size={16} className="text-[#C9A84C]" />, title: t('premium.instantVirtual'), desc: t('premium.instantVirtualDesc') },
          { icon: <Shield size={16} className="text-[#C9A84C]" />, title: t('premium.higherLimits'), desc: t('premium.higherLimitsDesc') },
          { icon: <Zap size={16} className="text-[#C9A84C]" />, title: t('premium.exclusiveBenefits'), desc: t('premium.exclusiveBenefitsDesc') },
        ].map(b => (
          <div key={b.title} className="bg-[#111215] border border-[#1e2128] rounded-xl p-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#C9A84C]/10 flex items-center justify-center shrink-0">{b.icon}</div>
            <div>
              <p className="text-white text-sm font-semibold">{b.title}</p>
              <p className="text-[#6b7280] text-xs mt-0.5 leading-relaxed">{b.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

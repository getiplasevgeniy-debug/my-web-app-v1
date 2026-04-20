import { useState } from 'react';
import { Eye, EyeOff, Wifi, Lock, Palette } from 'lucide-react';
import { Card, Profile, Account } from '../../lib/types';
import { formatCardNumber, formatExpiry, formatCurrency } from '../../lib/utils';
import { useLanguage } from '../../lib/i18n';
import { supabase } from '../../lib/supabase';
import { usePrices } from '../../lib/pricesContext';
import { useDisplayCurrency } from '../../lib/displayCurrencyContext';

interface BankCardProps {
  card: Card;
  profile: Profile | null;
  accounts?: Account[];
  onSkinChange?: (skin: string) => void;
}

export const CARD_SKINS: Record<string, { label: string; front: string; accent: string; textColor: string }> = {
  classic: {
    label: 'card.skinClassic',
    front: 'from-[#1a1a2e] via-[#16213e] to-[#0f3460]',
    accent: '#C9A84C',
    textColor: 'text-white',
  },
  ocean: {
    label: 'card.skinOcean',
    front: 'from-[#0a2342] via-[#0d3b6e] to-[#1565a3]',
    accent: '#38bdf8',
    textColor: 'text-white',
  },
  forest: {
    label: 'card.skinForest',
    front: 'from-[#0a1f0a] via-[#1a3a1a] to-[#14532d]',
    accent: '#4ade80',
    textColor: 'text-white',
  },
  sunset: {
    label: 'card.skinSunset',
    front: 'from-[#3b0764] via-[#7c1d6f] to-[#be123c]',
    accent: '#fb923c',
    textColor: 'text-white',
  },
  silver: {
    label: 'card.skinSilver',
    front: 'from-[#1f2937] via-[#374151] to-[#4b5563]',
    accent: '#e5e7eb',
    textColor: 'text-white',
  },
};

export default function BankCard({ card, profile, accounts = [], onSkinChange }: BankCardProps) {
  const { t } = useLanguage();
  const { convertAmountToDisplay } = usePrices();
  const { displayCurrency } = useDisplayCurrency();
  const [showCVV, setShowCVV] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [showSkinPicker, setShowSkinPicker] = useState(false);
  const [currentSkin, setCurrentSkin] = useState(card.skin || 'classic');

  const skin = CARD_SKINS[currentSkin] ?? CARD_SKINS.classic;

  const fullName = profile?.first_name && profile?.last_name
    ? `${profile.first_name} ${profile.last_name}`.toUpperCase()
    : 'CARD HOLDER';

  const isBlocked = card.is_blocked;

  const totalFiatDisplay = accounts
    .filter(a => a.type === 'fiat')
    .reduce((sum, a) => sum + convertAmountToDisplay(a.balance, a.currency, displayCurrency), 0);

  const totalCryptoDisplay = accounts
    .filter(a => a.type === 'crypto')
    .reduce((sum, a) => sum + convertAmountToDisplay(a.balance, a.currency, displayCurrency), 0);

  const totalBalance = totalFiatDisplay + totalCryptoDisplay;
  const hasCrypto = accounts.filter(a => a.type === 'crypto').some(a => a.balance > 0);

  async function handleSkinSelect(skinKey: string) {
    setCurrentSkin(skinKey);
    setShowSkinPicker(false);
    await supabase.from('cards').update({ skin: skinKey }).eq('id', card.id);
    onSkinChange?.(skinKey);
  }

  return (
    <div className="space-y-3">
      <div
        className="relative w-full max-w-sm mx-auto cursor-pointer select-none"
        style={{ perspective: '1000px', height: '200px' }}
        onClick={() => !showSkinPicker && setFlipped(!flipped)}
      >
        <div
          className="relative w-full h-full transition-transform duration-700"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 rounded-2xl overflow-hidden"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${skin.front}`} />
            <div className="absolute inset-0 opacity-20"
              style={{ backgroundImage: `radial-gradient(ellipse at 80% 20%, ${skin.accent} 0%, transparent 60%)` }} />
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10"
              style={{ background: `radial-gradient(circle, ${skin.accent}, transparent)`, transform: 'translate(30%, -30%)' }} />

            <div className="relative h-full p-5 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center">
                    <span className="text-black font-black text-xs">C</span>
                  </div>
                  <span className="text-white/80 text-xs font-semibold tracking-widest">CHAIN NORD</span>
                </div>
                <Wifi size={20} style={{ color: skin.accent }} className="rotate-90" />
              </div>

              <div>
                <p className="text-white/50 text-[9px] uppercase tracking-wider mb-0.5">{t('card.balance')}</p>
                <p className="text-white font-bold text-lg leading-none">
                  {formatCurrency(totalBalance, displayCurrency)}
                </p>
                {hasCrypto && (
                  <p className="text-white/40 text-[10px] mt-0.5">
                    {t('card.cryptoEquiv')}: {formatCurrency(totalCryptoDisplay, displayCurrency)}
                  </p>
                )}
              </div>

              <div>
                <div className="flex gap-1 mb-1">
                  <div className="w-7 h-5 rounded bg-gradient-to-br from-[#C9A84C]/80 to-[#C9A84C]/40 border border-[#C9A84C]/30" />
                </div>
                <p className="text-white font-mono text-base tracking-widest font-medium">
                  {formatCardNumber(card.card_number)}
                </p>
              </div>

              <div className="flex justify-between items-end">
                <div>
                  <p className="text-white/40 text-[9px] uppercase tracking-widest mb-0.5">Card Holder</p>
                  <p className="text-white text-xs font-medium tracking-wide">{fullName}</p>
                </div>
                <div className="text-right">
                  <p className="text-white/40 text-[9px] uppercase tracking-widest mb-0.5">Expires</p>
                  <p className="text-white text-xs font-medium tracking-wide">
                    {formatExpiry(card.expiry_month, card.expiry_year)}
                  </p>
                </div>
                <div className="text-right">
                  <p style={{ color: skin.accent }} className="text-base font-bold tracking-widest">{(card.card_type ?? 'visa').toUpperCase()}</p>
                </div>
              </div>
            </div>

            {isBlocked && (
              <div className="absolute inset-0 rounded-2xl bg-black/70 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 px-6">
                <div className="w-11 h-11 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center">
                  <Lock size={20} className="text-red-400" />
                </div>
                <p className="text-red-400 font-semibold tracking-widest text-xs uppercase">{t('card.blocked')}</p>
                {card.block_reason && (
                  <p className="text-red-300/70 text-[10px] text-center leading-relaxed max-w-[200px]">{card.block_reason}</p>
                )}
              </div>
            )}
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 rounded-2xl overflow-hidden"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${skin.front}`} />

            <div className="relative h-full flex flex-col justify-between">
              <div className="w-full h-10 bg-black/60 mt-6" />

              <div className="px-6 pb-6 space-y-4">
                <div className="flex items-center justify-between bg-white/10 rounded-lg px-4 py-2">
                  <div className="flex-1 h-6 bg-white/5 rounded" />
                  <div className="flex items-center gap-2 ml-4">
                    <span className="text-white font-mono text-sm">
                      {showCVV ? card.cvv : '•••'}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); setShowCVV(!showCVV); }}
                      className="text-white/60 hover:text-white transition-colors"
                    >
                      {showCVV ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <p className="text-white/40 text-xs">{t('card.tapToFlip')}</p>
                  <p style={{ color: skin.accent }} className="text-sm font-bold tracking-widest">{(card.card_type ?? 'visa').toUpperCase()}</p>
                </div>
              </div>
            </div>

            {isBlocked && (
              <div className="absolute inset-0 rounded-2xl bg-black/50 backdrop-blur-[2px] flex items-center justify-center">
                <p className="text-red-400 font-semibold tracking-widest text-xs">{t('card.blocked')}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Skin picker */}
      <div className="flex items-center gap-2 max-w-sm mx-auto">
        <button
          onClick={() => setShowSkinPicker(!showSkinPicker)}
          className="flex items-center gap-1.5 text-[#6b7280] hover:text-white text-xs transition-colors"
        >
          <Palette size={13} />
          {t('card.skin')}
        </button>
        {showSkinPicker && (
          <div className="flex gap-1.5 ml-auto">
            {Object.entries(CARD_SKINS).map(([key, s]) => (
              <button
                key={key}
                title={t(s.label)}
                onClick={() => handleSkinSelect(key)}
                className={`w-6 h-6 rounded-full border-2 transition-all bg-gradient-to-br ${skin.front === s.front && currentSkin === key ? 'border-[#C9A84C] scale-110' : 'border-transparent hover:border-white/40'}`}
                style={{
                  background: key === 'classic' ? 'linear-gradient(135deg, #1a1a2e, #0f3460)' :
                    key === 'ocean' ? 'linear-gradient(135deg, #0a2342, #1565a3)' :
                    key === 'forest' ? 'linear-gradient(135deg, #0a1f0a, #14532d)' :
                    key === 'sunset' ? 'linear-gradient(135deg, #3b0764, #be123c)' :
                    'linear-gradient(135deg, #1f2937, #4b5563)',
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

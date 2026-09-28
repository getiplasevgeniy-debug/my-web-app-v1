import {
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
  ShieldCheck,
  LogOut,
  Settings,
  X,
  CreditCard,
  Landmark,
  Star,
  KeyRound,
  Lock,
  Mail,
  Repeat2,
  Smartphone,
} from 'lucide-react';
import { Page, Profile } from '../../lib/types';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../lib/i18n';
import ContactEmailButton from '../ui/ContactEmailButton';

interface SidebarProps {
  currentPage: Page;
  navigate: (page: Page) => void;
  isAdmin: boolean;
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
}

const ALLOWED_WHEN_RESTRICTED: Page[] = ['deposit', 'bank-info', 'settings', 'dashboard', 'verification'];

export default function Sidebar({ currentPage, navigate, isAdmin, isOpen, onClose, profile }: SidebarProps) {
  const { t } = useLanguage();

  const isRestricted =
    profile.account_status === 'pending' ||
    profile.verification_status !== 'approved';

  const navItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), page: 'dashboard' as Page },
    { icon: ArrowDownToLine, label: t('nav.deposit'), page: 'deposit' as Page },
    { icon: ArrowUpFromLine, label: t('nav.withdraw'), page: 'withdraw' as Page },
    { icon: ArrowLeftRight, label: t('nav.transfer'), page: 'transfer' as Page },
    { icon: Repeat2, label: t('nav.convert') || 'Convert', page: 'convert' as Page },
    { icon: ShieldCheck, label: t('nav.verification'), page: 'verification' as Page },
    { icon: CreditCard, label: t('nav.credit') || 'Credit', page: 'credit' as Page },
    { icon: Star, label: t('nav.premiumCards') || 'Premium Cards', page: 'premium-cards' as Page },
    { icon: Landmark, label: t('nav.bankInfo') || 'About Bank', page: 'bank-info' as Page },
    { icon: KeyRound, label: t('nav.settings') || 'Settings', page: 'settings' as Page },
  ];

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-[#0e0f14] border-r border-[#1e2128] z-50 flex flex-col
        transition-transform duration-300 lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between p-6 border-b border-[#1e2128]">
          <button
            onClick={() => { navigate('bank-info'); onClose(); }}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center">
              <span className="text-black font-bold text-sm">C</span>
            </div>
            <span className="text-white font-semibold tracking-wide">CHAIN NORD BANK</span>
          </button>
          <button onClick={onClose} className="lg:hidden text-[#6b7280] hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ icon: Icon, label, page }) => {
            const locked = isRestricted && !ALLOWED_WHEN_RESTRICTED.includes(page);
            const isActive = currentPage === page;

            if (locked) {
              return (
                <div
                  key={page}
                  title="Verification approval required to unlock"
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium text-[#3b4050] cursor-not-allowed select-none"
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} />
                    {label}
                  </div>
                  <Lock size={12} className="text-[#3b4050]" />
                </div>
              );
            }

            return (
              <button
                key={page}
                onClick={() => { navigate(page); onClose(); }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                  ${isActive
                    ? 'bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20'
                    : 'text-[#9ca3af] hover:text-white hover:bg-[#1a1b22]'}
                `}
              >
                <Icon size={18} />
                {label}
              </button>
            );
          })}

          {isAdmin && (
            <button
              onClick={() => { navigate('admin'); onClose(); }}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all mt-2 border
                ${currentPage === 'admin'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  : 'text-amber-500/70 hover:text-amber-400 hover:bg-amber-500/5 border-amber-500/10'}
              `}
            >
              <Settings size={18} />
              {t('nav.admin')}
            </button>
          )}
        </nav>

        {/* Download app banner */}
        <div className="px-4 pb-3">
          <div className="rounded-xl bg-gradient-to-br from-[#C9A84C]/15 to-[#8B6914]/8 border border-[#C9A84C]/25 p-3.5">
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center shrink-0">
                <Smartphone size={14} className="text-black" />
              </div>
              <div>
                <p className="text-[#C9A84C] text-xs font-semibold leading-tight">Mobile App</p>
                <p className="text-[#9ca3af] text-[10px] leading-tight">Chain Nord Bank</p>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <a
                href="#"
                onClick={e => e.preventDefault()}
                className="flex items-center justify-center gap-2 w-full py-1.5 rounded-lg bg-[#111215] border border-[#1e2128] hover:border-[#C9A84C]/40 hover:bg-[#C9A84C]/5 transition-all group"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#9ca3af] group-hover:fill-[#C9A84C] transition-colors" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                <span className="text-[#9ca3af] group-hover:text-[#C9A84C] text-[11px] font-medium transition-colors">App Store</span>
              </a>
              <a
                href="https://drive.google.com/uc?export=download&id=1hIWa6COH8TPrqHXiKGlBiNDCnLPmSK31"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-1.5 rounded-lg bg-[#111215] border border-[#1e2128] hover:border-[#C9A84C]/40 hover:bg-[#C9A84C]/5 transition-all group"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#9ca3af] group-hover:fill-[#C9A84C] transition-colors" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3.18 23.76c.37.21.8.22 1.2.04l12.55-7.03-2.88-2.88-10.87 9.87zM.29 1.47C.11 1.83 0 2.24 0 2.73v18.54c0 .49.11.9.29 1.26l.07.07 10.39-10.39v-.24L.36 1.4l-.07.07zM20.38 10.37l-2.94-1.65-3.2 3.2 3.2 3.2 2.97-1.67c.85-.48.85-1.61-.03-2.08zM4.38.24L16.93 7.27l-2.88 2.88L3.18.28C3.58.1 4.01.11 4.38.24z"/>
                </svg>
                <span className="text-[#9ca3af] group-hover:text-[#C9A84C] text-[11px] font-medium transition-colors">Google Play</span>
              </a>
            </div>
          </div>
        </div>

        <div className="px-4 pb-4 border-t border-[#1e2128] pt-3 flex flex-col gap-1">
          <ContactEmailButton className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#9ca3af] hover:text-[#C9A84C] hover:bg-[#C9A84C]/5 transition-all">
            <Mail size={18} />
            {t('nav.contactUs')}
          </ContactEmailButton>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#9ca3af] hover:text-red-400 hover:bg-red-500/5 transition-all"
          >
            <LogOut size={18} />
            {t('nav.signout')}
          </button>
        </div>
      </aside>
    </>
  );
}

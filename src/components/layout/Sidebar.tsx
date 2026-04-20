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

        <div className="p-4 border-t border-[#1e2128] flex flex-col gap-1">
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

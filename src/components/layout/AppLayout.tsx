import { useState, ReactNode, useRef, useEffect } from 'react';
import { Menu, Globe, ChevronDown, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../lib/themeContext';
import Sidebar from './Sidebar';
import CryptoTicker from '../ui/CryptoTicker';
import NotificationsPanel from '../ui/NotificationsPanel';
import { Page, Profile } from '../../lib/types';
import { useLanguage, LANGUAGES } from '../../lib/i18n';
import { useDisplayCurrency } from '../../lib/displayCurrencyContext';
import { FIAT_CURRENCIES, CURRENCY_SYMBOLS } from '../../lib/utils';

interface AppLayoutProps {
  children: ReactNode;
  currentPage: Page;
  navigate: (page: Page) => void;
  profile: Profile | null;
}

export default function AppLayout({ children, currentPage, navigate, profile }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const currencyRef = useRef<HTMLDivElement>(null);
  const { t, lang, setLang } = useLanguage();
  const { displayCurrency, setDisplayCurrency } = useDisplayCurrency();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const pageTitles: Record<Page, string> = {
    landing: '',
    auth: '',
    dashboard: t('nav.dashboard'),
    deposit: t('nav.deposit'),
    withdraw: t('nav.withdraw'),
    transfer: t('nav.transfer'),
    verification: t('nav.verification'),
    credit: t('nav.credit') || 'Credit',
    'premium-cards': t('nav.premiumCards') || 'Premium Cards',
    'bank-info': t('nav.bankInfo') || 'About Bank',
    settings: t('nav.settings') || 'Settings',
    admin: t('nav.admin'),
    convert: t('nav.convert') || 'Convert',
  };

  const currentLang = LANGUAGES.find(l => l.code === lang);

  return (
    <div className="min-h-screen bg-[#09090b] flex overflow-x-hidden">
      {profile && (
        <Sidebar
          currentPage={currentPage}
          navigate={navigate}
          isAdmin={profile?.is_admin ?? false}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          profile={profile}
        />
      )}

      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen min-w-0 overflow-x-hidden">
        <div className="sticky top-0 z-30">
          <CryptoTicker />
          <header className="bg-[#09090b]/80 backdrop-blur-xl border-b border-[#1e2128] px-4 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-[#6b7280] hover:text-white transition-colors"
            >
              <Menu size={22} />
            </button>
            <h1 className="text-white font-semibold text-lg">
              {pageTitles[currentPage]}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Currency switcher — only for logged-in non-admin users */}
            {profile && !profile.is_admin && (
              <div className="relative" ref={currencyRef}>
                <button
                  onClick={() => { setCurrencyOpen(!currencyOpen); setLangOpen(false); }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1a1b22] border border-[#1e2128] text-[#9ca3af] hover:text-white hover:border-[#2e3038] transition-all text-sm"
                >
                  <span className="font-semibold text-[#C9A84C]">{CURRENCY_SYMBOLS[displayCurrency]}</span>
                  <span className="hidden sm:block text-xs">{displayCurrency}</span>
                  <ChevronDown size={12} className={`transition-transform ${currencyOpen ? 'rotate-180' : ''}`} />
                </button>

                {currencyOpen && (
                  <div className="absolute right-0 top-full mt-2 w-40 bg-[#111215] border border-[#1e2128] rounded-xl shadow-2xl overflow-hidden z-50">
                    <div className="px-3 py-2 border-b border-[#1e2128]">
                      <p className="text-[#4b5563] text-[10px] uppercase tracking-wider">Display currency</p>
                    </div>
                    {FIAT_CURRENCIES.map(cur => (
                      <button
                        key={cur}
                        onClick={() => { setDisplayCurrency(cur); setCurrencyOpen(false); }}
                        className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                          displayCurrency === cur
                            ? 'bg-[#C9A84C]/10 text-[#C9A84C]'
                            : 'text-[#9ca3af] hover:text-white hover:bg-[#1a1b22]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold w-4 text-center">{CURRENCY_SYMBOLS[cur]}</span>
                          <span>{cur}</span>
                        </div>
                        {displayCurrency === cur && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#1a1b22] border border-[#1e2128] text-[#9ca3af] hover:text-white hover:border-[#2e3038] transition-all"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {/* Language switcher */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => { setLangOpen(!langOpen); setCurrencyOpen(false); }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1a1b22] border border-[#1e2128] text-[#9ca3af] hover:text-white hover:border-[#2e3038] transition-all text-sm"
              >
                <Globe size={14} />
                <span className="hidden sm:block">{currentLang?.label}</span>
                <span className="sm:hidden">{currentLang?.flag}</span>
                <ChevronDown size={12} className={`transition-transform ${langOpen ? 'rotate-180' : ''}`} />
              </button>

              {langOpen && (
                <div className="absolute right-0 top-full mt-2 w-40 bg-[#111215] border border-[#1e2128] rounded-xl shadow-2xl overflow-hidden z-50">
                  {LANGUAGES.map(l => (
                    <button
                      key={l.code}
                      onClick={() => { setLang(l.code); setLangOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                        lang === l.code
                          ? 'bg-[#C9A84C]/10 text-[#C9A84C]'
                          : 'text-[#9ca3af] hover:text-white hover:bg-[#1a1b22]'
                      }`}
                    >
                      <span>{l.flag}</span>
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {profile && !profile.is_admin && (
              <NotificationsPanel userId={profile.id} />
            )}

            <button
              onClick={() => navigate('settings')}
              className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center hover:ring-2 hover:ring-[#C9A84C]/40 transition-all"
            >
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-black font-bold text-sm">
                  {profile?.first_name?.[0] ?? profile?.email?.[0]?.toUpperCase() ?? 'U'}
                </span>
              )}
            </button>
          </div>
        </header>
        </div>

        <main className="flex-1 p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

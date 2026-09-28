import { useState, useEffect, useRef, useCallback } from 'react';
import { Shield, Globe, Zap, Lock, ChevronRight, X, Send, CheckCircle, CreditCard, ArrowRight, Building2, MessageCircle, Award, BarChart3, Users, ChevronLeft, ChevronDown, ArrowLeft, Sun, Moon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage, LANGUAGES } from '../lib/i18n';
import { useTheme } from '../lib/themeContext';
import ContactEmailButton from '../components/ui/ContactEmailButton';

interface LandingPageProps {
  onLogin: () => void;
  onBankInfo?: () => void;
}

const PARTNER_BANKS = [
  { name: 'Deutsche Bank', country: 'Germany', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Deutsche_Bank-Logo.svg/400px-Deutsche_Bank-Logo.svg.png', color: '#0066b3', initials: 'DB' },
  { name: 'BNP Paribas', country: 'France', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Logo_BNP_Paribas_2016.svg/400px-Logo_BNP_Paribas_2016.svg.png', color: '#00965e', initials: 'BNP' },
  { name: 'Barclays', country: 'United Kingdom', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Barclays-Logo.svg/400px-Barclays-Logo.svg.png', color: '#00aeef', initials: 'BARC' },
  { name: 'UBS', country: 'Switzerland', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Ubs.svg/400px-Ubs.svg.png', color: '#e22418', initials: 'UBS' },
  { name: 'ING Bank', country: 'Netherlands', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/ING_logo.svg/400px-ING_logo.svg.png', color: '#ff6200', initials: 'ING' },
  { name: 'JPMorgan Chase', country: 'United States', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/J_P_Morgan_Logo_2008_1.svg/400px-J_P_Morgan_Logo_2008_1.svg.png', color: '#003087', initials: 'JPM' },
  { name: 'Bank of America', country: 'United States', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Bank_of_America_logo.svg/400px-Bank_of_America_logo.svg.png', color: '#e31837', initials: 'BoA' },
  { name: 'Citibank', country: 'United States', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Citibank.svg/400px-Citibank.svg.png', color: '#003b70', initials: 'CITI' },
  { name: 'Société Générale', country: 'France', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Soci%C3%A9t%C3%A9_G%C3%A9n%C3%A9rale.svg/400px-Soci%C3%A9t%C3%A9_G%C3%A9n%C3%A9rale.svg.png', color: '#e30613', initials: 'SG' },
  { name: 'UniCredit', country: 'Italy', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Unicredit_logo.svg/400px-Unicredit_logo.svg.png', color: '#dd1e2f', initials: 'UC' },
  { name: 'Santander', country: 'Spain', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Banco_Santander_Logotipo.svg/400px-Banco_Santander_Logotipo.svg.png', color: '#ec0000', initials: 'SAN' },
  { name: 'HSBC', country: 'United Kingdom', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/HSBC_logo_%282018%29.svg/400px-HSBC_logo_%282018%29.svg.png', color: '#db0011', initials: 'HSBC' },
];

type Section = 'home' | 'about' | 'services' | 'partners' | 'license';

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.unobserve(el); } },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, visible };
}

function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, visible } = useScrollReveal();
  return (
    <div ref={ref} className={className} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(32px)',
      transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
    }}>
      {children}
    </div>
  );
}

function BankLogoCard({ bank, index = 0, animate = false }: { bank: typeof PARTNER_BANKS[0]; index?: number; animate?: boolean }) {
  const [imgErr, setImgErr] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!animate) { setVisible(true); return; }
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), index * 80);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [animate, index]);

  return (
    <div
      ref={ref}
      className="bg-[#111215] border border-[#1e2128] rounded-2xl p-5 flex flex-col items-center justify-center gap-3 hover:border-[#C9A84C]/25 transition-all hover:bg-[#131418] min-h-[150px] cursor-default"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(28px) scale(0.96)',
        transition: `opacity 0.55s ease ${index * 60}ms, transform 0.55s ease ${index * 60}ms`,
      }}
    >
      <div className="w-full h-14 flex items-center justify-center rounded-xl bg-white/5 px-3">
        {!imgErr ? (
          <img
            src={bank.logo}
            alt={bank.name}
            className="max-h-9 max-w-[110px] object-contain"
            onError={() => setImgErr(true)}
          />
        ) : (
          <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-xs"
            style={{ backgroundColor: `${bank.color}25`, border: `1.5px solid ${bank.color}50`, color: bank.color }}>
            {bank.initials}
          </div>
        )}
      </div>
      <div className="text-center">
        <p className="text-white text-sm font-semibold">{bank.name}</p>
        <p className="text-[#6b7280] text-xs mt-0.5">{bank.country}</p>
      </div>
    </div>
  );
}

function ContactModal({ open, onClose, t }: { open: boolean; onClose: () => void; t: (k: string) => string }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleContact(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('contact_leads').insert({ ...form, user_id: user?.id ?? null });
    setSubmitted(true);
    setSubmitting(false);
    setForm({ name: '', email: '', phone: '', message: '' });
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => { onClose(); setSubmitted(false); }} />
      <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-[#1e2128]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
              <MessageCircle size={16} className="text-[#C9A84C]" />
            </div>
            <h2 className="text-white font-semibold">{t('landing.contactTitle')}</h2>
          </div>
          <button onClick={() => { onClose(); setSubmitted(false); }} className="w-8 h-8 rounded-lg bg-[#1a1b22] border border-[#1e2128] flex items-center justify-center text-[#6b7280] hover:text-white transition-colors">
            <X size={14} />
          </button>
        </div>
        <div className="p-6">
          {submitted ? (
            <div className="text-center py-8">
              <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={28} className="text-emerald-400" />
              </div>
              <p className="text-white font-semibold text-lg">{t('landing.contactSent')}</p>
              <p className="text-[#6b7280] text-sm mt-2">{t('landing.contactSentDesc')}</p>
            </div>
          ) : (
            <form onSubmit={handleContact} className="space-y-4">
              {[
                { key: 'name', label: t('landing.contactName'), type: 'text' },
                { key: 'email', label: t('landing.contactEmail'), type: 'email' },
                { key: 'phone', label: t('landing.contactPhone'), type: 'tel' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">{f.label}</label>
                  <input type={f.type} value={form[f.key as keyof typeof form]}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    required={f.key !== 'phone'}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                </div>
              ))}
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">{t('landing.contactMessage')}</label>
                <textarea value={form.message} onChange={e => setForm(prev => ({ ...prev, message: e.target.value }))}
                  required rows={4}
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors resize-none" />
              </div>
              <button type="submit" disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold py-3.5 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50">
                <Send size={16} />
                {submitting ? t('landing.contactSending') : t('landing.contactSend')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function PartnerSlider({ t }: { t: (k: string) => string }) {
  const [slide, setSlide] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [dir, setDir] = useState<'next' | 'prev'>('next');
  const [cardKey, setCardKey] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const CARDS = 4;
  const total = Math.ceil(PARTNER_BANKS.length / CARDS);

  const goTo = useCallback((next: number, direction: 'next' | 'prev') => {
    if (animating) return;
    setDir(direction);
    setAnimating(true);
    setTimeout(() => {
      setSlide(next);
      setCardKey(k => k + 1);
      setAnimating(false);
    }, 280);
  }, [animating]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      goTo((slide + 1) % total, 'next');
    }, 4500);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [slide, total, goTo]);

  const visibleBanks = PARTNER_BANKS.slice(slide * CARDS, slide * CARDS + CARDS);

  return (
    <div>
      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-4"
        style={{
          opacity: animating ? 0 : 1,
          transform: animating
            ? `translateX(${dir === 'next' ? '-24px' : '24px'})`
            : 'translateX(0)',
          transition: 'opacity 0.28s ease, transform 0.28s ease',
        }}
      >
        {visibleBanks.map((bank, i) => (
          <BankLogoCard key={`${cardKey}-${bank.name}`} bank={bank} index={i} animate />
        ))}
      </div>

      <div className="flex items-center justify-center gap-4 mt-8">
        <button onClick={() => goTo((slide - 1 + total) % total, 'prev')}
          className="w-9 h-9 rounded-full border border-[#1e2128] bg-[#111215] flex items-center justify-center text-[#6b7280] hover:text-white hover:border-[#C9A84C]/40 transition-all">
          <ChevronLeft size={16} />
        </button>
        <div className="flex gap-1.5">
          {Array.from({ length: total }).map((_, i) => (
            <button key={i} onClick={() => goTo(i, i > slide ? 'next' : 'prev')}
              className={`h-1.5 rounded-full transition-all duration-300 ${slide === i ? 'w-6 bg-[#C9A84C]' : 'w-1.5 bg-[#2e3038]'}`} />
          ))}
        </div>
        <button onClick={() => goTo((slide + 1) % total, 'next')}
          className="w-9 h-9 rounded-full border border-[#1e2128] bg-[#111215] flex items-center justify-center text-[#6b7280] hover:text-white hover:border-[#C9A84C]/40 transition-all">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default function LandingPage({ onLogin, onBankInfo: _onBankInfo }: LandingPageProps) {
  const { t, lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [section, setSection] = useState<Section>('home');
  const [sectionAnimating, setSectionAnimating] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [activeAbout, setActiveAbout] = useState(0);
  const [animatingTab, setAnimatingTab] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 20); }
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function navigateTo(s: Section) {
    if (s === section) return;
    setSectionAnimating(true);
    setTimeout(() => {
      setSection(s);
      setSectionAnimating(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 250);
  }

  function switchTab(i: number) {
    setAnimatingTab(true);
    setTimeout(() => { setActiveAbout(i); setAnimatingTab(false); }, 200);
  }

  const ABOUT_TABS = [
    { label: t('landing.tab1Label'), title: t('landing.tab1Title'), desc: t('landing.tab1Desc'), img: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { label: t('landing.tab2Label'), title: t('landing.tab2Title'), desc: t('landing.tab2Desc'), img: 'https://images.pexels.com/photos/7788009/pexels-photo-7788009.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { label: t('landing.tab3Label'), title: t('landing.tab3Title'), desc: t('landing.tab3Desc'), img: 'https://images.pexels.com/photos/6963944/pexels-photo-6963944.jpeg?auto=compress&cs=tinysrgb&w=800' },
  ];

  const FEATURES = [
    { icon: Globe, title: t('landing.feat1Title'), desc: t('landing.feat1Desc') },
    { icon: Zap, title: t('landing.feat2Title'), desc: t('landing.feat2Desc') },
    { icon: Shield, title: t('landing.feat3Title'), desc: t('landing.feat3Desc') },
    { icon: CreditCard, title: t('landing.feat4Title'), desc: t('landing.feat4Desc') },
    { icon: BarChart3, title: t('landing.feat5Title'), desc: t('landing.feat5Desc') },
    { icon: Lock, title: t('landing.feat6Title'), desc: t('landing.feat6Desc') },
  ];

  const STATS = [
    { value: '150+', label: t('landing.statCountries') },
    { value: '$2.4B+', label: t('landing.statAum') },
    { value: '99.97%', label: t('landing.statUptime') },
    { value: '12+', label: t('landing.statBanks') },
  ];

  const FAQS = [
    { q: t('landing.faq1q'), a: t('landing.faq1a') },
    { q: t('landing.faq2q'), a: t('landing.faq2a') },
    { q: t('landing.faq3q'), a: t('landing.faq3a') },
    { q: t('landing.faq4q'), a: t('landing.faq4a') },
    { q: t('landing.faq5q'), a: t('landing.faq5a') },
  ];

  const navItems: { key: Section; label: string }[] = [
    { key: 'about', label: t('landing.navAbout') },
    { key: 'services', label: t('landing.navServices') },
    { key: 'partners', label: t('landing.navPartners') },
    { key: 'license', label: t('landing.navLicense') },
  ];

  const Nav = (
    <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled || section !== 'home' ? 'bg-[#09090b]/95 shadow-2xl border-b border-[#1e2128]' : 'bg-transparent border-b border-transparent'} backdrop-blur-xl`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button onClick={() => navigateTo('home')} className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center shadow-lg shrink-0">
            <span className="text-black font-black text-base">N</span>
          </div>
          <span className="font-bold tracking-wider text-base sm:text-lg">CHAIN NORD BANK</span>
        </button>

        <div className="hidden md:flex items-center gap-6 text-sm text-[#9ca3af]">
          {navItems.map(item => (
            <button key={item.key} onClick={() => navigateTo(item.key)}
              className={`hover:text-white transition-colors pb-0.5 ${section === item.key ? 'text-[#C9A84C] border-b border-[#C9A84C]' : ''}`}>
              {item.label}
            </button>
          ))}
          <button onClick={() => setContactOpen(true)} className="hover:text-white transition-colors">
            {t('landing.navSupport')}
          </button>
          <ContactEmailButton className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/30 text-[#C9A84C] hover:bg-[#C9A84C]/20 hover:border-[#C9A84C]/50 transition-all text-sm font-medium">
            {t('nav.contactUs')}
          </ContactEmailButton>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#111215] border border-[#1e2128] text-[#9ca3af] hover:text-white transition-colors"
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <div className="relative" ref={langRef}>
            <button onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-[#111215] border border-[#1e2128] text-[#9ca3af] hover:text-white text-sm transition-colors">
              <Globe size={14} />
              <span className="hidden sm:block">{LANGUAGES.find(l => l.code === lang)?.label}</span>
              <span className="sm:hidden">{LANGUAGES.find(l => l.code === lang)?.flag}</span>
              <ChevronDown size={12} className={`transition-transform ${langOpen ? 'rotate-180' : ''}`} />
            </button>
            {langOpen && (
              <div className="absolute right-0 top-full mt-2 w-36 bg-[#111215] border border-[#1e2128] rounded-xl shadow-2xl overflow-hidden z-50">
                {LANGUAGES.map(l => (
                  <button key={l.code} onClick={() => { setLang(l.code); setLangOpen(false); }}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${lang === l.code ? 'bg-[#C9A84C]/10 text-[#C9A84C]' : 'text-[#9ca3af] hover:text-white hover:bg-[#1a1b22]'}`}>
                    {l.flag} {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={onLogin}
            className="bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black text-sm font-bold px-4 sm:px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity shadow-lg">
            {t('auth.signin')}
          </button>
        </div>
      </div>
    </nav>
  );

  const sectionStyle = {
    opacity: sectionAnimating ? 0 : 1,
    transform: sectionAnimating ? 'translateY(16px)' : 'translateY(0)',
    transition: 'opacity 0.25s ease, transform 0.25s ease',
  };

  if (section === 'about') {
    return (
      <div className="min-h-screen bg-[#09090b] text-white">
        {Nav}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20" style={sectionStyle}>
          <div className="mb-8">
            <button onClick={() => navigateTo('home')} className="flex items-center gap-2 text-[#6b7280] hover:text-white transition-colors text-sm">
              <ArrowLeft size={16} /> {t('common.back')}
            </button>
          </div>
          <Reveal>
            <div className="text-center mb-12">
              <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.aboutNexus')}</p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">{t('landing.aboutTitle')}</h1>
              <p className="text-[#6b7280] max-w-xl mx-auto">{t('landing.aboutSubtitle')}</p>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="flex justify-center mb-10">
              <div className="flex bg-[#111215] border border-[#1e2128] rounded-2xl p-1.5">
                {ABOUT_TABS.map((tab, i) => (
                  <button key={i} onClick={() => switchTab(i)}
                    className={`px-4 sm:px-6 py-2.5 rounded-xl text-sm font-medium transition-all ${activeAbout === i ? 'bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black' : 'text-[#6b7280] hover:text-white'}`}>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className={`relative rounded-2xl overflow-hidden aspect-[4/3] transition-all duration-200 ${animatingTab ? 'opacity-0' : 'opacity-100'}`}>
              <img src={ABOUT_TABS[activeAbout].img} alt={ABOUT_TABS[activeAbout].title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </div>
            <div className={`transition-all duration-200 ${animatingTab ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
              <h2 className="text-2xl sm:text-3xl font-bold mb-5">{ABOUT_TABS[activeAbout].title}</h2>
              <p className="text-[#9ca3af] leading-relaxed mb-8 text-lg">{ABOUT_TABS[activeAbout].desc}</p>
              <button onClick={onLogin} className="flex items-center gap-2 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold px-7 py-3.5 rounded-xl hover:opacity-90 transition-opacity">
                {t('landing.registerNow')} <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="mt-20 pt-16 border-t border-[#1e2128]">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
              {STATS.map((s, i) => (
                <Reveal key={s.label} delay={i * 100}>
                  <p className="text-3xl font-bold text-[#C9A84C]">{s.value}</p>
                  <p className="text-[#6b7280] text-sm mt-1">{s.label}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
        <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} t={t} />
        <button onClick={() => setContactOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 bg-[#111215] border border-[#1e2128] rounded-2xl text-[#9ca3af] hover:text-white hover:border-[#C9A84C]/30 transition-all shadow-2xl text-sm font-medium">
          <MessageCircle size={16} className="text-[#C9A84C]" />
          {t('landing.supportMsg')}
        </button>
      </div>
    );
  }

  if (section === 'services') {
    return (
      <div className="min-h-screen bg-[#09090b] text-white">
        {Nav}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20" style={sectionStyle}>
          <div className="mb-8">
            <button onClick={() => navigateTo('home')} className="flex items-center gap-2 text-[#6b7280] hover:text-white transition-colors text-sm">
              <ArrowLeft size={16} /> {t('common.back')}
            </button>
          </div>
          <Reveal>
            <div className="text-center mb-14">
              <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.services')}</p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">{t('landing.servicesTitle')}</h1>
              <p className="text-[#6b7280] max-w-xl mx-auto">{t('landing.servicesSubtitle')}</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }, i) => (
              <Reveal key={title} delay={i * 80}>
                <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 hover:border-[#C9A84C]/25 hover:bg-[#131418] transition-all group h-full">
                  <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/15 flex items-center justify-center mb-5 group-hover:bg-[#C9A84C]/15 transition-colors">
                    <Icon size={22} className="text-[#C9A84C]" />
                  </div>
                  <h3 className="text-white font-semibold text-base mb-2">{title}</h3>
                  <p className="text-[#6b7280] text-sm leading-relaxed">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={200}>
            <div className="mt-14 text-center">
              <button onClick={onLogin} className="bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold px-10 py-4 rounded-xl hover:opacity-90 transition-opacity shadow-xl">
                {t('landing.openFree')}
              </button>
            </div>
          </Reveal>
        </div>
        <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} t={t} />
        <button onClick={() => setContactOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 bg-[#111215] border border-[#1e2128] rounded-2xl text-[#9ca3af] hover:text-white hover:border-[#C9A84C]/30 transition-all shadow-2xl text-sm font-medium">
          <MessageCircle size={16} className="text-[#C9A84C]" />
          {t('landing.supportMsg')}
        </button>
      </div>
    );
  }

  if (section === 'partners') {
    return (
      <div className="min-h-screen bg-[#09090b] text-white">
        {Nav}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20" style={sectionStyle}>
          <div className="mb-8">
            <button onClick={() => navigateTo('home')} className="flex items-center gap-2 text-[#6b7280] hover:text-white transition-colors text-sm">
              <ArrowLeft size={16} /> {t('common.back')}
            </button>
          </div>
          <Reveal>
            <div className="text-center mb-14">
              <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.network')}</p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">{t('landing.partnersTitle')}</h1>
              <p className="text-[#6b7280] max-w-2xl mx-auto">{t('landing.partnersSubtitle')}</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {PARTNER_BANKS.map((bank, i) => (
                <BankLogoCard key={bank.name} bank={bank} index={i} animate />
              ))}
            </div>
          <Reveal delay={400}>
            <div className="mt-14 text-center">
              <button onClick={onLogin} className="bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold px-10 py-4 rounded-xl hover:opacity-90 transition-opacity shadow-xl">
                {t('landing.openFree')}
              </button>
            </div>
          </Reveal>
        </div>
        <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} t={t} />
        <button onClick={() => setContactOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 bg-[#111215] border border-[#1e2128] rounded-2xl text-[#9ca3af] hover:text-white hover:border-[#C9A84C]/30 transition-all shadow-2xl text-sm font-medium">
          <MessageCircle size={16} className="text-[#C9A84C]" />
          {t('landing.supportMsg')}
        </button>
      </div>
    );
  }

  if (section === 'license') {
    return (
      <div className="min-h-screen bg-[#09090b] text-white">
        {Nav}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20" style={sectionStyle}>
          <div className="mb-8">
            <button onClick={() => navigateTo('home')} className="flex items-center gap-2 text-[#6b7280] hover:text-white transition-colors text-sm">
              <ArrowLeft size={16} /> {t('common.back')}
            </button>
          </div>
          <Reveal>
            <div className="text-center mb-14">
              <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.compliance')}</p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">{t('landing.licenseTitle')}</h1>
              <p className="text-[#6b7280] max-w-xl mx-auto">{t('landing.licenseSubtitle')}</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: Award, title: t('landing.licenseBankTitle'), desc: t('landing.licenseBankDesc'), badge: t('landing.active'), badgeColor: 'emerald' },
              { icon: Shield, title: t('landing.licenseAmlTitle'), desc: t('landing.licenseAmlDesc'), badge: t('landing.active'), badgeColor: 'emerald' },
              { icon: Users, title: t('landing.licenseProtTitle'), desc: t('landing.licenseProtDesc'), badge: t('landing.active'), badgeColor: 'emerald' },
            ].map(({ icon: Icon, title, desc, badge, badgeColor }, i) => (
              <Reveal key={title} delay={i * 150}>
                <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 hover:border-[#C9A84C]/20 transition-all h-full">
                  <div className="flex items-start justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/15 flex items-center justify-center">
                      <Icon size={22} className="text-[#C9A84C]" />
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badgeColor === 'emerald' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-amber-400 bg-amber-500/10 border-amber-500/20'}`}>
                      {badge}
                    </span>
                  </div>
                  <h3 className="text-white font-semibold mb-2">{title}</h3>
                  <p className="text-[#6b7280] text-sm leading-relaxed">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} t={t} />
        <button onClick={() => setContactOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 bg-[#111215] border border-[#1e2128] rounded-2xl text-[#9ca3af] hover:text-white hover:border-[#C9A84C]/30 transition-all shadow-2xl text-sm font-medium">
          <MessageCircle size={16} className="text-[#C9A84C]" />
          {t('landing.supportMsg')}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {Nav}

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1400" alt="hero" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-[#09090b]/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 w-full">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#C9A84C]/10 border border-[#C9A84C]/25 rounded-full text-[#C9A84C] text-xs font-semibold mb-8">
              <div className="w-1.5 h-1.5 rounded-full bg-[#C9A84C] animate-pulse" />
              {t('landing.heroTagline')}
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] mb-6">
              {t('landing.heroTitle1')}<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C9A84C] to-[#D4AF37]">
                {t('landing.heroTitle2')}
              </span>
            </h1>

            <p className="text-[#9ca3af] text-lg sm:text-xl leading-relaxed mb-10 max-w-xl">
              {t('landing.heroDesc')}
            </p>

            <div className="flex flex-col sm:flex-row items-start gap-4">
              <button onClick={onLogin}
                className="flex items-center gap-2 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold px-8 py-4 rounded-xl hover:opacity-90 transition-opacity shadow-xl text-base">
                {t('landing.openAccountFree')} <ArrowRight size={18} />
              </button>
              <ContactEmailButton className="flex items-center gap-2 px-8 py-4 rounded-xl border border-[#C9A84C]/30 text-[#C9A84C] hover:bg-[#C9A84C]/10 hover:border-[#C9A84C]/60 transition-all text-sm font-medium">
                <MessageCircle size={16} />
                {t('nav.contactUs')}
              </ContactEmailButton>
              <a
                href="https://drive.google.com/uc?export=download&id=1hIWa6COH8TPrqHXiKGlBiNDCnLPmSK31"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white hover:bg-gray-100 transition-colors shadow-lg"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3.18 23C2.52 23 2 22.48 2 21.82V6.27L13.09 17.36 3.18 23ZM14.91 16.27L3.82 5.18 21.27 2C21.93 2 22.45 2.52 22.45 3.18L14.91 16.27ZM13.09 18.64L22 13.09C22 13.75 21.48 14.27 20.82 14.27L13.09 18.64ZM2 4.73V4.73C2 4.07 2.52 3.55 3.18 3.55L13.09 5.36 2 4.73Z" fill="#000"/>
                </svg>
                <div className="flex flex-col leading-tight">
                  <span className="text-[9px] text-gray-500 uppercase tracking-wider font-medium">GET IT ON</span>
                  <span className="text-black font-bold text-sm">Google Play</span>
                </div>
                <div className="ml-1 flex items-center gap-1 bg-gray-100 rounded-full px-2 py-0.5">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="#1a1a1a" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  <span className="text-black text-xs font-bold">4.6</span>
                </div>
              </a>
            </div>

            <div className="flex items-center gap-6 mt-12">
              {STATS.slice(0, 3).map(s => (
                <div key={s.label} className="hidden sm:block">
                  <p className="text-2xl font-bold text-[#C9A84C]">{s.value}</p>
                  <p className="text-[#6b7280] text-xs mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <div className="w-5 h-8 border-2 border-[#4b5563] rounded-full flex justify-center pt-1.5">
            <div className="w-1 h-2 bg-[#C9A84C] rounded-full" />
          </div>
        </div>
      </section>

      {/* About tabs */}
      <section className="py-24 px-4 sm:px-6 border-t border-[#1e2128]">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.aboutNexus')}</p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('landing.aboutTitle')}</h2>
              <p className="text-[#6b7280] max-w-xl mx-auto">{t('landing.aboutSubtitle')}</p>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="flex justify-center mb-10">
              <div className="flex bg-[#111215] border border-[#1e2128] rounded-2xl p-1.5">
                {ABOUT_TABS.map((tab, i) => (
                  <button key={i} onClick={() => switchTab(i)}
                    className={`px-3 sm:px-6 py-2.5 rounded-xl text-sm font-medium transition-all ${activeAbout === i ? 'bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black' : 'text-[#6b7280] hover:text-white'}`}>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className={`relative rounded-2xl overflow-hidden aspect-[4/3] transition-all duration-200 ${animatingTab ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
              <img src={ABOUT_TABS[activeAbout].img} alt={ABOUT_TABS[activeAbout].title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
            <div className={`transition-all duration-200 ${animatingTab ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
              <h3 className="text-2xl sm:text-3xl font-bold mb-5">{ABOUT_TABS[activeAbout].title}</h3>
              <p className="text-[#9ca3af] leading-relaxed mb-8">{ABOUT_TABS[activeAbout].desc}</p>
              <button onClick={onLogin}
                className="flex items-center gap-2 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold px-7 py-3.5 rounded-xl hover:opacity-90 transition-opacity">
                {t('landing.registerNow')} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 sm:px-6 border-t border-[#1e2128]">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.services')}</p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('landing.servicesTitle')}</h2>
              <p className="text-[#6b7280] max-w-xl mx-auto">{t('landing.featuresDesc')}</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }, i) => (
              <Reveal key={title} delay={i * 70}>
                <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 hover:border-[#C9A84C]/25 hover:bg-[#131418] transition-all group h-full">
                  <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/15 flex items-center justify-center mb-5 group-hover:bg-[#C9A84C]/15 transition-colors">
                    <Icon size={22} className="text-[#C9A84C]" />
                  </div>
                  <h3 className="text-white font-semibold text-base mb-2">{title}</h3>
                  <p className="text-[#6b7280] text-sm leading-relaxed">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Banks */}
      <section className="py-24 px-4 sm:px-6 border-t border-[#1e2128]">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-14">
              <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.network')}</p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('landing.partnersTitle')}</h2>
              <p className="text-[#6b7280] max-w-xl mx-auto">{t('landing.partnersSubtitle')}</p>
            </div>
          </Reveal>
          <Reveal delay={200}>
            <PartnerSlider t={t} />
          </Reveal>
        </div>
      </section>

      {/* License */}
      <section className="py-24 px-4 sm:px-6 border-t border-[#1e2128]">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-14">
              <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.compliance')}</p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('landing.licenseTitle')}</h2>
              <p className="text-[#6b7280] max-w-xl mx-auto">{t('landing.licenseSubtitle')}</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: Award, title: t('landing.licenseBankTitle'), desc: t('landing.licenseBankDesc'), badge: t('landing.active'), badgeColor: 'emerald' },
              { icon: Shield, title: t('landing.licenseAmlTitle'), desc: t('landing.licenseAmlDesc'), badge: t('landing.active'), badgeColor: 'emerald' },
              { icon: Users, title: t('landing.licenseProtTitle'), desc: t('landing.licenseProtDesc'), badge: t('landing.active'), badgeColor: 'emerald' },
            ].map(({ icon: Icon, title, desc, badge, badgeColor }, i) => (
              <Reveal key={title} delay={i * 100}>
                <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 hover:border-[#C9A84C]/20 transition-all h-full">
                  <div className="flex items-start justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/15 flex items-center justify-center">
                      <Icon size={22} className="text-[#C9A84C]" />
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badgeColor === 'emerald' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-amber-400 bg-amber-500/10 border-amber-500/20'}`}>
                      {badge}
                    </span>
                  </div>
                  <h3 className="text-white font-semibold mb-2">{title}</h3>
                  <p className="text-[#6b7280] text-sm leading-relaxed">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 sm:px-6 border-t border-[#1e2128] bg-gradient-to-r from-[#C9A84C]/5 via-transparent to-[#C9A84C]/5">
        <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 80}>
              <p className="text-3xl font-bold text-[#C9A84C]">{s.value}</p>
              <p className="text-[#6b7280] text-sm mt-1">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-4 sm:px-6 border-t border-[#1e2128]">
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <div className="text-center mb-14">
              <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">FAQ</p>
              <h2 className="text-3xl sm:text-4xl font-bold">{t('landing.faqTitle')}</h2>
            </div>
          </Reveal>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <Reveal key={i} delay={i * 60}>
                <div className="bg-[#111215] border border-[#1e2128] rounded-xl overflow-hidden hover:border-[#C9A84C]/20 transition-colors">
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-5 text-left">
                    <span className="text-white text-sm font-medium">{faq.q}</span>
                    <ChevronRight size={16} className={`text-[#6b7280] transition-transform shrink-0 ml-3 ${openFaq === i ? 'rotate-90' : ''}`} />
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-5">
                      <p className="text-[#6b7280] text-sm leading-relaxed">{faq.a}</p>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 sm:px-6 border-t border-[#1e2128]">
        <div className="max-w-3xl mx-auto text-center">
          <Reveal>
            <div className="relative overflow-hidden bg-gradient-to-br from-[#1a1712] to-[#0e0f14] border border-[#C9A84C]/20 rounded-3xl p-10 sm:p-12">
              <div className="absolute top-0 left-1/2 w-64 h-64 opacity-10"
                style={{ background: 'radial-gradient(circle, #C9A84C, transparent)', transform: 'translate(-50%, -40%)' }} />
              <div className="relative">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center mb-6 shadow-lg">
                  <Building2 size={24} className="text-black" />
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('landing.ctaTitle')}</h2>
                <p className="text-[#9ca3af] mb-8 max-w-md mx-auto leading-relaxed">{t('landing.ctaDesc')}</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button onClick={onLogin}
                    className="bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold px-10 py-4 rounded-xl hover:opacity-90 transition-opacity shadow-xl">
                    {t('landing.openFree')}
                  </button>
                  <button onClick={() => setContactOpen(true)}
                    className="px-8 py-4 rounded-xl border border-[#2e3038] text-[#9ca3af] hover:text-white hover:border-[#3e4048] transition-all text-sm font-medium">
                    {t('landing.talkToUs')}
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1e2128] py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-8 mb-8">
            <div className="sm:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center">
                  <span className="text-black font-black text-xs">N</span>
                </div>
                <span className="font-bold tracking-wider">CHAIN NORD BANK</span>
              </div>
              <p className="text-[#6b7280] text-sm leading-relaxed max-w-xs">{t('landing.footerDesc')}</p>
            </div>
            <div>
              <p className="text-white text-xs uppercase tracking-wider font-semibold mb-3">{t('landing.footerPlatform')}</p>
              <div className="space-y-2 text-sm text-[#6b7280]">
                <button onClick={onLogin} className="block hover:text-white transition-colors">Dashboard</button>
                <button onClick={() => navigateTo('services')} className="block hover:text-white transition-colors">{t('landing.navServices')}</button>
                <button onClick={() => navigateTo('partners')} className="block hover:text-white transition-colors">{t('landing.navPartners')}</button>
                <button onClick={() => navigateTo('license')} className="block hover:text-white transition-colors">{t('landing.navLicense')}</button>
              </div>
            </div>
            <div>
              <p className="text-white text-xs uppercase tracking-wider font-semibold mb-3">{t('landing.footerSupport')}</p>
              <div className="space-y-2 text-sm text-[#6b7280]">
                <button onClick={() => setContactOpen(true)} className="block hover:text-white transition-colors">{t('landing.contactUs')}</button>
              </div>
            </div>
          </div>
          <div className="border-t border-[#1e2128] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[#4b5563] text-xs">
            <span>{t('landing.footerCopyright')}</span>
            <span>{t('landing.footerRegulated')}</span>
          </div>
        </div>
      </footer>

      <button onClick={() => setContactOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 bg-[#111215] border border-[#1e2128] rounded-2xl text-[#9ca3af] hover:text-white hover:border-[#C9A84C]/30 transition-all shadow-2xl text-sm font-medium">
        <MessageCircle size={16} className="text-[#C9A84C]" />
        <span>{t('landing.supportMsg')}</span>
      </button>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} t={t} />
    </div>
  );
}

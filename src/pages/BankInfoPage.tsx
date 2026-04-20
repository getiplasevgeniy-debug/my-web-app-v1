import { useState, useEffect, useRef, useCallback } from 'react';
import { Shield, Globe, Zap, Lock, CreditCard, BarChart3, Users, Award, Building2, ArrowRight, MessageCircle, X, Send, CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../lib/i18n';

interface BankInfoPageProps {
  onLogin?: () => void;
  onBack?: () => void;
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
      className="bg-[#111215] border border-[#1e2128] rounded-2xl p-5 flex flex-col items-center justify-center gap-3 hover:border-[#C9A84C]/20 transition-all hover:bg-[#131418] min-h-[150px] cursor-default"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(28px) scale(0.96)',
        transition: `opacity 0.55s ease ${index * 60}ms, transform 0.55s ease ${index * 60}ms`,
      }}
    >
      <div className="w-full h-14 flex items-center justify-center rounded-xl bg-white/5 px-3">
        {!imgErr ? (
          <img src={bank.logo} alt={bank.name} className="max-h-9 max-w-[110px] object-contain"
            onError={() => setImgErr(true)} />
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


function AnimatedSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), delay);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(30px)',
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export default function BankInfoPage({ onLogin, onBack }: BankInfoPageProps) {
  const { t } = useLanguage();

  const FEATURES = [
    { icon: Globe, title: t('landing.feat1Title'), desc: t('landing.feat1Desc') },
    { icon: Zap, title: t('landing.feat2Title'), desc: t('landing.feat2Desc') },
    { icon: Shield, title: t('landing.feat3Title'), desc: t('landing.feat3Desc') },
    { icon: CreditCard, title: t('landing.feat4Title'), desc: t('landing.feat4Desc') },
    { icon: BarChart3, title: t('landing.feat5Title'), desc: t('landing.feat5Desc') },
    { icon: Lock, title: t('landing.feat6Title'), desc: t('landing.feat6Desc') },
  ];

  const ABOUT_TABS = [
    { id: 'convenience', label: t('landing.tab1Label'), title: t('landing.tab1Title'), desc: t('landing.tab1Desc'), img: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { id: 'crypto', label: t('landing.tab2Label'), title: t('landing.tab2Title'), desc: t('landing.tab2Desc'), img: 'https://images.pexels.com/photos/7788009/pexels-photo-7788009.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { id: 'access', label: t('landing.tab3Label'), title: t('landing.tab3Title'), desc: t('landing.tab3Desc'), img: 'https://images.pexels.com/photos/6963944/pexels-photo-6963944.jpeg?auto=compress&cs=tinysrgb&w=800' },
  ];

  const STATS = [
    { value: '150+', label: t('landing.statCountries') },
    { value: '$2.4B+', label: t('landing.statAum') },
    { value: '99.97%', label: t('landing.statUptime') },
    { value: '12+', label: t('landing.statBanks') },
  ];
  const [activeAbout, setActiveAbout] = useState(0);
  const [partnerSlide, setPartnerSlide] = useState(0);
  const [partnerAnimating, setPartnerAnimating] = useState(false);
  const [partnerDir, setPartnerDir] = useState<'next' | 'prev'>('next');
  const [contactOpen, setContactOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [animatingTab, setAnimatingTab] = useState(false);
  const sliderRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const CARDS_PER_SLIDE = 4;
  const totalSlides = Math.ceil(PARTNER_BANKS.length / CARDS_PER_SLIDE);

  const [cardKey, setCardKey] = useState(0);

  const goToSlide = useCallback((next: number, dir: 'next' | 'prev') => {
    if (partnerAnimating) return;
    setPartnerDir(dir);
    setPartnerAnimating(true);
    setTimeout(() => {
      setPartnerSlide(next);
      setCardKey(k => k + 1);
      setPartnerAnimating(false);
    }, 280);
  }, [partnerAnimating]);

  useEffect(() => {
    sliderRef.current = setInterval(() => goToSlide((partnerSlide + 1) % totalSlides, 'next'), 4000);
    return () => { if (sliderRef.current) clearInterval(sliderRef.current); };
  }, [partnerSlide, totalSlides, goToSlide]);

  function switchTab(i: number) {
    setAnimatingTab(true);
    setTimeout(() => { setActiveAbout(i); setAnimatingTab(false); }, 200);
  }

  async function handleContact(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('contact_leads').insert({ ...form, user_id: user?.id ?? null });
    setSubmitted(true);
    setSubmitting(false);
    setForm({ name: '', email: '', phone: '', message: '' });
  }

  const visibleBanks = PARTNER_BANKS.slice(partnerSlide * CARDS_PER_SLIDE, partnerSlide * CARDS_PER_SLIDE + CARDS_PER_SLIDE);

  return (
    <div className="text-white">
      {onBack && (
        <div className="mb-6">
          <button onClick={onBack} className="text-[#6b7280] hover:text-white transition-colors text-sm flex items-center gap-1">
            ← Back
          </button>
        </div>
      )}

      {/* About Tabs */}
      <section className="pb-16">
        <AnimatedSection>
          <div className="text-center mb-10">
            <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.aboutNexus')}</p>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">{t('landing.aboutTitle')}</h2>
            <p className="text-[#6b7280] max-w-xl mx-auto">{t('landing.aboutSubtitle')}</p>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={200}>
          <div className="flex justify-center mb-10">
            <div className="flex bg-[#111215] border border-[#1e2128] rounded-2xl p-1.5">
              {ABOUT_TABS.map((tab, i) => (
                <button key={tab.id} onClick={() => switchTab(i)}
                  className={`px-3 sm:px-6 py-2.5 rounded-xl text-sm font-medium transition-all ${activeAbout === i ? 'bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black' : 'text-[#6b7280] hover:text-white'}`}>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className={`relative rounded-2xl overflow-hidden aspect-[4/3] transition-all duration-200 ${animatingTab ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
            <img src={ABOUT_TABS[activeAbout].img} alt={ABOUT_TABS[activeAbout].title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          </div>
          <div className={`transition-all duration-200 ${animatingTab ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
            <h3 className="text-2xl sm:text-3xl font-bold mb-5">{ABOUT_TABS[activeAbout].title}</h3>
            <p className="text-[#9ca3af] leading-relaxed mb-8 text-lg">{ABOUT_TABS[activeAbout].desc}</p>
            {onLogin && (
              <button onClick={onLogin} className="flex items-center gap-2 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold px-7 py-3.5 rounded-xl hover:opacity-90 transition-opacity">
                {t('landing.openAccount')} <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 border-t border-[#1e2128]">
        <AnimatedSection>
          <div className="text-center mb-14">
            <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.services')}</p>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('landing.servicesTitle')}</h2>
          </div>
        </AnimatedSection>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <AnimatedSection key={title} delay={i * 80}>
              <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 hover:border-[#C9A84C]/25 hover:bg-[#131418] transition-all group h-full">
                <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/15 flex items-center justify-center mb-5 group-hover:bg-[#C9A84C]/15 transition-colors">
                  <Icon size={22} className="text-[#C9A84C]" />
                </div>
                <h3 className="text-white font-semibold text-base mb-2">{title}</h3>
                <p className="text-[#6b7280] text-sm leading-relaxed">{desc}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* Partner Banks */}
      <section className="py-16 border-t border-[#1e2128]">
        <AnimatedSection>
          <div className="text-center mb-12">
            <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.network')}</p>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('landing.partnersTitle')}</h2>
            <p className="text-[#6b7280] max-w-xl mx-auto">{t('landing.partnersSubtitle')}</p>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={200}>
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-4"
            style={{
              opacity: partnerAnimating ? 0 : 1,
              transform: partnerAnimating ? `translateX(${partnerDir === 'next' ? '-24px' : '24px'})` : 'translateX(0)',
              transition: 'opacity 0.28s ease, transform 0.28s ease',
            }}
          >
            {visibleBanks.map((bank, i) => (
              <BankLogoCard key={`${cardKey}-${bank.name}`} bank={bank} index={i} animate />
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 mt-6">
            <button onClick={() => goToSlide((partnerSlide - 1 + totalSlides) % totalSlides, 'prev')}
              className="w-9 h-9 rounded-full border border-[#1e2128] bg-[#111215] flex items-center justify-center text-[#6b7280] hover:text-white hover:border-[#C9A84C]/40 transition-all">
              <ChevronLeft size={16} />
            </button>
            <div className="flex gap-1.5">
              {Array.from({ length: totalSlides }).map((_, i) => (
                <button key={i} onClick={() => goToSlide(i, i > partnerSlide ? 'next' : 'prev')}
                  className={`h-1.5 rounded-full transition-all duration-300 ${partnerSlide === i ? 'w-6 bg-[#C9A84C]' : 'w-1.5 bg-[#2e3038]'}`} />
              ))}
            </div>
            <button onClick={() => goToSlide((partnerSlide + 1) % totalSlides, 'next')}
              className="w-9 h-9 rounded-full border border-[#1e2128] bg-[#111215] flex items-center justify-center text-[#6b7280] hover:text-white hover:border-[#C9A84C]/40 transition-all">
              <ChevronRight size={16} />
            </button>
          </div>
        </AnimatedSection>
      </section>

      {/* License */}
      <section className="py-16 border-t border-[#1e2128]">
        <AnimatedSection>
          <div className="text-center mb-12">
            <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{t('landing.compliance')}</p>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('landing.licenseTitle')}</h2>
          </div>
        </AnimatedSection>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            { icon: Award, title: t('landing.licenseBankTitle'), desc: t('landing.licenseBankDesc'), isActive: false },
            { icon: Shield, title: t('landing.licenseAmlTitle'), desc: t('landing.licenseAmlDesc'), isActive: true },
            { icon: Users, title: t('landing.licenseProtTitle'), desc: t('landing.licenseProtDesc'), isActive: true },
          ].map(({ icon: Icon, title, desc, isActive }, i) => (
            <AnimatedSection key={title} delay={i * 150}>
              <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6 hover:border-[#C9A84C]/20 transition-all h-full">
                <div className="flex items-start justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/15 flex items-center justify-center">
                    <Icon size={22} className="text-[#C9A84C]" />
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${isActive ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-amber-400 bg-amber-500/10 border-amber-500/20'}`}>
                    {isActive ? t('landing.active') : t('landing.comingSoon')}
                  </span>
                </div>
                <h3 className="text-white font-semibold mb-2">{title}</h3>
                <p className="text-[#6b7280] text-sm leading-relaxed">{desc}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 border-t border-[#1e2128] bg-gradient-to-r from-[#C9A84C]/5 via-transparent to-[#C9A84C]/5 rounded-2xl">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {STATS.map((s, i) => (
            <AnimatedSection key={s.label} delay={i * 100}>
              <p className="text-3xl font-bold text-[#C9A84C]">{s.value}</p>
              <p className="text-[#6b7280] text-sm mt-1">{s.label}</p>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* CTA */}
      {onLogin && (
        <section className="py-16 border-t border-[#1e2128]">
          <AnimatedSection>
            <div className="max-w-2xl mx-auto text-center">
              <div className="bg-gradient-to-br from-[#1a1712] to-[#0e0f14] border border-[#C9A84C]/20 rounded-3xl p-10">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center mb-6">
                  <Building2 size={24} className="text-black" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold mb-4">{t('landing.ctaTitle')}</h2>
                <p className="text-[#9ca3af] mb-8">{t('landing.ctaDesc')}</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button onClick={onLogin} className="bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold px-10 py-3.5 rounded-xl hover:opacity-90 transition-opacity">
                    {t('landing.openFree')}
                  </button>
                  <button onClick={() => setContactOpen(true)} className="px-8 py-3.5 rounded-xl border border-[#2e3038] text-[#9ca3af] hover:text-white hover:border-[#3e4048] transition-all text-sm">
                    {t('landing.contactSupport')}
                  </button>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </section>
      )}

      {/* Floating support */}
      <button onClick={() => setContactOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 bg-[#111215] border border-[#1e2128] rounded-2xl text-[#9ca3af] hover:text-white hover:border-[#C9A84C]/30 transition-all shadow-2xl text-sm font-medium">
        <MessageCircle size={16} className="text-[#C9A84C]" />
        {t('landing.supportMsg')}
      </button>

      {contactOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => { setContactOpen(false); setSubmitted(false); }} />
          <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-[#1e2128]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                  <MessageCircle size={16} className="text-[#C9A84C]" />
                </div>
                <h2 className="text-white font-semibold">{t('landing.contactTitle')}</h2>
              </div>
              <button onClick={() => { setContactOpen(false); setSubmitted(false); }} className="w-8 h-8 rounded-lg bg-[#1a1b22] border border-[#1e2128] flex items-center justify-center text-[#6b7280] hover:text-white transition-colors">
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
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { supabase } from './lib/supabase';
import { Page } from './lib/types';
import AppLayout from './components/layout/AppLayout';
import { DisplayCurrencyProvider } from './lib/displayCurrencyContext';
import { ThemeProvider } from './lib/themeContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import DepositPage from './pages/DepositPage';
import WithdrawPage from './pages/WithdrawPage';
import TransferPage from './pages/TransferPage';
import VerificationPage from './pages/VerificationPage';
import AdminPage from './pages/AdminPage';
import CreditPage from './pages/CreditPage';
import PremiumCardsPage from './pages/PremiumCardsPage';
import BankInfoPage from './pages/BankInfoPage';
import SettingsPage from './pages/SettingsPage';
import ConvertPage from './pages/ConvertPage';

function AppInner() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const [page, setPage] = useState<Page>('landing');

  useEffect(() => {
    if (!loading) {
      if (user && profile) {
        if (profile.account_status === 'pending') {
          supabase.auth.signOut();
          setPage('auth');
        } else if (page === 'landing' || page === 'auth') {
          setPage('dashboard');
        }
      } else if (!user) {
        if (page !== 'landing' && page !== 'auth') {
          setPage('landing');
        }
      }
    }
  }, [user, profile, loading]);

  useEffect(() => {
    if (!user) return;
    async function pingPresence() {
      await supabase.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', user!.id);
    }
    pingPresence();
    const interval = setInterval(pingPresence, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const ALLOWED_WHEN_RESTRICTED: Page[] = ['deposit', 'bank-info', 'settings', 'dashboard', 'verification'];

  function navigate(p: Page) {
    if (!user && p !== 'landing' && p !== 'auth' && p !== 'bank-info') {
      setPage('auth');
      return;
    }
    if (p === 'admin' && !profile?.is_admin) return;

    if (profile) {
      const notApproved =
        profile.account_status === 'pending' ||
        profile.verification_status !== 'approved';
      if (notApproved && !ALLOWED_WHEN_RESTRICTED.includes(p) && !profile.is_admin) return;
    }

    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center">
            <span className="text-black font-black text-xl">C</span>
          </div>
          <div className="w-6 h-6 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) {
    if (page === 'auth') {
      return <AuthPage onBack={() => setPage('landing')} />;
    }
    if (page === 'bank-info') {
      return <BankInfoPage onLogin={() => setPage('auth')} onBack={() => setPage('landing')} />;
    }
    return <LandingPage onLogin={() => setPage('auth')} onBankInfo={() => setPage('bank-info')} />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <DashboardPage profile={profile} navigate={navigate} />;
      case 'deposit':
        return <DepositPage profile={profile} />;
      case 'withdraw':
        return <WithdrawPage profile={profile} />;
      case 'transfer':
        return <TransferPage profile={profile} />;
      case 'convert':
        return <ConvertPage profile={profile} />;
      case 'verification':
        return <VerificationPage profile={profile} onProfileUpdate={refreshProfile} />;
      case 'credit':
        return <CreditPage profile={profile} />;
      case 'premium-cards':
        return <PremiumCardsPage profile={profile} />;
      case 'bank-info':
        return <BankInfoPage onLogin={() => navigate('dashboard')} onBack={() => navigate('dashboard')} />;
      case 'settings':
        return <SettingsPage profile={profile} onProfileUpdate={refreshProfile} />;
      case 'admin':
        return profile.is_admin ? <AdminPage /> : <DashboardPage profile={profile} navigate={navigate} />;
      default:
        return <DashboardPage profile={profile} navigate={navigate} />;
    }
  };

  return (
    <DisplayCurrencyProvider userId={user?.id ?? null}>
      <AppLayout currentPage={page} navigate={navigate} profile={profile}>
        {renderPage()}
      </AppLayout>
    </DisplayCurrencyProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}

import { useState, useEffect, useRef } from 'react';
import { CheckCircle, XCircle, Clock, Users, MessageSquare, ChevronRight, ArrowLeft, Plus, Minus, RefreshCw, UserCheck, CreditCard, Bitcoin, Upload, ExternalLink, Lock, Unlock, TrendingDown, Package, Truck, Settings, Save, FileText, Trash2, ShieldOff, ShieldCheck, Shield, Pencil, Send, Bell, UserPlus, RotateCcw, Eye, EyeOff, Crown, Star, Sliders, ArrowRightLeft, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile, Account, Card, VerificationDocument, ContactLead, Transaction, PhysicalCardOrder, CreditApplication, PremiumCardOrder, UserCardPricing, Conversion } from '../lib/types';
import { formatCurrency, formatDate, FIAT_CURRENCIES, CRYPTO_CURRENCIES } from '../lib/utils';
import { useLanguage } from '../lib/i18n';

type AdminTab = 'users' | 'registrations' | 'requests' | 'conversions' | 'leads' | 'credits' | 'premium-cards' | 'settings';

interface FullUser {
  profile: Profile;
  accounts: Account[];
  cards: Card[];
  documents: VerificationDocument[];
  withdrawals: Transaction[];
  cardOrders: PhysicalCardOrder[];
}

export default function AdminPage() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<AdminTab>('users');
  const [currentAdminId, setCurrentAdminId] = useState<string | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [allWithdrawals, setAllWithdrawals] = useState<(Transaction & { profile?: Profile })[]>([]);
  const [allCardOrders, setAllCardOrders] = useState<(PhysicalCardOrder & { profile?: Profile })[]>([]);
  const [selectedUser, setSelectedUser] = useState<FullUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [balanceModal, setBalanceModal] = useState<{ account: Account; op: 'add' | 'sub' } | null>(null);
  const [balanceAmount, setBalanceAmount] = useState('');
  const [blockModal, setBlockModal] = useState<{ card: Card } | null>(null);
  const [blockReason, setBlockReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [cryptoAddresses, setCryptoAddresses] = useState<Record<string, string>>({});
  const [cryptoAddressesSaving, setCryptoAddressesSaving] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const kycUploadRef = useRef<HTMLInputElement>(null);
  const [kycUploading, setKycUploading] = useState(false);
  const [kycDocType, setKycDocType] = useState('national_id');
  const [kycUploadModal, setKycUploadModal] = useState(false);
  const [trackingInput, setTrackingInput] = useState<Record<string, string>>({});
  const [usdtAddress, setUsdtAddress] = useState('');
  const [usdtAddressSaving, setUsdtAddressSaving] = useState(false);
  const [usdtAddressSaved, setUsdtAddressSaved] = useState(false);
  const [creditApplications, setCreditApplications] = useState<(CreditApplication & { profile?: Profile })[]>([]);
  const [selectedCredit, setSelectedCredit] = useState<CreditApplication | null>(null);
  const [creditNotes, setCreditNotes] = useState('');
  const [creditApprovedAmount, setCreditApprovedAmount] = useState('');
  const [creditRate, setCreditRate] = useState('');
  const [creditTerm, setCreditTerm] = useState('');
  const [manualTxModal, setManualTxModal] = useState(false);
  const [manualTxType, setManualTxType] = useState<'deposit' | 'withdrawal' | 'transfer'>('deposit');
  const [manualTxMethod, setManualTxMethod] = useState('bank_transfer');
  const [manualTxAmount, setManualTxAmount] = useState('');
  const [manualTxCurrency, setManualTxCurrency] = useState('EUR');
  const [manualTxDescription, setManualTxDescription] = useState('');
  const [manualTxDate, setManualTxDate] = useState('');
  const [manualTxStatus, setManualTxStatus] = useState<'completed' | 'pending' | 'failed'>('completed');
  const [manualTxSaving, setManualTxSaving] = useState(false);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [editProfileModal, setEditProfileModal] = useState(false);
  const [editProfileData, setEditProfileData] = useState({
    first_name: '', last_name: '', email: '', phone: '',
    date_of_birth: '', country: '', city: '', address: '', postal_code: '',
  });
  const [replyModal, setReplyModal] = useState<{ lead: ContactLead } | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replySaving, setReplySaving] = useState(false);
  const [userTransactions, setUserTransactions] = useState<Transaction[]>([]);
  const [pendingRegistrations, setPendingRegistrations] = useState<Profile[]>([]);
  const [rejectRegistrationModal, setRejectRegistrationModal] = useState<Profile | null>(null);
  const [rejectWithdrawalModal, setRejectWithdrawalModal] = useState<{ txId: string; userId: string; amount: number; currency: string } | null>(null);
  const [rejectWithdrawalComment, setRejectWithdrawalComment] = useState('');
  const [notificationModal, setNotificationModal] = useState(false);
  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState<'info' | 'success' | 'warning' | 'error'>('info');
  const [notificationSaving, setNotificationSaving] = useState(false);
  const [resetPasswordModal, setResetPasswordModal] = useState(false);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [resetPasswordConfirm, setResetPasswordConfirm] = useState('');
  const [resetPasswordSaving, setResetPasswordSaving] = useState(false);
  const [resetPasswordShowNew, setResetPasswordShowNew] = useState(false);
  const [resetPasswordShowConfirm, setResetPasswordShowConfirm] = useState(false);
  const [premiumCardOrders, setPremiumCardOrders] = useState<(PremiumCardOrder & { profile?: Profile })[]>([]);
  const [pendingConversions, setPendingConversions] = useState<(Conversion & { profile?: Profile })[]>([]);
  const [conversionActionLoading, setConversionActionLoading] = useState<string | null>(null);
  const [premiumPricingModal, setPremiumPricingModal] = useState<{ userId: string; userName: string } | null>(null);
  const [premiumPricingData, setPremiumPricingData] = useState<UserCardPricing[]>([]);
  const [premiumPricingLoading, setPremiumPricingLoading] = useState(false);
  const [premiumPricingSaving, setPremiumPricingSaving] = useState(false);
  const [premiumPricingEdits, setPremiumPricingEdits] = useState<Record<string, {
    price: string; plan_name: string; features: string; is_popular: boolean; enabled: boolean;
  }>>({});
  const [editTxModal, setEditTxModal] = useState<Transaction | null>(null);
  const [editTxFields, setEditTxFields] = useState({
    amount: '', currency: '', method: '', description: '', destination: '', custom_date: '',
  });
  const [editTxSaving, setEditTxSaving] = useState(false);

  useEffect(() => {
    loadData();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setCurrentAdminId(data.user.id);
    });
  }, []);

  async function loadData() {
    setLoading(true);
    const [usersRes, leadsRes, withdrawRes, cardOrderRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('contact_leads').select('*').order('created_at', { ascending: false }),
      supabase.from('transactions').select('*').eq('type', 'withdrawal').order('created_at', { ascending: false }),
      supabase.from('physical_card_orders').select('*').order('created_at', { ascending: false }),
    ]);
    const profilesList: Profile[] = usersRes.data ?? [];
    if (profilesList.length) setUsers(profilesList);
    setPendingRegistrations(profilesList.filter(p => p.account_status === 'pending' && !p.is_admin));
    if (leadsRes.data) setLeads(leadsRes.data);

    if (withdrawRes.data) {
      const enriched = withdrawRes.data.map(tx => ({
        ...tx,
        profile: profilesList.find(p => p.id === tx.user_id),
      }));
      setAllWithdrawals(enriched);
    }
    if (cardOrderRes.data) {
      const enriched = cardOrderRes.data.map(o => ({
        ...o,
        profile: profilesList.find(p => p.id === o.user_id),
      }));
      setAllCardOrders(enriched);
    }
    const settingsRes = await supabase.from('app_settings').select('*').eq('key', 'usdt_payment_address').maybeSingle();
    if (settingsRes.data) setUsdtAddress(settingsRes.data.value);
    const creditRes = await supabase.from('credit_applications').select('*').order('created_at', { ascending: false });
    if (creditRes.data) {
      const enriched = creditRes.data.map((c: CreditApplication) => ({
        ...c,
        profile: profilesList.find(p => p.id === c.user_id),
      }));
      setCreditApplications(enriched);
    }
    const premiumRes = await supabase.from('premium_card_orders').select('*').order('created_at', { ascending: false });
    if (premiumRes.data) {
      const enriched = premiumRes.data.map((o: PremiumCardOrder) => ({
        ...o,
        profile: profilesList.find(p => p.id === o.user_id),
      }));
      setPremiumCardOrders(enriched);
    }
    const convRes = await supabase.from('conversions').select('*').order('created_at', { ascending: false });
    if (convRes.data) {
      const enriched = convRes.data.map((c: Conversion) => ({
        ...c,
        profile: profilesList.find(p => p.id === c.user_id),
      }));
      setPendingConversions(enriched);
    }
    setLoading(false);
  }

  async function updateCreditApplication(id: string, status: 'approved' | 'rejected') {
    setSaving(true);
    const updates: Partial<CreditApplication> = {
      status,
      admin_notes: creditNotes,
    };
    if (status === 'approved') {
      if (creditApprovedAmount) updates.approved_amount = parseFloat(creditApprovedAmount);
      if (creditRate) updates.interest_rate = parseFloat(creditRate);
      if (creditTerm) updates.term_months = parseInt(creditTerm);
    }
    await supabase.from('credit_applications').update(updates).eq('id', id);
    setCreditApplications(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    setSelectedCredit(null);
    setCreditNotes('');
    setCreditApprovedAmount('');
    setCreditRate('');
    setCreditTerm('');
    setSaving(false);
  }

  async function saveUsdtAddress() {
    setUsdtAddressSaving(true);
    await supabase.from('app_settings').upsert({ key: 'usdt_payment_address', value: usdtAddress, updated_at: new Date().toISOString() });
    setUsdtAddressSaved(true);
    setTimeout(() => setUsdtAddressSaved(false), 2000);
    setUsdtAddressSaving(false);
  }

  async function updatePremiumOrderStatus(orderId: string, status: PremiumCardOrder['status']) {
    await supabase.from('premium_card_orders').update({ status }).eq('id', orderId);
    setPremiumCardOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  }

  async function openPricingModal(userId: string, userName: string) {
    setPremiumPricingModal({ userId, userName });
    setPremiumPricingLoading(true);
    const { data } = await supabase.from('user_card_pricing').select('*').eq('user_id', userId);
    const existing: UserCardPricing[] = data ?? [];
    setPremiumPricingData(existing);
    const defaults: Record<string, { price: string; plan_name: string; features: string; is_popular: boolean; enabled: boolean }> = {};
    const tiers: PremiumCardOrder['tier'][] = ['silver', 'gold', 'platinum', 'black'];
    const defaultPrices: Record<string, number> = { silver: 150, gold: 250, platinum: 500, black: 750 };
    tiers.forEach(tier => {
      const found = existing.find(e => e.tier === tier);
      defaults[tier] = {
        price: found ? String(found.price) : String(defaultPrices[tier]),
        plan_name: found ? found.plan_name : '',
        features: found ? found.features.join('\n') : '',
        is_popular: found ? found.is_popular : false,
        enabled: !!found,
      };
    });
    setPremiumPricingEdits(defaults);
    setPremiumPricingLoading(false);
  }

  async function savePremiumPricing() {
    if (!premiumPricingModal) return;
    setPremiumPricingSaving(true);
    const tiers: PremiumCardOrder['tier'][] = ['silver', 'gold', 'platinum', 'black'];
    for (const tier of tiers) {
      const edit = premiumPricingEdits[tier];
      if (!edit) continue;
      if (edit.enabled) {
        const featuresArr = edit.features.split('\n').map(f => f.trim()).filter(Boolean);
        await supabase.from('user_card_pricing').upsert({
          user_id: premiumPricingModal.userId,
          tier,
          price: parseFloat(edit.price) || 0,
          plan_name: edit.plan_name,
          features: featuresArr,
          is_popular: edit.is_popular,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id,tier' });
      } else {
        await supabase.from('user_card_pricing').delete().eq('user_id', premiumPricingModal.userId).eq('tier', tier);
      }
    }
    setPremiumPricingSaving(false);
    setPremiumPricingModal(null);
  }

  async function setAnyTransactionStatus(txId: string, status: 'completed' | 'pending' | 'failed') {
    setSaving(true);
    await supabase.from('transactions').update({ status }).eq('id', txId);
    setUserTransactions(prev => prev.map(t => t.id === txId ? { ...t, status } : t));
    setAllWithdrawals(prev => prev.map(w => w.id === txId ? { ...w, status } : w));
    if (selectedUser) {
      setSelectedUser(prev => prev ? {
        ...prev,
        withdrawals: prev.withdrawals.map(w => w.id === txId ? { ...w, status } : w),
      } : null);
    }
    setSaving(false);
  }

  async function approveConversion(conv: Conversion & { profile?: Profile }) {
    setConversionActionLoading(conv.id);
    const { data: accounts } = await supabase.from('accounts').select('*').eq('user_id', conv.user_id);
    if (!accounts) { setConversionActionLoading(null); return; }
    const fromAccount = accounts.find(a => a.currency === conv.from_currency);
    const toAccount = accounts.find(a => a.currency === conv.to_currency);
    if (!fromAccount || !toAccount) { setConversionActionLoading(null); return; }
    await Promise.all([
      supabase.from('accounts').update({ balance: fromAccount.balance - conv.from_amount }).eq('id', fromAccount.id),
      supabase.from('accounts').update({ balance: toAccount.balance + conv.to_amount }).eq('id', toAccount.id),
    ]);
    await supabase.from('conversions').update({ status: 'completed' }).eq('id', conv.id);
    setPendingConversions(prev => prev.map(c => c.id === conv.id ? { ...c, status: 'completed' } : c));
    setConversionActionLoading(null);
  }

  async function rejectConversion(convId: string) {
    setConversionActionLoading(convId);
    await supabase.from('conversions').update({ status: 'pending' }).eq('id', convId);
    setPendingConversions(prev => prev.filter(c => c.id !== convId));
    setConversionActionLoading(null);
  }

  async function setWithdrawalStatus(txId: string, status: 'completed' | 'failed', adminComment?: string) {
    setSaving(true);
    const updates: Record<string, unknown> = { status };
    if (adminComment !== undefined) updates.admin_comment = adminComment;
    await supabase.from('transactions').update(updates).eq('id', txId);
    setAllWithdrawals(prev => prev.map(w => w.id === txId ? { ...w, status, admin_comment: adminComment ?? w.admin_comment } : w));
    setUserTransactions(prev => prev.map(t => t.id === txId ? { ...t, status, admin_comment: adminComment ?? t.admin_comment } : t));
    if (selectedUser) {
      const tx = selectedUser.withdrawals.find(w => w.id === txId);
      if (tx && status === 'failed') {
        const account = selectedUser.accounts.find(a => a.currency === tx.currency);
        if (account) {
          const newBalance = account.balance + tx.amount;
          await supabase.from('accounts').update({ balance: newBalance }).eq('id', account.id);
          setSelectedUser(prev => prev ? {
            ...prev,
            accounts: prev.accounts.map(a => a.id === account.id ? { ...a, balance: newBalance } : a),
            withdrawals: prev.withdrawals.map(w => w.id === txId ? { ...w, status, admin_comment: adminComment ?? w.admin_comment } : w),
          } : null);
        } else {
          setSelectedUser(prev => prev ? {
            ...prev,
            withdrawals: prev.withdrawals.map(w => w.id === txId ? { ...w, status, admin_comment: adminComment ?? w.admin_comment } : w),
          } : null);
        }
      } else {
        setSelectedUser(prev => prev ? {
          ...prev,
          withdrawals: prev.withdrawals.map(w => w.id === txId ? { ...w, status, admin_comment: adminComment ?? w.admin_comment } : w),
        } : null);
      }
    }
    setSaving(false);
  }

  async function confirmRejectWithdrawal() {
    if (!rejectWithdrawalModal) return;
    await setWithdrawalStatus(rejectWithdrawalModal.txId, 'failed', rejectWithdrawalComment.trim() || undefined);
    setRejectWithdrawalModal(null);
    setRejectWithdrawalComment('');
  }

  async function setCardOrderStatus(orderId: string, status: PhysicalCardOrder['status'], tracking?: string) {
    setSaving(true);
    const updates: Partial<PhysicalCardOrder> = { status };
    if (tracking !== undefined) updates.tracking_number = tracking;
    await supabase.from('physical_card_orders').update(updates).eq('id', orderId);
    setAllCardOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...updates } : o));
    if (selectedUser) {
      setSelectedUser(prev => prev ? {
        ...prev,
        cardOrders: prev.cardOrders.map(o => o.id === orderId ? { ...o, ...updates } : o),
      } : null);
    }
    setSaving(false);
  }

  async function openUser(profile: Profile) {
    const [accRes, cardRes, docRes, withdrawRes, cardOrderRes, txRes] = await Promise.all([
      supabase.from('accounts').select('*').eq('user_id', profile.id),
      supabase.from('cards').select('*').eq('user_id', profile.id),
      supabase.from('verification_documents').select('*').eq('user_id', profile.id),
      supabase.from('transactions').select('*').eq('user_id', profile.id).eq('type', 'withdrawal').order('created_at', { ascending: false }),
      supabase.from('physical_card_orders').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
      supabase.from('transactions').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
    ]);
    setUserTransactions(txRes.data ?? []);
    const docs = docRes.data ?? [];
    setSelectedUser({
      profile,
      accounts: accRes.data ?? [],
      cards: cardRes.data ?? [],
      documents: docs,
      withdrawals: withdrawRes.data ?? [],
      cardOrders: cardOrderRes.data ?? [],
    });
    setCryptoAddresses(profile.crypto_deposit_addresses ?? {});

    const urlMap: Record<string, string> = {};
    for (const doc of docs) {
      const path = extractStoragePath(doc.file_url);
      if (path) {
        const { data, error } = await supabase.storage.from('verification-docs').createSignedUrl(path, 3600);
        if (data?.signedUrl) {
          urlMap[doc.id] = data.signedUrl;
        } else {
          console.error('Failed to create signed URL for doc', doc.id, error);
          if (doc.file_url) urlMap[doc.id] = doc.file_url;
        }
      } else if (doc.file_url) {
        urlMap[doc.id] = doc.file_url;
      }
    }
    setSignedUrls(urlMap);
  }

  function extractStoragePath(fileUrl: string): string | null {
    try {
      const url = new URL(fileUrl);
      const parts = url.pathname.split('/verification-docs/');
      return parts[1] ?? null;
    } catch {
      return null;
    }
  }

  async function activateAccount(userId: string) {
    setSaving(true);
    await supabase.from('profiles').update({ account_status: 'active' }).eq('id', userId);
    const updated = users.map(u => u.id === userId ? { ...u, account_status: 'active' as const } : u);
    setUsers(updated);
    setPendingRegistrations(prev => prev.filter(p => p.id !== userId));
    if (selectedUser?.profile.id === userId) {
      setSelectedUser(prev => prev ? { ...prev, profile: { ...prev.profile, account_status: 'active' } } : null);
    }
    setSaving(false);
  }

  async function approveRegistration(profile: Profile) {
    setSaving(true);
    await supabase.from('profiles').update({ account_status: 'active' }).eq('id', profile.id);
    await supabase.from('notifications').insert({
      user_id: profile.id,
      title: 'Account Approved',
      message: 'Your registration has been approved. You can now log in and complete your verification.',
      type: 'success',
    });
    setUsers(prev => prev.map(u => u.id === profile.id ? { ...u, account_status: 'active' as const } : u));
    setPendingRegistrations(prev => prev.filter(p => p.id !== profile.id));
    setSaving(false);
  }

  async function rejectRegistration(profile: Profile) {
    setSaving(true);
    await supabase.from('profiles').update({ account_status: 'suspended' }).eq('id', profile.id);
    await supabase.from('notifications').insert({
      user_id: profile.id,
      title: 'Registration Rejected',
      message: 'Your registration application has been reviewed and was not approved. Please contact support for more information.',
      type: 'error',
    });
    setUsers(prev => prev.map(u => u.id === profile.id ? { ...u, account_status: 'suspended' as const } : u));
    setPendingRegistrations(prev => prev.filter(p => p.id !== profile.id));
    setRejectRegistrationModal(null);
    setSaving(false);
  }

  async function setVerificationStatus(userId: string, status: 'approved' | 'rejected') {
    setSaving(true);
    await supabase.from('profiles').update({ verification_status: status }).eq('id', userId);
    const updated = users.map(u => u.id === userId ? { ...u, verification_status: status } : u);
    setUsers(updated);
    if (selectedUser?.profile.id === userId) {
      setSelectedUser(prev => prev ? { ...prev, profile: { ...prev.profile, verification_status: status } } : null);
    }
    setSaving(false);
  }

  async function applyBalance() {
    if (!balanceModal || !balanceAmount) return;
    setSaving(true);
    const { account, op } = balanceModal;
    const delta = op === 'add' ? parseFloat(balanceAmount) : -parseFloat(balanceAmount);
    const newBalance = Math.max(0, account.balance + delta);
    await supabase.from('accounts').update({ balance: newBalance }).eq('id', account.id);
    if (selectedUser) {
      setSelectedUser(prev => prev ? {
        ...prev,
        accounts: prev.accounts.map(a => a.id === account.id ? { ...a, balance: newBalance } : a),
      } : null);
    }
    setBalanceModal(null);
    setBalanceAmount('');
    setSaving(false);
  }

  async function toggleCardBlock(card: Card) {
    if (!card.is_blocked) {
      setBlockModal({ card });
      setBlockReason('');
    } else {
      setSaving(true);
      await supabase.from('cards').update({ is_blocked: false, block_reason: '' }).eq('id', card.id);
      if (selectedUser) {
        await supabase.from('notifications').insert({
          user_id: selectedUser.profile.id,
          title: 'Card Unblocked',
          message: 'Your card ending in ' + card.card_number.slice(-4) + ' has been unblocked and is now active.',
          type: 'success',
        });
        setSelectedUser(prev => prev ? {
          ...prev,
          cards: prev.cards.map(c => c.id === card.id ? { ...c, is_blocked: false, block_reason: '' } : c),
        } : null);
      }
      setSaving(false);
    }
  }

  async function confirmBlock() {
    if (!blockModal) return;
    setSaving(true);
    await supabase.from('cards').update({ is_blocked: true, block_reason: blockReason }).eq('id', blockModal.card.id);
    if (selectedUser) {
      const reasonText = blockReason ? ' Reason: ' + blockReason : '';
      await supabase.from('notifications').insert({
        user_id: selectedUser.profile.id,
        title: 'Card Blocked',
        message: 'Your card ending in ' + blockModal.card.card_number.slice(-4) + ' has been blocked.' + reasonText,
        type: 'error',
      });
      setSelectedUser(prev => prev ? {
        ...prev,
        cards: prev.cards.map(c => c.id === blockModal.card.id ? { ...c, is_blocked: true, block_reason: blockReason } : c),
      } : null);
    }
    setBlockModal(null);
    setBlockReason('');
    setSaving(false);
  }

  async function saveCryptoAddresses() {
    if (!selectedUser) return;
    setCryptoAddressesSaving(true);
    await supabase.from('profiles').update({ crypto_deposit_addresses: cryptoAddresses }).eq('id', selectedUser.profile.id);
    setSelectedUser(prev => prev ? { ...prev, profile: { ...prev.profile, crypto_deposit_addresses: cryptoAddresses } } : null);
    const updated = users.map(u => u.id === selectedUser.profile.id ? { ...u, crypto_deposit_addresses: cryptoAddresses } : u);
    setUsers(updated);
    setCryptoAddressesSaving(false);
  }

  async function createManualTransaction() {
    if (!selectedUser || !manualTxAmount) return;
    setManualTxSaving(true);
    const amount = parseFloat(manualTxAmount);
    const payload: Record<string, unknown> = {
      user_id: selectedUser.profile.id,
      type: manualTxType,
      method: manualTxMethod || 'manual',
      amount,
      currency: manualTxCurrency,
      status: manualTxStatus,
      description: manualTxDescription || '',
    };
    if (manualTxDate) {
      payload.custom_date = new Date(manualTxDate).toISOString();
    }
    const { data: inserted } = await supabase.from('transactions').insert(payload).select().single();
    if (inserted) {
      setUserTransactions(prev => {
        const updated = [inserted, ...prev];
        updated.sort((a, b) => {
          const da = new Date(a.custom_date ?? a.created_at).getTime();
          const db = new Date(b.custom_date ?? b.created_at).getTime();
          return db - da;
        });
        return updated;
      });
      if (manualTxType === 'withdrawal') {
        setSelectedUser(prev => prev ? {
          ...prev,
          withdrawals: [inserted, ...prev.withdrawals],
        } : null);
        setAllWithdrawals(prev => [{ ...inserted, profile: selectedUser.profile }, ...prev]);
      }

      if (manualTxStatus === 'completed') {
        const matchingAccount = selectedUser.accounts.find(a => a.currency === manualTxCurrency);
        if (matchingAccount) {
          const delta = manualTxType === 'deposit' ? amount : manualTxType === 'withdrawal' ? -amount : 0;
          if (delta !== 0) {
            const newBalance = Math.max(0, matchingAccount.balance + delta);
            await supabase.from('accounts').update({ balance: newBalance }).eq('id', matchingAccount.id);
            setSelectedUser(prev => prev ? {
              ...prev,
              accounts: prev.accounts.map(a => a.id === matchingAccount.id ? { ...a, balance: newBalance } : a),
            } : null);
          }
        }
      }
    }
    setManualTxModal(false);
    setManualTxAmount('');
    setManualTxDescription('');
    setManualTxDate('');
    setManualTxMethod('bank_transfer');
    setManualTxSaving(false);
  }

  async function deleteTransaction(txId: string) {
    await supabase.from('transactions').delete().eq('id', txId);
    setUserTransactions(prev => prev.filter(t => t.id !== txId));
    setSelectedUser(prev => prev ? {
      ...prev,
      withdrawals: prev.withdrawals.filter(w => w.id !== txId),
    } : null);
    setAllWithdrawals(prev => prev.filter(w => w.id !== txId));
  }

  function openEditTxModal(tx: Transaction) {
    setEditTxModal(tx);
    setEditTxFields({
      amount: String(tx.amount),
      currency: tx.currency,
      method: tx.method,
      description: tx.description ?? '',
      destination: tx.recipient_info?.destination ?? '',
      custom_date: tx.custom_date ? tx.custom_date.slice(0, 16) : '',
    });
  }

  async function saveEditTx() {
    if (!editTxModal) return;
    setEditTxSaving(true);
    const updates: Record<string, unknown> = {
      amount: parseFloat(editTxFields.amount) || editTxModal.amount,
      currency: editTxFields.currency || editTxModal.currency,
      method: editTxFields.method || editTxModal.method,
      description: editTxFields.description,
      recipient_info: { ...editTxModal.recipient_info, destination: editTxFields.destination },
      custom_date: editTxFields.custom_date ? new Date(editTxFields.custom_date).toISOString() : null,
    };
    await supabase.from('transactions').update(updates).eq('id', editTxModal.id);
    const merged = { ...editTxModal, ...updates } as Transaction;
    setAllWithdrawals(prev => prev.map(w => w.id === editTxModal.id ? { ...w, ...merged } : w));
    setUserTransactions(prev => prev.map(t => t.id === editTxModal.id ? { ...t, ...merged } : t));
    setSelectedUser(prev => prev ? {
      ...prev,
      withdrawals: prev.withdrawals.map(w => w.id === editTxModal.id ? { ...w, ...merged } : w),
    } : null);
    setEditTxSaving(false);
    setEditTxModal(null);
  }

  async function deleteLead(leadId: string) {
    await supabase.from('contact_leads').delete().eq('id', leadId);
    setLeads(prev => prev.filter(l => l.id !== leadId));
  }

  async function sendReply(lead: ContactLead) {
    if (!replyText.trim()) return;
    setReplySaving(true);
    const now = new Date().toISOString();
    await supabase.from('contact_leads').update({
      admin_reply: replyText.trim(),
      admin_reply_at: now,
    }).eq('id', lead.id);
    setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, admin_reply: replyText.trim(), admin_reply_at: now } : l));

    let targetUserId = lead.user_id;

    if (!targetUserId && lead.email) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', lead.email)
        .maybeSingle();
      if (profile) targetUserId = profile.id;
    }

    if (targetUserId) {
      await supabase.from('notifications').insert({
        user_id: targetUserId,
        title: 'Ответ от поддержки',
        message: replyText.trim(),
        type: 'reply',
        lead_id: lead.id,
      });
    }

    setReplyModal(null);
    setReplyText('');
    setReplySaving(false);
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.[0] || !selectedUser) return;
    const file = e.target.files[0];
    setAvatarUploading(true);
    const ext = file.name.split('.').pop();
    const path = `avatars/${selectedUser.profile.id}/avatar.${ext}`;
    const { error: uploadError } = await supabase.storage.from('verification-docs').upload(path, file, { upsert: true });
    if (!uploadError) {
      const { data } = supabase.storage.from('verification-docs').getPublicUrl(path);
      const avatarUrl = data.publicUrl + `?t=${Date.now()}`;
      await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('id', selectedUser.profile.id);
      setSelectedUser(prev => prev ? { ...prev, profile: { ...prev.profile, avatar_url: avatarUrl } } : null);
      setUsers(prev => prev.map(u => u.id === selectedUser.profile.id ? { ...u, avatar_url: avatarUrl } : u));
    }
    setAvatarUploading(false);
  }

  async function handleKycDocUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.[0] || !selectedUser) return;
    const file = e.target.files[0];
    setKycUploading(true);
    const ext = file.name.split('.').pop();
    const path = `kyc/${selectedUser.profile.id}/${kycDocType}_${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('verification-docs').upload(path, file, { upsert: true });
    if (uploadError) {
      console.error('KYC upload storage error:', uploadError);
      setKycUploading(false);
      e.target.value = '';
      return;
    }
    const { data: urlData } = supabase.storage.from('verification-docs').getPublicUrl(path);
    const { data: insertData, error: insertError } = await supabase.from('verification_documents').insert({
      user_id: selectedUser.profile.id,
      document_type: kycDocType,
      file_url: urlData.publicUrl,
      file_name: file.name,
      status: 'pending',
    }).select().maybeSingle();
    if (insertError) {
      console.error('KYC insert doc error:', insertError);
      setKycUploading(false);
      e.target.value = '';
      return;
    }
    if (insertData) {
      const { data: signedData } = await supabase.storage.from('verification-docs').createSignedUrl(path, 3600);
      setSignedUrls(prev => ({
        ...prev,
        [insertData.id]: signedData?.signedUrl ?? '',
      }));
      setSelectedUser(prev => prev ? { ...prev, documents: [...prev.documents, insertData] } : null);
      if (selectedUser.profile.verification_status === 'unverified') {
        await supabase.from('profiles').update({ verification_status: 'pending' }).eq('id', selectedUser.profile.id);
        setSelectedUser(prev => prev ? { ...prev, profile: { ...prev.profile, verification_status: 'pending' } } : null);
        setUsers(prev => prev.map(u => u.id === selectedUser.profile.id ? { ...u, verification_status: 'pending' } : u));
      }
    }
    setKycUploading(false);
    setKycUploadModal(false);
    e.target.value = '';
  }

  async function toggleAccountSuspend(userId: string, currentStatus: string) {
    setSaving(true);
    const newStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    await supabase.from('profiles').update({ account_status: newStatus }).eq('id', userId);
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, account_status: newStatus as 'active' | 'pending' | 'suspended' } : u));
    if (selectedUser?.profile.id === userId) {
      setSelectedUser(prev => prev ? { ...prev, profile: { ...prev.profile, account_status: newStatus as 'active' | 'pending' | 'suspended' } } : null);
    }
    setSaving(false);
  }

  async function deleteUser() {
    if (!selectedUser) return;
    setSaving(true);
    const { error } = await supabase.rpc('delete_user_by_admin', { target_user_id: selectedUser.profile.id });
    if (error) {
      console.error('Delete user error:', error);
      setDeleteError(error.message || 'Failed to delete user. Please try again.');
      setSaving(false);
      return;
    }
    setUsers(prev => prev.filter(u => u.id !== selectedUser.profile.id));
    setSelectedUser(null);
    setDeleteConfirmModal(false);
    setDeleteConfirmText('');
    setSaving(false);
  }

  async function deleteVerificationDocument(doc: VerificationDocument) {
    setSaving(true);
    const path = extractStoragePath(doc.file_url);
    if (path) {
      await supabase.storage.from('verification-docs').remove([path]);
    }
    await supabase.from('verification_documents').delete().eq('id', doc.id);
    if (selectedUser) {
      const remaining = selectedUser.documents.filter(d => d.id !== doc.id);
      setSelectedUser(prev => prev ? { ...prev, documents: remaining } : null);
      setSignedUrls(prev => { const next = { ...prev }; delete next[doc.id]; return next; });
      if (remaining.length === 0) {
        await supabase.from('profiles').update({ verification_status: 'unverified' }).eq('id', selectedUser.profile.id);
        setSelectedUser(prev => prev ? { ...prev, profile: { ...prev.profile, verification_status: 'unverified' } } : null);
        setUsers(prev => prev.map(u => u.id === selectedUser.profile.id ? { ...u, verification_status: 'unverified' } : u));
      }
    }
    setSaving(false);
  }

  async function resetVerification() {
    if (!selectedUser) return;
    setSaving(true);
    const docs = selectedUser.documents;
    for (const doc of docs) {
      const path = extractStoragePath(doc.file_url);
      if (path) await supabase.storage.from('verification-docs').remove([path]);
    }
    await supabase.from('verification_documents').delete().eq('user_id', selectedUser.profile.id);
    await supabase.from('profiles').update({ verification_status: 'unverified' }).eq('id', selectedUser.profile.id);
    await supabase.from('notifications').insert({
      user_id: selectedUser.profile.id,
      title: 'Верификация сброшена',
      message: 'Ваши документы были удалены. Пожалуйста, пройдите верификацию повторно, загрузив корректные документы.',
      type: 'warning',
    });
    setSelectedUser(prev => prev ? { ...prev, documents: [], profile: { ...prev.profile, verification_status: 'unverified' } } : null);
    setSignedUrls({});
    setUsers(prev => prev.map(u => u.id === selectedUser.profile.id ? { ...u, verification_status: 'unverified' } : u));
    setSaving(false);
  }

  async function sendNotificationToUser() {
    if (!selectedUser || !notificationTitle.trim() || !notificationMessage.trim()) return;
    setNotificationSaving(true);
    await supabase.from('notifications').insert({
      user_id: selectedUser.profile.id,
      title: notificationTitle.trim(),
      message: notificationMessage.trim(),
      type: notificationType,
    });
    setNotificationModal(false);
    setNotificationTitle('');
    setNotificationMessage('');
    setNotificationType('info');
    setNotificationSaving(false);
  }

  async function resetUserPassword() {
    if (!selectedUser || !resetPasswordValue || resetPasswordValue !== resetPasswordConfirm) return;
    setResetPasswordSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/reset-user-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token}`,
            'Apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
          },
          body: JSON.stringify({ userId: selectedUser.profile.id, newPassword: resetPasswordValue }),
        }
      );
      const json = await res.json();
      if (!json.success) {
        alert(json.error ?? 'Failed to reset password');
      } else {
        setResetPasswordModal(false);
        setResetPasswordValue('');
        setResetPasswordConfirm('');
      }
    } finally {
      setResetPasswordSaving(false);
    }
  }

  function openEditProfile() {
    if (!selectedUser) return;
    const p = selectedUser.profile;
    setEditProfileData({
      first_name: p.first_name ?? '',
      last_name: p.last_name ?? '',
      email: p.email ?? '',
      phone: p.phone ?? '',
      date_of_birth: p.date_of_birth ?? '',
      country: p.country ?? '',
      city: p.city ?? '',
      address: p.address ?? '',
      postal_code: p.postal_code ?? '',
    });
    setEditProfileModal(true);
  }

  async function saveEditProfile() {
    if (!selectedUser) return;
    setSaving(true);
    await supabase.from('profiles').update(editProfileData).eq('id', selectedUser.profile.id);
    const updatedProfile = { ...selectedUser.profile, ...editProfileData };
    setSelectedUser(prev => prev ? { ...prev, profile: updatedProfile } : null);
    setUsers(prev => prev.map(u => u.id === selectedUser.profile.id ? updatedProfile : u));
    setEditProfileModal(false);
    setSaving(false);
  }

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      unverified: 'text-[#6b7280] bg-[#1a1b22]',
      pending: 'text-amber-400 bg-amber-500/10 border border-amber-500/20',
      approved: 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20',
      rejected: 'text-red-400 bg-red-500/10 border border-red-500/20',
    };
    return map[status] || map.unverified;
  };

  function isOnline(lastSeen: string | null): boolean {
    if (!lastSeen) return false;
    return (Date.now() - new Date(lastSeen).getTime()) < 2 * 60 * 1000;
  }

  function formatLastSeen(lastSeen: string | null): string {
    if (!lastSeen) return 'Never';
    const diff = Date.now() - new Date(lastSeen).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (diff < 60000) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  /* ── User Detail View ─────────────────────────── */
  if (selectedUser) {
    const { profile, accounts, cards, documents } = selectedUser;
    const fiat = accounts.filter(a => a.type === 'fiat');
    const crypto = accounts.filter(a => a.type === 'crypto');
    const isAccountPending = profile.account_status === 'pending';
    const card = cards[0] ?? null;

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <button onClick={() => setSelectedUser(null)}
          className="flex items-center gap-2 text-[#6b7280] hover:text-white transition-colors text-sm">
          <ArrowLeft size={16} /> {t('admin.backToUsers')}
        </button>

        {/* Profile header */}
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Avatar with upload */}
              <div className="relative group cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#1e2128] bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center">
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-black font-bold text-xl">
                      {profile.first_name?.[0] || profile.email?.[0]?.toUpperCase() || 'U'}
                    </span>
                  )}
                </div>
                <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  {avatarUploading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Upload size={16} className="text-white" />
                  )}
                </div>
                <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </div>
              <div>
                <p className="text-white font-semibold text-lg">
                  {profile.first_name && profile.last_name ? `${profile.first_name} ${profile.last_name}` : t('admin.noName')}
                </p>
                <p className="text-[#6b7280] text-sm">{profile.email}</p>
                <p className="text-[#4b5563] text-xs mt-0.5">Click avatar to upload photo</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isAccountPending ? (
                <button onClick={() => activateAccount(profile.id)} disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-[#C9A84C] text-black rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50">
                  <UserCheck size={14} />
                  {t('admin.activateAccount')}
                </button>
              ) : (
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium">
                  <CheckCircle size={12} />
                  {t('admin.accountActive')}
                </div>
              )}

              {!isAccountPending && (
                <div className="flex gap-2">
                  <button onClick={() => setVerificationStatus(profile.id, 'approved')} disabled={saving}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${profile.verification_status === 'approved' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-[#1a1b22] border border-[#1e2128] text-[#6b7280] hover:text-emerald-400'}`}>
                    <CheckCircle size={12} /> {t('admin.approveKyc')}
                  </button>
                  <button onClick={() => setVerificationStatus(profile.id, 'rejected')} disabled={saving}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${profile.verification_status === 'rejected' ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-[#1a1b22] border border-[#1e2128] text-[#6b7280] hover:text-red-400'}`}>
                    <XCircle size={12} /> {t('admin.rejectKyc')}
                  </button>
                </div>
              )}

              <button onClick={openEditProfile}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-[#1a1b22] border border-[#1e2128] text-[#9ca3af] hover:text-white transition-colors">
                <Pencil size={12} /> Edit Profile
              </button>

              <button onClick={() => toggleAccountSuspend(profile.id, profile.account_status)} disabled={saving}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  profile.account_status === 'suspended'
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                    : 'bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500/20'
                }`}>
                {profile.account_status === 'suspended'
                  ? <><ShieldCheck size={12} /> Unsuspend</>
                  : <><ShieldOff size={12} /> Suspend</>
                }
              </button>

              <button onClick={() => { setNotificationTitle(''); setNotificationMessage(''); setNotificationType('info'); setNotificationModal(true); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 transition-colors">
                <Bell size={12} /> Send Notification
              </button>

              <button onClick={() => { setResetPasswordValue(''); setResetPasswordConfirm(''); setResetPasswordShowNew(false); setResetPasswordShowConfirm(false); setResetPasswordModal(true); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-orange-500/10 border border-orange-500/20 text-orange-400 hover:bg-orange-500/20 transition-colors">
                <Lock size={12} /> Reset Password
              </button>

              <button onClick={() => { setDeleteConfirmText(''); setDeleteError(''); setDeleteConfirmModal(true); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors">
                <Trash2 size={12} /> Delete User
              </button>
            </div>
          </div>

          {!isAccountPending && (
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <span className="text-[#6b7280] text-xs">KYC:</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusBadge(profile.verification_status)}`}>
                {profile.verification_status}
              </span>
              {profile.account_status === 'suspended' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium text-amber-400 bg-amber-500/10 border border-amber-500/20">
                  SUSPENDED
                </span>
              )}
              <span className="text-[#1e2128]">·</span>
              {isOnline(profile.last_seen) ? (
                <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Online now
                </span>
              ) : (
                <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium text-[#6b7280] bg-[#1a1b22] border border-[#1e2128]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#374151]" />
                  {profile.last_seen ? `Last seen ${formatLastSeen(profile.last_seen)}` : 'Never visited'}
                </span>
              )}
            </div>
          )}

          {profile.first_name && (
            <div className="mt-4 pt-4 border-t border-[#1e2128] grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Phone', value: profile.phone },
                { label: 'DOB', value: profile.date_of_birth },
                { label: 'Citizenship', value: profile.country },
                { label: 'City', value: profile.city },
                { label: 'Address', value: profile.address },
                { label: 'Postal', value: profile.postal_code },
              ].map(f => f.value ? (
                <div key={f.label}>
                  <p className="text-[#4b5563] text-xs">{f.label}</p>
                  <p className="text-white text-sm">{f.value}</p>
                </div>
              ) : null)}
            </div>
          )}
        </div>

        {/* Card Management */}
        {card && (
          <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CreditCard size={16} className="text-[#C9A84C]" />
                <h3 className="text-white font-semibold">Card Management</h3>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
              <div>
                <p className="text-white text-sm font-mono tracking-widest">
                  •••• •••• •••• {card.card_number.slice(-4)}
                </p>
                {card.is_blocked && card.block_reason && (
                  <p className="text-red-400 text-xs mt-1">Reason: {card.block_reason}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {card.is_blocked ? (
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium text-red-400 bg-red-500/10 border border-red-500/20">
                    Blocked
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                    Active
                  </span>
                )}
                <button
                  onClick={() => toggleCardBlock(card)}
                  disabled={saving}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
                    card.is_blocked
                      ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                      : 'bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20'
                  }`}
                >
                  {card.is_blocked ? <><Unlock size={12} /> Unblock</> : <><Lock size={12} /> Block Card</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Crypto Deposit Addresses */}
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Bitcoin size={16} className="text-[#C9A84C]" />
            <h3 className="text-white font-semibold">Crypto Deposit Addresses</h3>
          </div>
          <p className="text-[#6b7280] text-xs mb-4">Set wallet addresses for each crypto asset. Users will see these when depositing.</p>
          <div className="space-y-3">
            {CRYPTO_CURRENCIES.map(currency => (
              <div key={currency}>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">{currency}</label>
                <input
                  type="text"
                  value={cryptoAddresses[currency] ?? ''}
                  onChange={e => setCryptoAddresses(prev => ({ ...prev, [currency]: e.target.value }))}
                  placeholder={`${currency} wallet address`}
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm font-mono placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors"
                />
              </div>
            ))}
          </div>
          <button
            onClick={saveCryptoAddresses}
            disabled={cryptoAddressesSaving}
            className="mt-4 px-5 py-2.5 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {cryptoAddressesSaving ? 'Saving...' : 'Save Addresses'}
          </button>
        </div>

        {/* Accounts */}
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <h3 className="text-white font-semibold">{t('admin.balances')}</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block"></span>Fiat
              </p>
              <div className="space-y-2">
                {fiat.length === 0 && <p className="text-[#4b5563] text-sm">Нет фиатных счетов</p>}
                {fiat.map(acc => (
                  <div key={acc.id} className="flex items-center justify-between p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128] hover:border-[#2a2d35] transition-colors">
                    <div>
                      <p className="text-[#6b7280] text-xs mb-0.5">{acc.currency}</p>
                      <p className="text-white text-base font-semibold">{formatCurrency(acc.balance, acc.currency)}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { setBalanceModal({ account: acc, op: 'add' }); setBalanceAmount(''); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-colors text-xs font-medium">
                        <Plus size={12} /> Пополнить
                      </button>
                      <button onClick={() => { setBalanceModal({ account: acc, op: 'sub' }); setBalanceAmount(''); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors text-xs font-medium">
                        <Minus size={12} /> Списать
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C] inline-block"></span>Crypto
              </p>
              <div className="space-y-2">
                {crypto.length === 0 && <p className="text-[#4b5563] text-sm">Нет крипто счетов</p>}
                {crypto.map(acc => (
                  <div key={acc.id} className="flex items-center justify-between p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128] hover:border-[#2a2d35] transition-colors">
                    <div>
                      <p className="text-[#6b7280] text-xs mb-0.5">{acc.currency}</p>
                      <p className="text-white text-base font-semibold">{formatCurrency(acc.balance, acc.currency)}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { setBalanceModal({ account: acc, op: 'add' }); setBalanceAmount(''); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-colors text-xs font-medium">
                        <Plus size={12} /> Пополнить
                      </button>
                      <button onClick={() => { setBalanceModal({ account: acc, op: 'sub' }); setBalanceAmount(''); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors text-xs font-medium">
                        <Minus size={12} /> Списать
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Withdrawal Requests */}
        {selectedUser.withdrawals.length > 0 && (
          <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingDown size={16} className="text-red-400" />
              <h3 className="text-white font-semibold">Withdrawal Requests</h3>
            </div>
            <div className="space-y-3">
              {selectedUser.withdrawals.map(tx => (
                <div key={tx.id} className="p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium">
                        {formatCurrency(tx.amount, tx.currency)} <span className="text-[#6b7280] font-normal text-xs">via {tx.method}</span>
                      </p>
                      {tx.recipient_info?.destination && (
                        <p className="text-[#6b7280] text-xs mt-0.5 font-mono break-all">{tx.recipient_info.destination}</p>
                      )}
                      <p className="text-[#4b5563] text-xs mt-1">{formatDate(tx.created_at)}</p>
                      {tx.admin_comment && (
                        <p className="text-[#6b7280] text-xs mt-1 italic">{tx.admin_comment}</p>
                      )}
                      <span className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-xs font-medium capitalize border ${
                        tx.status === 'completed' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                        : tx.status === 'pending' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                        : 'text-red-400 bg-red-500/10 border-red-500/20'
                      }`}>{tx.status === 'completed' ? 'Выполнен' : tx.status === 'pending' ? 'Ожидает' : 'Отклонён'}</span>
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button onClick={() => openEditTxModal(tx)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs hover:bg-blue-500/20 transition-colors">
                        <Pencil size={11} /> Редактировать
                      </button>
                      {tx.status !== 'completed' && (
                        <button onClick={() => setWithdrawalStatus(tx.id, 'completed')} disabled={saving}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs hover:bg-emerald-500/20 transition-colors disabled:opacity-50">
                          <CheckCircle size={11} /> Подтвердить
                        </button>
                      )}
                      {tx.status !== 'failed' && (
                        <button onClick={() => { setRejectWithdrawalModal({ txId: tx.id, userId: tx.user_id, amount: tx.amount, currency: tx.currency }); setRejectWithdrawalComment(''); }} disabled={saving}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs hover:bg-red-500/20 transition-colors disabled:opacity-50">
                          <XCircle size={11} /> Отклонить
                        </button>
                      )}
                      {tx.status !== 'pending' && (
                        <button onClick={() => setAnyTransactionStatus(tx.id, 'pending')} disabled={saving}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs hover:bg-amber-500/20 transition-colors disabled:opacity-50">
                          <Clock size={11} /> В ожидании
                        </button>
                      )}
                      <button onClick={() => deleteTransaction(tx.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs hover:bg-red-500/20 transition-colors">
                        <Trash2 size={11} /> Удалить
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Physical Card Orders */}
        {selectedUser.cardOrders.length > 0 && (
          <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Package size={16} className="text-[#C9A84C]" />
              <h3 className="text-white font-semibold">Physical Card Orders</h3>
            </div>
            <div className="space-y-3">
              {selectedUser.cardOrders.map(order => (
                <div key={order.id} className="p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <p className="text-white text-sm font-medium">{order.recipient_name}</p>
                      <p className="text-[#6b7280] text-xs">{order.delivery_address}, {order.delivery_city}, {order.delivery_country} {order.delivery_postal_code}</p>
                      <p className="text-[#6b7280] text-xs">{order.delivery_phone}</p>
                      <p className="text-[#4b5563] text-xs mt-1">{formatDate(order.created_at)}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize shrink-0 ${
                      order.status === 'pending' ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20'
                      : order.status === 'approved' ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                      : order.status === 'shipped' ? 'text-blue-400 bg-blue-500/10 border border-blue-500/20'
                      : 'text-red-400 bg-red-500/10 border border-red-500/20'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  {order.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => setCardOrderStatus(order.id, 'approved')} disabled={saving}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs hover:bg-emerald-500/20 transition-colors disabled:opacity-50">
                        <CheckCircle size={11} /> Approve
                      </button>
                      <button onClick={() => setCardOrderStatus(order.id, 'rejected')} disabled={saving}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs hover:bg-red-500/20 transition-colors disabled:opacity-50">
                        <XCircle size={11} /> Reject
                      </button>
                    </div>
                  )}
                  {order.status === 'approved' && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={trackingInput[order.id] ?? ''}
                        onChange={e => setTrackingInput(prev => ({ ...prev, [order.id]: e.target.value }))}
                        placeholder="Tracking number..."
                        className="flex-1 bg-[#09090b] border border-[#1e2128] rounded-lg px-3 py-1.5 text-white text-xs font-mono placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors"
                      />
                      <button
                        onClick={() => setCardOrderStatus(order.id, 'shipped', trackingInput[order.id] ?? '')}
                        disabled={saving || !trackingInput[order.id]}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs hover:bg-blue-500/20 transition-colors disabled:opacity-50">
                        <Truck size={11} /> Mark Shipped
                      </button>
                    </div>
                  )}
                  {order.tracking_number && (
                    <p className="text-blue-400 text-xs mt-2 font-mono">Tracking: {order.tracking_number}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Transactions */}
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <RefreshCw size={16} className="text-[#C9A84C]" />
              <h3 className="text-white font-semibold">All Transactions ({userTransactions.length})</h3>
            </div>
            <button onClick={() => setManualTxModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity">
              <Plus size={14} />
              Add Transaction
            </button>
          </div>
          {userTransactions.length === 0 ? (
            <p className="text-[#6b7280] text-xs">No transactions yet.</p>
          ) : (
            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {userTransactions.map(tx => (
                <div key={tx.id} className="p-3 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${
                          tx.type === 'deposit' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                          : tx.type === 'withdrawal' ? 'text-red-400 bg-red-500/10 border-red-500/20'
                          : 'text-blue-400 bg-blue-500/10 border-blue-500/20'
                        }`}>{tx.type}</span>
                        <span className="text-white text-sm font-semibold">{formatCurrency(tx.amount, tx.currency)}</span>
                        <span className="text-[#6b7280] text-xs">via {tx.method}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${
                          tx.status === 'completed' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                          : tx.status === 'pending' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                          : 'text-red-400 bg-red-500/10 border-red-500/20'
                        }`}>{tx.status}</span>
                      </div>
                      {tx.description && <p className="text-[#6b7280] text-xs mt-0.5 truncate">{tx.description}</p>}
                      {tx.recipient_info?.destination && (
                        <p className="text-[#6b7280] text-xs mt-0.5 font-mono break-all">{tx.recipient_info.destination}</p>
                      )}
                      <p className="text-[#4b5563] text-xs mt-0.5">{formatDate(tx.custom_date ?? tx.created_at)}</p>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button onClick={() => openEditTxModal(tx)}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs hover:bg-blue-500/20 transition-colors">
                        <Pencil size={10} /> Изменить
                      </button>
                      {tx.status !== 'completed' && (
                        <button onClick={() => setAnyTransactionStatus(tx.id, 'completed')} disabled={saving}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs hover:bg-emerald-500/20 transition-colors disabled:opacity-50">
                          <CheckCircle size={10} /> Подтвердить
                        </button>
                      )}
                      {tx.status !== 'failed' && (
                        <button onClick={() => setAnyTransactionStatus(tx.id, 'failed')} disabled={saving}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs hover:bg-red-500/20 transition-colors disabled:opacity-50">
                          <XCircle size={10} /> Отменить
                        </button>
                      )}
                      {tx.status !== 'pending' && (
                        <button onClick={() => setAnyTransactionStatus(tx.id, 'pending')} disabled={saving}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs hover:bg-amber-500/20 transition-colors disabled:opacity-50">
                          <Clock size={10} /> Ожидание
                        </button>
                      )}
                      <button onClick={() => deleteTransaction(tx.id)}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs hover:bg-red-500/20 transition-colors">
                        <Trash2 size={10} /> Удалить
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* KYC Documents */}
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-[#1e2128]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                <Shield size={14} className="text-[#C9A84C]" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">KYC — Верификация</h3>
                <p className="text-[#6b7280] text-xs mt-0.5">{documents.length} {documents.length === 1 ? 'документ' : documents.length < 5 ? 'документа' : 'документов'}</p>
              </div>
            </div>
            {!isAccountPending && (
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize border ${
                  profile.verification_status === 'approved' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                  : profile.verification_status === 'rejected' ? 'text-red-400 bg-red-500/10 border-red-500/20'
                  : profile.verification_status === 'pending' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                  : 'text-[#6b7280] bg-[#1a1b22] border-[#1e2128]'
                }`}>
                  {profile.verification_status}
                </span>
                {profile.verification_status !== 'approved' && (
                  <button onClick={() => setVerificationStatus(profile.id, 'approved')} disabled={saving}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs hover:bg-emerald-500/20 transition-colors disabled:opacity-50">
                    <CheckCircle size={11} /> Одобрить
                  </button>
                )}
                {profile.verification_status !== 'rejected' && (
                  <button onClick={() => setVerificationStatus(profile.id, 'rejected')} disabled={saving}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs hover:bg-red-500/20 transition-colors disabled:opacity-50">
                    <XCircle size={11} /> Отклонить
                  </button>
                )}
                {documents.length > 0 && (
                  <button onClick={resetVerification} disabled={saving}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs hover:bg-amber-500/20 transition-colors disabled:opacity-50">
                    <RotateCcw size={11} /> Сбросить
                  </button>
                )}
                <button onClick={() => setKycUploadModal(true)} disabled={kycUploading}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C9A84C]/10 border border-[#C9A84C]/20 text-[#C9A84C] text-xs hover:bg-[#C9A84C]/20 transition-colors disabled:opacity-50">
                  <Upload size={11} /> Загрузить
                </button>
              </div>
            )}
          </div>

          {documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#1a1b22] border border-[#1e2128] flex items-center justify-center mb-3">
                <FileText size={20} className="text-[#4b5563]" />
              </div>
              <p className="text-[#6b7280] text-sm">Пользователь ещё не загрузил документы</p>
            </div>
          ) : (
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {documents.map(doc => {
                const url = signedUrls[doc.id];
                const isImage = doc.file_name?.match(/\.(jpg|jpeg|png|gif|webp)$/i) || doc.file_url?.match(/\.(jpg|jpeg|png|gif|webp)$/i);
                return (
                  <div key={doc.id} className="bg-[#0e0f14] border border-[#1e2128] rounded-xl overflow-hidden">
                    {isImage && url ? (
                      <a href={url} target="_blank" rel="noopener noreferrer" className="block relative group">
                        <img
                          src={url}
                          alt={doc.document_type}
                          className="w-full h-44 object-cover"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                          <ExternalLink size={20} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </a>
                    ) : (
                      <div className="h-44 flex items-center justify-center bg-[#0a0b0e] border-b border-[#1e2128]">
                        <div className="text-center">
                          <FileText size={32} className="text-[#374151] mx-auto mb-2" />
                          <p className="text-[#4b5563] text-xs">{doc.file_name}</p>
                        </div>
                      </div>
                    )}
                    <div className="p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-white text-xs font-medium capitalize truncate">{doc.document_type.replace(/_/g, ' ')}</p>
                        <p className="text-[#4b5563] text-xs mt-0.5">{formatDate(doc.created_at)}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                          doc.status === 'approved' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                          : doc.status === 'rejected' ? 'text-red-400 bg-red-500/10 border-red-500/20'
                          : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                        }`}>
                          {doc.status}
                        </span>
                        {url && (
                          <a href={url} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1a1b22] border border-[#1e2128] text-[#C9A84C] text-xs hover:border-[#C9A84C]/40 transition-colors">
                            <ExternalLink size={10} /> Открыть
                          </a>
                        )}
                        <button
                          onClick={() => deleteVerificationDocument(doc)}
                          disabled={saving}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs hover:bg-red-500/20 transition-colors disabled:opacity-50"
                          title="Удалить документ"
                        >
                          <Trash2 size={10} /> Удалить
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* KYC Upload Modal */}
        {kycUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setKycUploadModal(false)} />
            <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-sm shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-[#1e2128]">
                <div>
                  <p className="text-white font-semibold text-sm">Загрузить документ KYC</p>
                  <p className="text-[#6b7280] text-xs mt-0.5">Загрузка от имени пользователя</p>
                </div>
                <button onClick={() => setKycUploadModal(false)} className="text-[#6b7280] hover:text-white">
                  <XCircle size={18} />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Тип документа</label>
                  <select
                    value={kycDocType}
                    onChange={e => setKycDocType(e.target.value)}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors"
                  >
                    <option value="national_id">National ID</option>
                    <option value="passport">Passport</option>
                    <option value="drivers_license">Driver's License</option>
                    <option value="residence_permit">Residence Permit</option>
                    <option value="utility_bill">Utility Bill</option>
                    <option value="bank_statement">Bank Statement</option>
                    <option value="selfie">Selfie with Document</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <button
                  onClick={() => kycUploadRef.current?.click()}
                  disabled={kycUploading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-[#C9A84C]/30 bg-[#C9A84C]/5 text-[#C9A84C] text-sm hover:border-[#C9A84C]/60 hover:bg-[#C9A84C]/10 transition-all disabled:opacity-50"
                >
                  <Upload size={16} />
                  {kycUploading ? 'Загрузка...' : 'Выбрать файл'}
                </button>
                <p className="text-[#4b5563] text-xs text-center">JPG, PNG, PDF — макс. 10MB</p>
              </div>
            </div>
          </div>
        )}

        <input
          ref={kycUploadRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={handleKycDocUpload}
        />

        {/* Manual Transaction Modal */}
        {manualTxModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setManualTxModal(false)} />
            <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b border-[#1e2128]">
                <div>
                  <p className="text-white font-semibold">Создать транзакцию</p>
                  <p className="text-[#6b7280] text-xs mt-0.5">Транзакция будет видна в истории клиента</p>
                </div>
                <button onClick={() => setManualTxModal(false)} className="text-[#6b7280] hover:text-white">
                  <XCircle size={18} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Тип транзакции</label>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { value: 'deposit', label: 'Депозит' },
                      { value: 'withdrawal', label: 'Вывод' },
                      { value: 'transfer', label: 'Перевод' },
                    ] as const).map(({ value, label }) => (
                      <button key={value} onClick={() => setManualTxType(value)}
                        className={`py-2.5 rounded-xl border text-xs font-semibold transition-all ${manualTxType === value ? 'border-[#C9A84C]/50 bg-[#C9A84C]/10 text-[#C9A84C]' : 'border-[#1e2128] text-[#6b7280] hover:text-white hover:border-[#2a2d35]'}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Сумма</label>
                    <input type="number" value={manualTxAmount} onChange={e => setManualTxAmount(e.target.value)}
                      placeholder="0.00" min="0" step="any" autoFocus
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Валюта</label>
                    <select value={manualTxCurrency} onChange={e => setManualTxCurrency(e.target.value)}
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors">
                      <optgroup label="Фиат">
                        {FIAT_CURRENCIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </optgroup>
                      <optgroup label="Крипто">
                        {CRYPTO_CURRENCIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Метод / Источник</label>
                  <input type="text" value={manualTxMethod} onChange={e => setManualTxMethod(e.target.value)}
                    placeholder="bank_transfer, wire, crypto, manual..."
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm font-mono placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                </div>

                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Статус</label>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { value: 'completed', label: 'Выполнена' },
                      { value: 'pending', label: 'Ожидание' },
                      { value: 'failed', label: 'Ошибка' },
                    ] as const).map(({ value, label }) => (
                      <button key={value} onClick={() => setManualTxStatus(value)}
                        className={`py-2.5 rounded-xl border text-xs font-semibold transition-all ${manualTxStatus === value ? 'border-[#C9A84C]/50 bg-[#C9A84C]/10 text-[#C9A84C]' : 'border-[#1e2128] text-[#6b7280] hover:text-white hover:border-[#2a2d35]'}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                  {manualTxStatus === 'completed' && (manualTxType === 'deposit' || manualTxType === 'withdrawal') && (
                    <p className="text-[#C9A84C] text-xs mt-2 flex items-center gap-1">
                      <CheckCircle size={11} /> Баланс счёта будет обновлён автоматически
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Дата транзакции (задним числом)</label>
                  <input type="datetime-local" value={manualTxDate} onChange={e => setManualTxDate(e.target.value)}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  <p className="text-[#4b5563] text-xs mt-1">Оставьте пустым для текущей даты и времени</p>
                </div>

                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Комментарий / Описание</label>
                  <textarea value={manualTxDescription} onChange={e => setManualTxDescription(e.target.value)} rows={2}
                    placeholder="Ручное пополнение, коррекция, возврат..."
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors resize-none" />
                </div>

                <div className="flex gap-3 pt-1">
                  <button onClick={() => setManualTxModal(false)}
                    className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                    Отмена
                  </button>
                  <button onClick={createManualTransaction} disabled={!manualTxAmount || manualTxSaving}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                    {manualTxSaving ? 'Создание...' : 'Создать транзакцию'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Balance Modal */}
        {balanceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setBalanceModal(null)} />
            <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-sm p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${balanceModal.op === 'add' ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
                  {balanceModal.op === 'add' ? <Plus size={18} className="text-emerald-400" /> : <Minus size={18} className="text-red-400" />}
                </div>
                <div>
                  <h3 className="text-white font-semibold">
                    {balanceModal.op === 'add' ? 'Пополнить баланс' : 'Списать с баланса'}
                  </h3>
                  <p className="text-[#6b7280] text-xs">{balanceModal.account.currency} • Текущий: {formatCurrency(balanceModal.account.balance, balanceModal.account.currency)}</p>
                </div>
              </div>

              <div className="mb-3">
                <label className="text-[#6b7280] text-xs uppercase tracking-wider mb-2 block">Сумма</label>
                <input type="number" value={balanceAmount}
                  onChange={e => setBalanceAmount(e.target.value)}
                  min="0" step="any" placeholder="0.00" autoFocus
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-xl font-semibold placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
              </div>

              {/* Quick presets */}
              <div className="flex gap-2 mb-5">
                {(balanceModal.account.type === 'crypto'
                  ? [0.01, 0.1, 0.5, 1]
                  : [100, 500, 1000, 5000]
                ).map(preset => (
                  <button key={preset} onClick={() => setBalanceAmount(String(preset))}
                    className="flex-1 py-1.5 rounded-lg bg-[#0e0f14] border border-[#1e2128] text-[#6b7280] hover:text-white hover:border-[#C9A84C]/40 text-xs font-medium transition-all">
                    {preset}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => { setBalanceModal(null); setBalanceAmount(''); }}
                  className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                  Отмена
                </button>
                <button onClick={applyBalance} disabled={!balanceAmount || saving}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 ${balanceModal.op === 'add' ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 'bg-red-500 text-white hover:bg-red-600'}`}>
                  {saving ? 'Сохранение...' : balanceModal.op === 'add' ? 'Пополнить' : 'Списать'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Block Card Modal */}
        {blockModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setBlockModal(null)} />
            <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-sm p-6">
              <h3 className="text-white font-semibold mb-2">Block Card</h3>
              <p className="text-[#6b7280] text-sm mb-4">
                Enter the reason or invoice reference for blocking this card. This will be shown to the user.
              </p>
              <div className="mb-4">
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Reason / Invoice</label>
                <textarea
                  value={blockReason}
                  onChange={e => setBlockReason(e.target.value)}
                  rows={3}
                  placeholder="e.g. Suspicious activity detected, Invoice #INV-2024-001..."
                  autoFocus
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-red-500/50 transition-colors resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setBlockModal(null)}
                  className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                  {t('common.cancel')}
                </button>
                <button onClick={confirmBlock} disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-colors disabled:opacity-50">
                  {saving ? 'Blocking...' : 'Block Card'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reply to Lead Modal */}
        {replyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setReplyModal(null)} />
            <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-md p-6 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                  <Send size={16} className="text-[#C9A84C]" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Reply to {replyModal.lead.name}</h3>
                  <p className="text-[#6b7280] text-xs">{replyModal.lead.email}</p>
                </div>
              </div>
              <div className="p-3 bg-[#0e0f14] border border-[#1e2128] rounded-xl mb-4">
                <p className="text-[#6b7280] text-xs leading-relaxed">{replyModal.lead.message}</p>
              </div>
              <textarea
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                rows={4}
                placeholder="Write your reply..."
                autoFocus
                className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors resize-none mb-4"
              />
              {replyModal.lead.user_id && (
                <p className="text-[#C9A84C] text-xs mb-4 flex items-center gap-1.5">
                  <Bell size={11} /> User will receive a notification in the app
                </p>
              )}
              <div className="flex gap-3">
                <button onClick={() => setReplyModal(null)}
                  className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                  Cancel
                </button>
                <button onClick={() => sendReply(replyModal.lead)} disabled={!replyText.trim() || replySaving}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                  {replySaving ? 'Sending...' : 'Send Reply'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reset Password Modal */}
        {resetPasswordModal && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setResetPasswordModal(false)} />
            <div className="relative bg-[#111215] border border-orange-500/30 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-full bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                  <Lock size={18} className="text-orange-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Сброс пароля</h3>
                  <p className="text-[#6b7280] text-xs">{selectedUser.profile.first_name} {selectedUser.profile.last_name} · {selectedUser.profile.email}</p>
                </div>
              </div>
              <div className="space-y-3 mb-5">
                <div>
                  <label className="block text-[#9ca3af] text-xs mb-1.5">Новый пароль</label>
                  <div className="relative">
                    <input
                      type={resetPasswordShowNew ? 'text' : 'password'}
                      value={resetPasswordValue}
                      onChange={e => setResetPasswordValue(e.target.value)}
                      placeholder="Минимум 6 символов"
                      autoFocus
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-orange-500/50 transition-colors pr-10"
                    />
                    <button type="button" onClick={() => setResetPasswordShowNew(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4b5563] hover:text-[#9ca3af] transition-colors">
                      {resetPasswordShowNew ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs mb-1.5">Подтвердите пароль</label>
                  <div className="relative">
                    <input
                      type={resetPasswordShowConfirm ? 'text' : 'password'}
                      value={resetPasswordConfirm}
                      onChange={e => setResetPasswordConfirm(e.target.value)}
                      placeholder="Повторите пароль"
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-orange-500/50 transition-colors pr-10"
                    />
                    <button type="button" onClick={() => setResetPasswordShowConfirm(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4b5563] hover:text-[#9ca3af] transition-colors">
                      {resetPasswordShowConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                {resetPasswordConfirm && resetPasswordValue !== resetPasswordConfirm && (
                  <p className="text-red-400 text-xs">Пароли не совпадают</p>
                )}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setResetPasswordModal(false)}
                  className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                  Отмена
                </button>
                <button
                  onClick={resetUserPassword}
                  disabled={!resetPasswordValue || resetPasswordValue.length < 6 || resetPasswordValue !== resetPasswordConfirm || resetPasswordSaving}
                  className="flex-1 py-3 rounded-xl bg-orange-600 text-white font-semibold text-sm hover:bg-orange-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                  {resetPasswordSaving ? 'Сохранение...' : 'Сохранить'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete User Confirm Modal */}
        {deleteConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setDeleteConfirmModal(false)} />
            <div className="relative bg-[#111215] border border-red-500/30 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                  <Trash2 size={18} className="text-red-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Delete User</h3>
                  <p className="text-[#6b7280] text-xs">This action is irreversible</p>
                </div>
              </div>
              <p className="text-[#9ca3af] text-sm mb-4 leading-relaxed">
                All data including accounts, transactions, cards and documents will be permanently deleted.
                Type <span className="text-red-400 font-mono font-semibold">DELETE</span> to confirm.
              </p>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={e => { setDeleteConfirmText(e.target.value); setDeleteError(''); }}
                placeholder="Type DELETE to confirm"
                autoFocus
                className="w-full bg-[#0e0f14] border border-red-500/30 rounded-xl px-4 py-3 text-white text-sm font-mono placeholder-[#4b5563] focus:outline-none focus:border-red-500/60 transition-colors mb-4"
              />
              {deleteError && (
                <div className="flex items-center gap-2 px-3 py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl mb-4">
                  <AlertCircle size={14} className="text-red-400 shrink-0" />
                  <p className="text-red-400 text-xs">{deleteError}</p>
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={() => setDeleteConfirmModal(false)}
                  className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                  Cancel
                </button>
                <button onClick={deleteUser} disabled={deleteConfirmText.toUpperCase() !== 'DELETE' || saving}
                  className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                  {saving ? 'Deleting...' : 'Delete Permanently'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reject Registration Modal */}
        {rejectRegistrationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setRejectRegistrationModal(null)} />
            <div className="relative bg-[#111215] border border-red-500/30 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                  <XCircle size={18} className="text-red-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Reject Registration</h3>
                  <p className="text-[#6b7280] text-xs">{rejectRegistrationModal.first_name} {rejectRegistrationModal.last_name} · {rejectRegistrationModal.email}</p>
                </div>
              </div>
              <p className="text-[#9ca3af] text-sm mb-5 leading-relaxed">
                The user will be notified that their registration was not approved. Their account will be suspended and they will not be able to log in.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setRejectRegistrationModal(null)}
                  className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                  Cancel
                </button>
                <button onClick={() => rejectRegistration(rejectRegistrationModal)} disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 transition-colors disabled:opacity-40">
                  {saving ? 'Rejecting...' : 'Reject'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Send Notification Modal */}
        {notificationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setNotificationModal(false)} />
            <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-md p-6 shadow-2xl">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <Bell size={18} className="text-blue-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Send Notification</h3>
                  <p className="text-[#6b7280] text-xs">{profile.first_name} {profile.last_name} · {profile.email}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[#9ca3af] text-xs mb-1.5">Type</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['info', 'success', 'warning', 'error'] as const).map(t => (
                      <button
                        key={t}
                        onClick={() => setNotificationType(t)}
                        className={`py-2 rounded-lg text-xs font-medium border transition-colors capitalize ${
                          notificationType === t
                            ? t === 'info' ? 'bg-blue-500/20 border-blue-500/40 text-blue-300'
                            : t === 'success' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                            : t === 'warning' ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                            : 'bg-red-500/20 border-red-500/40 text-red-300'
                            : 'bg-[#0e0f14] border-[#1e2128] text-[#6b7280] hover:text-white'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[#9ca3af] text-xs mb-1.5">Title</label>
                  <input
                    type="text"
                    value={notificationTitle}
                    onChange={e => setNotificationTitle(e.target.value)}
                    placeholder="Notification title..."
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[#9ca3af] text-xs mb-1.5">Message</label>
                  <textarea
                    value={notificationMessage}
                    onChange={e => setNotificationMessage(e.target.value)}
                    placeholder="Write your message to the user..."
                    rows={4}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-5">
                <button onClick={() => setNotificationModal(false)}
                  className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                  Cancel
                </button>
                <button
                  onClick={sendNotificationToUser}
                  disabled={!notificationTitle.trim() || !notificationMessage.trim() || notificationSaving}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#C9A84C] text-black font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send size={14} />
                  {notificationSaving ? 'Sending...' : 'Send'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Profile Modal */}
        {editProfileModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setEditProfileModal(false)} />
            <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b border-[#1e2128]">
                <div className="flex items-center gap-2">
                  <Pencil size={16} className="text-[#C9A84C]" />
                  <p className="text-white font-semibold">Edit Profile</p>
                </div>
                <button onClick={() => setEditProfileModal(false)} className="text-[#6b7280] hover:text-white">
                  <XCircle size={18} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">First Name</label>
                    <input type="text" value={editProfileData.first_name}
                      onChange={e => setEditProfileData(p => ({ ...p, first_name: e.target.value }))}
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Last Name</label>
                    <input type="text" value={editProfileData.last_name}
                      onChange={e => setEditProfileData(p => ({ ...p, last_name: e.target.value }))}
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Email</label>
                  <input type="email" value={editProfileData.email}
                    onChange={e => setEditProfileData(p => ({ ...p, email: e.target.value }))}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Phone</label>
                    <input type="text" value={editProfileData.phone}
                      onChange={e => setEditProfileData(p => ({ ...p, phone: e.target.value }))}
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Date of Birth</label>
                    <input type="text" value={editProfileData.date_of_birth}
                      onChange={e => setEditProfileData(p => ({ ...p, date_of_birth: e.target.value }))}
                      placeholder="YYYY-MM-DD"
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Country / Citizenship</label>
                    <input type="text" value={editProfileData.country}
                      onChange={e => setEditProfileData(p => ({ ...p, country: e.target.value }))}
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">City</label>
                    <input type="text" value={editProfileData.city}
                      onChange={e => setEditProfileData(p => ({ ...p, city: e.target.value }))}
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Address</label>
                  <input type="text" value={editProfileData.address}
                    onChange={e => setEditProfileData(p => ({ ...p, address: e.target.value }))}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Postal Code</label>
                  <input type="text" value={editProfileData.postal_code}
                    onChange={e => setEditProfileData(p => ({ ...p, postal_code: e.target.value }))}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setEditProfileModal(false)}
                    className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                    Cancel
                  </button>
                  <button onClick={saveEditProfile} disabled={saving}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Edit Transaction Modal (user detail view) */}
        {editTxModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setEditTxModal(null)} />
            <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-md p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <Pencil size={18} className="text-blue-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Редактировать реквизиты</h3>
                  <p className="text-[#6b7280] text-xs capitalize">{editTxModal.type} · {editTxModal.id.slice(0, 8)}...</p>
                </div>
              </div>
              <div className="space-y-4 mb-5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Сумма</label>
                    <input type="number" value={editTxFields.amount} onChange={e => setEditTxFields(f => ({ ...f, amount: e.target.value }))}
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-blue-500/40 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Валюта</label>
                    <input type="text" value={editTxFields.currency} onChange={e => setEditTxFields(f => ({ ...f, currency: e.target.value.toUpperCase() }))} maxLength={5}
                      className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-blue-500/40 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Метод</label>
                  <input type="text" value={editTxFields.method} onChange={e => setEditTxFields(f => ({ ...f, method: e.target.value }))} placeholder="sepa, swift, crypto..."
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-blue-500/40 transition-colors" />
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Реквизиты (IBAN / адрес)</label>
                  <input type="text" value={editTxFields.destination} onChange={e => setEditTxFields(f => ({ ...f, destination: e.target.value }))} placeholder="IT78U0760103200001078437132"
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm font-mono placeholder-[#4b5563] focus:outline-none focus:border-blue-500/40 transition-colors" />
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Описание</label>
                  <input type="text" value={editTxFields.description} onChange={e => setEditTxFields(f => ({ ...f, description: e.target.value }))}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-blue-500/40 transition-colors" />
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Дата (необязательно)</label>
                  <input type="datetime-local" value={editTxFields.custom_date} onChange={e => setEditTxFields(f => ({ ...f, custom_date: e.target.value }))}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500/40 transition-colors" />
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setEditTxModal(null)}
                  className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                  Отмена
                </button>
                <button onClick={saveEditTx} disabled={editTxSaving}
                  className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                  <Save size={14} />
                  {editTxSaving ? 'Сохранение...' : 'Сохранить'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ── Main Admin View ─────────────────────────── */
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 p-1 bg-[#111215] border border-[#1e2128] rounded-xl">
          {([
            { id: 'users', label: t('admin.users'), icon: Users, badge: 0 },
            { id: 'registrations', label: 'Registrations', icon: UserPlus, badge: pendingRegistrations.length },
            { id: 'requests', label: 'Requests', icon: TrendingDown, badge: allWithdrawals.filter(w => w.status === 'pending').length },
            { id: 'conversions', label: 'Conversions', icon: ArrowRightLeft, badge: pendingConversions.length },
            { id: 'leads', label: t('admin.leads'), icon: MessageSquare, badge: leads.filter(l => !l.admin_reply).length },
            { id: 'credits', label: 'Credits', icon: FileText, badge: creditApplications.filter(a => a.status === 'pending').length },
            { id: 'premium-cards', label: 'Premium Cards', icon: Crown, badge: premiumCardOrders.filter(o => o.status === 'pending').length },
            { id: 'settings', label: 'Settings', icon: Settings, badge: 0 },
          ] as const).map(({ id, label, icon: Icon, badge }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === id ? 'bg-[#C9A84C] text-black' : 'text-[#6b7280] hover:text-white'}`}>
              <Icon size={14} />
              {label}
              {badge > 0 && (
                <span className={`ml-1 min-w-[18px] h-[18px] rounded-full text-xs font-bold flex items-center justify-center px-1 ${tab === id ? 'bg-black/20 text-black' : 'bg-red-500 text-white'}`}>
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>
        <button onClick={loadData} className="flex items-center gap-2 text-[#6b7280] hover:text-white text-sm transition-colors">
          <RefreshCw size={14} /> {t('admin.refresh')}
        </button>
      </div>

      {tab === 'users' && (
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#1e2128]">
            <p className="text-white font-semibold">{users.length} {t('admin.users_count')}</p>
          </div>
          <div className="divide-y divide-[#1e2128]">
            {users.map(user => (
              <div key={user.id} className="flex items-center justify-between px-5 py-4 hover:bg-[#0e0f14] transition-colors">
                <button onClick={() => openUser(user)} className="flex-1 flex items-center gap-3 text-left min-w-0">
                  <div className="relative w-9 h-9 shrink-0">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-[#C9A84C]/30 to-[#8B6914]/30 flex items-center justify-center">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[#C9A84C] text-sm font-semibold">
                          {user.first_name?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
                        </span>
                      )}
                    </div>
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#09090b] ${isOnline(user.last_seen) ? 'bg-emerald-400' : 'bg-[#374151]'}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.email}
                    </p>
                    <div className="flex items-center gap-1 text-xs">
                      <span className="text-[#6b7280] truncate">{user.email}</span>
                      <span className="text-[#374151]">·</span>
                      {isOnline(user.last_seen)
                        ? <span className="text-emerald-400 shrink-0">Online</span>
                        : <span className="text-[#4b5563] shrink-0">{formatLastSeen(user.last_seen)}</span>
                      }
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  {user.account_status === 'pending' && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium text-amber-400 bg-amber-500/10 border border-amber-500/20">
                      {t('admin.accountPending')}
                    </span>
                  )}
                  {user.account_status === 'suspended' && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium text-orange-400 bg-orange-500/10 border border-orange-500/20">
                      Suspended
                    </span>
                  )}
                  {user.account_status === 'active' && (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusBadge(user.verification_status)}`}>
                      KYC: {user.verification_status}
                    </span>
                  )}
                  {user.verification_status === 'pending' && <Clock size={14} className="text-amber-400" />}
                  <button
                    onClick={async () => {
                      await openUser(user);
                      setDeleteConfirmText('');
                      setDeleteConfirmModal(true);
                    }}
                    className="w-7 h-7 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/20 transition-colors"
                    title="Delete user"
                  >
                    <Trash2 size={12} />
                  </button>
                  <ChevronRight size={16} className="text-[#4b5563]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'registrations' && (
        <div className="space-y-4">
          <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-[#1e2128] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus size={16} className="text-amber-400" />
                <p className="text-white font-semibold">Pending Registration Requests</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-400">
                {pendingRegistrations.length} pending
              </span>
            </div>
            {pendingRegistrations.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-12 h-12 rounded-full bg-[#1a1b22] flex items-center justify-center mx-auto mb-3">
                  <UserPlus size={20} className="text-[#4b5563]" />
                </div>
                <p className="text-[#6b7280] text-sm">No pending registrations</p>
                <p className="text-[#4b5563] text-xs mt-1">New registration requests will appear here</p>
              </div>
            ) : (
              <div className="divide-y divide-[#1e2128]">
                {pendingRegistrations.map(user => (
                  <div key={user.id} className="px-5 py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C9A84C]/20 to-[#8B6914]/20 border border-[#C9A84C]/20 flex items-center justify-center shrink-0 mt-0.5">
                          <span className="text-[#C9A84C] text-sm font-bold">
                            {user.first_name?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-white text-sm font-semibold">
                              {user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : 'No name'}
                            </p>
                            <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/10 border border-amber-500/20 text-amber-400 font-medium">Pending</span>
                          </div>
                          <p className="text-[#9ca3af] text-xs mt-0.5">{user.email}</p>
                          <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1.5">
                            {user.phone && (
                              <span className="text-[#6b7280] text-xs">{user.phone}</span>
                            )}
                            {user.country && (
                              <span className="text-[#6b7280] text-xs">{user.country}</span>
                            )}
                            {user.date_of_birth && (
                              <span className="text-[#6b7280] text-xs">DOB: {user.date_of_birth}</span>
                            )}
                          </div>
                          <p className="text-[#4b5563] text-xs mt-1">Applied: {formatDate(user.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 shrink-0">
                        <button
                          onClick={() => approveRegistration(user)}
                          disabled={saving}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
                        >
                          <CheckCircle size={12} /> Approve
                        </button>
                        <button
                          onClick={() => setRejectRegistrationModal(user)}
                          disabled={saving}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-colors disabled:opacity-50"
                        >
                          <XCircle size={12} /> Reject
                        </button>
                        <button
                          onClick={() => openUser(user)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1a1b22] border border-[#1e2128] text-[#9ca3af] text-xs font-semibold hover:text-white transition-colors"
                        >
                          <ChevronRight size={12} /> Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'requests' && (
        <div className="space-y-6">
          {/* Withdrawal requests */}
          <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-[#1e2128] flex items-center gap-2">
              <TrendingDown size={16} className="text-red-400" />
              <p className="text-white font-semibold">Withdrawal Requests ({allWithdrawals.filter(w => w.status === 'pending').length} pending)</p>
            </div>
            {allWithdrawals.length === 0 ? (
              <div className="p-10 text-center"><p className="text-[#6b7280] text-sm">No withdrawal requests</p></div>
            ) : (
              <div className="divide-y divide-[#1e2128]">
                {allWithdrawals.map(tx => (
                  <div key={tx.id} className="px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p className="text-white text-sm font-semibold">{formatCurrency(tx.amount, tx.currency)}</p>
                          <span className="text-[#6b7280] text-xs">via {tx.method}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${
                            tx.status === 'completed' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                            : tx.status === 'pending' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                            : 'text-red-400 bg-red-500/10 border-red-500/20'
                          }`}>{tx.status === 'completed' ? 'Выполнен' : tx.status === 'pending' ? 'Ожидает' : 'Отклонён'}</span>
                        </div>
                        {tx.profile && (
                          <p className="text-[#9ca3af] text-xs">{tx.profile.first_name} {tx.profile.last_name} · {tx.profile.email}</p>
                        )}
                        {tx.recipient_info?.destination && (
                          <p className="text-[#6b7280] text-xs font-mono mt-0.5 break-all">{tx.recipient_info.destination}</p>
                        )}
                        {tx.description && (
                          <p className="text-[#6b7280] text-xs mt-0.5">{tx.description}</p>
                        )}
                        {tx.admin_comment && (
                          <p className="text-[#6b7280] text-xs mt-0.5 italic">{tx.admin_comment}</p>
                        )}
                        <p className="text-[#4b5563] text-xs mt-1">{formatDate(tx.created_at)}</p>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button onClick={() => openEditTxModal(tx)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs hover:bg-blue-500/20 transition-colors">
                          <Pencil size={11} /> Редактировать
                        </button>
                        {tx.status !== 'completed' && (
                          <button onClick={() => setWithdrawalStatus(tx.id, 'completed')} disabled={saving}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs hover:bg-emerald-500/20 transition-colors disabled:opacity-50">
                            <CheckCircle size={11} /> Подтвердить
                          </button>
                        )}
                        {tx.status !== 'failed' && (
                          <button onClick={() => { setRejectWithdrawalModal({ txId: tx.id, userId: tx.user_id, amount: tx.amount, currency: tx.currency }); setRejectWithdrawalComment(''); }} disabled={saving}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs hover:bg-red-500/20 transition-colors disabled:opacity-50">
                            <XCircle size={11} /> Отклонить
                          </button>
                        )}
                        {tx.status !== 'pending' && (
                          <button onClick={() => setAnyTransactionStatus(tx.id, 'pending')} disabled={saving}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs hover:bg-amber-500/20 transition-colors disabled:opacity-50">
                            <Clock size={11} /> В ожидании
                          </button>
                        )}
                        <button onClick={() => deleteTransaction(tx.id)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs hover:bg-red-500/20 transition-colors">
                          <Trash2 size={11} /> Удалить
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Physical card orders */}
          <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-[#1e2128] flex items-center gap-2">
              <Package size={16} className="text-[#C9A84C]" />
              <p className="text-white font-semibold">Physical Card Orders ({allCardOrders.filter(o => o.status === 'pending').length} pending)</p>
            </div>
            {allCardOrders.length === 0 ? (
              <div className="p-10 text-center"><p className="text-[#6b7280] text-sm">No card orders</p></div>
            ) : (
              <div className="divide-y divide-[#1e2128]">
                {allCardOrders.map(order => (
                  <div key={order.id} className="px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        {order.profile && (
                          <p className="text-[#9ca3af] text-xs mb-1">{order.profile.first_name} {order.profile.last_name} · {order.profile.email}</p>
                        )}
                        <p className="text-white text-sm font-medium">{order.recipient_name}</p>
                        <p className="text-[#6b7280] text-xs">{order.delivery_address}, {order.delivery_city}, {order.delivery_country} {order.delivery_postal_code}</p>
                        <p className="text-[#4b5563] text-xs mt-1">{formatDate(order.created_at)}</p>
                        {order.tracking_number && (
                          <p className="text-blue-400 text-xs mt-1 font-mono">Tracking: {order.tracking_number}</p>
                        )}
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize shrink-0 ${
                        order.status === 'pending' ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20'
                        : order.status === 'approved' ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                        : order.status === 'shipped' ? 'text-blue-400 bg-blue-500/10 border border-blue-500/20'
                        : 'text-red-400 bg-red-500/10 border border-red-500/20'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    {order.status === 'pending' && (
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => setCardOrderStatus(order.id, 'approved')} disabled={saving}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs hover:bg-emerald-500/20 disabled:opacity-50">
                          <CheckCircle size={11} /> Approve
                        </button>
                        <button onClick={() => setCardOrderStatus(order.id, 'rejected')} disabled={saving}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs hover:bg-red-500/20 disabled:opacity-50">
                          <XCircle size={11} /> Reject
                        </button>
                      </div>
                    )}
                    {order.status === 'approved' && (
                      <div className="flex gap-2 mt-3">
                        <input
                          type="text"
                          value={trackingInput[order.id] ?? ''}
                          onChange={e => setTrackingInput(prev => ({ ...prev, [order.id]: e.target.value }))}
                          placeholder="Enter tracking number..."
                          className="flex-1 bg-[#09090b] border border-[#1e2128] rounded-lg px-3 py-1.5 text-white text-xs font-mono placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors"
                        />
                        <button
                          onClick={() => setCardOrderStatus(order.id, 'shipped', trackingInput[order.id] ?? '')}
                          disabled={saving || !trackingInput[order.id]}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs hover:bg-blue-500/20 disabled:opacity-50">
                          <Truck size={11} /> Ship
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'conversions' && (
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#1e2128]">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <ArrowRightLeft size={18} className="text-[#C9A84C]" />
              XDUSDT Conversion Requests
            </h3>
            <p className="text-[#6b7280] text-sm mt-1">Review and approve conversions involving XDUSDT</p>
          </div>
          {pendingConversions.filter(c => c.status === 'pending').length === 0 ? (
            <div className="p-8 text-center">
              <CheckCircle size={32} className="text-[#6b7280] mx-auto mb-2" />
              <p className="text-[#6b7280] text-sm">No pending conversion requests</p>
            </div>
          ) : (
            <div className="divide-y divide-[#1e2128]">
              {pendingConversions.filter(c => c.status === 'pending').map(conv => (
                <div key={conv.id} className="p-5 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-medium text-sm">
                        {conv.from_amount} {conv.from_currency}
                      </span>
                      <ArrowRightLeft size={14} className="text-[#6b7280]" />
                      <span className="text-white font-medium text-sm">
                        {conv.to_amount} {conv.to_currency}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Pending
                      </span>
                    </div>
                    <p className="text-[#6b7280] text-xs">
                      {conv.profile ? `${conv.profile.first_name} ${conv.profile.last_name}` : 'Unknown user'} · Rate: {conv.rate} · Fee: {conv.fee_amount}
                    </p>
                    <p className="text-[#6b7280] text-xs mt-0.5">
                      {new Date(conv.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => approveConversion(conv)}
                      disabled={conversionActionLoading === conv.id}
                      className="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium hover:bg-emerald-500/20 transition-colors disabled:opacity-40 flex items-center gap-1.5"
                    >
                      {conversionActionLoading === conv.id ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                      Approve
                    </button>
                    <button
                      onClick={() => rejectConversion(conv.id)}
                      disabled={conversionActionLoading === conv.id}
                      className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-colors disabled:opacity-40 flex items-center gap-1.5"
                    >
                      <XCircle size={14} />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'leads' && (
        <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#1e2128]">
            <p className="text-white font-semibold">{leads.length} {t('admin.leads_count')}</p>
          </div>
          {leads.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-[#6b7280] text-sm">{t('admin.noLeads')}</p>
            </div>
          ) : (
            <div className="divide-y divide-[#1e2128]">
              {leads.map(lead => (
                <div key={lead.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium">{lead.name}</p>
                      <p className="text-[#6b7280] text-xs">{lead.email} {lead.phone ? `· ${lead.phone}` : ''}</p>
                      <p className="text-[#9ca3af] text-sm mt-2 leading-relaxed">{lead.message}</p>
                      {lead.admin_reply && (
                        <div className="mt-3 p-3 bg-[#C9A84C]/5 border border-[#C9A84C]/20 rounded-xl">
                          <p className="text-[#C9A84C] text-xs font-semibold mb-1">Your reply:</p>
                          <p className="text-[#9ca3af] text-xs leading-relaxed">{lead.admin_reply}</p>
                          <p className="text-[#4b5563] text-xs mt-1">{formatDate(lead.admin_reply_at!)}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <p className="text-[#4b5563] text-xs">{formatDate(lead.created_at)}</p>
                      <div className="flex gap-1.5">
                        <button onClick={() => { setReplyModal({ lead }); setReplyText(lead.admin_reply ?? ''); }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C9A84C]/10 border border-[#C9A84C]/20 text-[#C9A84C] text-xs hover:bg-[#C9A84C]/20 transition-colors">
                          <Send size={11} /> {lead.admin_reply ? 'Edit Reply' : 'Reply'}
                        </button>
                        <button onClick={() => deleteLead(lead.id)}
                          className="w-7 h-7 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/20 transition-colors">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'credits' && (
        <div className="space-y-4">
          <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-[#1e2128]">
              <p className="text-white font-semibold">{creditApplications.length} Credit Applications</p>
            </div>
            {creditApplications.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-[#6b7280] text-sm">No credit applications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-[#1e2128]">
                {creditApplications.map(app => {
                  const profile = app.profile;
                  const statusColors = {
                    pending: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
                    approved: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    rejected: 'text-red-400 bg-red-500/10 border-red-500/20',
                  };
                  return (
                    <div key={app.id} className="px-5 py-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <p className="text-white text-sm font-medium">
                              {profile ? `${profile.first_name} ${profile.last_name}` : 'Unknown User'}
                            </p>
                            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusColors[app.status]}`}>
                              {app.status}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                            <div>
                              <span className="text-[#6b7280]">Amount: </span>
                              <span className="text-white font-medium">€{app.amount_requested.toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-[#6b7280]">Income: </span>
                              <span className="text-white font-medium">€{app.monthly_income.toLocaleString()}/mo</span>
                            </div>
                            <div>
                              <span className="text-[#6b7280]">Purpose: </span>
                              <span className="text-white font-medium">{app.purpose}</span>
                            </div>
                            <div>
                              <span className="text-[#6b7280]">Employer: </span>
                              <span className="text-white font-medium">{app.employer_name || '—'}</span>
                            </div>
                          </div>
                          <div className="flex gap-3 mt-2">
                            {[app.statement_1_url, app.statement_2_url, app.statement_3_url].map((url, i) => (
                              url && (
                                <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                                  className="flex items-center gap-1 text-xs text-[#C9A84C] hover:text-[#D4AF37] transition-colors">
                                  <FileText size={12} /> Statement {i + 1}
                                </a>
                              )
                            ))}
                          </div>
                        </div>
                        {app.status === 'pending' && (
                          <button onClick={() => { setSelectedCredit(app); setCreditNotes(app.admin_notes || ''); }}
                            className="px-3 py-1.5 rounded-lg bg-[#1a1b22] border border-[#1e2128] text-[#9ca3af] hover:text-white text-xs transition-colors shrink-0">
                            Review
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {selectedCredit && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedCredit(null)} />
              <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-[#1e2128]">
                  <p className="text-white font-semibold">Review Credit Application</p>
                  <button onClick={() => setSelectedCredit(null)} className="text-[#6b7280] hover:text-white">
                    <XCircle size={18} />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Requested', value: `€${selectedCredit.amount_requested.toLocaleString()}` },
                      { label: 'Monthly Income', value: `€${selectedCredit.monthly_income.toLocaleString()}` },
                      { label: 'Employment', value: selectedCredit.employment_type },
                      { label: 'Duration', value: selectedCredit.employment_duration },
                    ].map(({ label, value }) => (
                      <div key={label} className="bg-[#0e0f14] rounded-xl p-3 border border-[#1e2128]">
                        <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-0.5">{label}</p>
                        <p className="text-white text-sm font-medium">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Approved Amount (€)</label>
                      <input type="number" value={creditApprovedAmount} onChange={e => setCreditApprovedAmount(e.target.value)}
                        placeholder="e.g. 20000"
                        className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Interest Rate (%)</label>
                        <input type="number" step="0.1" value={creditRate} onChange={e => setCreditRate(e.target.value)}
                          placeholder="e.g. 8.5"
                          className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                      </div>
                      <div>
                        <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Term (months)</label>
                        <input type="number" value={creditTerm} onChange={e => setCreditTerm(e.target.value)}
                          placeholder="e.g. 24"
                          className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Admin Notes</label>
                      <textarea value={creditNotes} onChange={e => setCreditNotes(e.target.value)} rows={3}
                        className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors resize-none" />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => updateCreditApplication(selectedCredit.id, 'rejected')} disabled={saving}
                      className="flex-1 py-3 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/5 transition-all text-sm font-medium disabled:opacity-50">
                      Reject
                    </button>
                    <button onClick={() => updateCreditApplication(selectedCredit.id, 'approved')} disabled={saving}
                      className="flex-1 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/15 transition-all text-sm font-semibold disabled:opacity-50">
                      Approve
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {replyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setReplyModal(null)} />
          <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                <Send size={16} className="text-[#C9A84C]" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Reply to {replyModal.lead.name}</h3>
                <p className="text-[#6b7280] text-xs">{replyModal.lead.email}</p>
              </div>
            </div>
            <div className="p-3 bg-[#0e0f14] border border-[#1e2128] rounded-xl mb-4">
              <p className="text-[#6b7280] text-xs leading-relaxed">{replyModal.lead.message}</p>
            </div>
            <textarea
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              rows={4}
              placeholder="Write your reply..."
              autoFocus
              className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors resize-none mb-4"
            />
            {replyModal.lead.user_id && (
              <p className="text-[#C9A84C] text-xs mb-4 flex items-center gap-1.5">
                <Bell size={11} /> User will receive a notification in the app
              </p>
            )}
            <div className="flex gap-3">
              <button onClick={() => setReplyModal(null)}
                className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                Cancel
              </button>
              <button onClick={() => sendReply(replyModal.lead)} disabled={!replyText.trim() || replySaving}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                {replySaving ? 'Sending...' : 'Send Reply'}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'premium-cards' && (
        <div className="space-y-6">
          <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[#1e2128]">
              <div className="flex items-center gap-2">
                <Crown size={16} className="text-[#C9A84C]" />
                <h3 className="text-white font-semibold">Premium Card Orders</h3>
                <span className="ml-2 text-xs bg-[#C9A84C]/10 border border-[#C9A84C]/20 text-[#C9A84C] px-2 py-0.5 rounded-full font-medium">
                  {premiumCardOrders.length} total
                </span>
              </div>
            </div>
            {premiumCardOrders.length === 0 ? (
              <div className="p-12 text-center text-[#6b7280] text-sm">No premium card orders yet</div>
            ) : (
              <div className="divide-y divide-[#1e2128]">
                {premiumCardOrders.map(order => {
                  const tierColors: Record<string, string> = {
                    silver: 'text-gray-300 bg-gray-400/10 border-gray-400/20',
                    gold: 'text-[#C9A84C] bg-[#C9A84C]/10 border-[#C9A84C]/20',
                    platinum: 'text-blue-300 bg-blue-400/10 border-blue-400/20',
                    black: 'text-white bg-white/10 border-white/20',
                  };
                  const statusColors: Record<string, string> = {
                    pending: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
                    approved: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    active: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    rejected: 'text-red-400 bg-red-500/10 border-red-500/20',
                  };
                  return (
                    <div key={order.id} className="flex items-center justify-between px-5 py-4 hover:bg-white/[0.02] transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center shrink-0">
                          <Crown size={16} className="text-[#C9A84C]" />
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">
                            {order.profile ? `${order.profile.first_name} ${order.profile.last_name}` : order.user_id.slice(0, 8)}
                          </p>
                          <p className="text-[#6b7280] text-xs mt-0.5">{order.profile?.email ?? ''} · {formatDate(order.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border capitalize ${tierColors[order.tier] ?? ''}`}>
                          {order.tier}
                        </span>
                        <span className="text-[#6b7280] text-xs">{order.payment_amount} {order.payment_currency}</span>
                        <select
                          value={order.status}
                          onChange={e => updatePremiumOrderStatus(order.id, e.target.value as PremiumCardOrder['status'])}
                          className={`text-xs font-semibold px-2 py-1 rounded-lg border bg-transparent cursor-pointer focus:outline-none ${statusColors[order.status] ?? ''}`}
                        >
                          <option value="pending" className="bg-[#111215] text-amber-400">Pending</option>
                          <option value="approved" className="bg-[#111215] text-emerald-400">Approved</option>
                          <option value="active" className="bg-[#111215] text-emerald-400">Active</option>
                          <option value="rejected" className="bg-[#111215] text-red-400">Rejected</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-[#111215] border border-[#1e2128] rounded-2xl overflow-hidden">
            <div className="flex items-center gap-2 p-5 border-b border-[#1e2128]">
              <Sliders size={16} className="text-[#C9A84C]" />
              <h3 className="text-white font-semibold">Per-Client Card Pricing</h3>
              <span className="text-[#6b7280] text-xs ml-1">— set custom prices & plan names for each user</span>
            </div>
            <div className="divide-y divide-[#1e2128]">
              {users.filter(u => !u.is_admin).map(user => (
                <div key={user.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#1e2128] flex items-center justify-center text-white text-xs font-bold">
                      {user.first_name?.[0]?.toUpperCase() ?? '?'}
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{user.first_name} {user.last_name}</p>
                      <p className="text-[#6b7280] text-xs">{user.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => openPricingModal(user.id, `${user.first_name} ${user.last_name}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A84C]/10 border border-[#C9A84C]/20 text-[#C9A84C] text-xs font-semibold hover:bg-[#C9A84C]/20 transition-colors"
                  >
                    <Sliders size={12} /> Manage Pricing
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {premiumPricingModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setPremiumPricingModal(null)} />
          <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#111215] border-b border-[#1e2128] px-6 py-4 flex items-center justify-between z-10">
              <div>
                <h3 className="text-white font-semibold">Card Pricing Override</h3>
                <p className="text-[#6b7280] text-xs mt-0.5">{premiumPricingModal.userName}</p>
              </div>
              <button onClick={() => setPremiumPricingModal(null)} className="text-[#6b7280] hover:text-white transition-colors">
                <XCircle size={18} />
              </button>
            </div>
            {premiumPricingLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-6 h-6 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="p-6 space-y-4">
                <p className="text-[#6b7280] text-xs leading-relaxed">
                  Enable overrides for specific tiers to show custom prices, plan names, and features to this client.
                  Leave disabled to use platform defaults.
                </p>
                {(['silver', 'gold', 'platinum', 'black'] as const).map(tier => {
                  const edit = premiumPricingEdits[tier] ?? { price: '', plan_name: '', features: '', is_popular: false, enabled: false };
                  const tierIcons: Record<string, JSX.Element> = {
                    silver: <Star size={14} className="text-gray-300" />,
                    gold: <Star size={14} className="text-[#C9A84C]" />,
                    platinum: <Shield size={14} className="text-blue-300" />,
                    black: <Crown size={14} className="text-white" />,
                  };
                  const update = (field: string, value: string | boolean) =>
                    setPremiumPricingEdits(prev => ({ ...prev, [tier]: { ...prev[tier], [field]: value } }));
                  return (
                    <div key={tier} className={`rounded-xl border transition-all ${edit.enabled ? 'border-[#C9A84C]/30 bg-[#C9A84C]/5' : 'border-[#1e2128] bg-[#0e0f14]'}`}>
                      <div className="flex items-center justify-between px-4 py-3 cursor-pointer" onClick={() => update('enabled', !edit.enabled)}>
                        <div className="flex items-center gap-2">
                          {tierIcons[tier]}
                          <span className="text-white text-sm font-semibold capitalize">{tier}</span>
                          {edit.enabled && edit.plan_name && (
                            <span className="text-xs text-[#C9A84C] font-normal">— {edit.plan_name}</span>
                          )}
                        </div>
                        <div className={`w-9 h-5 rounded-full transition-colors relative ${edit.enabled ? 'bg-[#C9A84C]' : 'bg-[#2e3038]'}`}>
                          <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${edit.enabled ? 'left-4' : 'left-0.5'}`} />
                        </div>
                      </div>
                      {edit.enabled && (
                        <div className="px-4 pb-4 space-y-3 border-t border-[#1e2128] pt-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Price (USD)</label>
                              <input
                                type="number"
                                value={edit.price}
                                onChange={e => update('price', e.target.value)}
                                placeholder="e.g. 200"
                                className="w-full bg-[#111215] border border-[#1e2128] rounded-lg px-3 py-2 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50"
                              />
                            </div>
                            <div>
                              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Custom Plan Name</label>
                              <input
                                type="text"
                                value={edit.plan_name}
                                onChange={e => update('plan_name', e.target.value)}
                                placeholder="e.g. Gold Pro"
                                className="w-full bg-[#111215] border border-[#1e2128] rounded-lg px-3 py-2 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Features (one per line)</label>
                            <textarea
                              value={edit.features}
                              onChange={e => update('features', e.target.value)}
                              rows={4}
                              placeholder={"Visa card included\nUp to $5,000/day limit\n24/7 support"}
                              className="w-full bg-[#111215] border border-[#1e2128] rounded-lg px-3 py-2 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 resize-none"
                            />
                            <p className="text-[#4b5563] text-xs mt-1">Leave empty to use platform default features</p>
                          </div>
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <div
                              onClick={() => update('is_popular', !edit.is_popular)}
                              className={`w-9 h-5 rounded-full transition-colors relative ${edit.is_popular ? 'bg-[#C9A84C]' : 'bg-[#2e3038]'}`}
                            >
                              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${edit.is_popular ? 'left-4' : 'left-0.5'}`} />
                            </div>
                            <span className="text-[#9ca3af] text-xs">Mark as Popular</span>
                          </label>
                        </div>
                      )}
                    </div>
                  );
                })}
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setPremiumPricingModal(null)}
                    className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                    Cancel
                  </button>
                  <button onClick={savePremiumPricing} disabled={premiumPricingSaving}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                    {premiumPricingSaving ? 'Saving...' : 'Save Overrides'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="space-y-6">
          <div className="bg-[#111215] border border-[#1e2128] rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <Settings size={16} className="text-[#C9A84C]" />
              <h3 className="text-white font-semibold">Payment Settings</h3>
            </div>
            <div className="space-y-4 max-w-xl">
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">USDT Payment Address (TRC-20)</label>
                <p className="text-[#6b7280] text-xs mb-3 leading-relaxed">
                  This address will be shown to users when they order a physical card and need to pay the 50 USDT issuance fee.
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={usdtAddress}
                    onChange={e => setUsdtAddress(e.target.value)}
                    placeholder="TRC-20 USDT address..."
                    className="flex-1 bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm font-mono placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors"
                  />
                  <button
                    onClick={saveUsdtAddress}
                    disabled={usdtAddressSaving || !usdtAddress}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {usdtAddressSaved ? <CheckCircle size={16} /> : <Save size={16} />}
                    {usdtAddressSaved ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Edit Transaction Modal */}
      {editTxModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setEditTxModal(null)} />
          <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <Pencil size={18} className="text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Редактировать реквизиты</h3>
                <p className="text-[#6b7280] text-xs capitalize">{editTxModal.type} · {editTxModal.id.slice(0, 8)}...</p>
              </div>
            </div>
            <div className="space-y-4 mb-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Сумма</label>
                  <input
                    type="number"
                    value={editTxFields.amount}
                    onChange={e => setEditTxFields(f => ({ ...f, amount: e.target.value }))}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-blue-500/40 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Валюта</label>
                  <input
                    type="text"
                    value={editTxFields.currency}
                    onChange={e => setEditTxFields(f => ({ ...f, currency: e.target.value.toUpperCase() }))}
                    maxLength={5}
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-blue-500/40 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Метод</label>
                <input
                  type="text"
                  value={editTxFields.method}
                  onChange={e => setEditTxFields(f => ({ ...f, method: e.target.value }))}
                  placeholder="sepa, swift, crypto..."
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-blue-500/40 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Реквизиты (IBAN / адрес)</label>
                <input
                  type="text"
                  value={editTxFields.destination}
                  onChange={e => setEditTxFields(f => ({ ...f, destination: e.target.value }))}
                  placeholder="IT78U0760103200001078437132"
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm font-mono placeholder-[#4b5563] focus:outline-none focus:border-blue-500/40 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Описание</label>
                <input
                  type="text"
                  value={editTxFields.description}
                  onChange={e => setEditTxFields(f => ({ ...f, description: e.target.value }))}
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-blue-500/40 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Дата (необязательно)</label>
                <input
                  type="datetime-local"
                  value={editTxFields.custom_date}
                  onChange={e => setEditTxFields(f => ({ ...f, custom_date: e.target.value }))}
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500/40 transition-colors"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setEditTxModal(null)}
                className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                Отмена
              </button>
              <button onClick={saveEditTx} disabled={editTxSaving}
                className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                <Save size={14} />
                {editTxSaving ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Global Reject Withdrawal Modal (for requests tab) */}
      {rejectWithdrawalModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setRejectWithdrawalModal(null)} />
          <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <XCircle size={18} className="text-red-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Отклонить вывод</h3>
                <p className="text-[#6b7280] text-xs">{formatCurrency(rejectWithdrawalModal.amount, rejectWithdrawalModal.currency)}</p>
              </div>
            </div>
            <div className="mb-5">
              <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-2">Причина отклонения</label>
              <textarea
                value={rejectWithdrawalComment}
                onChange={e => setRejectWithdrawalComment(e.target.value)}
                rows={3}
                placeholder="Укажите причину — пользователь увидит этот комментарий..."
                autoFocus
                className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-red-500/40 transition-colors resize-none"
              />
              <p className="text-[#4b5563] text-xs mt-1.5">Необязательно — можно оставить пустым</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setRejectWithdrawalModal(null)}
                className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                Отмена
              </button>
              <button onClick={confirmRejectWithdrawal} disabled={saving}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-colors disabled:opacity-50">
                {saving ? 'Отклонение...' : 'Отклонить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

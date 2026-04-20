export interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  country: string;
  address: string;
  city: string;
  postal_code: string;
  verification_status: 'unverified' | 'pending' | 'approved' | 'rejected';
  account_status: 'pending' | 'active' | 'suspended';
  is_admin: boolean;
  avatar_url: string;
  crypto_deposit_addresses: Record<string, string>;
  preferred_display_currency: string;
  created_at: string;
}

export interface Account {
  id: string;
  user_id: string;
  type: 'fiat' | 'crypto';
  currency: string;
  balance: number;
  created_at: string;
}

export interface Card {
  id: string;
  user_id: string;
  card_number: string;
  card_type: 'visa' | 'mastercard' | 'maestro';
  expiry_month: number;
  expiry_year: number;
  cvv: string;
  is_active: boolean;
  is_blocked: boolean;
  block_reason: string;
  skin: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: 'deposit' | 'withdrawal' | 'transfer';
  method: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  recipient_info: Record<string, string>;
  description: string;
  admin_comment: string | null;
  custom_date: string | null;
  created_at: string;
}

export interface VerificationDocument {
  id: string;
  user_id: string;
  document_type: string;
  file_url: string;
  file_name: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface ContactLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  admin_reply: string | null;
  admin_reply_at: string | null;
  user_id: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  type: string;
  lead_id: string | null;
  created_at: string;
}

export interface PhysicalCardOrder {
  id: string;
  user_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'shipped';
  fee_currency: string;
  fee_amount: number;
  recipient_name: string;
  delivery_address: string;
  delivery_city: string;
  delivery_country: string;
  delivery_postal_code: string;
  delivery_phone: string;
  tracking_number: string;
  admin_notes: string;
  created_at: string;
}

export interface CreditApplication {
  id: string;
  user_id: string;
  amount_requested: number;
  purpose: string;
  employment_type: string;
  monthly_income: number;
  employer_name: string;
  employment_duration: string;
  statement_1_url: string;
  statement_2_url: string;
  statement_3_url: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_notes: string;
  approved_amount?: number;
  interest_rate?: number;
  term_months?: number;
  created_at: string;
}

export interface PremiumCardOrder {
  id: string;
  user_id: string;
  tier: 'silver' | 'gold' | 'platinum' | 'black';
  payment_currency: string;
  payment_amount: number;
  status: 'pending' | 'approved' | 'active' | 'rejected';
  created_at: string;
}

export interface UserCardPricing {
  id: string;
  user_id: string;
  tier: 'silver' | 'gold' | 'platinum' | 'black';
  price: number;
  plan_name: string;
  features: string[];
  is_popular: boolean;
  created_at: string;
  updated_at: string;
}

export interface Conversion {
  id: string;
  user_id: string;
  from_currency: string;
  to_currency: string;
  from_amount: number;
  to_amount: number;
  rate: number;
  fee_amount: number;
  status: 'completed' | 'pending';
  created_at: string;
}

export type Page =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'deposit'
  | 'withdraw'
  | 'transfer'
  | 'convert'
  | 'verification'
  | 'credit'
  | 'premium-cards'
  | 'bank-info'
  | 'settings'
  | 'admin';

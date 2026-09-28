export function generateCardNumber(): string {
  const groups = Array.from({ length: 4 }, () =>
    Math.floor(1000 + Math.random() * 9000).toString()
  );
  return groups.join('');
}

export function generateCVV(): string {
  return Math.floor(100 + Math.random() * 900).toString();
}

export function generateExpiry(): { month: number; year: number } {
  const now = new Date();
  const yearsAhead = 3 + Math.floor(Math.random() * 2);
  return {
    month: Math.floor(1 + Math.random() * 12),
    year: now.getFullYear() + yearsAhead,
  };
}

export function formatCardNumber(num: string): string {
  return num.replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(month: number, year: number): string {
  return `${String(month).padStart(2, '0')}/${String(year).slice(-2)}`;
}

export function formatCurrency(amount: number, currency: string): string {
  const cryptos = ['BTC', 'ETH', 'USDT', 'USDC', 'XDUSDT'];
  if (cryptos.includes(currency)) {
    return `${amount.toFixed(8)} ${currency}`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const FIAT_CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF'];
export const CRYPTO_CURRENCIES = ['BTC', 'ETH', 'USDT', 'USDC', 'XDUSDT'];

export const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: '€',
  USD: '$',
  GBP: '£',
  CHF: 'Fr',
  BTC: '₿',
  ETH: 'Ξ',
  USDT: '₮',
  USDC: '$',
  XDUSDT: '₮',
};

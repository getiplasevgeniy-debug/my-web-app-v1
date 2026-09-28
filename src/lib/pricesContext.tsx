import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';

export interface CryptoPrice {
  symbol: string;
  price: number;
  change24h: number;
}

export interface FiatRate {
  pair: string;
  rate: number;
  change24h: number;
}

interface PricesContextType {
  cryptoPrices: CryptoPrice[];
  fiatRates: FiatRate[];
  getFiatRateToUsd: (currency: string) => number;
  convertAmountToDisplay: (amount: number, fromCurrency: string, toCurrency: string) => number;
  lastUpdated: Date | null;
}

const INITIAL_CRYPTO: CryptoPrice[] = [
  { symbol: 'BTC', price: 65000, change24h: 0 },
  { symbol: 'ETH', price: 3200, change24h: 0 },
  { symbol: 'USDT', price: 1, change24h: 0 },
  { symbol: 'USDC', price: 1, change24h: 0 },
  { symbol: 'XDUSDT', price: 1, change24h: 0 },
];

const INITIAL_FIAT: FiatRate[] = [
  { pair: 'EUR/USD', rate: 1.085, change24h: 0 },
  { pair: 'GBP/USD', rate: 1.265, change24h: 0 },
  { pair: 'CHF/USD', rate: 1.115, change24h: 0 },
];

// Binance symbols for each crypto vs USDT
const BINANCE_PAIRS: Record<string, string> = {
  BTC: 'BTCUSDT',
  ETH: 'ETHUSDT',
};

const PricesContext = createContext<PricesContextType>({
  cryptoPrices: INITIAL_CRYPTO,
  fiatRates: INITIAL_FIAT,
  getFiatRateToUsd: () => 1,
  convertAmountToDisplay: (amount) => amount,
  lastUpdated: null,
});

export function PricesProvider({ children }: { children: ReactNode }) {
  const [cryptoPrices, setCryptoPrices] = useState<CryptoPrice[]>(INITIAL_CRYPTO);
  const [fiatRates, setFiatRates] = useState<FiatRate[]>(INITIAL_FIAT);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function fetchBinancePrices() {
    try {
      // Fetch BTC and ETH prices from Binance public API
      const symbols = Object.values(BINANCE_PAIRS).map(s => `"${s}"`).join(',');
      const res = await fetch(
        `https://api.binance.com/api/v3/ticker/24hr?symbols=[${symbols}]`
      );
      if (!res.ok) return;
      const data: Array<{ symbol: string; lastPrice: string; priceChangePercent: string }> = await res.json();

      const priceMap: Record<string, { price: number; change24h: number }> = {};
      for (const item of data) {
        const entry = Object.entries(BINANCE_PAIRS).find(([, v]) => v === item.symbol);
        if (entry) {
          priceMap[entry[0]] = {
            price: parseFloat(item.lastPrice),
            change24h: parseFloat(item.priceChangePercent),
          };
        }
      }

      setCryptoPrices(prev => prev.map(p => {
        if (p.symbol === 'USDT' || p.symbol === 'USDC' || p.symbol === 'XDUSDT') {
          return { ...p, price: 1, change24h: 0 };
        }
        if (priceMap[p.symbol]) {
          return { ...p, price: priceMap[p.symbol].price, change24h: priceMap[p.symbol].change24h };
        }
        return p;
      }));

      setLastUpdated(new Date());
    } catch {
      // silently fail, keep previous prices
    }
  }

  async function fetchFiatRates() {
    try {
      // Use exchangerate-api (free, no key needed for basic usage)
      const res = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
      if (!res.ok) return;
      const data: { rates: Record<string, number> } = await res.json();

      const eur = data.rates['EUR'];
      const gbp = data.rates['GBP'];
      const chf = data.rates['CHF'];

      if (eur && gbp && chf) {
        setFiatRates([
          { pair: 'EUR/USD', rate: parseFloat((1 / eur).toFixed(6)), change24h: 0 },
          { pair: 'GBP/USD', rate: parseFloat((1 / gbp).toFixed(6)), change24h: 0 },
          { pair: 'CHF/USD', rate: parseFloat((1 / chf).toFixed(6)), change24h: 0 },
        ]);
      }
    } catch {
      // silently fail, keep previous rates
    }
  }

  async function fetchAll() {
    await Promise.all([fetchBinancePrices(), fetchFiatRates()]);
  }

  useEffect(() => {
    fetchAll();
    intervalRef.current = setInterval(fetchAll, 15000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  function getFiatRateToUsd(currency: string): number {
    if (currency === 'USD') return 1;
    const pair = `${currency}/USD`;
    const found = fiatRates.find(r => r.pair === pair);
    return found?.rate ?? 1;
  }

  function convertAmountToDisplay(amount: number, fromCurrency: string, toCurrency: string): number {
    if (fromCurrency === toCurrency) return amount;
    const CRYPTOS = ['BTC', 'ETH', 'USDT', 'USDC', 'XDUSDT'];
    let amountUsd: number;

    if (CRYPTOS.includes(fromCurrency)) {
      const price = cryptoPrices.find(p => p.symbol === fromCurrency)?.price ?? 1;
      amountUsd = amount * price;
    } else if (fromCurrency === 'USD') {
      amountUsd = amount;
    } else {
      amountUsd = amount * getFiatRateToUsd(fromCurrency);
    }

    if (toCurrency === 'USD') return amountUsd;

    if (CRYPTOS.includes(toCurrency)) {
      const targetPrice = cryptoPrices.find(p => p.symbol === toCurrency)?.price ?? 1;
      return targetPrice > 0 ? amountUsd / targetPrice : 0;
    }

    const targetRate = getFiatRateToUsd(toCurrency);
    if (targetRate === 0) return amountUsd;
    return amountUsd / targetRate;
  }

  return (
    <PricesContext.Provider value={{ cryptoPrices, fiatRates, getFiatRateToUsd, convertAmountToDisplay, lastUpdated }}>
      {children}
    </PricesContext.Provider>
  );
}

export function usePrices() {
  return useContext(PricesContext);
}

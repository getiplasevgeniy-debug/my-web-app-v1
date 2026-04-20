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
}

const INITIAL_CRYPTO: CryptoPrice[] = [
  { symbol: 'BTC', price: 65000, change24h: 0 },
  { symbol: 'ETH', price: 3200, change24h: 0 },
  { symbol: 'USDT', price: 1, change24h: 0 },
  { symbol: 'USDC', price: 1, change24h: 0 },
];

const INITIAL_FIAT: FiatRate[] = [
  { pair: 'EUR/USD', rate: 1.085, change24h: 0 },
  { pair: 'GBP/USD', rate: 1.265, change24h: 0 },
  { pair: 'CHF/USD', rate: 1.115, change24h: 0 },
];

const COINGECKO_IDS: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  USDT: 'tether',
  USDC: 'usd-coin',
};

const PricesContext = createContext<PricesContextType>({
  cryptoPrices: INITIAL_CRYPTO,
  fiatRates: INITIAL_FIAT,
  getFiatRateToUsd: () => 1,
  convertAmountToDisplay: (amount) => amount,
});

export function PricesProvider({ children }: { children: ReactNode }) {
  const [cryptoPrices, setCryptoPrices] = useState<CryptoPrice[]>(INITIAL_CRYPTO);
  const [fiatRates, setFiatRates] = useState<FiatRate[]>(INITIAL_FIAT);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function fetchPrices() {
    try {
      const ids = Object.values(COINGECKO_IDS).join(',');
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd,eur,gbp,chf&include_24hr_change=true`
      );
      if (!res.ok) return;
      const data = await res.json();

      setCryptoPrices(prev => prev.map(p => {
        const id = COINGECKO_IDS[p.symbol];
        if (!id || !data[id]) return p;
        return {
          symbol: p.symbol,
          price: data[id].usd ?? p.price,
          change24h: data[id].usd_24h_change ?? p.change24h,
        };
      }));

      const btcData = data['bitcoin'];
      if (btcData) {
        const eurUsd = btcData.usd / (btcData.eur ?? btcData.usd / 1.085);
        const gbpUsd = btcData.usd / (btcData.gbp ?? btcData.usd / 1.265);
        const chfUsd = btcData.usd / (btcData.chf ?? btcData.usd / 1.115);
        setFiatRates([
          { pair: 'EUR/USD', rate: parseFloat(eurUsd.toFixed(4)), change24h: 0 },
          { pair: 'GBP/USD', rate: parseFloat(gbpUsd.toFixed(4)), change24h: 0 },
          { pair: 'CHF/USD', rate: parseFloat(chfUsd.toFixed(4)), change24h: 0 },
        ]);
      }
    } catch {
    }
  }

  useEffect(() => {
    fetchPrices();
    intervalRef.current = setInterval(fetchPrices, 5000);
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
    const CRYPTOS = ['BTC', 'ETH', 'USDT', 'USDC'];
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
    const targetRate = getFiatRateToUsd(toCurrency);
    if (targetRate === 0) return amountUsd;
    return amountUsd / targetRate;
  }

  return (
    <PricesContext.Provider value={{ cryptoPrices, fiatRates, getFiatRateToUsd, convertAmountToDisplay }}>
      {children}
    </PricesContext.Provider>
  );
}

export function usePrices() {
  return useContext(PricesContext);
}

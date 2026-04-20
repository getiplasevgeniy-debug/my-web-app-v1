import { TrendingUp, TrendingDown } from 'lucide-react';
import { usePrices } from '../../lib/pricesContext';

export default function CryptoTicker() {
  const { cryptoPrices, fiatRates } = usePrices();

  return (
    <div className="h-9 bg-[#0a0b0e] border-b border-[#1e2128] overflow-hidden flex items-center">
      <div className="flex items-center gap-0 animate-marquee whitespace-nowrap">
        {[...cryptoPrices, ...cryptoPrices].map((p, i) => {
          const isUp = p.change24h >= 0;
          return (
            <span key={i} className="inline-flex items-center gap-1.5 px-5 text-xs border-r border-[#1e2128]">
              <span className="text-[#6b7280] font-medium">{p.symbol}/USD</span>
              <span className="text-white font-semibold">
                ${p.price < 0.01 ? p.price.toFixed(6) : p.price < 1 ? p.price.toFixed(4) : p.price >= 1000 ? p.price.toLocaleString('en-US', { maximumFractionDigits: 0 }) : p.price.toFixed(2)}
              </span>
              <span className={`flex items-center gap-0.5 ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                {Math.abs(p.change24h).toFixed(2)}%
              </span>
            </span>
          );
        })}
        {[...fiatRates, ...fiatRates].map((f, i) => (
          <span key={`fiat-${i}`} className="inline-flex items-center gap-1.5 px-5 text-xs border-r border-[#1e2128]">
            <span className="text-[#6b7280] font-medium">{f.pair}</span>
            <span className="text-white font-semibold">{f.rate.toFixed(3)}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

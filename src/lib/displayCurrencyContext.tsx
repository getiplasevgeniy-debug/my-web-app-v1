import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from './supabase';

interface DisplayCurrencyContextType {
  displayCurrency: string;
  setDisplayCurrency: (currency: string) => void;
}

const DisplayCurrencyContext = createContext<DisplayCurrencyContextType>({
  displayCurrency: 'EUR',
  setDisplayCurrency: () => {},
});

export function DisplayCurrencyProvider({ children, userId }: { children: ReactNode; userId: string | null }) {
  const [displayCurrency, setDisplayCurrencyState] = useState<string>('EUR');

  useEffect(() => {
    if (!userId) return;
    supabase
      .from('profiles')
      .select('preferred_display_currency')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.preferred_display_currency) {
          setDisplayCurrencyState(data.preferred_display_currency);
        }
      });
  }, [userId]);

  function setDisplayCurrency(currency: string) {
    setDisplayCurrencyState(currency);
    if (!userId) return;
    supabase.from('profiles').update({ preferred_display_currency: currency }).eq('id', userId);
  }

  return (
    <DisplayCurrencyContext.Provider value={{ displayCurrency, setDisplayCurrency }}>
      {children}
    </DisplayCurrencyContext.Provider>
  );
}

export function useDisplayCurrency() {
  return useContext(DisplayCurrencyContext);
}

import { createContext, useContext, useState, ReactNode } from 'react';
import { translations, type Language } from '@/app/i18n/translations';

export type Country = 'PY' | 'US';

interface CountryConfig {
  code: Country;
  name: string;
  flag: string;
  language: Language;
  currency: string;     // 'PYG' | 'USD'
  currencySymbol: string;
  exchangeRate: number; // rate per 1 PYG (for conversion)
}

export const COUNTRIES: Record<Country, CountryConfig> = {
  PY: {
    code: 'PY',
    name: 'Paraguay',
    flag: '🇵🇾',
    language: 'es',
    currency: 'PYG',
    currencySymbol: 'Gs',
    exchangeRate: 1, // base currency
  },
  US: {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    language: 'en',
    currency: 'USD',
    currencySymbol: '$',
    exchangeRate: 1 / 7300, // 1 USD = 7300 PYG
  },
};

interface CountryContextType {
  country: CountryConfig;
  setCountry: (code: Country) => void;
  t: (key: string, vars?: Record<string, string>) => string;
  formatPrice: (pygPrice: number) => string;
}

const CountryContext = createContext<CountryContextType | null>(null);

// Default context value used when rendered outside CountryProvider (e.g. isolated preview)
const defaultContextValue: CountryContextType = {
  country: COUNTRIES['PY'],
  setCountry: () => {},
  t: (key: string, vars?: Record<string, string>) => {
    let str = translations['es'][key] ?? key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => { str = str.replace(`{${k}}`, v); });
    }
    return str;
  },
  formatPrice: (pygPrice: number) =>
    `Gs ${Math.round(pygPrice).toLocaleString('es-PY')}`,
};

export const CountryProvider = ({ children }: { children: ReactNode }) => {
  const [countryCode, setCountryCode] = useState<Country>('PY');
  const country = COUNTRIES[countryCode];
  const lang = country.language;

  const t = (key: string, vars?: Record<string, string>): string => {
    let str = translations[lang][key] ?? translations['es'][key] ?? key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        str = str.replace(`{${k}}`, v);
      });
    }
    return str;
  };

  const formatPrice = (pygPrice: number): string => {
    if (countryCode === 'PY') {
      return `Gs ${Math.round(pygPrice).toLocaleString('es-PY')}`;
    } else {
      const usd = pygPrice * COUNTRIES.US.exchangeRate;
      return `$${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  };

  const setCountry = (code: Country) => setCountryCode(code);

  return (
    <CountryContext.Provider value={{ country, setCountry, t, formatPrice }}>
      {children}
    </CountryContext.Provider>
  );
};

export const useCountry = (): CountryContextType => {
  const ctx = useContext(CountryContext);
  if (!ctx) return defaultContextValue;
  return ctx;
};
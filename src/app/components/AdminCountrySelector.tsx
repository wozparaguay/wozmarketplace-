import { useState } from 'react';
import { Globe, Check } from 'lucide-react';
import { useCountry, COUNTRIES, type Country } from '@/app/context/CountryContext';
import { Button } from '@/app/components/ui/button';

export const AdminCountrySelector = () => {
  const { country, setCountry } = useCountry();
  const [open, setOpen] = useState(false);

  const handleSelect = (code: Country) => {
    setCountry(code);
    setOpen(false);
  };

  const currentCountry = COUNTRIES[country.code];

  return (
    <div className="relative">
      {/* Trigger Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 font-medium"
      >
        <Globe className="w-4 h-4" />
        <span className="text-lg">{currentCountry.flag}</span>
        <span className="hidden sm:inline">{currentCountry.currencySymbol}</span>
        <span className="hidden md:inline text-xs text-gray-600">
          {currentCountry.language === 'es' ? 'ES' : 'EN'}
        </span>
      </Button>

      {/* Dropdown Menu */}
      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          
          {/* Menu */}
          <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-lg shadow-xl border border-gray-200 z-50 overflow-hidden">
            <div className="p-3 border-b bg-gray-50">
              <h3 className="font-bold text-sm text-gray-900">Seleccionar País / Idioma</h3>
              <p className="text-xs text-gray-600 mt-0.5">
                Cambia el idioma y moneda del dashboard
              </p>
            </div>

            <div className="p-2 space-y-1">
              {(Object.values(COUNTRIES) as typeof COUNTRIES[Country][]).map((c) => (
                <button
                  key={c.code}
                  onClick={() => handleSelect(c.code)}
                  className={`w-full flex items-center gap-3 p-3 rounded-md transition text-left ${
                    country.code === c.code
                      ? 'bg-amber-50 border-2 border-[#EFB810]'
                      : 'hover:bg-gray-50 border-2 border-transparent'
                  }`}
                >
                  <span className="text-2xl">{c.flag}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-900 text-sm">
                      {c.code === 'PY' ? 'Paraguay' : 'United States'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {c.currencySymbol} · {c.language === 'es' ? 'Español' : 'English'}
                    </div>
                  </div>
                  {country.code === c.code && (
                    <div className="w-5 h-5 rounded-full bg-[#EFB810] flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="p-3 border-t bg-gray-50">
              <p className="text-xs text-gray-600 text-center">
                Los precios se convertirán automáticamente
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
import { useState } from 'react';
import { ChevronDown, ChevronUp, Star, Check, SlidersHorizontal, RotateCcw, Sparkles } from 'lucide-react';
import { useCountry } from '@/app/context/CountryContext';
import {
  AdaptiveFilterProfile,
  DynamicFilterGroup,
  MarketplaceFilterState,
  MAX_PRICE_CEILING,
  countActiveFilters,
} from '@/app/data/adaptiveFilters';

interface AdaptiveFilterSidebarProps {
  filters: MarketplaceFilterState;
  onChange: (next: MarketplaceFilterState) => void;
  onReset: () => void;
  activeProfile: AdaptiveFilterProfile | null;
  searchQuery?: string;
}

const PRICE_PRESETS = [
  { label: 'Hasta Gs 100.000', min: 0, max: 100000 },
  { label: 'Gs 100.000 a Gs 250.000', min: 100000, max: 250000 },
  { label: 'Gs 250.000 a Gs 500.000', min: 250000, max: 500000 },
  { label: 'Gs 500.000 a Gs 1.000.000', min: 500000, max: 1000000 },
  { label: 'Gs 1.000.000 y más', min: 1000000, max: MAX_PRICE_CEILING },
];

const SHIPPING_PROVIDERS = ['Bolt', 'Uber', 'MUV', 'Mecal Muebles', 'Envío propio'];

const AdaptiveFilterSidebar = ({
  filters,
  onChange,
  onReset,
  activeProfile,
  searchQuery,
}: AdaptiveFilterSidebarProps) => {
  const { formatPrice } = useCountry();
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const activeCount = countActiveFilters(filters);

  const toggleShipper = (shipper: string) => {
    const exists = filters.shippers.includes(shipper);
    const shippers = exists
      ? filters.shippers.filter((s) => s !== shipper)
      : [...filters.shippers, shipper];
    onChange({ ...filters, shippers });
  };

  const toggleCondition = (cond: 'new' | 'used' | 'refurbished') => {
    const exists = filters.conditions.includes(cond);
    const conditions = exists
      ? filters.conditions.filter((c) => c !== cond)
      : [...filters.conditions, cond];
    onChange({ ...filters, conditions });
  };

  const toggleDynamicValue = (groupId: string, value: string) => {
    const current = filters.dynamicSelections[groupId] || [];
    const exists = current.includes(value);
    const updated = exists ? current.filter((v) => v !== value) : [...current, value];
    onChange({
      ...filters,
      dynamicSelections: {
        ...filters.dynamicSelections,
        [groupId]: updated,
      },
    });
  };

  const renderDynamicGroup = (group: DynamicFilterGroup) => {
    const selected = filters.dynamicSelections[group.id] || [];

    if (group.type === 'color' && group.colors) {
      return (
        <div key={group.id} className="py-3.5 border-b border-gray-200/80">
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-[14px] font-bold text-gray-900">{group.title}</h4>
            {selected.length > 0 && (
              <span className="text-[11px] font-semibold text-[#009400]">{selected.length}</span>
            )}
          </div>
          <div className="grid grid-cols-6 gap-2">
            {group.colors.map((c) => {
              const isSelected = selected.includes(c.label);
              return (
                <button
                  key={c.label}
                  type="button"
                  title={c.label}
                  aria-label={c.label}
                  onClick={() => toggleDynamicValue(group.id, c.label)}
                  className={`relative w-8 h-8 rounded-md transition-transform flex items-center justify-center ${
                    isSelected
                      ? 'ring-2 ring-[#009400] ring-offset-1 scale-105'
                      : 'hover:scale-105'
                  } ${c.border ? 'border border-gray-300' : 'border border-black/10'}`}
                  style={
                    c.isMulti
                      ? {
                          background:
                            'conic-gradient(#ea580c 0deg 90deg, #16a34a 90deg 180deg, #2563eb 180deg 270deg, #eab308 270deg 360deg)',
                        }
                      : { backgroundColor: c.hex }
                  }
                >
                  {isSelected && (
                    <Check
                      className={`w-4 h-4 stroke-[3] ${
                        c.hex === '#ffffff' || c.hex === '#f8fafc' || c.hex === '#fef9c3' || c.hex === '#fde047'
                          ? 'text-gray-900'
                          : 'text-white'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
          {selected.length > 0 && (
            <p className="text-[11px] text-gray-500 mt-2 leading-snug">
              Seleccionado: {selected.join(', ')}
            </p>
          )}
        </div>
      );
    }

    if (group.type === 'grid' && group.options) {
      return (
        <div key={group.id} className="py-3.5 border-b border-gray-200/80">
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-[14px] font-bold text-gray-900">{group.title}</h4>
            {selected.length > 0 && (
              <span className="text-[11px] font-semibold text-[#009400]">{selected.length}</span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {group.options.map((opt) => {
              const isSelected = selected.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleDynamicValue(group.id, opt)}
                  className={`py-1.5 px-1 text-[12px] font-medium rounded-lg border transition-colors text-center truncate ${
                    isSelected
                      ? 'bg-[#152544] text-white border-[#152544]'
                      : 'bg-white text-gray-800 border-gray-300 hover:border-[#009400] hover:text-[#009400]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // Default checkbox group with optional "Ver más"
    const options = group.options || [];
    const limit = group.initialVisibleCount || options.length;
    const isExpanded = !!expandedGroups[group.id];
    const visibleOptions = isExpanded ? options : options.slice(0, limit);
    const hasMore = options.length > limit;

    return (
      <div key={group.id} className="py-3.5 border-b border-gray-200/80">
        <h4 className="text-[14px] font-bold text-gray-900 mb-2">{group.title}</h4>
        <div className="space-y-1.5">
          {visibleOptions.map((opt) => {
            const isSelected = selected.includes(opt);
            return (
              <label
                key={opt}
                className="flex items-center gap-2.5 cursor-pointer group py-0.5 text-[13px] text-gray-800 hover:text-[#009400]"
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleDynamicValue(group.id, opt)}
                  className="w-4 h-4 rounded border-gray-300 text-[#009400] focus:ring-[#009400] accent-[#009400] cursor-pointer"
                />
                <span className={isSelected ? 'font-semibold text-gray-900' : ''}>{opt}</span>
              </label>
            );
          })}
        </div>
        {hasMore && (
          <button
            type="button"
            onClick={() =>
              setExpandedGroups((prev) => ({ ...prev, [group.id]: !prev[group.id] }))
            }
            className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-[#1e40af] hover:underline"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Ver menos</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Ver más ({options.length - limit})</span>
              </>
            )}
          </button>
        )}
      </div>
    );
  };

  const minPercent = Math.min(100, (filters.minPrice / MAX_PRICE_CEILING) * 100);
  const maxPercent = Math.min(100, (filters.maxPrice / MAX_PRICE_CEILING) * 100);

  return (
    <aside className="w-full text-gray-900 select-none">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#152544]" />
          <h3 className="text-[15px] font-bold text-gray-900">Filtros</h3>
          {activeCount > 0 && (
            <span className="text-xs font-bold text-[#009400] tabular-nums">({activeCount})</span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Limpiar</span>
          </button>
        )}
      </div>

      {/* Dynamic Adaptive Context Indicator */}
      {activeProfile && (
        <div className="mt-3 mb-1 p-3 rounded-xl bg-[#f0fdf4] border border-green-200/80">
          <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#152544]">
            <Sparkles className="w-3.5 h-3.5 text-[#009400] shrink-0" />
            <span>Filtros para {activeProfile.label.toLowerCase()}</span>
          </div>
          <p className="text-[11.5px] text-gray-600 mt-0.5 leading-snug">
            {searchQuery
              ? `Adaptados automáticamente a "${searchQuery}".`
              : activeProfile.description}
          </p>
        </div>
      )}

      {/* FIXED 1: Ofertas y descuentos */}
      <div className="py-3.5 border-b border-gray-200/80">
        <h4 className="text-[14px] font-bold text-gray-900 mb-2">Ofertas y descuentos</h4>
        <div className="space-y-1.5 text-[13px]">
          <label className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]">
            <input
              type="checkbox"
              checked={filters.offerDay}
              onChange={(e) => onChange({ ...filters, offerDay: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
            />
            <span>Ofertas del día en Woz</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]">
            <input
              type="checkbox"
              checked={filters.dealsOnly}
              onChange={(e) => onChange({ ...filters, dealsOnly: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
            />
            <span>Todos los descuentos</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]">
            <input
              type="checkbox"
              checked={filters.clearance}
              onChange={(e) => onChange({ ...filters, clearance: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
            />
            <span>Liquidación (15% o más)</span>
          </label>
        </div>
      </div>

      {/* FIXED 2: Elegible para envío gratis */}
      <div className="py-3.5 border-b border-gray-200/80">
        <h4 className="text-[14px] font-bold text-gray-900 mb-2">Elegible para envío gratis</h4>
        <label className="flex items-start gap-2.5 cursor-pointer text-[13px] hover:text-[#009400]">
          <input
            type="checkbox"
            checked={filters.freeShipping}
            onChange={(e) => onChange({ ...filters, freeShipping: e.target.checked })}
            className="w-4 h-4 mt-0.5 rounded border-gray-300 accent-[#009400] cursor-pointer shrink-0"
          />
          <div>
            <span className="font-medium text-gray-900">Envío gratis de Woz</span>
            <p className="text-[12px] text-gray-500 mt-0.5 leading-snug">
              Obtén envío gratis en pedidos elegibles dentro del marketplace.
            </p>
          </div>
        </label>
      </div>

      {/* FIXED 3: Día de entrega y logística */}
      <div className="py-3.5 border-b border-gray-200/80">
        <h4 className="text-[14px] font-bold text-gray-900 mb-2">Día de entrega</h4>
        <div className="space-y-1.5 text-[13px]">
          <label className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]">
            <input
              type="checkbox"
              checked={filters.deliveryToday}
              onChange={(e) => onChange({ ...filters, deliveryToday: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
            />
            <span>Recíbelo hoy</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]">
            <input
              type="checkbox"
              checked={filters.deliveryTomorrow}
              onChange={(e) => onChange({ ...filters, deliveryTomorrow: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
            />
            <span>Recíbelo mañana</span>
          </label>
        </div>
      </div>

      {/* FIXED 4: Condición */}
      <div className="py-3.5 border-b border-gray-200/80">
        <h4 className="text-[14px] font-bold text-gray-900 mb-2">Condición</h4>
        <div className="space-y-1.5 text-[13px]">
          {[
            { value: 'new' as const, label: 'Nuevo' },
            { value: 'used' as const, label: 'Segunda mano / Usado' },
            { value: 'refurbished' as const, label: 'Reacondicionado' },
          ].map((item) => (
            <label
              key={item.value}
              className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]"
            >
              <input
                type="checkbox"
                checked={filters.conditions.includes(item.value)}
                onChange={() => toggleCondition(item.value)}
                className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* FIXED 5: Precio (Dual Range Slider + Quick Brackets) */}
      <div className="py-3.5 border-b border-gray-200/80">
        <h4 className="text-[14px] font-bold text-gray-900 mb-1.5">Precio</h4>
        <p className="text-[13px] font-bold text-gray-900 tabular-nums mb-3">
          {formatPrice(filters.minPrice)} –{' '}
          {filters.maxPrice >= MAX_PRICE_CEILING
            ? `${formatPrice(MAX_PRICE_CEILING)} y más`
            : formatPrice(filters.maxPrice)}
        </p>

        {/* Dual Range Track */}
        <div className="relative h-7 flex items-center mb-3">
          <div className="w-full h-1.5 bg-gray-200 rounded-full relative">
            <div
              className="absolute h-full bg-[#152544] rounded-full"
              style={{
                left: `${minPercent}%`,
                right: `${100 - maxPercent}%`,
              }}
            />
          </div>
          <input
            type="range"
            aria-label="Precio mínimo"
            min={0}
            max={MAX_PRICE_CEILING}
            step={25000}
            value={filters.minPrice}
            onChange={(e) => {
              const val = Math.min(Number(e.target.value), filters.maxPrice - 25000);
              onChange({ ...filters, minPrice: Math.max(0, val) });
            }}
            className="absolute inset-0 w-full appearance-none bg-transparent pointer-events-none z-20 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[#152544] [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[#152544] [&::-moz-range-thumb]:cursor-pointer"
          />
          <input
            type="range"
            aria-label="Precio máximo"
            min={0}
            max={MAX_PRICE_CEILING}
            step={25000}
            value={filters.maxPrice}
            onChange={(e) => {
              const val = Math.max(Number(e.target.value), filters.minPrice + 25000);
              onChange({ ...filters, maxPrice: Math.min(MAX_PRICE_CEILING, val) });
            }}
            className="absolute inset-0 w-full appearance-none bg-transparent pointer-events-none z-30 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[#152544] [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[#152544] [&::-moz-range-thumb]:cursor-pointer"
          />
        </div>

        {/* Quick Price Presets */}
        <div className="space-y-1 text-[13px]">
          {PRICE_PRESETS.map((preset) => {
            const active = filters.minPrice === preset.min && filters.maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    minPrice: active ? 0 : preset.min,
                    maxPrice: active ? MAX_PRICE_CEILING : preset.max,
                  })
                }
                className={`block w-full text-left py-0.5 transition-colors tabular-nums ${
                  active
                    ? 'font-bold text-[#009400]'
                    : 'text-gray-700 hover:text-[#009400]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* FIXED 6: Opiniones de clientes (Reseñas) */}
      <div className="py-3.5 border-b border-gray-200/80">
        <h4 className="text-[14px] font-bold text-gray-900 mb-2">Opiniones de clientes</h4>
        <div className="space-y-1.5">
          {[4, 3, 2, 1].map((stars) => {
            const isSelected = filters.minRating === stars;
            return (
              <button
                key={stars}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    minRating: isSelected ? null : stars,
                  })
                }
                className={`w-full flex items-center gap-2 py-0.5 text-left transition-colors ${
                  isSelected ? 'font-bold text-[#009400]' : 'text-gray-700 hover:text-[#009400]'
                }`}
              >
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i <= stars ? 'fill-[#FFC107] text-[#FFC107]' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[12.5px]">o más</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DYNAMIC / ADAPTIVE GROUPS BASED ON SEARCH OR CATEGORY */}
      {activeProfile && activeProfile.groups.map((group) => renderDynamicGroup(group))}

      {/* FIXED 7: Operador de envío */}
      <div className="py-3.5 border-b border-gray-200/80">
        <h4 className="text-[14px] font-bold text-gray-900 mb-2">Enviado por</h4>
        <div className="space-y-1.5 text-[13px]">
          {SHIPPING_PROVIDERS.map((provider) => (
            <label
              key={provider}
              className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]"
            >
              <input
                type="checkbox"
                checked={filters.shippers.includes(provider)}
                onChange={() => toggleShipper(provider)}
                className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
              />
              <span>{provider}</span>
            </label>
          ))}
        </div>
      </div>

      {/* FIXED 8: Confianza, pagos y contenido */}
      <div className="py-3.5">
        <h4 className="text-[14px] font-bold text-gray-900 mb-2">Respaldo y pagos</h4>
        <div className="space-y-1.5 text-[13px]">
          <label className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]">
            <input
              type="checkbox"
              checked={filters.verifiedSellerOnly}
              onChange={(e) => onChange({ ...filters, verifiedSellerOnly: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
            />
            <span>Solo vendedores verificados</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]">
            <input
              type="checkbox"
              checked={filters.codAvailable}
              onChange={(e) => onChange({ ...filters, codAvailable: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
            />
            <span>Pago contra entrega</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]">
            <input
              type="checkbox"
              checked={filters.wozPayInstallments}
              onChange={(e) => onChange({ ...filters, wozPayInstallments: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
            />
            <span>Cuotas con Woz Pay</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]">
            <input
              type="checkbox"
              checked={filters.withVideoOnly}
              onChange={(e) => onChange({ ...filters, withVideoOnly: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
            />
            <span>Con video demostrativo</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer py-0.5 hover:text-[#009400]">
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#009400] cursor-pointer"
            />
            <span>Solo en stock</span>
          </label>
        </div>
      </div>
    </aside>
  );
};

export default AdaptiveFilterSidebar;

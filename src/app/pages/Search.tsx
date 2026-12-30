import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router';
import { SlidersHorizontal, X, LayoutGrid, List, ArrowUpDown, Sparkles } from 'lucide-react';
import { useProducts } from '@/app/context/ProductContext';
import { useCountry } from '@/app/context/CountryContext';
import ProductCard from '@/app/components/ProductCard';
import AdaptiveFilterSidebar from '@/app/components/AdaptiveFilterSidebar';
import { Button } from '@/app/components/ui/button';
import {
  INITIAL_FILTER_STATE,
  MarketplaceFilterState,
  QUICK_SEARCH_DOMAINS,
  detectFilterProfile,
  applyMarketplaceFilters,
  countActiveFilters,
} from '@/app/data/adaptiveFilters';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'rating' | 'reviews';

const Search = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { products } = useProducts();
  const { t } = useCountry();

  const query = searchParams.get('q') || '';
  const categoryParam = searchParams.get('cat') || '';
  const dealsParam = searchParams.get('deals') === '1';

  const [filters, setFilters] = useState<MarketplaceFilterState>(() => ({
    ...INITIAL_FILTER_STATE,
    dealsOnly: dealsParam,
  }));
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Reset dynamic selections cleanly whenever search query or category changes
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      dealsOnly: dealsParam ? true : prev.dealsOnly,
      dynamicSelections: {},
    }));
  }, [query, categoryParam, dealsParam]);

  const activeProfile = useMemo(
    () => detectFilterProfile(query, categoryParam),
    [query, categoryParam]
  );

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const filteredProducts = useMemo(() => {
    const matched = applyMarketplaceFilters(products, filters, query, categoryParam);
    const copy = [...matched];
    switch (sortBy) {
      case 'price_asc':
        return copy.sort((a, b) => a.price - b.price);
      case 'price_desc':
        return copy.sort((a, b) => b.price - a.price);
      case 'rating':
        return copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
      case 'reviews':
        return copy.sort((a, b) => (b.reviewsCount ?? 0) - (a.reviewsCount ?? 0));
      case 'featured':
      default:
        return copy.sort((a, b) => b.id - a.id);
    }
  }, [products, filters, query, categoryParam, sortBy]);

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTER_STATE);
  };

  // Build removable active filter pills for dynamic selections
  const activeDynamicEntries = Object.entries(filters.dynamicSelections).flatMap(
    ([groupId, vals]) => vals.map((val) => ({ groupId, val }))
  );

  const removeDynamicSelection = (groupId: string, val: string) => {
    setFilters((prev) => ({
      ...prev,
      dynamicSelections: {
        ...prev.dynamicSelections,
        [groupId]: (prev.dynamicSelections[groupId] || []).filter((v) => v !== val),
      },
    }));
  };

  return (
    <div className="bg-gray-50/40 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-4 lg:py-6">
        {/* Quick Vertical Explorer Bar */}
        <div className="mb-4 flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
          <span className="text-xs font-semibold text-gray-500 whitespace-nowrap shrink-0 mr-1">
            Probar filtros dinámicos:
          </span>
          {QUICK_SEARCH_DOMAINS.map((domain) => {
            const isSelected =
              domain.query.toLowerCase() === query.toLowerCase() &&
              (!categoryParam || domain.query !== '');
            return (
              <button
                key={domain.label}
                type="button"
                onClick={() =>
                  domain.query
                    ? navigate(`/buscar?q=${encodeURIComponent(domain.query)}`)
                    : navigate('/store')
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  isSelected
                    ? 'bg-[#152544] text-white border-[#152544]'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-[#009400] hover:text-[#009400]'
                }`}
              >
                {domain.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-start gap-4 lg:gap-8">
          {/* Desktop & Tablet Left Adaptive Filter Sidebar */}
          <div className="hidden md:block w-[228px] lg:w-[272px] shrink-0 bg-white rounded-2xl border border-gray-200/90 p-4 sticky top-[120px] max-h-[calc(100vh-140px)] overflow-y-auto">
            <AdaptiveFilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              activeProfile={activeProfile}
              searchQuery={query || categoryParam}
            />
          </div>

          {/* Right Results Column */}
          <div className="flex-1 min-w-0">
            {/* Header Summary */}
            <div className="bg-white rounded-2xl border border-gray-200/90 px-4 py-3.5 mb-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
                    {query
                      ? `${t('search.results_for')} "${query}"`
                      : categoryParam
                      ? `Categoría: ${categoryParam}`
                      : dealsParam
                      ? 'Ofertas destacadas en Woz marketplace'
                      : t('search.all_products')}
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    {filteredProducts.length}{' '}
                    {filteredProducts.length === 1
                      ? t('search.found_one')
                      : t('search.found_many')}
                    {activeProfile && (
                      <span className="ml-2 text-[#009400] font-semibold">
                        · Filtros de {activeProfile.label.toLowerCase()} activos
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 h-10">
                    <ArrowUpDown className="w-4 h-4 text-gray-500 shrink-0" />
                    <select
                      aria-label="Ordenar resultados"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="bg-transparent text-xs sm:text-sm font-medium text-gray-700 outline-none cursor-pointer"
                    >
                      <option value="featured">Destacados</option>
                      <option value="price_asc">Precio: menor a mayor</option>
                      <option value="price_desc">Precio: mayor a menor</option>
                      <option value="rating">Mejor calificados</option>
                      <option value="reviews">Más reseñas</option>
                    </select>
                  </div>

                  <div className="hidden sm:flex items-center bg-gray-100 rounded-xl p-1">
                    <button
                      type="button"
                      aria-label="Vista lista"
                      onClick={() => setViewMode('list')}
                      className={`p-1.5 rounded-lg transition-colors ${
                        viewMode === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Vista cuadrícula"
                      onClick={() => setViewMode('grid')}
                      className={`p-1.5 rounded-lg transition-colors ${
                        viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsFilterDrawerOpen(true)}
                    className="md:hidden h-10 px-3.5 text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-xl transition flex items-center gap-2 font-semibold text-sm"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>Filtros</span>
                    {activeFilterCount > 0 && (
                      <span className="bg-[#009400] text-white text-[11px] font-bold rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center tabular-nums">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Active dynamic filter selections bar */}
              {activeDynamicEntries.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2">
                  {activeDynamicEntries.map(({ groupId, val }) => (
                    <button
                      key={`${groupId}-${val}`}
                      type="button"
                      onClick={() => removeDynamicSelection(groupId, val)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#152544] text-white text-xs font-medium hover:bg-[#1e335c] transition-colors"
                    >
                      <span>{val}</span>
                      <X className="w-3 h-3" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-semibold text-blue-700 hover:underline ml-1"
                  >
                    Limpiar todos
                  </button>
                </div>
              )}
            </div>

            {/* Product Results */}
            {filteredProducts.length > 0 ? (
              viewMode === 'list' ? (
                <div className="flex flex-col gap-2.5">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      className="rounded-2xl overflow-hidden shadow-none border border-gray-200/90 bg-white px-3 sm:px-4"
                    >
                      <ProductCard product={product} viewMode="list" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} viewMode="grid" />
                  ))}
                </div>
              )
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center space-y-4">
                {activeProfile && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#009400] bg-green-50 border border-green-200 px-3 py-1 rounded-lg">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      Barra lateral adaptada automáticamente a {activeProfile.label.toLowerCase()}
                    </span>
                  </div>
                )}
                <p className="text-lg font-bold text-gray-900">
                  {t('search.no_results')}
                </p>
                <p className="text-sm text-gray-500 max-w-md mx-auto">
                  Aún no hay artículos cargados para "{query || categoryParam}" con los filtros seleccionados, pero los filtros laterales ya están listos para este rubro.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
                  {activeFilterCount > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleResetFilters}
                      className="rounded-full"
                    >
                      Limpiar filtros
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={() => navigate('/store')}
                    className="bg-[#009400] hover:bg-[#007d00] text-white rounded-full px-6"
                  >
                    Ver todos los productos disponibles
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Adaptive Filter Drawer */}
      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-[70] md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setIsFilterDrawerOpen(false)}
          />
          <div className="relative z-10 w-[86%] max-w-sm bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-200">
              <h2 className="text-base font-bold text-gray-900">Filtros adaptables</h2>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3">
              <AdaptiveFilterSidebar
                filters={filters}
                onChange={setFilters}
                onReset={handleResetFilters}
                activeProfile={activeProfile}
                searchQuery={query || categoryParam}
              />
            </div>
            <div className="p-3.5 border-t border-gray-200 bg-white flex gap-2.5">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-11 rounded-xl font-semibold"
                onClick={handleResetFilters}
              >
                Limpiar
              </Button>
              <Button
                type="button"
                className="flex-1 h-11 rounded-xl font-semibold bg-[#009400] hover:bg-[#007d00] text-white"
                onClick={() => setIsFilterDrawerOpen(false)}
              >
                Ver {filteredProducts.length} resultados
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Search;
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { SlidersHorizontal, X, LayoutGrid, List, ArrowUpDown } from 'lucide-react';
import { useProducts } from '@/app/context/ProductContext';
import { Button } from '@/app/components/ui/button';
import ProductCard from '@/app/components/ProductCard';
import AdaptiveFilterSidebar from '@/app/components/AdaptiveFilterSidebar';
import {
  INITIAL_FILTER_STATE,
  MarketplaceFilterState,
  QUICK_SEARCH_DOMAINS,
  detectFilterProfile,
  applyMarketplaceFilters,
  countActiveFilters,
} from '@/app/data/adaptiveFilters';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'rating' | 'reviews';

const Home = () => {
  const { products } = useProducts();
  const navigate = useNavigate();

  const [filters, setFilters] = useState<MarketplaceFilterState>(INITIAL_FILTER_STATE);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const activeProfile = useMemo(() => detectFilterProfile('', ''), []);
  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const displayedProducts = useMemo(() => {
    const filtered = applyMarketplaceFilters(products, filters, '', '');
    const copy = [...filtered];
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
  }, [products, filters, sortBy]);

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTER_STATE);
  };

  return (
    <div className="bg-white md:bg-gray-50/40 min-h-screen">
      {/* ==================== MOBILE VIEW (ORIGINAL UNTOUCHED) ==================== */}
      <div className="md:hidden container mx-auto max-w-4xl px-0 pb-4">
        <section className="mb-2 bg-white sticky top-0 z-40 pb-2 pt-3 px-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-[13px] text-gray-500 font-medium">
                Todas las categorías • {displayedProducts.length} productos
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsFilterModalOpen(true)}
                  className="p-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition flex items-center gap-2 relative"
                >
                  <SlidersHorizontal className="w-5 h-5" />
                  {activeFilterCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#00D100] text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <div className="flex flex-col">
            {displayedProducts.map((product) => (
              <div className="overflow-hidden border-gray-200 mb-2 px-4" key={product.id}>
                <ProductCard product={product} viewMode="list" />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ==================== DESKTOP & TABLET VIEW WITH ADAPTIVE SIDEBAR ==================== */}
      <div className="hidden md:block max-w-[1440px] mx-auto px-4 lg:px-6 py-5 lg:py-6">
        {/* Quick Vertical Explorer Bar */}
        <div className="mb-4 flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
          <span className="text-xs font-semibold text-gray-500 whitespace-nowrap shrink-0 mr-1">
            Explorar filtros por rubro:
          </span>
          {QUICK_SEARCH_DOMAINS.map((domain) => (
            <button
              key={domain.label}
              type="button"
              onClick={() =>
                domain.query
                  ? navigate(`/buscar?q=${encodeURIComponent(domain.query)}`)
                  : handleResetFilters()
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                domain.query === ''
                  ? 'bg-[#1E2E4F] text-white border-[#1E2E4F]'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-[#00D100] hover:text-[#009400]'
              }`}
            >
              {domain.label}
            </button>
          ))}
        </div>

        <div className="flex items-start gap-4 lg:gap-8">
          {/* Desktop & Tablet Persistent Left Adaptive Filter Sidebar */}
          <div className="w-[228px] lg:w-[268px] shrink-0 bg-white rounded-2xl border border-gray-200/90 p-4 sticky top-[124px] max-h-[calc(100vh-144px)] overflow-y-auto">
            <AdaptiveFilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              activeProfile={activeProfile}
            />
          </div>

          {/* Main Product Catalog Column */}
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-2xl border border-gray-200/90 px-5 py-3.5 mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] text-gray-600 font-medium">
                Todas las categorías · {displayedProducts.length}{' '}
                {displayedProducts.length === 1 ? 'producto' : 'productos'}
              </p>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 h-10">
                  <ArrowUpDown className="w-4 h-4 text-gray-500 shrink-0" />
                  <select
                    aria-label="Ordenar productos"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="bg-transparent text-sm font-medium text-gray-700 outline-none cursor-pointer"
                  >
                    <option value="featured">Destacados</option>
                    <option value="price_asc">Precio: menor a mayor</option>
                    <option value="price_desc">Precio: mayor a menor</option>
                    <option value="rating">Mejor calificados</option>
                    <option value="reviews">Más reseñas</option>
                  </select>
                </div>

                <div className="flex items-center bg-gray-100 rounded-xl p-1">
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
              </div>
            </div>

            {displayedProducts.length > 0 ? (
              viewMode === 'list' ? (
                <div className="flex flex-col gap-2.5">
                  {displayedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="rounded-2xl overflow-hidden shadow-none border border-gray-200/90 bg-white px-4"
                    >
                      <ProductCard product={product} viewMode="list" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
                  {displayedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} viewMode="grid" />
                  ))}
                </div>
              )
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
                <p className="text-lg font-bold text-gray-900 mb-1">
                  No encontramos productos con esos filtros
                </p>
                <p className="text-sm text-gray-500 mb-5">
                  Prueba ajustando el rango de precios o limpiando alguno de los filtros activos.
                </p>
                <Button
                  type="button"
                  onClick={handleResetFilters}
                  className="bg-[#00D100] hover:bg-[#00b800] text-white rounded-full px-6"
                >
                  Limpiar filtros
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 bg-white z-[60] flex flex-col overflow-hidden md:hidden">
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <h2 className="text-xl font-bold">Filtros</h2>
            <button
              onClick={() => setIsFilterModalOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 w-full">
            <AdaptiveFilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              activeProfile={activeProfile}
            />
          </div>

          <div className="p-4 border-t border-gray-100 bg-white">
            <div className="flex gap-4 w-full">
              <Button
                variant="outline"
                className="flex-1 h-12 rounded-full font-semibold"
                onClick={handleResetFilters}
              >
                Limpiar
              </Button>
              <Button
                className="flex-1 h-12 rounded-full font-semibold text-white bg-[#00D100] hover:bg-green-600"
                onClick={() => setIsFilterModalOpen(false)}
              >
                Aplicar filtros
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;

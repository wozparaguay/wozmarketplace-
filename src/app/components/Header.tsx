import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { safeGetItem, safeSetItem } from '@/app/utils/safeStorage';
import {
  ShoppingCart,
  Search,
  MapPin,
  ChevronDown,
  MessageCircle,
  User,
  Package,
  Store,
  LogOut,
  Check,
  X,
  Heart,
  Gavel,
  Coins,
} from 'lucide-react';
import { useCart } from '@/app/context/CartContext';
import { useAuth } from '@/app/context/AuthContext';
import { Input } from '@/app/components/ui/input';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';

const HEADER_CATEGORIES = [
  'Todos',
  'Calzados',
  'iPhone',
  'Cases',
  'Lentes',
  'Ropa',
  'Electrónica',
  'Electrodomésticos',
  'Construcción',
  'Hogar',
  'Iluminación',
];

const DELIVERY_CITIES = [
  { city: 'Asunción', zip: 'Central · Entrega hoy' },
  { city: 'San Lorenzo', zip: 'Central · Entrega hoy' },
  { city: 'Luque', zip: 'Central · Entrega hoy' },
  { city: 'Fernando de la Mora', zip: 'Central · Entrega hoy' },
  { city: 'Lambaré', zip: 'Central · Entrega hoy' },
  { city: 'Ciudad del Este', zip: 'Alto Paraná · 24h' },
  { city: 'Encarnación', zip: 'Itapúa · 24-48h' },
];

export const DESKTOP_SUB_NAV_ITEMS = [
  { label: 'Todo el catálogo', to: '/store' },
  { label: 'Woz Subastas', to: '/subastas' },
  { label: 'Ofertas', to: '/buscar?deals=1' },
  { label: 'Calzados', to: '/buscar?q=calzados' },
  { label: 'iPhone', to: '/buscar?q=iPhone' },
  { label: 'Cases', to: '/buscar?q=cases' },
  { label: 'Lentes', to: '/buscar?q=lentes' },
  { label: 'Ropa', to: '/buscar?q=ropa' },
  { label: 'Electrónica', to: '/buscar?q=electrónica' },
  { label: 'Electrodomésticos', to: '/buscar?q=electrodomésticos' },
  { label: 'Construcción', to: '/buscar?q=construcción' },
  { label: 'Hogar e iluminación', to: '/buscar?q=lámpara' },
  { label: 'Vender en Woz', to: '/registrar-tienda' },
];

export const CategoryNavBar = ({ className = '' }: { className?: string }) => (
  <div className={`bg-[#1E2E4F] text-white w-full overflow-x-auto scrollbar-hide ${className}`}>
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6">
      <nav className="flex items-center gap-5 lg:gap-6 py-2.5 whitespace-nowrap text-[13px] font-medium">
        {DESKTOP_SUB_NAV_ITEMS.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className="text-white/90 hover:text-[#4ade80] transition-colors whitespace-nowrap shrink-0"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  </div>
);

const Header = ({ desktopOnly = false }: { desktopOnly?: boolean }) => {
  const { getTotalItems, getTotalSavedItems } = useCart();
  const { user, isAdmin, isStoreAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('cat') || 'Todos');
  const [deliveryCity, setDeliveryCity] = useState(() => {
    return safeGetItem('woz_delivery_city') || 'Asunción';
  });

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('cat') || 'Todos');
  }, [searchParams]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setShowAccountMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim());
    }
    if (selectedCategory && selectedCategory !== 'Todos') {
      params.set('cat', selectedCategory);
    }
    const qs = params.toString();
    navigate(qs ? `/buscar?${qs}` : '/store');
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim());
    }
    if (value !== 'Todos') {
      params.set('cat', value);
    }
    const qs = params.toString();
    if (qs) {
      navigate(`/buscar?${qs}`);
    } else {
      navigate('/store');
    }
  };

  const handleSelectCity = (city: string) => {
    setDeliveryCity(city);
    safeSetItem('woz_delivery_city', city);
    setShowLocationModal(false);
  };

  const totalItems = getTotalItems();
  const totalSaved = getTotalSavedItems();
  const publicGreeting =
    user && !isAdmin && user.username.toLowerCase() !== 'admin'
      ? `Hola, ${user.username}`
      : 'Hola, Identifícate';

  return (
    <header className={`relative md:sticky md:top-0 z-50 shadow-sm w-full ${desktopOnly ? 'hidden md:block' : ''}`}>
      {/* ==================== MOBILE HEADER (ORIGINAL UNTOUCHED) ==================== */}
      {!desktopOnly && (
        <div className="md:hidden">
          <div className="bg-white border-b border-gray-100">
            {/* Logo and Chat */}
            <div className="container mx-auto px-4 pt-5 pb-3">
              <div className="flex items-center justify-between">
                <Link to="/" className="flex items-center gap-1.5">
                  <span className="text-2xl font-medium text-[#00D100] tracking-tight">
                    Woz marketplace
                  </span>
                  <VerifiedBadge colorClass="text-blue-500" className="w-[18px] h-[18px]" />
                </Link>

                <button onClick={() => navigate('/chat')} className="p-2 transition active:scale-95">
                  <MessageCircle className="w-7 h-7 text-gray-900 stroke-[2]" />
                </button>
              </div>
            </div>

            {/* Search Bar with Cart */}
            <div className="container mx-auto px-4 pb-4">
              <form onSubmit={handleSearch} className="relative flex">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <Input
                    type="text"
                    placeholder="¿Qué quieres comprar?"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 h-[46px] text-[15px] font-normal bg-gray-100/80 rounded-l-xl rounded-r-none focus-visible:ring-0 focus-visible:ring-offset-0 border-0 shadow-none text-gray-800 placeholder:text-gray-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/carrito')}
                  className="h-[46px] px-6 bg-[#00D100] hover:bg-[#00c200] rounded-r-xl flex items-center justify-center relative transition-colors"
                >
                  <ShoppingCart className="w-5 h-5 text-white" />
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-white">
                      {totalItems}
                    </span>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Deep Navy Category Navigation Bar (Same across mobile, tablet & desktop) */}
          <CategoryNavBar />
        </div>
      )}

      {/* ==================== DESKTOP & TABLET HEADER (IDENTICAL LAYOUT) ==================== */}
      <div className="hidden md:block">
        <div className="bg-white border-b border-gray-200 text-gray-900">
          <div className="max-w-[1440px] mx-auto px-3 lg:px-6">
            <div className="flex items-center gap-2 lg:gap-4 h-[72px]">
              {/* 1. Original Woz marketplace logo on white background */}
              <Link
                to="/store"
                className="flex items-center gap-1 lg:gap-1.5 pr-0.5 lg:pr-1 py-1.5 rounded-lg hover:opacity-90 transition-opacity shrink-0 whitespace-nowrap"
              >
                <span className="text-[17px] lg:text-[25px] font-medium text-[#00D100] tracking-tight leading-none">
                  Woz marketplace
                </span>
                <VerifiedBadge colorClass="text-blue-500" className="w-[15px] h-[15px] lg:w-[20px] lg:h-[20px] shrink-0" />
              </Link>

              {/* 2. Delivery Location */}
              <button
                type="button"
                onClick={() => setShowLocationModal(true)}
                className="flex items-center gap-1 lg:gap-1.5 px-1.5 lg:px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors text-left shrink-0"
              >
                <MapPin className="w-4 h-4 text-gray-600 shrink-0 mt-0.5" />
                <div className="leading-tight">
                  <div className="text-[10px] lg:text-[11px] text-gray-500 whitespace-nowrap">
                    <span className="lg:hidden">Entrega en</span>
                    <span className="hidden lg:inline">Entrega en {deliveryCity}</span>
                  </div>
                  <div className="text-[11.5px] lg:text-[12.5px] font-bold text-gray-900 whitespace-nowrap">
                    <span className="lg:hidden">{deliveryCity}</span>
                    <span className="hidden lg:inline">Actualizar ubicación</span>
                  </div>
                </div>
              </button>

              {/* 3. Extended Full-Width Search Bar */}
              <form
                onSubmit={handleSearch}
                className="flex-1 min-w-0 lg:min-w-[360px] flex items-center h-[42px] lg:h-[44px] bg-white rounded-xl border border-gray-300 overflow-hidden focus-within:border-[#00D100] focus-within:ring-2 focus-within:ring-[#00D100]/20 transition-all"
              >
                <div className="relative h-full w-[68px] lg:w-[88px] border-r border-gray-200 bg-gray-100 hover:bg-gray-200/70 transition-colors shrink-0">
                  <select
                    aria-label="Seleccionar categoría"
                    value={selectedCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full h-full pl-2.5 lg:pl-3 pr-5 text-[12px] lg:text-[13px] font-medium text-gray-700 bg-transparent outline-none cursor-pointer appearance-none truncate"
                  >
                    {HEADER_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar en Woz marketplace..."
                  className="flex-1 h-full px-3 lg:px-4 text-[13.5px] lg:text-[14.5px] text-gray-900 placeholder:text-gray-400 bg-white outline-none min-w-0"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpiar búsqueda"
                    className="px-2 text-gray-400 hover:text-gray-600 transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Buscar"
                  className="h-full px-3.5 lg:px-5 bg-[#00D100] hover:bg-[#00b800] text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <Search className="w-5 h-5 stroke-[2.2]" />
                </button>
              </form>

              {/* 4. Account & Lists (never shows "admin") */}
              <div className="relative shrink-0" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setShowAccountMenu((v) => !v)}
                  className="px-1.5 lg:px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors text-left leading-tight"
                >
                  <div className="text-[10px] lg:text-[11px] text-gray-500 whitespace-nowrap">
                    {publicGreeting}
                  </div>
                  <div className="text-[11.5px] lg:text-[12.5px] font-bold text-gray-900 flex items-center gap-0.5 whitespace-nowrap">
                    <span>Cuenta y listas</span>
                    <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                  </div>
                </button>

                {showAccountMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white text-gray-900 rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                    {!user ? (
                      <div className="px-3 pb-2.5 mb-1.5 border-b border-gray-100">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAccountMenu(false);
                            navigate('/login');
                          }}
                          className="w-full py-2 px-4 rounded-lg bg-[#00D100] hover:bg-[#00b800] text-white text-sm font-semibold transition-colors"
                        >
                          Iniciar sesión
                        </button>
                      </div>
                    ) : (
                      <div className="px-3 pb-2 mb-1 border-b border-gray-100">
                        <p className="text-xs text-gray-500">Sesión activa</p>
                        <p className="text-sm font-bold text-gray-900 truncate">
                          {isAdmin ? 'Mi cuenta' : user.username}
                        </p>
                      </div>
                    )}

                    <Link
                      to="/perfil"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <User className="w-4 h-4 text-gray-500" />
                      <span>Mi perfil</span>
                    </Link>
                    <Link
                      to="/subastas"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Gavel className="w-4 h-4 text-[#00D100]" />
                      <span>Woz Subastas</span>
                    </Link>
                    <Link
                      to="/subastas/creditos"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Coins className="w-4 h-4 text-blue-600" />
                      <span>Mis créditos</span>
                    </Link>
                    <Link
                      to="/carrito#guardados"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <span className="flex items-center gap-2.5">
                        <Heart className="w-4 h-4 text-red-500" />
                        <span>Mis guardados</span>
                      </span>
                      {totalSaved > 0 && (
                        <span className="text-xs font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">
                          {totalSaved}
                        </span>
                      )}
                    </Link>
                    <Link
                      to="/chat"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <MessageCircle className="w-4 h-4 text-gray-500" />
                      <span>Mensajes con tiendas</span>
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setShowAccountMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <Store className="w-4 h-4 text-gray-500" />
                        <span>Panel de gestión</span>
                      </Link>
                    )}
                    {isStoreAdmin && (
                      <Link
                        to="/store-admin"
                        onClick={() => setShowAccountMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <Store className="w-4 h-4 text-gray-500" />
                        <span>Mi tienda</span>
                      </Link>
                    )}
                    <Link
                      to="/"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 border-t border-gray-100 mt-1 pt-2"
                    >
                      <Package className="w-4 h-4 text-gray-500" />
                      <span>Comprar tu propia tienda</span>
                    </Link>
                    {user && (
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setShowAccountMenu(false);
                          navigate('/store');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Cerrar sesión</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* 5. Returns & Orders (wide screens only so search bar stays extended) */}
              <Link
                to="/perfil"
                className="hidden 2xl:block px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors leading-tight shrink-0"
              >
                <div className="text-[11px] text-gray-500 whitespace-nowrap">Devoluciones</div>
                <div className="text-[12.5px] font-bold text-gray-900 whitespace-nowrap">y pedidos</div>
              </Link>

              {/* 6. Cart + Heart Like (Guardados) directly underneath */}
              <div className="flex flex-col items-end justify-center shrink-0">
                <Link
                  to="/carrito"
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors whitespace-nowrap"
                >
                  <div className="relative">
                    <ShoppingCart className="w-5 h-5 text-[#1E2E4F] stroke-[2]" />
                    <span className="absolute -top-2 -right-2 bg-[#00D100] text-white text-[10px] font-extrabold rounded-full min-w-[17px] h-[17px] px-1 flex items-center justify-center tabular-nums">
                      {totalItems}
                    </span>
                  </div>
                  <span className="text-[13px] font-bold text-gray-900">Carrito</span>
                </Link>

                <Link
                  to="/carrito#guardados"
                  className="flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-red-50 text-[11px] font-semibold text-gray-600 hover:text-red-500 transition-colors whitespace-nowrap"
                  title="Ver productos guardados con me gusta"
                >
                  <Heart
                    className={`w-3.5 h-3.5 transition-colors ${
                      totalSaved > 0 ? 'fill-red-500 text-red-500' : 'text-red-500'
                    }`}
                  />
                  <span>Guardados{totalSaved > 0 ? ` (${totalSaved})` : ''}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Deep Navy Secondary Navigation Bar (Tablet & Desktop) */}
        <CategoryNavBar />
      </div>

      {/* Delivery Location Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white text-gray-900 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="bg-[#1E2E4F] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#00D100]" />
                <h3 className="font-bold text-base">Elige tu ubicación de entrega</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationModal(false)}
                className="p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2 max-h-[65vh] overflow-y-auto">
              <p className="text-xs text-gray-500 mb-3">
                Las opciones de entrega con Bolt, Uber, MUV y envío gratis pueden variar según tu ciudad.
              </p>
              {DELIVERY_CITIES.map((item) => {
                const selected = deliveryCity === item.city;
                return (
                  <button
                    key={item.city}
                    type="button"
                    onClick={() => handleSelectCity(item.city)}
                    className={`w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-colors ${
                      selected
                        ? 'border-[#00D100] bg-green-50/70'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{item.city}</div>
                      <div className="text-xs text-gray-500">{item.zip}</div>
                    </div>
                    {selected && <Check className="w-5 h-5 text-[#00D100]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
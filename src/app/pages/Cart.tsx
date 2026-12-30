import { useEffect } from 'react';
import { useCart } from '@/app/context/CartContext';
import { useCountry } from '@/app/context/CountryContext';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent } from '@/app/components/ui/card';
import { useNavigate, useLocation } from 'react-router';
import {
  ShoppingBag,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  Heart,
  ShieldCheck,
  RotateCcw,
  Headphones,
} from 'lucide-react';
import { toast } from 'sonner';
import { CategoryNavBar } from '@/app/components/Header';
import { publicAsset } from '@/app/utils/publicAsset';

const Cart = () => {
  const {
    cart,
    savedItems,
    removeFromCart,
    updateQuantity,
    getTotalPrice,
    toggleSavedItem,
    removeSavedItem,
    moveSavedToCart,
    isSaved,
  } = useCart();
  const { formatPrice, t } = useCountry();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#guardados') {
      setTimeout(() => {
        const el = document.getElementById('guardados');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  }, [location.hash]);

  const handleRemove = (id: number, name: string) => {
    removeFromCart(id);
    toast.success(t('cart.removed', { name }));
  };

  const handleSaveForLater = (item: (typeof cart)[number]) => {
    if (!isSaved(item.id)) {
      toggleSavedItem(item);
    }
    removeFromCart(item.id);
    toast.success('Movido a tus guardados con me gusta');
  };

  const handleUpdateQuantity = (id: number, newQuantity: number, stock: number) => {
    if (newQuantity > stock) {
      toast.error(t('cart.no_stock_err'));
      return;
    }
    updateQuantity(id, newQuantity);
  };

  const freeShippingThreshold = 500000;
  const shippingCostAmount = 50000;
  const totalPrice = getTotalPrice();
  const shippingCost = totalPrice >= freeShippingThreshold ? 0 : shippingCostAmount;
  const totalWithShipping = totalPrice + shippingCost;

  const renderSavedSection = () => (
    <section id="guardados" className="mt-10 pt-8 border-t border-gray-200 scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 fill-red-500 text-red-500" />
            <h2 className="text-xl font-bold text-gray-900">
              Guardados con me gusta
            </h2>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-100">
              {savedItems.length}
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Estos productos quedan guardados aparte por tus me gusta y no se suman al total de tu carrito.
          </p>
        </div>
      </div>

      {savedItems.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
            <Heart className="w-6 h-6 text-red-400" />
          </div>
          <p className="text-sm font-medium text-gray-800 mb-1">
            Todavía no tienes productos guardados
          </p>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Toca el ícono de corazón en cualquier producto del catálogo para guardarlo aquí sin agregarlo al carrito.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedItems.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-gray-200 rounded-xl p-4 flex gap-3.5 hover:border-gray-300 transition-colors shadow-none"
            >
              <button
                type="button"
                onClick={() => navigate(`/producto/${item.id}`)}
                className="w-20 h-24 rounded-lg overflow-hidden bg-gray-50 shrink-0"
              >
                <img
                  src={publicAsset(item.image)}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <button
                    type="button"
                    onClick={() => navigate(`/producto/${item.id}`)}
                    className="text-left font-semibold text-sm text-gray-900 hover:text-[#00D100] line-clamp-2 leading-snug transition-colors"
                  >
                    {item.name}
                  </button>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">
                    {item.vendorName ? `Vendido por ${item.vendorName}` : item.category}
                  </p>
                  <div className="font-bold text-base text-gray-900 mt-1.5 tabular-nums">
                    {formatPrice(item.price)}
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      moveSavedToCart(item);
                      toast.success('Producto movido al carrito');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00D100] hover:bg-[#00b800] text-white text-xs font-semibold transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Al carrito</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      removeSavedItem(item.id);
                      toast.success('Eliminado de guardados');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 text-xs font-medium transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Quitar</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      {/* Mobile-only back bar + shared navy category bar */}
      <div className="md:hidden bg-white shadow-sm sticky top-0 z-10 border-b">
        <div className="container mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/store')}
            className="flex items-center text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            {t('cart.back')}
          </button>
        </div>
        <CategoryNavBar />
      </div>

      <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{t('cart.title')}</h1>
            {cart.length > 0 && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-200/80 text-gray-700">
                {cart.reduce((sum, i) => sum + i.quantity, 0)} producto(s)
              </span>
            )}
          </div>
          {savedItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                document.getElementById('guardados')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:border-red-200 hover:text-red-600 transition-colors"
            >
              <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" />
              <span>Ver guardados ({savedItems.length})</span>
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <Card className="border-gray-200 shadow-none">
            <CardContent className="p-10 md:p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-8 h-8 text-gray-400" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">{t('cart.empty')}</h2>
              <p className="text-gray-600 text-sm mb-6 max-w-md mx-auto">{t('cart.empty_desc')}</p>
              <Button
                onClick={() => navigate('/store')}
                className="h-11 px-6 rounded-xl bg-[#00D100] hover:bg-[#00b800] text-white font-semibold"
              >
                {t('cart.go_shop')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-8 items-start">
            {/* Cart Items */}
            <div className="md:col-span-8">
              <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
                {cart.map((item) => (
                  <div key={item.id} className="p-4 sm:p-5">
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/producto/${item.id}`)}
                        className="flex-shrink-0 w-24 h-28 rounded-xl overflow-hidden bg-gray-50"
                      >
                        <img
                          src={publicAsset(item.image)}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => navigate(`/producto/${item.id}`)}
                              className="text-left font-semibold text-gray-900 hover:text-[#00D100] transition-colors line-clamp-2"
                            >
                              {item.name}
                            </button>
                            <p className="text-xs text-gray-500 mt-0.5">{item.category}</p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleSaveForLater(item)}
                              title="Mover a guardados con me gusta"
                              className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <Heart className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemove(item.id, item.name)}
                              title="Eliminar del carrito"
                              className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-gray-100">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 rounded-lg"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity - 1, item.stock)}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </Button>
                            <div className="w-10 text-center font-semibold text-sm tabular-nums">
                              {item.quantity}
                            </div>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 rounded-lg"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity + 1, item.stock)}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </Button>
                          </div>

                          <div className="text-left sm:text-right">
                            <div className="font-bold text-lg text-gray-900 tabular-nums">
                              {formatPrice(item.price * item.quantity)}
                            </div>
                            <div className="text-xs text-gray-500">
                              <span className="font-semibold text-gray-700">{formatPrice(item.price)}</span> {t('cart.each')}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="md:col-span-4 md:sticky md:top-32">
              <Card className="border-gray-200 shadow-none">
                <CardContent className="p-5 sm:p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">{t('cart.summary')}</h2>

                  <div className="space-y-3 mb-5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t('cart.subtotal')}</span>
                      <span className="font-semibold text-gray-900 tabular-nums">{formatPrice(totalPrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t('cart.shipping')}</span>
                      <span className="font-semibold">
                        {shippingCost === 0 ? (
                          <span className="text-green-600">{t('cart.free')}</span>
                        ) : (
                          <span className="text-gray-900 tabular-nums">{formatPrice(shippingCost)}</span>
                        )}
                      </span>
                    </div>
                    {totalPrice < freeShippingThreshold && (
                      <div className="text-xs text-amber-800 bg-amber-50 border border-amber-100 p-3 rounded-xl">
                        {t('cart.add_more', { amount: formatPrice(freeShippingThreshold - totalPrice) })}
                      </div>
                    )}
                    <div className="border-t pt-3 flex justify-between text-base">
                      <span className="font-bold text-gray-900">{t('cart.total')}</span>
                      <span className="font-bold text-gray-900 tabular-nums">{formatPrice(totalWithShipping)}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <Button
                      className="w-full h-11 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={() => navigate('/checkout')}
                    >
                      {t('cart.checkout')}
                    </Button>

                    <Button
                      variant="outline"
                      className="w-full h-10 rounded-xl text-sm font-medium border-gray-300"
                      onClick={() => navigate('/store')}
                    >
                      {t('cart.continue')}
                    </Button>
                  </div>

                  <div className="mt-5 pt-5 border-t border-gray-100 space-y-2.5 text-xs text-gray-600">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-green-600 shrink-0" />
                      <span>{t('cart.secure')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <RotateCcw className="w-4 h-4 text-green-600 shrink-0" />
                      <span>{t('cart.return_guarantee')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Headphones className="w-4 h-4 text-green-600 shrink-0" />
                      <span>{t('cart.support')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Saved (Liked) Items Section — separate from active Cart */}
        {renderSavedSection()}
      </div>
    </div>
  );
};

export default Cart;
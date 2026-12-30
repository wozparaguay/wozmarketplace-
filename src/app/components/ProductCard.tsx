import { Product } from '@/app/context/CartContext';
import { useCart } from '@/app/context/CartContext';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent } from '@/app/components/ui/card';
import { Star, ShoppingCart, MessageCircle, Heart } from 'lucide-react';
import { useNavigate } from 'react-router';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { toast } from 'sonner';
import { publicAsset } from '@/app/utils/publicAsset';


interface ProductCardProps {
  product: Product;
  discounted?: boolean;
  viewMode?: 'grid' | 'list';
}

const ProductCard = ({ product, discounted = false, viewMode = 'grid' }: ProductCardProps) => {
  const { addToCart, toggleSavedItem, isSaved } = useCart();
  const navigate = useNavigate();
  const saved = isSaved(product.id);

  const handleToggleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    const added = toggleSavedItem(product);
    toast.success(
      added
        ? 'Guardado en tus favoritos dentro del carrito'
        : 'Eliminado de tus guardados'
    );
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
    navigate('/checkout');
  };

  const handleCardClick = () => {
    navigate(`/producto/${product.id}`);
  };

  const gsPrice = product.price.toLocaleString('es-PY');
  
  // Dynamic properties based on ID
  const isDropshipping = false;

  const tagText = 'Woz marketplace';

  const vendors = ['Juan Pérez'];
  const shippers = ['Jahapy Envios', 'Mecal Muebles', 'Bolt', 'Uber', 'Delivery propio'];
  const vendorName = product.vendorName || vendors[product.id % vendors.length];
  const shipperName = product.shippingMethod || shippers[product.id % shippers.length];
  const dropshippingExtra = `y ${(product.id * 17) % 200 + 10} personas más`;
  const reviewCount = product.reviewsCount ?? (product.id <= 3 ? 10 : 0);
  const filledStars = Math.round(product.rating ?? 4.8);

  const getShipperBadgeColor = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('uber')) return 'text-gray-900';
    if (lower.includes('muv')) return 'text-orange-500';
    if (lower.includes('bolt')) return 'text-green-500';
    return 'text-blue-500';
  };

  // Render tag
  const renderTag = () => {
    const textColorClass = isDropshipping ? 'text-[#0055FF]' : 'text-[#00D100]';
    const badgeColorClass = isDropshipping ? 'text-[#0055FF]' : 'text-blue-500';
    return (
      <div className={`flex items-center gap-1 text-[15px] font-medium mt-0.5 ${textColorClass}`}>
        <span>{tagText}</span>
        <VerifiedBadge className="w-4 h-4 flex-shrink-0" colorClass={badgeColorClass} />
      </div>
    );
  };

  // Render vendors
  const renderVendors = () => (
    <div className="flex flex-col text-[13px] leading-tight gap-0.5">
      <div className="flex items-center gap-1 text-[#2E5B99]">
        <span>Vendido por: {vendorName}</span>
        <VerifiedBadge className="w-4 h-4 flex-shrink-0" colorClass="text-blue-500" />
      </div>
      {isDropshipping ? (
        <div className="text-[#2E5B99]">
          <span>{dropshippingExtra}</span>
        </div>
      ) : (
        <div className="flex items-center gap-1 text-[#2E5B99]">
          <span>Enviado por: {shipperName}</span>
          <VerifiedBadge className="w-4 h-4 flex-shrink-0" colorClass={getShipperBadgeColor(shipperName)} />
        </div>
      )}
    </div>
  );

  const renderPrices = () => {
    if (isDropshipping && viewMode === 'list') {
      const p1 = (product.price * 0.6).toLocaleString('es-PY');
      return (
        <div className="flex gap-2 mt-2">
          <div className="border border-gray-200 rounded-md p-2 flex-1 flex flex-col items-center justify-center">
            <span className="text-[10px] text-gray-500 font-medium">Precio de compra</span>
            <span className="font-bold text-[14px] text-gray-900">Gs. {p1}</span>
          </div>
          <div className="border border-gray-200 rounded-md p-2 flex-1 flex flex-col items-center justify-center">
            <span className="text-[10px] text-gray-500 font-medium">Precio de venta</span>
            <span className="font-bold text-[14px] text-gray-900">Gs. {gsPrice}</span>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col mt-2">
        <span className="text-[17px] font-bold text-gray-800">Gs. {gsPrice}</span>
      </div>
    );
  };

  if (viewMode === 'list') {
    return (
      <div 
        className="flex flex-row relative bg-white border-b border-blue-200 cursor-pointer hover:bg-gray-50 transition-colors py-4 first:pt-4 last:border-b-0 items-stretch"
        onClick={handleCardClick}
      >
        {/* Image Area */}
        <div className={`relative w-[112px] sm:w-[140px] min-h-[144px] shrink-0 mr-3 overflow-hidden rounded-lg self-stretch ${
          product.image.startsWith('/assets/products/') ? 'bg-white border border-gray-100 p-2' : 'bg-gray-50'
        }`}>
          <img
            src={publicAsset(product.image)}
            alt={product.name}
            referrerPolicy="no-referrer"
            className={`w-full h-full ${product.image.startsWith('/assets/products/') ? 'object-contain' : 'object-cover'}`}
          />
        </div>

        {/* Content Area */}
        <div className="flex flex-col flex-1 justify-between min-w-0">
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-gray-900 text-[14px] leading-tight mb-0.5">
              {product.name}
            </h3>
            {renderVendors()}
            {renderTag()}
          </div>
          
          <div className="mt-2 flex items-end justify-between">
            <div>
              {renderPrices()}
              
              {/* Rating */}
              {reviewCount > 0 && (
                <div className="flex items-center gap-1 mt-1.5">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-3.5 h-3.5 ${i < filledStars ? 'fill-[#FFC107] text-[#FFC107]' : 'text-gray-300'}`} 
                      />
                    ))}
                  </div>
                  <span className="text-[12px] text-gray-500 font-medium ml-1">
                    {reviewCount}
                  </span>
                </div>
              )}
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-1">
              <div 
                className="flex items-center justify-center cursor-pointer p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/chat/tienda/${encodeURIComponent(vendorName)}`, { state: { product } });
                }}
              >
                <MessageCircle className="w-6 h-6 text-[#2E5B99]" />
              </div>
              <div 
                className="flex items-center justify-center cursor-pointer p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(product);
                  toast.success('Agregado al carrito');
                }}
              >
                <ShoppingCart className="w-6 h-6 text-[#2E5B99]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card 
      className="w-full h-full overflow-hidden border border-gray-200 hover:border-gray-300 shadow-none transition-colors cursor-pointer flex flex-col group"
      onClick={handleCardClick}
    >
      <CardContent className="p-0 flex flex-1 flex-col">
        {/* Image Area */}
        <div className={`relative flex items-center justify-center overflow-hidden w-full aspect-[3/4] ${
          product.image.startsWith('/assets/products/') ? 'bg-white border-b border-gray-100 p-4' : 'bg-gray-50'
        }`}>
          <img
            src={publicAsset(product.image)}
            alt={product.name}
            referrerPolicy="no-referrer"
            className={`w-full h-full ${product.image.startsWith('/assets/products/') ? 'object-contain' : 'object-cover'}`}
          />
          {discounted && (
            <div className="absolute top-2 left-2 px-2 py-1 rounded-md text-xs font-bold" style={{ backgroundColor: '#00D100', color: '#fff' }}>
              -20%
            </div>
          )}
          <button
            type="button"
            onClick={handleToggleLike}
            aria-label={saved ? 'Quitar de guardados' : 'Guardar en favoritos'}
            className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center shadow-none border transition-all ${
              saved
                ? 'bg-red-50 border-red-200 text-red-500'
                : 'bg-white/90 border-gray-200/80 text-gray-600 hover:text-red-500 hover:bg-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-4 flex flex-col flex-1 gap-1.5 pb-5 pt-3">
          <h3 className="font-semibold text-gray-900 leading-snug line-clamp-2 text-[14px]">
            {product.name}
          </h3>

          {renderVendors()}
          {renderTag()}
          {renderPrices()}

          {/* Rating */}
          {reviewCount > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-3.5 h-3.5 ${i < filledStars ? 'fill-[#FFC107] text-[#FFC107]' : 'text-gray-300'}`} 
                  />
                ))}
              </div>
              <span className="text-[12px] text-gray-500 font-medium ml-1">
                {reviewCount}
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 mt-auto pt-3 items-center">
            <Button
              className="flex-1 h-10 rounded-lg font-semibold transition-transform active:scale-95"
              style={{ background: '#00D100', color: '#ffffff' }}
              onClick={handleBuyNow}
            >
              Comprar
            </Button>
            <button
              type="button"
              aria-label="Agregar al carrito"
              className="h-10 w-10 rounded-lg border border-gray-200 hover:bg-gray-50 flex items-center justify-center transition-colors shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                addToCart(product);
                toast.success('Agregado al carrito');
              }}
            >
              <ShoppingCart className="w-4 h-4 text-[#2E5B99]" />
            </button>
            <button
              type="button"
              aria-label="Chatear con vendedor"
              className="h-10 w-10 rounded-lg border border-gray-200 hover:bg-gray-50 flex items-center justify-center transition-colors shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/chat/tienda/${encodeURIComponent(vendorName)}`, { state: { product } });
              }}
            >
              <MessageCircle className="w-4 h-4 text-[#2E5B99]" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductCard;

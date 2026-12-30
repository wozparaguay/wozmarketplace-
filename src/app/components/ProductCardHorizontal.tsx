import { Product } from '@/app/context/CartContext';
import { publicAsset } from '@/app/utils/publicAsset';
import { useCountry } from '@/app/context/CountryContext';
import { useStores } from '@/app/context/StoresContext';
import { Star } from 'lucide-react';
import { useNavigate } from 'react-router';

interface Props {
  product: Product;
}

const ProductCardHorizontal = ({ product }: Props) => {
  const { formatPrice } = useCountry();
  const { getStoreById } = useStores();
  const navigate = useNavigate();
  const store = getStoreById(product.storeId ?? 1);
  const rating = product.rating ?? 4.5;
  const reviews = product.reviewsCount ?? 0;

  return (
    <button
      onClick={() => navigate(`/producto/${product.id}`)}
      className="w-full text-left bg-white rounded-xl shadow-sm hover:shadow-md transition flex gap-3 p-3"
    >
      <div className="w-[84px] sm:w-[96px] aspect-[3/4] flex-shrink-0 overflow-hidden rounded-lg bg-gray-50 border border-gray-100 relative">
        <img src={publicAsset(product.image)} alt={product.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
        {product.discount && product.discount > 0 && (
            <span className="absolute top-0 left-0 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-br-lg z-10">
                -{product.discount}%
            </span>
        )}
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
        <div>
          <h3 className="line-clamp-2 text-sm sm:text-base font-medium text-gray-800 leading-snug">{product.name}</h3>
          <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
            <span className="font-medium text-gray-700">{rating.toFixed(1)}</span>
            <span>({reviews})</span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mt-2 gap-1">
          <div className="flex flex-col">
            {product.discount && product.discount > 0 ? (
                <>
                <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
                <span className="text-lg font-bold text-[#EFB810] leading-none">{formatPrice(product.price * (1 - product.discount / 100))}</span>
                </>
            ) : (
                <span className="text-lg font-bold text-[#EFB810] leading-none">{formatPrice(product.price)}</span>
            )}
          </div>
          {store && (
            <span
              onClick={(e) => { e.stopPropagation(); navigate(`/tienda/${store.slug}`); }}
              className="text-xs text-gray-500 hover:text-gray-700 truncate w-full sm:w-auto text-left sm:text-right"
            >
              Por <span className="font-medium underline decoration-gray-300 underline-offset-2">{store.name}</span>
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

export default ProductCardHorizontal;

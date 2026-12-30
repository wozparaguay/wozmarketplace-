import { useParams, useNavigate } from 'react-router';
import { useStores } from '@/app/context/StoresContext';
import { useProducts } from '@/app/context/ProductContext';
import ProductCardHorizontal from '@/app/components/ProductCardHorizontal';
import { Button } from '@/app/components/ui/button';

const StoreProfile = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { getStoreBySlug } = useStores();
  const { productsForStore } = useProducts();

  const store = slug ? getStoreBySlug(slug) : undefined;
  if (!store) {
    return <div className="max-w-3xl mx-auto p-8">Tienda no encontrada.</div>;
  }
  const products = productsForStore(store.id);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6">
      <div className="bg-white rounded-xl shadow-sm p-5 mb-5 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden flex-shrink-0">
          {store.logoUrl ? <img src={store.logoUrl} alt={store.name} className="w-full h-full object-cover" /> : null}
        </div>
        <div className="flex-1 min-w-0">
          <h1>{store.name}</h1>
          <p className="text-sm text-gray-600">{store.description}</p>
          <p className="text-xs text-gray-400 mt-1">{store.shippingPolicy}</p>
        </div>
        <Button variant="outline" onClick={() => navigate(`/chat/tienda/${store.id}`)}>Chat</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {products.map(p => <ProductCardHorizontal key={p.id} product={p} />)}
        {products.length === 0 && <p className="text-gray-500">Esta tienda aún no tiene productos.</p>}
      </div>
    </div>
  );
};

export default StoreProfile;

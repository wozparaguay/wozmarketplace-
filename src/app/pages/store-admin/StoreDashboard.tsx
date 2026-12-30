import { Navigate, Link } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useStores, PRODUCT_LIMIT_PER_STORE } from '@/app/context/StoresContext';
import { useProducts } from '@/app/context/ProductContext';
import { Button } from '@/app/components/ui/button';
import { publicAsset } from '@/app/utils/publicAsset';

const StoreDashboard = () => {
  const { user, isStoreAdmin } = useAuth();
  const { getStoreById } = useStores();
  const { productsForStore, deleteProduct } = useProducts();

  if (!user || !isStoreAdmin || !user.storeId) return <Navigate to="/login" replace />;
  const store = getStoreById(user.storeId);
  if (!store) return <div className="p-8">Tienda no encontrada.</div>;
  const products = productsForStore(store.id);

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6">
      <div className="bg-white rounded-xl shadow-sm p-5 mb-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1>{store.name}</h1>
            <p className="text-sm text-gray-500">Estado: {store.status}</p>
          </div>
          <div className="flex gap-2">
            <Link to={`/tienda/${store.slug}`}><Button variant="outline">Ver perfil público</Button></Link>
            <Link to="/store-admin/settings"><Button variant="outline">Configuración</Button></Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2>Productos ({products.length}/{PRODUCT_LIMIT_PER_STORE})</h2>
          <Link to="/store-admin/products/new">
            <Button className="bg-[#EFB810] text-black hover:bg-[#d9a60e]" disabled={products.length >= PRODUCT_LIMIT_PER_STORE}>
              Nuevo producto
            </Button>
          </Link>
        </div>
        <ul className="divide-y">
          {products.map(p => (
            <li key={p.id} className="py-3 flex items-center gap-3">
              <img src={publicAsset(p.image)} alt={p.name} className="w-12 h-12 rounded object-cover" />
              <div className="flex-1 min-w-0">
                <p className="truncate">{p.name}</p>
                <p className="text-xs text-gray-500">Stock: {p.stock}</p>
              </div>
              <Link to={`/store-admin/products/edit/${p.id}`}><Button variant="outline" size="sm">Editar</Button></Link>
              <Button variant="outline" size="sm" onClick={() => deleteProduct(p.id)}>Eliminar</Button>
            </li>
          ))}
          {products.length === 0 && <li className="py-6 text-gray-500 text-sm">Sin productos.</li>}
        </ul>
      </div>
    </div>
  );
};

export default StoreDashboard;

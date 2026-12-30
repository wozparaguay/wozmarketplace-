import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useProducts } from '@/app/context/ProductContext';
import { useCountry } from '@/app/context/CountryContext';
import { Product } from '@/app/context/CartContext';
import { AdminCountrySelector } from '@/app/components/AdminCountrySelector';
import { ImportedCatalogDrafts } from '@/app/components/admin/ImportedCatalogDrafts';
import { enrichedCatalogDocument } from '@/app/data/importedCatalogDrafts';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Package,
  ArrowLeft
} from 'lucide-react';
import { toast } from 'sonner';
import { publicAsset } from '@/app/utils/publicAsset';

const ProductsManager = () => {
  const { isAdmin } = useAuth();
  const { products, deleteProduct } = useProducts();
  const { formatPrice, t } = useCountry();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'published' | 'drafts'>('drafts');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState(products);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
    }
  }, [isAdmin, navigate]);

  useEffect(() => {
    let result = [...products];
    if (searchQuery.trim()) {
      result = result.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    // Sort descending by ID so newest products appear first
    result.sort((a, b) => b.id - a.id);
    
    setFilteredProducts(result);
  }, [searchQuery, products]);

  const handleDelete = (id: number, name: string) => {
    if (window.confirm(t('products.confirm_delete').replace('{name}', name))) {
      deleteProduct(id);
      toast.success(t('products.deleted'));
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/admin/dashboard')}
                className="hover:bg-slate-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-[#080B14]">{t('products.title')}</h1>
                <p className="text-sm text-slate-600">
                  {products.length} {t('products.total')} · {enrichedCatalogDocument.products.length} borradores en revisión
                </p>
              </div>
            </div>
            <AdminCountrySelector />
          </div>

          {/* Segmented View Switcher */}
          <div className="flex items-center gap-2 mt-5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveTab('drafts')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                activeTab === 'drafts'
                  ? 'bg-[#00C923] text-white border-[#00C923]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              Borradores importados ({enrichedCatalogDocument.products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('published')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                activeTab === 'published'
                  ? 'bg-[#00C923] text-white border-[#00C923]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              Catálogo publicado ({products.length})
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {activeTab === 'drafts' ? (
          <ImportedCatalogDrafts />
        ) : (
          <>
            {/* Search */}
            <div className="mb-4">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder={t('products.search')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10 bg-white"
                />
              </div>
            </div>

            {/* New Product Button */}
            <div className="mb-6">
              <Button 
                onClick={() => navigate('/admin/products/new')}
                className="bg-[#00C923] hover:bg-[#00b01e] text-white rounded-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t('products.new')}
              </Button>
            </div>

            {/* Products List */}
            <Card className="bg-white border border-slate-200 shadow-none">
              <CardHeader>
                <CardTitle>Catálogo de Productos</CardTitle>
              </CardHeader>
              <CardContent>
            {/* Desktop View - Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Imagen</th>
                    <th className="text-left py-3 px-4">Nombre</th>
                    <th className="text-left py-3 px-4">Precio</th>
                    <th className="text-left py-3 px-4">Stock</th>
                    <th className="text-left py-3 px-4">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <img
                          src={publicAsset(product.image)}
                          alt={product.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="max-w-xs">
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-gray-500">{product.category}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-semibold">
                        {formatPrice(product.price)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-1 rounded text-sm ${
                          product.stock > 10 ? 'bg-green-100 text-green-700' :
                          product.stock > 0 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {product.stock} unid.
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/admin/products/edit/${product.id}`)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(product.id, product.name)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile View - Rectangular Cards */}
            <div className="md:hidden space-y-3">
              {filteredProducts.map((product) => (
                <div 
                  key={product.id} 
                  className="flex items-center gap-3 p-3 bg-white border rounded-lg hover:shadow-md transition"
                >
                  {/* Product Image */}
                  <img
                    src={publicAsset(product.image)}
                    alt={product.name}
                    className="w-20 h-20 object-cover rounded flex-shrink-0"
                  />

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate">{product.name}</h3>
                    <p className="text-sm font-bold text-blue-600 mt-1">
                      {formatPrice(product.price)}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">{product.category}</p>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/admin/products/edit/${product.id}`)}
                        className="flex-1 h-8 text-xs"
                      >
                        <Edit className="w-3 h-3 mr-1" />
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(product.id, product.name)}
                        className="flex-1 h-8 text-xs"
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        Borrar
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No se encontraron productos</p>
              </div>
            )}
          </CardContent>
        </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default ProductsManager;
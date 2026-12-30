import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product } from '@/app/context/CartContext';
import { products as defaultProducts } from '@/app/data/products';
import { safeGetJSON, safeSetJSON } from '@/app/utils/safeStorage';

interface ProductContextType {
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: number, product: Partial<Product>) => void;
  deleteProduct: (id: number) => void;
  getProductById: (id: number) => Product | undefined;
  productsForStore: (storeId: number) => Product[];
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>(defaultProducts);

  useEffect(() => {
    const savedProducts = safeGetJSON<Product[] | null>('woz_products_v7', null);
    if (Array.isArray(savedProducts) && savedProducts.length > 0) {
      setProducts(savedProducts);
    }
  }, []);

  const saveProducts = (newProducts: Product[]) => {
    setProducts(newProducts);
    safeSetJSON('woz_products_v7', newProducts);
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newId = Math.max(...products.map(p => p.id), 0) + 1;
    const storeId = product.storeId ?? 1;
    const countForStore = products.filter(p => (p.storeId ?? 1) === storeId).length;
    if (countForStore >= 100) {
      throw new Error('Límite de 100 productos por tienda alcanzado.');
    }
    const newProduct: Product = {
      ...product,
      id: newId,
      storeId,
      rating: product.rating ?? 0,
      reviewsCount: product.reviewsCount ?? 0,
    };
    saveProducts([...products, newProduct]);
  };

  const productsForStore = (storeId: number) =>
    products.filter(p => (p.storeId ?? 1) === storeId);

  const updateProduct = (id: number, updatedProduct: Partial<Product>) => {
    const newProducts = products.map(p => 
      p.id === id ? { ...p, ...updatedProduct } : p
    );
    saveProducts(newProducts);
  };

  const deleteProduct = (id: number) => {
    saveProducts(products.filter(p => p.id !== id));
  };

  const getProductById = (id: number) => {
    return products.find(p => p.id === id);
  };

  return (
    <ProductContext.Provider 
      value={{ 
        products, 
        addProduct, 
        updateProduct, 
        deleteProduct,
        getProductById,
        productsForStore,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within ProductProvider');
  }
  return context;
};
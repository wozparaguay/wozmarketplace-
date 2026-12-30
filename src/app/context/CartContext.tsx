import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface ProductReview {
  id: number;
  name: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  photos?: string[];
}

export interface ProductVideo {
  id: string;
  title: string;
  description?: string;
  likes?: number;
  creatorName: string;
  creatorRole?: string;
  creatorAvatar?: string;
  creatorInstagram?: string;
  thumbnail: string;
  thumbnailSource?: 'custom' | 'frame' | 'default';
  thumbnailTime?: number;
  videoUrl?: string;
  duration: string;
  featuredProductIds?: number[];
}

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  images?: string[];
  category: string;
  description: string;
  specs?: { label: string; value: string }[];
  paymentMethods?: string[];
  stock: number;
  weight?: number; // Peso en gramos
  storeId?: number;
  rating?: number;
  reviewsCount?: number;
  reviews?: ProductReview[];
  discount?: number; // Porcentaje de descuento
  vendorName?: string; // Vendido por
  vendorInstagram?: string;
  shippingMethod?: string; // Enviado por
  condition?: 'new' | 'used' | 'refurbished';
  freeShipping?: boolean;
  sameDayDelivery?: boolean;
  nextDayDelivery?: boolean;
  brand?: string;
  colors?: string[];
  tags?: string[];
  attributes?: Record<string, string[]>;
  videos?: ProductVideo[];
}

export interface CartItem extends Product {
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  savedItems: Product[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  toggleSavedItem: (product: Product) => boolean;
  removeSavedItem: (id: number) => void;
  isSaved: (id: number) => boolean;
  moveSavedToCart: (product: Product) => void;
  getTotalSavedItems: () => number;
}

const SAVED_ITEMS_KEY = 'woz_saved_items_v1';

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [savedItems, setSavedItems] = useState<Product[]>(() => {
    try {
      const stored = localStorage.getItem(SAVED_ITEMS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedItems]);

  const addToCart = (product: Product, quantity = 1) => {
    const qty = Math.max(1, quantity);
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: qty }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const isSaved = (id: number) => {
    return savedItems.some((item) => item.id === id);
  };

  const toggleSavedItem = (product: Product): boolean => {
    const exists = savedItems.some((item) => item.id === product.id);
    if (exists) {
      setSavedItems((prev) => prev.filter((item) => item.id !== product.id));
      return false;
    }
    setSavedItems((prev) => [product, ...prev]);
    return true;
  };

  const removeSavedItem = (id: number) => {
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
  };

  const moveSavedToCart = (product: Product) => {
    addToCart(product, 1);
    removeSavedItem(product.id);
  };

  const getTotalSavedItems = () => {
    return savedItems.length;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        savedItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalItems,
        getTotalPrice,
        toggleSavedItem,
        removeSavedItem,
        isSaved,
        moveSavedToCart,
        getTotalSavedItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
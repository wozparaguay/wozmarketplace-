import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { safeGetJSON, safeSetJSON } from '@/app/utils/safeStorage';

export interface Order {
  id: string;
  date: string;
  customer: string;
  email: string;
  phone: string;
  products: Array<{
    id: number;
    name: string;
    price: number;
    quantity: number;
  }>;
  total: number;
  status: 'Pendiente' | 'Procesando' | 'Enviado' | 'Entregado' | 'Cancelado';
  paymentMethod: string;
  shippingMethod: string;
  shippingAddress?: {
    address: string;
    city: string;
    department: string;
    postalCode: string;
  };
  paymentProof?: string;
  customerData?: {
    name: string;
    phone: string;
    email: string;
    document?: string;
    address: string;
    city: string;
    houseNumber?: string;
    floor?: string;
    apartment?: string;
    reference?: string;
    deliveryTime?: string;
    ruc?: string;
    businessName?: string;
  };
  deliveryPlatform?: string;
  deliveryPrice?: number;
  deliveryPayer?: 'cliente' | 'empresa';
}

interface OrderContextType {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  updateOrder: (orderId: string, updates: Partial<Order>) => void;
  getOrderById: (orderId: string) => Order | undefined;
  getTotalSalesPYG: () => number;
  getTotalSalesUSD: () => number;
  getOrdersByStatus: (status: Order['status']) => Order[];
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider = ({ children }: { children: ReactNode }) => {
  const [orders, setOrders] = useState<Order[]>(() => {
    const parsed = safeGetJSON<Order[] | null>('app_orders_v2', null);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [
    {
      id: '#1234',
      date: '2025-01-31 14:30',
      customer: 'Juan Pérez',
      email: 'juan@example.com',
      phone: '0981 123 456',
      customerData: {
        name: 'Juan Pérez',
        phone: '0981 123 456',
        email: 'juan@example.com',
        document: '4.555.333',
        address: 'Av. Mcal López 1234',
        city: 'Asunción',
        houseNumber: '123',
        floor: '',
        apartment: '',
        reference: 'Frente al surtidor Petrobras, casa de rejas blancas',
        deliveryTime: 'Turno Tarde (13:00 - 18:00)',
        ruc: '80012345-6',
        businessName: 'Juan Pérez'
      },
      products: [
        { id: 1, name: 'Auriculares Bluetooth', price: 200000, quantity: 1 },
        { id: 2, name: 'Cable USB-C', price: 50000, quantity: 1 },
      ],
      total: 250000,
      status: 'Pendiente',
      paymentMethod: 'Woz Payments',
      shippingMethod: 'Uber',
      deliveryPlatform: 'Uber',
      deliveryPrice: 15000,
      deliveryPayer: 'cliente'
    }
  ];
  });

  useEffect(() => {
    safeSetJSON('app_orders_v2', orders);
  }, [orders]);

  const addOrder = (order: Order) => {
    setOrders([order, ...orders]);
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status } : order
    ));
  };

  const updateOrder = (orderId: string, updates: Partial<Order>) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, ...updates } : order
    ));
  };

  const getOrderById = (orderId: string) => {
    return orders.find(order => order.id === orderId);
  };

  const getTotalSalesPYG = () => {
    return orders
      .filter(o => o.status !== 'Cancelado')
      .reduce((total, order) => total + order.total, 0);
  };

  const getTotalSalesUSD = () => {
    // Assuming 1 USD = 7200 PYG
    return Math.round(getTotalSalesPYG() / 7200);
  };

  const getOrdersByStatus = (status: Order['status']) => {
    return orders.filter(order => order.status === status);
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        addOrder,
        updateOrderStatus,
        updateOrder,
        getOrderById,
        getTotalSalesPYG,
        getTotalSalesUSD,
        getOrdersByStatus,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within OrderProvider');
  }
  return context;
};

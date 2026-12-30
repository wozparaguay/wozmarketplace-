import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { safeGetJSON, safeSetJSON } from '@/app/utils/safeStorage';

export interface Notification {
  id: string;
  title: string;
  description: string;
  type: 'order' | 'payment' | 'refund' | 'system';
  date: string;
  read: boolean;
  link?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'date' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  unreadCount: number;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = safeGetJSON<Notification[] | null>('app_notifications', null);
    if (Array.isArray(saved)) {
      return saved;
    }
    // Default mock notifications
    return [
      {
        id: '1',
        title: 'Pedido recibido',
        description: 'Has recibido un nuevo pedido #1234 por 250.000 Gs.',
        type: 'order',
        date: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        read: false,
        link: '/admin/sales'
      },
      {
        id: '2',
        title: 'Pago realizado',
        description: 'Se ha acreditado el pago de 250.000 Gs a tu billetera Woz.',
        type: 'payment',
        date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        read: true,
        link: '/admin/payouts'
      },
      {
        id: '3',
        title: 'Solicitud de reembolso',
        description: 'El cliente Juan Pérez solicitó un reembolso para el pedido #1200.',
        type: 'refund',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        read: true,
        link: '/admin/sales'
      }
    ];
  });

  useEffect(() => {
    safeSetJSON('app_notifications', notifications);
  }, [notifications]);

  const addNotification = (notification: Omit<Notification, 'id' | 'date' | 'read'>) => {
    const newNotif: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const filteredNotifications = user ? notifications.filter(n => {
    if (user.role === 'customer') {
      return !n.link?.includes('/admin') && !n.link?.includes('/store-admin');
    }
    return true;
  }) : [];

  const unreadCount = filteredNotifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{ 
      notifications: filteredNotifications, 
      addNotification, 
      markAsRead, 
      markAllAsRead, 
      unreadCount 
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

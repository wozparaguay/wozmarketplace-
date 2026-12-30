import { Outlet, useLocation } from 'react-router';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import ScrollToTop from '@/app/components/ScrollToTop';
import { CartProvider } from '@/app/context/CartContext';
import { AuthProvider } from '@/app/context/AuthContext';
import { StoreProvider } from '@/app/context/StoreContext';
import { StoresProvider } from '@/app/context/StoresContext';
import { ProductProvider } from '@/app/context/ProductContext';
import { OrderProvider } from '@/app/context/OrderContext';
import { ChatProvider } from '@/app/context/ChatContext';
import { NotificationProvider } from '@/app/context/NotificationContext';
import { AuctionsProvider } from '@/app/context/AuctionsContext';
import { Toaster } from '@/app/components/ui/sonner';

const Root = () => {
  const location = useLocation();
  const hideHeaderRoutes = [
    '/',
    '/login',
    '/chat',
    '/notificaciones',
    '/checkout',
    '/proyectos-semillas',
    '/pedido',
    '/perfil',
    '/registro'
  ];

  const isDesktopOnlyHeaderRoute =
    location.pathname.startsWith('/producto/') || location.pathname === '/carrito';

  const isHeaderHidden =
    location.pathname.startsWith('/admin') || 
    location.pathname.startsWith('/store-admin') || 
    hideHeaderRoutes.some(route => location.pathname === route || location.pathname.startsWith(route + '/'));

  const hideFooterRoutes = [
    '/chat',
    '/checkout',
    '/proyectos-semillas',
    '/registro'
  ];

  const isAuctionDetailRoute =
    location.pathname.startsWith('/subastas/') && location.pathname !== '/subastas/creditos';

  const isFooterHidden = 
    isAuctionDetailRoute ||
    hideFooterRoutes.some(route => location.pathname === route || location.pathname.startsWith(route + '/'));

  return (
    <AuthProvider>
      <StoreProvider>
        <StoresProvider>
          <ProductProvider>
            <NotificationProvider>
            <AuctionsProvider>
            <OrderProvider>
              <CartProvider>
                <ChatProvider>
                  <ScrollToTop />
                  <div className="min-h-screen flex flex-col">
                    {!isHeaderHidden && <Header desktopOnly={isDesktopOnlyHeaderRoute} />}
                    <main className="flex-1">
                      <Outlet />
                    </main>
                    {!isFooterHidden && <Footer />}
                    <Toaster 
    position="top-center" 
    toastOptions={{
      style: {
        background: '#10B981',
        color: 'white',
        border: 'none',
      },
      className: 'font-medium text-center flex justify-center w-full'
    }} 
  />
                  </div>
                </ChatProvider>
              </CartProvider>
            </OrderProvider>
            </AuctionsProvider>
            </NotificationProvider>
          </ProductProvider>
        </StoresProvider>
      </StoreProvider>
    </AuthProvider>
  );
};

export default Root;

import { Home, Store, Plus, Bell, User, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { useNotifications } from '@/app/context/NotificationContext';

const Footer = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [showSellModal, setShowSellModal] = useState(false);

  const { unreadCount } = useNotifications();

  const handleSellClick = () => {
    if (isAdmin) {
      navigate('/admin/products/new');
    } else {
      setShowSellModal(true);
    }
  };

  const handleProfileClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isAdmin) {
      navigate('/admin/dashboard');
    } else if (user) {
      navigate('/perfil');
    } else {
      navigate('/login');
    }
  };

  const hideOnDesktop =
    location.pathname === '/' ||
    location.pathname.startsWith('/store') ||
    location.pathname.startsWith('/subastas') ||
    location.pathname.startsWith('/buscar') ||
    location.pathname.startsWith('/producto') ||
    location.pathname.startsWith('/carrito') ||
    location.pathname.startsWith('/marketplace') ||
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/store-admin') ||
    location.pathname.startsWith('/perfil');

  return (
    <>
      {/* Spacer for fixed bottom nav */}
      <div className={`h-20 w-full ${hideOnDesktop ? 'md:hidden' : ''}`} />

      {/* Fixed Bottom Navigation */}
      <footer className={`fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 z-50 ${hideOnDesktop ? 'md:hidden' : ''}`}>
        <div className="flex items-center justify-between px-6 py-2 max-w-md mx-auto">
          {/* Home */}
          <Link to="/" className="flex flex-col items-center gap-1 group relative pb-2">
            <Home className={`w-6 h-6 transition-colors ${location.pathname === '/' ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-600'}`} />
          </Link>

          {/* Store */}
          <Link to="/store" className="flex flex-col items-center gap-1 group relative pb-2">
            <Store className={`w-6 h-6 transition-colors ${location.pathname.startsWith('/store') ? 'text-[#00D100]' : 'text-gray-400 group-hover:text-gray-600'}`} />
            {location.pathname.startsWith('/store') && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-[#00D100] rounded-t-full" />
            )}
          </Link>

          {/* Add (Center) */}
          <button onClick={handleSellClick} className="flex flex-col items-center justify-center pb-2 transition-transform active:scale-95">
            <div className="w-8 h-8 rounded-full border-2 border-gray-400 flex items-center justify-center">
              <Plus className="w-5 h-5 text-gray-500" />
            </div>
          </button>

          {/* Notifications */}
          <Link to="/notificaciones" className="flex flex-col items-center gap-1 group relative pb-2">
            <div className="relative">
              <Bell className={`w-6 h-6 transition-colors ${location.pathname === '/notificaciones' ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-600'}`} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  {unreadCount > 9 ? '+9' : unreadCount}
                </span>
              )}
            </div>
          </Link>

          {/* Profile */}
          <button onClick={handleProfileClick} className="flex flex-col items-center gap-1 group relative pb-2">
            <User className={`w-6 h-6 transition-colors ${location.pathname.startsWith('/admin') || location.pathname === '/login' || location.pathname === '/store-admin' ? 'text-[#00D100]' : 'text-gray-400 group-hover:text-gray-600'}`} />
            {(location.pathname.startsWith('/admin') || location.pathname === '/login' || location.pathname === '/store-admin') && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-[#00D100] rounded-t-full" />
            )}
          </button>
        </div>
      </footer>

      {/* Full Screen Sell Modal */}
      {showSellModal && (
        <div className="fixed inset-0 bg-white z-[60] flex flex-col items-center justify-center p-6">
          <button 
            onClick={() => setShowSellModal(false)}
            className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
          
          <div className="w-16 h-16 bg-[#00D100]/10 rounded-full flex items-center justify-center mb-6">
            <Store className="w-8 h-8 text-[#00D100]" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-3 text-center">
            Empieza a vender
          </h2>
          <p className="text-gray-500 text-center mb-8 max-w-sm">
            Para publicar tus productos, necesitas iniciar sesión o registrarte con tu cuenta de Woz Payments.
          </p>
          
          <div className="w-full max-w-sm space-y-3">
            <Button 
              className="w-full h-12 rounded-full font-semibold text-white bg-[#00D100] hover:bg-green-600"
              onClick={() => {
                setShowSellModal(false);
                navigate('/login');
              }}
            >
              Iniciar sesión con Woz Payments
            </Button>
            <Button 
              variant="outline"
              className="w-full h-12 rounded-full font-semibold border-gray-200"
              onClick={() => setShowSellModal(false)}
            >
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

export default Footer;

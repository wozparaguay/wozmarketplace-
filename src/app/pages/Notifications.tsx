import { useNotifications } from '@/app/context/NotificationContext';
import { Package, CreditCard, RotateCcw, Info, Check, Bell } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { Button } from '@/app/components/ui/button';

export default function Notifications() {
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotifications();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 flex flex-col items-center justify-center p-4">
        <Bell className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Inicia sesión</h2>
        <p className="text-gray-500 mb-6 text-center max-w-sm">Para ver tus notificaciones necesitas tener una cuenta.</p>
        <Button onClick={() => navigate('/login')} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-12 px-6">
          Crear cuenta o Iniciar sesión
        </Button>
      </div>
    );
  }
  

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return <Package className="w-5 h-5 text-blue-600" />;
      case 'payment': return <CreditCard className="w-5 h-5 text-green-600" />;
      case 'refund': return <RotateCcw className="w-5 h-5 text-red-600" />;
      default: return <Info className="w-5 h-5 text-gray-600" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'order': return 'bg-blue-50';
      case 'payment': return 'bg-green-50';
      case 'refund': return 'bg-red-50';
      default: return 'bg-gray-50';
    }
  };

  const handleNotificationClick = (id: string, link?: string) => {
    markAsRead(id);
    if (link) {
      navigate(link);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-4 border-b border-gray-100 shadow-sm sticky top-0 z-40 flex items-center justify-between">
        <h1 className="text-[17px] font-bold text-gray-900 flex items-center gap-2">
          Notificaciones
          {unreadCount > 0 && (
            <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </h1>
        {unreadCount > 0 && (
          <button 
            onClick={markAllAsRead}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <Check className="w-4 h-4" /> Marcar leídas
          </button>
        )}
      </div>

      <div className="max-w-3xl mx-auto md:p-4">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Bell className="w-16 h-16 text-gray-200 mb-4" />
            <p className="text-gray-500 font-medium">No tienes notificaciones nuevas.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 md:bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm md:overflow-hidden">
            {notifications.map((notif) => (
              <div 
                key={notif.id}
                onClick={() => handleNotificationClick(notif.id, notif.link)}
                className={`p-4 md:p-5 flex gap-4 cursor-pointer transition hover:bg-gray-50 ${!notif.read ? 'bg-blue-50/30' : 'bg-white'}`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${getBgColor(notif.type)}`}>
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className={`text-[15px] ${!notif.read ? 'font-bold text-gray-900' : 'font-semibold text-gray-800'}`}>
                      {notif.title}
                    </h3>
                    <span className="text-[12px] text-gray-400 whitespace-nowrap mt-0.5">
                      {new Date(notif.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className={`text-[14px] leading-snug ${!notif.read ? 'text-gray-700' : 'text-gray-500'}`}>
                    {notif.description}
                  </p>
                </div>
                {!notif.read && (
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-2 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useProducts } from '@/app/context/ProductContext';
import { useOrders } from '@/app/context/OrderContext';
import { useCountry } from '@/app/context/CountryContext';
import { useNotifications } from '@/app/context/NotificationContext';
import { AdminCountrySelector } from '@/app/components/AdminCountrySelector';
import {
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  TrendingUp,
  Coins,
  LogOut,
  FileText,
  Menu,
  ArrowUpRight,
  ChevronRight,
  ExternalLink,
  Gavel,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { useEffect, useState } from 'react';
import { AdminSidebar } from './AdminSidebar';

const Dashboard = () => {
  const { user, logout, isAdmin } = useAuth();
  const { products } = useProducts();
  const { orders, getTotalSalesPYG } = useOrders();
  const { formatPrice, t } = useCountry();
  const { notifications } = useNotifications();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
    }
  }, [isAdmin, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const totalSales = getTotalSalesPYG();
  const todayOrders = orders.length;
  const totalProducts = products.length;
  const transferOrders = orders.filter((o) =>
    o.paymentMethod.toLowerCase().includes('transferencia')
  ).length;

  const stats = [
    {
      title: t('admin.total_sales'),
      value: formatPrice(totalSales),
      helper: 'Ingresos acumulados',
      icon: Coins,
      color: 'bg-green-500',
      desktopIconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: t('admin.orders_today'),
      value: todayOrders.toString(),
      helper: 'Pedidos registrados',
      icon: ShoppingBag,
      color: 'bg-blue-500',
      desktopIconBg: 'bg-blue-50 text-blue-600',
    },
    {
      title: t('admin.total_products'),
      value: totalProducts.toString(),
      helper: 'Artículos publicados',
      icon: Package,
      color: 'bg-purple-500',
      desktopIconBg: 'bg-violet-50 text-violet-600',
    },
    {
      title: t('admin.transfers'),
      value: transferOrders.toString(),
      helper: 'Pagos por transferencia',
      icon: ArrowUpRight,
      color: 'bg-orange-500',
      desktopIconBg: 'bg-amber-50 text-amber-600',
    },
  ];

  const menuItems = [
    {
      title: t('admin.menu_products'),
      subtitle: 'Inventario y catálogo',
      icon: Package,
      path: '/admin/products',
      color: 'text-gray-600 bg-gray-100',
    },
    {
      title: t('admin.menu_sales'),
      subtitle: 'Gestión de pedidos',
      icon: TrendingUp,
      path: '/admin/sales',
      color: 'text-gray-700 bg-gray-100',
    },
    {
      title: t('admin.menu_config'),
      subtitle: 'Ajustes de la tienda',
      icon: Settings,
      path: '/admin/store-config',
      color: 'text-gray-600 bg-gray-100',
    },
    {
      title: t('admin.menu_content'),
      subtitle: 'Páginas y diseño',
      icon: FileText,
      path: '/admin/content',
      color: 'text-gray-700 bg-gray-100',
    },
    {
      title: 'Woz Subastas',
      subtitle: 'Productos, pujas y reglas',
      icon: Gavel,
      path: '/admin/subastas',
      color: 'text-green-700 bg-green-50',
    },
    {
      title: 'Finanzas Subastas',
      subtitle: 'Créditos y rentabilidad',
      icon: BarChart3,
      path: '/admin/subastas/finanzas',
      color: 'text-blue-700 bg-blue-50',
    },
  ];

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'order':
        return { icon: ShoppingBag, color: 'bg-blue-50 text-blue-600' };
      case 'payment':
        return { icon: Coins, color: 'bg-emerald-50 text-emerald-600' };
      case 'refund':
        return { icon: ArrowUpRight, color: 'bg-red-50 text-red-600' };
      default:
        return { icon: Package, color: 'bg-gray-100 text-gray-600' };
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Content Area */}
      <div className="flex-1 w-full min-h-screen lg:ml-[320px] transition-all bg-gray-50 flex flex-col min-w-0">
        {/* ==================== MOBILE HEADER (UNTOUCHED) ==================== */}
        <div className="lg:hidden bg-white shadow sticky top-0 z-30 border-b border-gray-100 shrink-0">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <div>
                  <h1 className="text-xl font-bold">{t('admin.panel')}</h1>
                </div>
              </div>

              <div className="flex gap-2 items-center">
                <AdminCountrySelector />
                <Button variant="destructive" onClick={handleLogout} size="icon">
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== DESKTOP HEADER (CLEAN & FLAT) ==================== */}
        <header className="hidden lg:block bg-white sticky top-0 z-30 border-b border-gray-200 shrink-0">
          <div className="max-w-6xl mx-auto px-8 h-[72px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold text-gray-900 leading-tight truncate">
                  {t('admin.panel')}
                </h1>
                <p className="text-xs text-gray-500 mt-0.5 truncate">
                  {t('admin.welcome')}, {user?.username}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <AdminCountrySelector />
              <Button
                variant="outline"
                onClick={() => navigate('/store')}
                className="h-9 px-3.5 rounded-lg border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-semibold shadow-none"
              >
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                {t('admin.view_store')}
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="h-9 px-3.5 rounded-lg border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 text-xs font-semibold shadow-none"
              >
                <LogOut className="w-3.5 h-3.5 mr-1.5" />
                {t('admin.logout')}
              </Button>
            </div>
          </div>
        </header>

        {/* ==================== MOBILE CONTENT (UNTOUCHED) ==================== */}
        <div className="lg:hidden container mx-auto px-4 py-4">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {stats.map((stat, index) => (
              <Card key={index}>
                <CardContent className="p-4 relative">
                  <div className={`absolute top-4 right-4 ${stat.color} p-2 rounded-lg`}>
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="pr-12">
                    <p className="text-xs text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-lg font-bold">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                {t('admin.recent_activity')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {notifications.slice(0, 10).map((notif, index) => {
                  const { icon: Icon, color } = getNotificationIcon(notif.type);
                  return (
                    <div
                      key={notif.id || index}
                      className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 cursor-pointer hover:bg-gray-50/50 transition-colors px-2 -mx-2 rounded-lg"
                      onClick={() => {
                        if (notif.link) navigate(notif.link);
                      }}
                    >
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`p-2 rounded-lg ${color} shrink-0 mt-0.5`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-gray-900 leading-tight">{notif.title}</p>
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-snug">
                            {notif.description}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-1">
                            {new Date(notif.date).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ==================== DESKTOP CONTENT (FLAT, LEVELED, ORDERED ICONS) ==================== */}
        <main className="hidden lg:block flex-1">
          <div className="max-w-6xl mx-auto px-8 py-7 space-y-6">
            {/* Leveled KPI Stats Grid — Equal Height, Zero Shadows, Clean Aligned Icons */}
            <section className="grid grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between h-full"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xs font-semibold text-gray-500 truncate">
                      {stat.title}
                    </span>
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${stat.desktopIconBg}`}
                    >
                      <stat.icon className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900 tracking-tight tabular-nums whitespace-nowrap">
                      {stat.value}
                    </div>
                    <p className="text-xs text-gray-400 mt-1 truncate">{stat.helper}</p>
                  </div>
                </div>
              ))}
            </section>

            {/* Quick Access Grid — Leveled Equal-Height Flat Cards */}
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
                Accesos rápidos
              </h2>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
                {menuItems.map((item, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className="group bg-white border border-gray-200 rounded-xl p-4 text-left flex items-center justify-between gap-3 h-full hover:border-gray-300 hover:bg-gray-50/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 text-gray-700 group-hover:bg-white group-hover:border group-hover:border-gray-200 flex items-center justify-center shrink-0 transition-colors">
                        <item.icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-gray-500 truncate mt-0.5">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-700 shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            </section>

            {/* Recent Activity — Flat Clean Card */}
            <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 bg-[#00D100] rounded-full" />
                  <h2 className="text-sm font-bold text-gray-900">{t('admin.recent_activity')}</h2>
                </div>
                <span className="text-xs text-gray-400 font-medium">
                  Últimos {Math.min(notifications.length, 10)} eventos
                </span>
              </div>

              <div className="divide-y divide-gray-100">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-sm text-gray-500">
                    No hay actividad reciente registrada.
                  </div>
                ) : (
                  notifications.slice(0, 10).map((notif, index) => {
                    const { icon: Icon, color } = getNotificationIcon(notif.type);
                    return (
                      <div
                        key={notif.id || index}
                        onClick={() => {
                          if (notif.link) navigate(notif.link);
                        }}
                        className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-gray-50/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {notif.title}
                            </p>
                            <p className="text-xs text-gray-500 truncate mt-0.5">
                              {notif.description}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs text-gray-400 tabular-nums shrink-0">
                          {new Date(notif.date).toLocaleString()}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
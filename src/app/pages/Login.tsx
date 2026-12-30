import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Truck,
  Store,
  ArrowLeft,
  UserCheck,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'register' ? 'register' : 'login';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isSuccess = login(username.trim(), password);
    if (isSuccess) {
      const usersRaw = localStorage.getItem('wm_users_v2') || localStorage.getItem('wm_users');
      if (usersRaw) {
        const users = JSON.parse(usersRaw);
        const logged = users.find((u: any) => u.username === username.trim());
        if (logged && logged.role === 'customer') {
          navigate('/perfil');
          return;
        } else if (logged && logged.role === 'store_admin') {
          navigate('/store-admin');
          return;
        }
      }
      navigate('/admin/dashboard');
    } else {
      toast.error('Credenciales incorrectas');
    }
  };

  const handleDemoLogin = () => {
    if (activeTab === 'login') {
      const isSuccess = login('admin', 'admin');
      if (isSuccess) navigate('/admin/dashboard');
    } else {
      const isSuccess = login('4920799', '123');
      if (isSuccess) navigate('/perfil');
    }
  };

  return (
    <>
      {/* ==================== MOBILE LOGIN (UNTOUCHED) ==================== */}
      <div className="md:hidden min-h-[calc(100vh-80px)] bg-[#00D100] flex flex-col items-center justify-start pt-12 relative overflow-hidden font-sans">
        {/* Background Grid Pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }}
        />

        <div className="w-full max-w-md px-6 relative z-10">
          {/* Top text */}
          <div className="text-white mb-10 pt-4">
            <div className="flex items-center gap-2 mb-6">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 2L2 9L16 16L30 9L16 2Z" fill="white" fillOpacity="0.8" />
                <path d="M2 23L16 30L30 23V9L16 16L2 9V23Z" fill="white" />
              </svg>
            </div>
            <h1 className="text-[40px] font-bold leading-[1.1] tracking-tight mb-3">
              Bienvenido
              <br />
              de nuevo
            </h1>
            <p className="text-white/80 text-[15px]">
              Inicia sesión para continuar tu viaje.
            </p>
          </div>
        </div>

        {/* White Card Container */}
        <div className="w-full max-w-md bg-white rounded-t-[32px] px-6 py-8 shadow-2xl relative z-10 flex-1 flex flex-col mt-auto">
          {/* Toggle Vendedor / Comprador */}
          <div className="bg-[#F8F9FA] p-1.5 rounded-[20px] flex mb-8">
            <button
              className={`flex-1 py-3 text-[15px] font-normal transition-all ${
                activeTab === 'login'
                  ? 'bg-white text-gray-900 shadow-sm rounded-[16px]'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('login')}
              type="button"
            >
              Vendedor
            </button>
            <button
              className={`flex-1 py-3 text-[15px] font-normal transition-all ${
                activeTab === 'register'
                  ? 'bg-white text-gray-900 shadow-sm rounded-[16px]'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('register')}
              type="button"
            >
              Comprador
            </button>
          </div>

          <div className="space-y-6 flex-1 flex flex-col justify-center mb-8">
            <div className="text-center mb-4">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {activeTab === 'login' ? 'Modo Vendedor' : 'Modo Comprador'}
              </h3>
              <p className="text-sm text-gray-500">
                {activeTab === 'login'
                  ? 'Ingresa como vendedor para ver el panel administrativo, gestionar productos y pedidos.'
                  : 'Ingresa como comprador para ver la experiencia del usuario, buscar productos y comprar.'}
              </p>
            </div>

            <Button
              type="button"
              onClick={handleDemoLogin}
              className="w-full h-[52px] bg-[#00D100] hover:bg-[#00B300] text-white rounded-full text-[16px] font-medium transition-colors"
            >
              Probar Demo como {activeTab === 'login' ? 'Vendedor' : 'Comprador'}
            </Button>
          </div>
        </div>
      </div>

      {/* ==================== DESKTOP SPLIT-SCREEN LOGIN ==================== */}
      <div className="hidden md:grid md:grid-cols-12 min-h-screen bg-white font-sans">
        {/* Left Brand Panel */}
        <div className="md:col-span-6 lg:col-span-7 bg-[#1B2336] text-white flex flex-col justify-between p-10 lg:p-16 relative overflow-hidden">
          {/* Subtle geometric accent */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.06]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between">
            <Link to="/store" className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-[24px] font-medium tracking-tight leading-none text-white">
                Woz marketplace
              </span>
              <VerifiedBadge colorClass="text-blue-500" className="w-[19px] h-[19px] shrink-0" />
            </Link>

            <Link
              to="/store"
              className="inline-flex items-center gap-1.5 text-sm text-white/75 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al catálogo</span>
            </Link>
          </div>

          {/* Center Value Proposition */}
          <div className="relative z-10 max-w-lg my-12">
            <h1 className="text-3xl lg:text-4xl font-bold leading-tight tracking-tight mb-4">
              Compra y vende en Paraguay con respaldo real.
            </h1>
            <p className="text-white/70 text-base leading-relaxed mb-10">
              Accede a tu panel de vendedor para administrar productos, videos y pedidos, o ingresa como comprador para seguir tus compras y guardados.
            </p>

            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#00D100]" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">Pagos y garantías protegidas</div>
                  <div className="text-xs text-white/65 mt-0.5 leading-relaxed">
                    Respaldo con Woz Payments, garantía oficial de 12 meses y reembolso en 30 días.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5 text-[#00D100]" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">Logística integrada en todo el país</div>
                  <div className="text-xs text-white/65 mt-0.5 leading-relaxed">
                    Envíos rápidos coordinados con Jahapy Xpress, Uber, Bolt y MUV.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5 text-[#00D100]" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">Herramientas para tiendas verificadas</div>
                  <div className="text-xs text-white/65 mt-0.5 leading-relaxed">
                    Controla inventario, videos de demostración y reseñas desde un solo panel.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Legal / Brand Line */}
          <div className="relative z-10 text-xs text-white/50">
            © {new Date().getFullYear()} Woz Marketplace · Woz Paraguay S.A.
          </div>
        </div>

        {/* Right Auth Panel */}
        <div className="md:col-span-6 lg:col-span-5 bg-white flex items-center justify-center p-8 lg:p-14">
          <div className="w-full max-w-md space-y-6">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">
                Bienvenido de nuevo
              </h2>
              <p className="text-sm text-gray-500 mt-1.5">
                Selecciona tu perfil o inicia sesión con tus credenciales.
              </p>
            </div>

            {/* Clean flat Role Toggle */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-gray-100 border border-gray-200">
              <button
                type="button"
                onClick={() => setActiveTab('login')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors ${
                  activeTab === 'login'
                    ? 'bg-white text-gray-900 border border-gray-200'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Vendedor</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors ${
                  activeTab === 'register'
                    ? 'bg-white text-gray-900 border border-gray-200'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Comprador</span>
              </button>
            </div>

            {/* Quick Demo Card (flat, no shadow) */}
            <div className="border border-gray-200 rounded-xl p-5 bg-gray-50/60 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  {activeTab === 'login' ? 'Acceso rápido · Modo vendedor' : 'Acceso rápido · Modo comprador'}
                </h3>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {activeTab === 'login'
                    ? 'Ingresa al panel administrativo para gestionar catálogo, precios, videos y pedidos.'
                    : 'Explora tu perfil de comprador, historial de compras y artículos guardados.'}
                </p>
              </div>
              <Button
                type="button"
                onClick={handleDemoLogin}
                className="w-full h-11 bg-[#00D100] hover:bg-[#00b800] text-white rounded-xl text-sm font-semibold transition-colors"
              >
                Probar demo como {activeTab === 'login' ? 'vendedor' : 'comprador'}
              </Button>
            </div>

            {/* Divider */}
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-gray-200" />
              <span className="shrink-0 mx-3 text-xs text-gray-400">o ingresa con tu cuenta</span>
              <div className="flex-grow border-t border-gray-200" />
            </div>

            {/* Standard Credential Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="desktop-username" className="block text-xs font-semibold text-gray-700">
                  Usuario o cédula
                </label>
                <Input
                  id="desktop-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={activeTab === 'login' ? 'Ej: admin' : 'Ej: 4920799'}
                  className="h-11 rounded-xl border-gray-200 bg-white text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="desktop-password" className="block text-xs font-semibold text-gray-700">
                  Contraseña
                </label>
                <div className="relative">
                  <Input
                    id="desktop-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingresa tu contraseña"
                    className="h-11 rounded-xl border-gray-200 bg-white pr-10 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Mostrar u ocultar contraseña"
                    className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="outline"
                className="w-full h-11 rounded-xl border-gray-300 text-gray-900 hover:bg-gray-50 font-semibold text-sm"
              >
                Iniciar sesión
              </Button>
            </form>

            <div className="text-center pt-1">
              <Link
                to="/store"
                className="text-xs font-medium text-gray-500 hover:text-gray-900 transition-colors"
              >
                Continuar explorando el marketplace sin iniciar sesión
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
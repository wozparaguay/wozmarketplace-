import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { 
  LayoutDashboard, 
  User, 
  ShieldCheck, 
  Lock, 
  Package, 
  TrendingUp, 
  Settings, 
  FileText, 
  CreditCard, 
  Building2, 
  Store, 
  MessageSquare, 
  LogOut,
  X,
  Key,
  Box,
  Gamepad2,
  Car,
  Palette,
  Sprout,
  Gavel,
  BarChart3
} from 'lucide-react';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { useAuth } from '@/app/context/AuthContext';
import { toast } from 'sonner';

export const AdminSidebar = ({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (val: boolean) => void }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const currentPath = location.pathname;

  const handleNav = (path: string) => {
    if (path) {
      navigate(path);
    } else {
      toast.info('Próximamente');
    }
    setIsOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const MenuItem = ({ title, subtitle, onClick, isActive, inlineIcon, rightIcon, leftIcon }: any) => (
    <button 
      id={isActive ? 'sidebar-active-item' : undefined}
      onClick={() => { onClick && onClick(); setIsOpen(false); }}
      className={`w-full text-left py-3 px-6 flex items-center justify-between cursor-pointer transition-colors border-b border-gray-100 hover:opacity-70 ${isActive ? 'bg-blue-50/50 text-blue-600' : 'bg-white text-black'}`}
    >
      <div className="flex items-center gap-3.5">
        {leftIcon && (
          <div className={`shrink-0 ${isActive ? 'text-blue-500' : 'text-gray-400'}`}>
            {leftIcon}
          </div>
        )}
        <div>
          <h4 className={`text-[15px] leading-tight flex items-center gap-1.5 ${isActive ? 'font-medium' : 'font-normal'}`}>
            {title}
            {inlineIcon}
          </h4>
          {subtitle && <p className="text-[12.5px] text-gray-500 leading-tight mt-1">{subtitle}</p>}
        </div>
      </div>
      {rightIcon && <div className="shrink-0">{rightIcon}</div>}
    </button>
  );

  const SectionTitle = ({ title }: { title: string }) => (
    <div className="px-6 pb-2 pt-8 first:pt-4">
      <h3 className="text-[15px] text-black font-normal">{title}</h3>
    </div>
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-[320px] bg-white transform transition-transform duration-300 ease-in-out border-r border-gray-100 shadow-2xl lg:shadow-none ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex flex-col h-full bg-white pb-20 lg:pb-0">
          <div className="px-6 py-8 flex items-center justify-between sticky top-0 bg-white z-10 border-b border-gray-100">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[22px] font-normal tracking-tight text-[#00D100]">Woz marketplace</h2>
              <VerifiedBadge colorClass="text-blue-500" className="w-[18px] h-[18px]" />
            </div>
            <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-400 hover:text-gray-600">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pb-6">
            <SectionTitle title="Principal" />
            <MenuItem 
              title="Dashboard" 
              subtitle="Resumen de tu actividad"
              isActive={currentPath === '/admin/dashboard'}
              onClick={() => handleNav('/admin/dashboard')}
              leftIcon={<LayoutDashboard className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Mi cuenta" 
              subtitle="Datos personales y dirección"
              isActive={currentPath === '/admin/cuenta'}
              onClick={() => handleNav('/admin/cuenta')}
              leftIcon={<User className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Verificación de cuenta" 
              subtitle="Sube tus documentos y selfie"
              isActive={currentPath === '/admin/verificacion'}
              onClick={() => handleNav('/admin/verificacion')}
              leftIcon={<ShieldCheck className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Seguridad" 
              subtitle="Cambiar contraseñas"
              isActive={currentPath === '/admin/seguridad'}
              onClick={() => handleNav('/admin/seguridad')}
              leftIcon={<Key className="w-[18px] h-[18px]" />}
            />

            <SectionTitle title="Mi tienda" />
            <MenuItem 
              title="Productos" 
              subtitle="Inventario y catálogo"
              isActive={currentPath === '/admin/products'}
              onClick={() => handleNav('/admin/products')}
              leftIcon={<Package className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Ventas y pedidos" 
              subtitle="Gestión de transacciones"
              isActive={currentPath === '/admin/sales'}
              onClick={() => handleNav('/admin/sales')}
              leftIcon={<TrendingUp className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Configuración de tienda" 
              subtitle="Personaliza tu espacio"
              isActive={currentPath === '/admin/store-config'}
              onClick={() => handleNav('/admin/store-config')}
              leftIcon={<Settings className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Contenido" 
              subtitle="Páginas y diseño"
              isActive={currentPath === '/admin/content'}
              onClick={() => handleNav('/admin/content')}
              leftIcon={<FileText className="w-[18px] h-[18px]" />}
            />

            <SectionTitle title="Woz Subastas" />
            <MenuItem 
              title="Gestión de Subastas" 
              subtitle="Productos, pujas y configuración"
              isActive={currentPath === '/admin/subastas'}
              onClick={() => handleNav('/admin/subastas')}
              leftIcon={<Gavel className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Finanzas de Subastas" 
              subtitle="Créditos, adjudicados y rentabilidad"
              isActive={currentPath === '/admin/subastas/finanzas'}
              onClick={() => handleNav('/admin/subastas/finanzas')}
              leftIcon={<BarChart3 className="w-[18px] h-[18px]" />}
            />

            <SectionTitle title="Finanzas" />
            <MenuItem 
              title="Métodos de pago aceptados" 
              subtitle="Opciones para tus clientes"
              isActive={currentPath === '/admin/metodos-pago'}
              onClick={() => handleNav('/admin/store-config')}
              leftIcon={<CreditCard className="w-[18px] h-[18px]" />}
            />

            <SectionTitle title="Empresas asociadas" />
            <MenuItem 
              title="Woz Paraguay holding" 
              subtitle="Nuestra matriz principal"
              inlineIcon={<VerifiedBadge colorClass="text-blue-500" className="w-[15px] h-[15px]" />}
              leftIcon={<Building2 className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Woz payments" 
              subtitle="Soluciones de pagos seguros"
              inlineIcon={<VerifiedBadge colorClass="text-blue-500" className="w-[15px] h-[15px]" />}
              leftIcon={<ShieldCheck className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Woz marketplace" 
              subtitle="La tienda oficial conectada"
              inlineIcon={<VerifiedBadge colorClass="text-blue-500" className="w-[15px] h-[15px]" />}
              leftIcon={<Store className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Woz dropshipping" 
              subtitle="Vende sin inventario"
              inlineIcon={<VerifiedBadge colorClass="text-blue-500" className="w-[15px] h-[15px]" />}
              rightIcon={<Lock className="w-[14px] h-[14px] text-gray-400" />}
              leftIcon={<Box className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Woz games" 
              subtitle="Entretenimiento digital"
              inlineIcon={<VerifiedBadge colorClass="text-blue-500" className="w-[15px] h-[15px]" />}
              leftIcon={<Gamepad2 className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Woz cars" 
              subtitle="Transporte privado"
              inlineIcon={<VerifiedBadge colorClass="text-blue-500" className="w-[15px] h-[15px]" />}
              leftIcon={<Car className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Woz designs" 
              subtitle="Agencia creativa y marketing"
              inlineIcon={<VerifiedBadge colorClass="text-blue-500" className="w-[15px] h-[15px]" />}
              leftIcon={<Palette className="w-[18px] h-[18px]" />}
            />

            <SectionTitle title="Corporación" />
            <MenuItem 
              title="Compra acciones" 
              subtitle="Invierte con nosotros"
              leftIcon={<TrendingUp className="w-[18px] h-[18px]" />}
            />
            <MenuItem 
              title="Apoya proyectos semillas"
              onClick={() => navigate("/proyectos-semillas")} 
              subtitle="Startups e innovación"
              leftIcon={<Sprout className="w-[18px] h-[18px]" />}
            />
            
            <SectionTitle title="Comercios" />
            <MenuItem 
              title="Estás usando la herramienta de Woz Marketplace" 
              subtitle=""
              inlineIcon={<VerifiedBadge colorClass="text-blue-500" className="w-[15px] h-[15px]" />}
              onClick={() => handleNav('')}
              leftIcon={<Store className="w-[18px] h-[18px]" />}
            />

            <SectionTitle title="Soporte" />
            <MenuItem 
              title="Escribe con soporte" 
              subtitle="Te ayudamos con tus consultas"
              isActive={currentPath === '/admin/soporte'}
              onClick={() => handleNav('/admin/soporte')}
              leftIcon={<MessageSquare className="w-[18px] h-[18px]" />}
            />

            <div className="pt-6">
              <MenuItem 
                title="Cerrar sesión" 
                subtitle="Salir de tu cuenta segura"
                onClick={handleLogout}
                rightIcon={<LogOut className="w-[16px] h-[16px] text-red-500" />}
                leftIcon={<LogOut className="w-[18px] h-[18px]" />}
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

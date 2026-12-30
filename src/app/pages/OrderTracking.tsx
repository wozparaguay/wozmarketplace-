import { useParams, useNavigate, useLocation } from 'react-router';
import { useState, useEffect } from 'react';
import { useOrders } from '@/app/context/OrderContext';
import { useCountry } from '@/app/context/CountryContext';
import { useStore } from '@/app/context/StoreContext';
import { useStores } from '@/app/context/StoresContext';
import { useAuth } from '@/app/context/AuthContext';
import { toast } from 'sonner';
import { ArrowLeft, Package, Clock, Truck, CheckCircle, XCircle, ShoppingBag, BadgeCheck, MessageCircle, Copy, UserPlus, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { publicAsset } from '@/app/utils/publicAsset';

export default function OrderTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getOrderById } = useOrders();
  const { formatPrice } = useCountry();
  const { store: globalStore } = useStore();
  const { getStoreById } = useStores();
  const { user } = useAuth();
  const location = useLocation();
  
  
  const order = id ? getOrderById(id) : undefined;


  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  const { registerCustomer, login } = useAuth();

  useEffect(() => {
    if (!user && location.state?.justPurchased) {
      setShowPasswordModal(true);
      window.history.replaceState({}, document.title);
    }
  }, [user, location]);


  const handleAutoRegisterClick = () => {
    setShowPasswordModal(true);
  };

  const handleCreateAccount = () => {
    if (!newPassword || newPassword !== confirmPassword) {
      toast.error('Las contraseñas no coinciden o están vacías');
      return;
    }
    
    if (!order?.customerData) return;
    
    setIsCreating(true);
    
    setTimeout(() => {
      const { name, email, phone, document } = order.customerData!;
      const userEmail = email || `${phone.replace(/\D/g, '')}@cliente.com`;
      
      // El usuario es el número de cédula (o teléfono si no dejó cédula)
      const username = document?.replace(/\D/g, '') || phone.replace(/\D/g, '') || name.replace(/\s+/g, '').toLowerCase();
      
      const newUser = registerCustomer(username, userEmail, newPassword);
      if (newUser) {
        toast.success(`¡Cuenta creada exitosamente!`);
        login(username, newPassword);
        navigate('/perfil');
      } else {
        toast.info('Parece que ya tienes una cuenta. Por favor, inicia sesión.');
        navigate('/login');
      }
      setIsCreating(false);
      setShowPasswordModal(false);
    }, 1500); // Simulamos loading
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Enlace copiado al portapapeles');
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(`¡Hola! Aquí está el enlace de mi pedido #${order?.id}:
${window.location.href}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  
  const vendors = ['Juan Pérez'];
  const firstProductId = order?.products?.[0]?.id || 0;
  const vendorName = order?.products?.[0]?.vendorName || vendors[firstProductId % vendors.length];

  const orderStoreId = order?.products?.[0]?.storeId ?? 1;
  const store = getStoreById(orderStoreId);


  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <Package className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Pedido no encontrado</h2>
        <p className="text-gray-500 mb-6 text-center">El enlace que seguiste es incorrecto o el pedido ya no existe.</p>
        <Button onClick={() => navigate('/store')} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-12 px-6">
          Volver a la tienda
        </Button>
      </div>
    );
  }

  const isOnlinePayment = !/contra entrega/i.test(order.paymentMethod || '');
  
  const steps = [
    {
      id: 'Pendiente',
      label: isOnlinePayment ? 'Compra realizada' : 'Pedido realizado',
      desc: isOnlinePayment ? 'El pago fue confirmado exitosamente.' : 'El pedido fue registrado correctamente.',
      icon: Clock,
      isCompleted: true // always completed if order exists
    },
    {
      id: 'Procesando',
      label: 'Preparando pedido',
      desc: 'El vendedor/empresa ya recibió tu pedido y lo está preparando.',
      icon: Package,
      isCompleted: ['Procesando', 'Enviado', 'Entregado'].includes(order.status)
    },
    {
      id: 'Enviado',
      label: 'Enviado',
      desc: 'Tu pedido está en camino hacia la dirección de entrega.',
      icon: Truck,
      isCompleted: ['Enviado', 'Entregado'].includes(order.status)
    },
    {
      id: 'Entregado',
      label: 'Entregado',
      desc: 'El pedido ha sido entregado en destino.',
      icon: CheckCircle,
      isCompleted: order.status === 'Entregado'
    }
  ];
  
  if (order.status === 'Cancelado') {
    steps[3] = {
      id: 'Cancelado',
      label: 'Cancelado',
      desc: 'El pedido fue cancelado.',
      icon: XCircle,
      isCompleted: true
    };
  }

  const currentStepIndex = steps.findLastIndex(s => s.isCompleted);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center gap-3">
          <button 
            onClick={() => navigate('/store')}
            className="w-10 h-10 flex items-center justify-center -ml-2 text-gray-900 hover:bg-gray-50 rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[17px] font-bold text-gray-900">Seguimiento de pedido</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 md:p-8 space-y-4">
        
        
        {/* Acciones Rápidas */}
        <div className="flex gap-3">
          <Button onClick={handleWhatsApp} className="flex-1 bg-green-500 hover:bg-green-600 text-white rounded-xl h-12 shadow-none">
            <MessageCircle className="w-5 h-5 mr-2" />
            Enviar WhatsApp
          </Button>
          <Button onClick={handleCopyLink} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-xl h-12 shadow-none border border-gray-200">
            <Copy className="w-5 h-5 mr-2" />
            Copiar enlace
          </Button>
        </div>

        {/* Banner de Crear Cuenta (Solo invitados) */}
        {!user && (
          <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left cursor-pointer hover:bg-blue-100 transition-colors" onClick={handleAutoRegisterClick}>
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shrink-0">
              <UserPlus className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-[16px] font-bold text-blue-900">Guarda este pedido</h4>
              <p className="text-[13px] text-blue-700 mt-1">Crea una cuenta para guardar tu dirección y hacerle seguimiento fácil a tus próximas compras.</p>
            </div>
            <Button className="bg-white text-blue-600 hover:bg-blue-50 border border-blue-200 shadow-sm rounded-xl shrink-0">
              Crear cuenta
            </Button>
          </div>
        )}

        {/* Datos del Vendedor */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="mb-4">
            <h4 className="text-[17px] font-bold text-gray-900">Datos del vendedor o empresa</h4>
            <p className="text-[13px] text-gray-500">Vendido por</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gray-100 rounded-full flex-shrink-0 overflow-hidden">
              {store?.logoUrl ? (
                <img src={store.logoUrl} alt={store.name} className="w-full h-full object-cover" />
              ) : (
                <ShoppingBag className="w-6 h-6 m-4 text-gray-400" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-[15px] font-bold text-gray-900 leading-snug">{vendorName}</h3>
                <VerifiedBadge className="w-4 h-4" colorClass="text-blue-500" />
              </div>
              <p className="text-[13px] text-gray-500 leading-snug mt-0.5">Vendedor verificado</p>
            </div>
          </div>
        </div>

        {/* Resumen del Pedido (Miniatura) */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-gray-50 flex-shrink-0 overflow-hidden border border-gray-100">
            {order.products && order.products[0]?.image ? (
              <img src={publicAsset(order.products[0].image)} alt={order.products[0].name} className="w-full h-full object-cover" />
            ) : (
              <Package className="w-6 h-6 m-5 text-gray-300" />
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-[15px] font-bold text-gray-900 mb-0.5">Producto</h3>
            <p className="text-[13px] text-gray-500 line-clamp-1">{order.products?.map((p: any) => p.name).join(', ')}</p>
            <p className="text-[12px] text-gray-400 mt-1">{new Date(order.date).toLocaleString()}</p>
          </div>
        </div>
        
        {/* Real-time Stepper */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <h4 className="text-[17px] font-bold text-gray-900 mb-6">Estado del pedido</h4>
          <div className="relative">
            {steps.map((step, idx) => {
              const isLast = idx === steps.length - 1;
              const isActive = idx === currentStepIndex;
              const isPast = idx < currentStepIndex;
              const IconComp = step.icon;
              
              let colorClass = "text-gray-300";
              let bgClass = "bg-gray-100";
              let borderClass = "border-gray-100";
              
              if (isPast || isActive) {
                if (step.id === 'Cancelado') {
                  colorClass = "text-red-600";
                  bgClass = "bg-red-100";
                  borderClass = "border-red-600";
                } else if (step.id === 'Entregado') {
                  colorClass = "text-green-600";
                  bgClass = "bg-green-100";
                  borderClass = "border-green-600";
                } else {
                  colorClass = "text-blue-600";
                  bgClass = "bg-blue-100";
                  borderClass = "border-blue-600";
                }
              }
              
              return (
                <div key={step.id} className="flex gap-4 relative">
                  {/* Timeline line */}
                  {!isLast && (
                    <div className={`absolute left-[19px] top-10 bottom-[-16px] w-[2px] ${isPast ? borderClass : 'bg-gray-100'} ${isPast ? 'bg-blue-600' : ''}`} />
                  )}
                  
                  {/* Icon */}
                  <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isActive || isPast ? bgClass : 'bg-gray-50 border border-gray-100'} ${colorClass}`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  
                  {/* Content */}
                  <div className="pb-8 pt-2 flex-1">
                    <h5 className={`text-[15px] font-bold ${isActive || isPast ? 'text-gray-900' : 'text-gray-400'}`}>
                      {step.label}
                    </h5>
                    <p className={`text-[13px] leading-snug mt-1 ${isActive || isPast ? 'text-gray-500' : 'text-gray-400'}`}>
                      {step.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Productos */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="mb-4">
            <h4 className="text-[17px] font-bold text-gray-900">Productos comprados</h4>
            <p className="text-[13px] text-gray-500">Detalle de artículos adquiridos</p>
          </div>
          <div className="space-y-0 border-t border-gray-100">
            {(order.products || []).map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center py-3 border-b border-gray-100 gap-2">
                <div className="flex items-center flex-1 min-w-0">
                  <span className="font-normal text-gray-900 text-[14px] truncate flex-1 leading-tight">{item.name}</span>
                  <span className="text-gray-500 text-[13px] ml-1.5 whitespace-nowrap bg-gray-100 px-1.5 py-0.5 rounded-md text-xs font-medium shrink-0">x{item.quantity}</span>
                </div>
                <span className="font-normal text-gray-900 text-[14px] whitespace-nowrap shrink-0 pl-2">{formatPrice((item.price || 0) * (item.quantity || 1))}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center py-3 border-b border-gray-100">
            <span className="text-[15px] font-normal text-gray-900">Monto total</span>
            <span className="text-[15px] font-normal text-gray-900">{formatPrice(order.total)}</span>
          </div>
          
          <div className="flex justify-between items-center py-3 border-b border-gray-100">
            <span className="text-[15px] font-normal text-gray-900">Método de pago</span>
            <span className="font-normal text-gray-900 text-[15px]">{order.paymentMethod}</span>
          </div>
          
          <div className="flex justify-between items-center py-3 border-gray-100">
            <span className="text-[15px] font-normal text-gray-900">Método de envío</span>
            <div className="flex items-center gap-2">
              <span className="font-normal text-gray-900 text-[15px]">{order.shippingMethod}</span>
              {(/uber|bolt|muv|jahapy|propio/i.test(order.shippingMethod || '')) && (
                <VerifiedBadge className="w-4 h-4" colorClass="text-blue-500" />
              )}
            </div>
          </div>
        </div>
        
        {/* Plataforma Asignada */}
        {(order.deliveryPlatform || order.deliveryPrice) && (
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <div className="mb-4">
              <h4 className="text-[17px] font-bold text-gray-900">Plataforma asignada</h4>
              <p className="text-[13px] text-gray-500">Gestión de envío y costos</p>
            </div>
            <div className="space-y-0 border-t border-gray-100">
              {order.deliveryPlatform && (
                <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                  <span className="text-[15px] font-normal text-gray-900">Plataforma</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{order.deliveryPlatform}</span>
                    <VerifiedBadge className="w-4 h-4" colorClass="text-blue-500" />
                  </div>
                </div>
              )}
              {order.deliveryPrice !== undefined && (
                <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                  <span className="text-[15px] font-normal text-gray-900">Precio del envío</span>
                  <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">
                    {formatPrice(order.deliveryPrice)} 
                    {order.deliveryPayer === 'empresa' ? ' (Pagado por la tienda)' : ' (Abonar al recibir)'}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Cliente Data */}
        {order.customerData && (
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <div className="mb-4">
              <h4 className="text-[17px] font-bold text-gray-900">Detalle de cliente</h4>
              <p className="text-[13px] text-gray-500">Información personal y de contacto</p>
            </div>
            <div className="space-y-0 border-t border-gray-100">
              <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                <span className="text-[15px] font-normal text-gray-900">Nombre completo</span>
                <span className="font-normal text-gray-500 text-[14px] leading-snug text-left">{order.customerData.name}</span>
              </div>
              {order.customerData.document && (
                <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                  <span className="text-[15px] font-normal text-gray-900">Cédula</span>
                  <span className="font-normal text-gray-500 text-[14px] leading-snug text-left">{order.customerData.document}</span>
                </div>
              )}
              <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                <span className="text-[15px] font-normal text-gray-900">Teléfono</span>
                <span className="font-normal text-gray-500 text-[14px] leading-snug text-left">{order.customerData.phone}</span>
              </div>
              {order.customerData.email && (
                <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                  <span className="text-[15px] font-normal text-gray-900">Correo electrónico</span>
                  <span className="font-normal text-gray-500 text-[14px] leading-snug text-left">{order.customerData.email}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Facturación / Envío Data */}
        {order.customerData && (
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <div className="mb-4">
              <h4 className="text-[17px] font-bold text-gray-900">Datos de facturación</h4>
              <p className="text-[13px] text-gray-500">Información legal y comprobantes</p>
            </div>
            <div className="space-y-0 border-t border-gray-100">
              {order.customerData.businessName && (
                <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                  <span className="text-[15px] font-normal text-gray-900">Razón social</span>
                  <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{order.customerData.businessName}</span>
                </div>
              )}
              {order.customerData.ruc && (
                <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                  <span className="text-[15px] font-normal text-gray-900">RUC</span>
                  <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{order.customerData.ruc}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dirección de entrega Data */}
        {order.customerData && (
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <div className="mb-4">
              <h4 className="text-[17px] font-bold text-gray-900">Dirección de entrega</h4>
              <p className="text-[13px] text-gray-500">Logística y ubicación</p>
            </div>
            <div className="space-y-0 border-t border-gray-100">
              <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                  <span className="text-[15px] font-normal text-gray-900">Dirección</span>
                  <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">
                    {order.customerData.address}, {order.customerData.city}
                  </span>
                </div>
                
                {order.customerData.houseNumber && (
                  <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                    <span className="text-[15px] font-normal text-gray-900">Número de casa / Edificio</span>
                    <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{order.customerData.houseNumber}</span>
                  </div>
                )}
                
                {order.customerData.floor && (
                  <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                    <span className="text-[15px] font-normal text-gray-900">Piso</span>
                    <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{order.customerData.floor}</span>
                  </div>
                )}
                
                {order.customerData.apartment && (
                  <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                    <span className="text-[15px] font-normal text-gray-900">Departamento</span>
                    <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{order.customerData.apartment}</span>
                  </div>
                )}
              
              {order.customerData.reference && (
                <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                  <span className="text-[15px] font-normal text-gray-900">Referencia</span>
                  <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{order.customerData.reference}</span>
                </div>
              )}
              
              {order.customerData.deliveryTime && (
                <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                  <span className="text-[15px] font-normal text-gray-900">Horario de entrega</span>
                  <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{order.customerData.deliveryTime}</span>
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* Modal de Creación de Cuenta */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-sm flex flex-col items-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
              <UserPlus className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">Crea tu contraseña</h2>
            <p className="text-gray-500 mb-8 text-center text-[15px]">
              Tu usuario será tu <b>Número de Cédula</b>.<br/> 
              Guarda una contraseña para acceder a tus pedidos.
            </p>

            <div className="w-full space-y-4 mb-8">
              <div className="relative">
                <Input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Contraseña"
                  className="h-14 bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white rounded-xl pr-12"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <div className="relative">
                <Input
                  type={showConfirmPwd ? 'text' : 'password'}
                  placeholder="Repite tu contraseña"
                  className="h-14 bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white rounded-xl pr-12"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <Button 
              onClick={handleCreateAccount}
              disabled={isCreating}
              className="w-full h-14 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[16px] font-semibold"
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Creando cuenta...
                </>
              ) : (
                'Crear cuenta'
              )}
            </Button>
            
            <button 
              onClick={() => setShowPasswordModal(false)}
              className="mt-4 text-gray-500 hover:text-gray-900 font-medium text-[15px]"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

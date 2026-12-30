import { 
  ShoppingBag, Menu, X, Lock, CheckCircle2, User, Package, 
  CreditCard, Truck, LogOut, Building2, Store, Box, 
  Gamepad2, Car, Palette, TrendingUp, Sprout, LayoutDashboard, ShieldCheck,
  Edit2, Save, Phone, Mail, Briefcase, FileText, MapPin, Building, Hash, Key,
  Upload, Camera, MessageSquare, Home, Map, ChevronRight, Zap, Info, Shield, CheckCircle,
  Eye, EyeOff,
  Trash2,
  Gavel,
  Coins
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useOrders } from '@/app/context/OrderContext';
import { useCountry } from '@/app/context/CountryContext';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { ProfileAuctionsPanel } from '@/app/components/auctions/ProfileAuctionsPanel';
import { toast } from 'sonner';

export default function Profile() {
  const { user, logout, deleteAccount } = useAuth();
  const { orders } = useOrders();
  const { formatPrice } = useCountry();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showSupportModal, setShowSupportModal] = useState(false);
  
  // KYC States
  const [kycStep, setKycStep] = useState<'intro' | 'doc_select' | 'camera_id_front' | 'camera_id_back' | 'camera_selfie' | 'success'>('intro');
  const [docType, setDocType] = useState('Cédula de Identidad');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    let currentStream: MediaStream | null = null;
    let isActive = true;

    const startCamera = async () => {
      if (['camera_id_front', 'camera_id_back', 'camera_selfie'].includes(kycStep) && activeTab === 'kyc') {
        const mode = kycStep === 'camera_selfie' ? 'user' : 'environment';
        try {
          currentStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: mode } });
          if (!isActive) {
            currentStream.getTracks().forEach(t => t.stop());
            return;
          }
          setStream(currentStream);
          if (videoRef.current) {
            videoRef.current.srcObject = currentStream;
          }
        } catch (err) {
          console.error("Camera error:", err);
          toast.error("Error al acceder a la cámara. Verifica los permisos de tu navegador.");
        }
      }
    };

    startCamera();

    return () => {
      isActive = false;
      if (currentStream) {
        currentStream.getTracks().forEach(t => t.stop());
      }
      setStream(null);
    };
  }, [kycStep, activeTab]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        // Captured photo could be saved here using canvas.toDataURL()
        
        if (kycStep === 'camera_id_front') {
          setKycStep('camera_id_back');
        } else if (kycStep === 'camera_id_back') {
          setKycStep('camera_selfie');
        } else {
          setKycStep('success');
          toast.success('Documentos enviados para verificación exitosamente');
        }
      }
    }
  };

  const [isEditingAccount, setIsEditingAccount] = useState(false);
  const [accountForm, setAccountForm] = useState({
    phone: '', email: '', businessName: '', ruc: '', address: '', city: '', houseNumber: '', floor: '', apartment: '', reference: ''
  });

  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });



  if (!user) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <h2 className="text-xl font-normal mb-4 text-black">No has iniciado sesión</h2>
        <button onClick={() => navigate('/login')} className="bg-blue-600 text-white px-6 py-2 rounded font-normal hover:bg-blue-700 transition-colors">
          Iniciar sesión
        </button>
      </div>
    );
  }

  const myOrders = orders.filter(o => 
    o.customer === user.username || 
    o.email === user.email || 
    (o.customerData?.document && o.customerData.document.replace(/\D/g, '') === user.username) ||
    (o.customerData?.phone && o.customerData.phone.replace(/\D/g, '') === user.username)
  );

  const pendingOrders = myOrders.filter(o => o.status !== 'Entregado' && o.status !== 'Cancelado');
  const finishedOrders = myOrders.filter(o => o.status === 'Entregado' || o.status === 'Cancelado');

  const customerData = myOrders.length > 0 ? myOrders[0].customerData : null;
  const displayName = customerData?.name || user.name || 'Juan Pérez';

  const totalOrders = myOrders.length;
  const inTransit = myOrders.filter(o => o.status === 'Enviado' || o.status === 'Procesando').length;
  const delivered = myOrders.filter(o => o.status === 'Entregado').length;
  const productsBought = myOrders.reduce((acc, curr) => {
    return acc + (curr.products?.reduce((pAcc, pCurr) => pAcc + (pCurr.quantity || 1), 0) || 0);
  }, 0);

  const stats = [
    { label: 'Pedidos', value: totalOrders },
    { label: 'Productos comprados', value: productsBought },
    { label: 'En tránsito', value: inTransit },
    { label: 'Entregados', value: delivered },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSupportModal(false);
    toast.success('Solicitud enviada a comercios');
  };

  const handleSupportTabSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Mensaje enviado al equipo de soporte');
  };

  useEffect(() => {
    if (isSidebarOpen) {
      setTimeout(() => {
        const activeItem = document.getElementById('sidebar-active-item');
        if (activeItem) {
          activeItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  }, [isSidebarOpen]);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      toast.error('Las contraseñas no coinciden');
      return;
    }
    toast.success('Contraseña actualizada correctamente');
    setPasswords({ current: '', new: '', confirm: '' });
  };

  const handleKYCSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Documentos enviados para verificación exitosamente');
  };

  const handleEditAccount = () => {
    setAccountForm({
      phone: customerData?.phone || '',
      email: customerData?.email || '',
      businessName: customerData?.businessName || '',
      ruc: customerData?.ruc || '',
      address: customerData?.address || '',
      city: customerData?.city || '',
      houseNumber: customerData?.houseNumber || '',
      floor: customerData?.floor || '',
      apartment: customerData?.apartment || '',
      reference: customerData?.reference || '',
    });
    setIsEditingAccount(true);
  };

  const handleAccountChange = (e: any) => {
    setAccountForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSaveAccount = () => {
    setIsEditingAccount(false);
    toast.success('Datos actualizados correctamente');
  };

  const MenuItem = ({ title, subtitle, onClick, isActive, inlineIcon, rightIcon, leftIcon }: any) => (
    <button 
      id={isActive ? 'sidebar-active-item' : undefined}
      onClick={() => { onClick && onClick(); setIsSidebarOpen(false); }}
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

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white pb-20 md:pb-0">
      <div className="px-6 py-8 flex items-center justify-between sticky top-0 bg-white z-10 border-b border-gray-100">
        <div className="flex items-center gap-1.5">
          <h2 className="text-[22px] font-normal tracking-tight text-[#00D100]">Woz marketplace</h2>
          <VerifiedBadge colorClass="text-blue-500" className="w-[18px] h-[18px]" />
        </div>
        <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-400 hover:text-gray-600">
          <X className="w-6 h-6" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto pb-6">
        <SectionTitle title="Principal" />
        <MenuItem 
          title="Dashboard" 
          subtitle="Resumen de tu actividad"
          isActive={activeTab === 'dashboard'}
          onClick={() => setActiveTab('dashboard')}
          leftIcon={<LayoutDashboard className="w-[18px] h-[18px]" />}
        />
        <MenuItem 
          title="Mi cuenta" 
          subtitle="Datos personales y dirección"
          isActive={activeTab === 'cuenta'}
          onClick={() => setActiveTab('cuenta')}
          leftIcon={<User className="w-[18px] h-[18px]" />}
        />
        <MenuItem 
          title="Verificación de cuenta" 
          subtitle="Sube tus documentos y selfie"
          isActive={activeTab === 'kyc'}
          onClick={() => setActiveTab('kyc')}
          leftIcon={<ShieldCheck className="w-[18px] h-[18px]" />}
        />
        <MenuItem 
          title="Seguridad" 
          subtitle="Cambiar contraseñas"
          isActive={activeTab === 'seguridad'}
          onClick={() => setActiveTab('seguridad')}
          leftIcon={<Key className="w-[18px] h-[18px]" />}
        />
        
        <SectionTitle title="Mis compras" />
        <MenuItem 
          title="Pedidos en curso" 
          subtitle="Tus compras actuales"
          isActive={activeTab === 'pedidos'}
          onClick={() => setActiveTab('pedidos')}
          leftIcon={<Package className="w-[18px] h-[18px]" />}
        />
        <MenuItem 
          title="Historial de compras" 
          subtitle="Compras finalizadas"
          isActive={activeTab === 'compras'}
          onClick={() => setActiveTab('compras')}
          leftIcon={<ShoppingBag className="w-[18px] h-[18px]" />}
        />
        <MenuItem 
          title="Rastreo de pedidos" 
          subtitle="Estado en tiempo real"
          isActive={activeTab === 'rastreo'}
          onClick={() => setActiveTab('rastreo')}
          leftIcon={<Truck className="w-[18px] h-[18px]" />}
        />

        <SectionTitle title="Woz Subastas" />
        <MenuItem 
          title="Mis subastas y pujas" 
          subtitle="Activas, ganadas y pagos pendientes"
          isActive={activeTab === 'subastas'}
          onClick={() => setActiveTab('subastas')}
          leftIcon={<Gavel className="w-[18px] h-[18px]" />}
        />
        <MenuItem 
          title="Mis créditos" 
          subtitle="Saldo y compra de paquetes"
          onClick={() => navigate('/subastas/creditos')}
          leftIcon={<Coins className="w-[18px] h-[18px]" />}
        />

        <SectionTitle title="Finanzas" />
        <MenuItem 
          title="Métodos de pago" 
          subtitle="Tarjetas y cuentas vinculadas"
          isActive={activeTab === 'pagos'}
          onClick={() => setActiveTab('pagos')}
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
          title="Vende en Woz marketplace" 
          subtitle="Únete como comercio"
          inlineIcon={<VerifiedBadge colorClass="text-blue-500" className="w-[15px] h-[15px]" />}
          onClick={() => setShowSupportModal(true)}
          leftIcon={<Store className="w-[18px] h-[18px]" />}
        />

        <SectionTitle title="Soporte" />
        <MenuItem 
          title="Escribe con soporte" 
          subtitle="Te ayudamos con tus consultas"
          isActive={activeTab === 'soporte'}
          onClick={() => setActiveTab('soporte')}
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
  );

  const OrderItem = ({ order, showStepper = false }: { order: any, showStepper?: boolean }) => {
    const stages = [
      { id: 'confirmado', label: 'Pedido confirmado' },
      { id: 'preparando', label: 'Preparando tu pedido' },
      { id: 'camino', label: 'En camino' },
      { id: 'entregado', label: 'Entregado' }
    ];
    let currentStage = 0;
    if (order.status === 'Procesando') currentStage = 1;
    if (order.status === 'Enviado') currentStage = 2;
    if (order.status === 'Entregado') currentStage = 3;
    if (order.status === 'Cancelado') currentStage = -1;

    return (
      <div 
        onClick={() => navigate(`/pedido/${order.id}`)}
        className="bg-white rounded-[16px] px-4 py-4 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] cursor-pointer hover:bg-gray-50 transition-all flex flex-col gap-3.5 mb-3"
      >
        <div className="flex items-start gap-3">
          <div className="w-[38px] h-[38px] bg-[#F4F7FB] border border-[#E8EEF5] rounded-[10px] flex items-center justify-center shrink-0 mt-0.5">
            <ShoppingBag className="w-[18px] h-[18px] text-[#3B5998] stroke-[1.8]" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-normal text-gray-900 mb-0.5">
              Nuevo producto pedido
            </h3>
            <p className="text-[13px] text-[#6B7280] font-normal leading-[1.35] mb-1">
              Has realizado un nuevo pedido #{order.id.substring(0,8)} por {formatPrice(order.total)} de {order.storeId === 1 ? 'Wozpy store' : 'Juan Pérez'}.
            </p>
            <p className="text-[12px] text-[#9CA3AF] font-normal">
              {new Date(order.date).toLocaleString('es-ES', { day: 'numeric', month: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }).replace(',', '')}
            </p>
          </div>
        </div>
        
        {showStepper && currentStage >= 0 && (
          <div className="mt-2 pt-4 border-t border-gray-100">
            <div className="relative flex items-center justify-between w-full max-w-sm mx-auto px-2">
              <div className="absolute left-6 right-6 top-3 h-0.5 bg-gray-100 -z-10">
                <div 
                  className="h-full bg-blue-500 transition-all duration-500" 
                  style={{ width: `${(currentStage / (stages.length - 1)) * 100}%` }}
                />
              </div>
              {stages.map((stage, idx) => (
                <div key={stage.id} className="flex flex-col items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-normal transition-colors ${
                    idx <= currentStage ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {idx < currentStage ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-center text-[12.5px] font-normal mt-3 text-blue-600">
              {stages[currentStage].label}
            </p>
          </div>
        )}
      </div>
    );
  };

  
  const DeleteAccountButton = () => {
    const [confirming, setConfirming] = useState(false);
    
    if (confirming) {
      return (
        <div className="space-y-3">
          <p className="text-[14px] text-red-600 font-semibold">¿Estás completamente seguro? Esta acción es irreversible.</p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                deleteAccount();
                navigate('/');
              }}
              className="px-6 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
            >
              Sí, eliminar cuenta
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      );
    }

    return (
      <button
        onClick={() => setConfirming(true)}
        className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-red-50 text-red-600 rounded-xl font-medium hover:bg-red-100 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
        Eliminar mi cuenta
      </button>
    );
  };

  const AccountItem = ({ label, value, icon, isEditable, type = "text" }: any) => {
    const [isEditingLocal, setIsEditingLocal] = useState(false);
    const [val, setVal] = useState(value);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleEdit = () => {
      setIsEditingLocal(true);
      setTimeout(() => inputRef.current?.focus(), 50);
    };

    const handleBlur = () => {
      setIsEditingLocal(false);
      if (val !== value) {
        toast.success(label + ' actualizado');
      }
    };

    useEffect(() => {
      setVal(value);
    }, [value]);

    return (
      <div className="flex items-start py-4 border-b border-gray-100 last:border-0 bg-white">
        <div className="w-10 flex justify-start pl-1 text-gray-400 shrink-0 mt-3">{icon}</div>
        <div className="flex-1 flex flex-col">
          <span className="text-[13px] font-medium text-gray-500 leading-tight mb-2">{label}</span>
          {isEditable ? (
            <div className={`relative flex items-center bg-white border ${isEditingLocal ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-200 hover:border-gray-300'} rounded-xl px-4 py-2.5 transition-all`}>
              <input
                ref={inputRef}
                type={type}
                value={val || ''}
                onChange={(e) => setVal(e.target.value)}
                readOnly={!isEditingLocal}
                onBlur={handleBlur}
                className={`w-full text-[15px] text-gray-900 font-medium outline-none bg-transparent ${!isEditingLocal ? 'cursor-default' : ''}`}
              />
              {!isEditingLocal && (
                <button type="button" onClick={handleEdit} className="text-gray-400 hover:text-blue-600 transition-colors ml-2 shrink-0">
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="relative flex items-center bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5">
              <input
                type={type}
                value={val || ''}
                readOnly
                className="w-full text-[15px] text-gray-500 font-medium outline-none bg-transparent cursor-not-allowed"
              />
              <Lock className="w-4 h-4 text-gray-400 ml-2 shrink-0" />
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="max-w-4xl bg-white">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {stats.map((stat, idx) => (
                <div key={idx} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[13px] font-normal text-gray-500">{stat.label}</span>
                  </div>
                  <span className="text-3xl font-normal text-gray-900">{stat.value}</span>
                </div>
              ))}
            </div>

            <div>
              <h2 className="text-[17px] text-gray-900 mb-4 font-normal flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#68D391]"></div>Actividad reciente</h2>
              {myOrders.length === 0 ? (
                <div className="bg-white rounded-xl p-8 border border-gray-200 text-center">
                  <p className="text-gray-500 font-normal">Aún no tienes pedidos.</p>
                  <button onClick={() => navigate('/store')} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-normal">
                    Explorar tienda
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {myOrders.map(order => (
                    <OrderItem key={order.id} order={order} />
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case 'cuenta':
        return (
          <div className="max-w-2xl bg-white">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-normal text-black">Mi cuenta</h2>
            </div>
            <div className="space-y-10 bg-white">
              <div className="bg-white">
                <h3 className="text-[16px] font-medium text-black mb-2 border-b border-gray-100 pb-3">Datos personales</h3>
                <div className="flex flex-col">
                  <AccountItem label="Nombre completo" value={customerData?.name || user.name || "Juan Pérez"} icon={<User className="w-5 h-5"/>} isEditable={false} />
                  <AccountItem label="Cédula de identidad" value={customerData?.document || '4920799'} icon={<FileText className="w-5 h-5"/>} isEditable={false} />
                  <AccountItem label="Teléfono" name="phone" value={customerData?.phone || '0981 123 456'} icon={<Phone className="w-5 h-5"/>} isEditable={true} />
                  <AccountItem label="Correo electrónico" name="email" value={customerData?.email || user.email || 'juan.perez@ejemplo.com'} icon={<Mail className="w-5 h-5"/>} type="email" isEditable={true} />
                </div>
              </div>

              <div className="bg-white">
                <h3 className="text-[16px] font-medium text-black mb-2 border-b border-gray-100 pb-3">Datos de facturación</h3>
                <div className="flex flex-col">
                  <AccountItem label="Razón social" name="businessName" value={customerData?.businessName || 'Juan Pérez'} icon={<Briefcase className="w-5 h-5"/>} isEditable={true} />
                  <AccountItem label="Ruc" name="ruc" value={customerData?.ruc || '4920799-1'} icon={<Hash className="w-5 h-5"/>} isEditable={true} />
                </div>
              </div>

              <div className="bg-white">
                <h3 className="text-[16px] font-medium text-black mb-2 border-b border-gray-100 pb-3">Dirección de entrega</h3>
                <div className="flex flex-col">
                  <AccountItem label="Dirección principal" name="address" value={customerData?.address || 'Av. Mariscal López 1234'} icon={<MapPin className="w-5 h-5"/>} isEditable={true} />
                  <AccountItem label="Ciudad" name="city" value={customerData?.city || 'Asunción'} icon={<Building className="w-5 h-5"/>} isEditable={true} />
                  <AccountItem label="Nro casa/apto" name="houseNumber" value={customerData?.houseNumber ? `Nro ${customerData.houseNumber} ${customerData.floor ? `- Piso ${customerData.floor}` : ''} ${customerData.apartment ? `- Apto ${customerData.apartment}` : ''}` : 'Nro 1234'} icon={<Home className="w-5 h-5"/>} isEditable={true} />
                  <AccountItem label="Referencia" name="reference" value={customerData?.reference || 'Frente a la plaza'} icon={<Map className="w-5 h-5"/>} isEditable={true} />
                </div>
              </div>
              
              <div className="bg-white mt-12 border border-red-100 rounded-xl p-6">
                <h3 className="text-[16px] font-medium text-red-600 mb-2">Zona de peligro</h3>
                <p className="text-[14px] text-gray-500 mb-4">
                  Al eliminar tu cuenta, perderás acceso a todos tus datos y esta acción no se puede deshacer.
                </p>
                
                <DeleteAccountButton />

              </div>

            </div>
          </div>
        );

      case 'kyc':
        return (
          <div className="fixed inset-0 z-[100] bg-blue-600 overflow-y-auto overflow-x-hidden">
            {kycStep === 'intro' && (
              <div className="min-h-full flex flex-col animate-in fade-in">
                {/* Top White Section */}
                <div className="bg-white shrink-0 rounded-b-[40px] relative px-6 md:px-10 pt-24 pb-14 flex flex-col items-center justify-end z-10 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.1)]">
                  <button onClick={() => setActiveTab('cuenta')} className="absolute top-6 left-4 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
                    <X className="w-6 h-6 text-gray-900" />
                  </button>
                  <div className="mb-6">
                    <VerifiedBadge colorClass="text-blue-600" className="w-16 h-16" />
                  </div>
                  <h2 className="text-[28px] md:text-[32px] font-bold text-gray-900 mb-3 tracking-tight text-center leading-tight">Verifica tu identidad</h2>
                  <p className="text-center text-gray-500 text-[15px] max-w-[280px] leading-relaxed font-medium">
                    Por favor envía los siguientes documentos para verificar tu perfil de forma segura.
                  </p>
                </div>

                {/* Bottom Blue Section */}
                <div className="flex-1 bg-transparent px-6 py-10 flex flex-col relative">
                  <div className="absolute bottom-[-20%] right-[-10%] w-80 h-80 border-[30px] border-white/10 rounded-full pointer-events-none"></div>

                  <div className="flex-1 flex flex-col justify-center relative z-10 max-w-sm mx-auto w-full">
                    <button onClick={() => setKycStep('doc_select')} className="flex items-center gap-4 w-full pb-5 border-b border-white/10 text-left group">
                      <div className="w-12 h-12 rounded-[14px] bg-white/10 backdrop-blur-sm flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[16px] font-bold text-white mb-0.5 whitespace-nowrap">Foto de tu documento</h4>
                        <p className="text-[13px] text-blue-200 truncate font-medium">Para comprobar tus datos</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-white/50 shrink-0 group-hover:text-white transition-colors" />
                    </button>

                    <button onClick={() => setKycStep('doc_select')} className="flex items-center gap-4 w-full pt-5 text-left group">
                      <div className="w-12 h-12 rounded-[14px] bg-white/10 backdrop-blur-sm flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                        <Camera className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[16px] font-bold text-white mb-0.5 whitespace-nowrap">Tomar una selfie</h4>
                        <p className="text-[13px] text-blue-200 truncate font-medium">Para comparar tu rostro</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-white/50 shrink-0 group-hover:text-white transition-colors" />
                    </button>
                  </div>

                  <div className="mt-8 relative z-10 max-w-sm mx-auto w-full pb-2">
                    <button onClick={() => setKycStep('doc_select')} className="w-full bg-white text-blue-700 rounded-full py-4 text-[16px] font-bold active:scale-[0.98] transition-transform shadow-lg shadow-black/10 hover:bg-gray-50">
                      Comenzar
                    </button>
                    <div className="text-center mt-5">
                      <button className="text-[13px] text-blue-200 font-medium underline underline-offset-4 decoration-blue-400 hover:text-white hover:decoration-white transition-colors">
                        ¿Por qué es necesario esto?
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {kycStep === 'doc_select' && (
              <div className="min-h-full flex flex-col animate-in slide-in-from-right-8 duration-300">
                <div className="bg-white shrink-0 rounded-b-[40px] relative px-6 md:px-10 pt-24 pb-14 flex flex-col items-center justify-end z-10 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.1)]">
                  <button onClick={() => setKycStep('intro')} className="absolute top-6 left-4 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
                    <X className="w-6 h-6 text-gray-900" />
                  </button>
                  <div className="w-16 h-16 bg-blue-50 rounded-[20px] flex items-center justify-center mb-6">
                    <CreditCard className="w-8 h-8 text-blue-600" />
                  </div>
                  <h2 className="text-[28px] md:text-[32px] font-bold text-gray-900 mb-3 tracking-tight text-center leading-tight">Tipo de documento</h2>
                  <p className="text-center text-gray-500 text-[15px] max-w-[280px] leading-relaxed font-medium">
                    Selecciona el documento que deseas escanear a continuación.
                  </p>
                </div>

                <div className="flex-1 bg-transparent px-6 py-10 flex flex-col relative">
                  <div className="absolute top-[10%] left-[-20%] w-80 h-80 border-[30px] border-white/10 rounded-full pointer-events-none"></div>

                  <div className="flex-1 flex flex-col relative z-10 max-w-sm mx-auto w-full mt-4 mb-8">
                    {[
                      { title: 'Cédula de Identidad', subtitle: 'Documento nacional de identidad', icon: <FileText className="w-6 h-6 text-white" /> },
                      { title: 'Pasaporte', subtitle: 'Documento de viaje internacional', icon: <FileText className="w-6 h-6 text-white" /> },
                      { title: 'Licencia de Conducir', subtitle: 'Documento oficial de manejo', icon: <Car className="w-6 h-6 text-white" /> }
                    ].map((doc, index, arr) => (
                      <button 
                        key={doc.title} 
                        onClick={() => { setDocType(doc.title); setKycStep('camera_id_front'); }} 
                        className={`w-full flex items-center gap-4 py-4 text-left group ${index !== arr.length - 1 ? 'border-b border-white/10' : ''}`}
                      >
                        <div className="w-12 h-12 rounded-[14px] bg-white/10 backdrop-blur-sm flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                          {doc.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[16px] font-bold text-white mb-0.5 whitespace-nowrap">{doc.title}</h4>
                          <p className="text-[13px] text-blue-200 truncate font-medium">{doc.subtitle}</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-white/50 shrink-0 group-hover:text-white transition-colors" />
                      </button>
                    ))}
                  </div>
                  
                  <div className="text-center pb-2 relative z-10">
                    <button className="text-[13px] text-blue-200 font-medium underline underline-offset-4 decoration-blue-400 hover:text-white hover:decoration-white transition-colors">
                      ¿Necesitas ayuda?
                    </button>
                  </div>
                </div>
              </div>
            )}

            {(kycStep === 'camera_id_front' || kycStep === 'camera_id_back' || kycStep === 'camera_selfie') && (
              <div className="fixed inset-0 z-[100] bg-black flex flex-col animate-in fade-in duration-300">
                {/* Header */}
                <div className="flex justify-between items-center p-6 text-white relative z-20">
                  <button onClick={() => setKycStep(kycStep === 'camera_selfie' ? 'camera_id_back' : 'doc_select')} className="w-12 h-12 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-md">
                    <X className="w-6 h-6"/>
                  </button>
                  <button className="flex items-center gap-2 text-[15px] font-medium bg-black/40 backdrop-blur-md px-5 py-2.5 rounded-full">
                    <Info className="w-5 h-5"/> Ayuda
                  </button>
                </div>

                {/* Camera Feed */}
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/80 pointer-events-none"></div>
                
                {/* Canvas for processing image secretly */}
                <canvas ref={canvasRef} className="hidden" />

                {/* Viewfinder Frame */}
                <div className="flex-1 flex flex-col items-center justify-center relative z-20 px-6">
                  <div className={`relative ${kycStep === 'camera_selfie' ? 'w-[300px] h-[380px] md:w-[360px] md:h-[460px]' : 'w-full max-w-[380px] aspect-[1.58]'} mb-12`}>
                     {/* Corner Brackets */}
                     <div className="absolute -top-1 -left-1 w-12 h-12 border-t-[5px] border-l-[5px] border-white rounded-tl-[32px]"></div>
                     <div className="absolute -top-1 -right-1 w-12 h-12 border-t-[5px] border-r-[5px] border-white rounded-tr-[32px]"></div>
                     <div className="absolute -bottom-1 -left-1 w-12 h-12 border-b-[5px] border-l-[5px] border-white rounded-bl-[32px]"></div>
                     <div className="absolute -bottom-1 -right-1 w-12 h-12 border-b-[5px] border-r-[5px] border-white rounded-br-[32px]"></div>
                     
                     {/* Transparent Cutout simulation using borders for ID */}
                     {kycStep !== 'camera_selfie' && (
                       <div className="absolute inset-2 border-2 border-white/30 rounded-2xl bg-white/5 backdrop-blur-[2px]"></div>
                     )}
                  </div>
                  
                  <h3 className="text-[28px] font-bold text-white mb-3 text-center tracking-tight">
                    {kycStep === 'camera_selfie' ? 'Alinea tu rostro en el centro' : 
                     kycStep === 'camera_id_front' ? 'Captura el frente del documento' : 
                     'Captura el dorso del documento'}
                  </h3>
                  <p className="text-[17px] text-gray-200 text-center max-w-[340px] leading-relaxed font-medium">
                    {kycStep === 'camera_selfie' ? 'Asegúrate de que tu rostro esté dentro del recuadro.' : 
                     `Coloca tu ${docType.toLowerCase()} dentro del marco y asegúrate de que sea legible.`}
                  </p>
                </div>

                {/* Shutter Controls */}
                <div className="pb-16 pt-6 flex justify-center items-center relative z-20 w-full px-10">
                   <button onClick={handleCapture} className="w-[96px] h-[96px] rounded-full border-[5px] border-white/50 flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors active:scale-95">
                      <div className="w-[72px] h-[72px] bg-white rounded-full shadow-lg"></div>
                   </button>
                   
                   <button className="absolute right-10 w-16 h-16 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-white/20 transition-colors">
                      <Zap className="w-7 h-7 fill-white"/>
                   </button>
                </div>
              </div>
            )}

            {kycStep === 'success' && (
              <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full text-center animate-in zoom-in-95 duration-500 h-full">
                <div className="w-32 h-32 bg-white rounded-[32px] flex items-center justify-center mx-auto mb-10 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.2)]">
                  <CheckCircle className="w-16 h-16 text-blue-600" />
                </div>
                <h2 className="text-[32px] font-bold text-white mb-4 tracking-tight">Verificación enviada</h2>
                <p className="text-blue-100 text-[17px] mb-14 px-4 leading-relaxed font-medium">
                  Tus documentos están siendo procesados. Te notificaremos cuando tu cuenta Woz Marketplace esté verificada.
                </p>
                <button onClick={() => { setActiveTab('cuenta'); setKycStep('intro'); }} className="w-full max-w-[280px] mx-auto bg-white text-blue-700 rounded-[24px] py-5 font-bold hover:bg-blue-50 transition-colors shadow-none text-[17px]">
                  Volver a mi cuenta
                </button>
              </div>
            )}
          </div>
        );

      case 'seguridad':
        return (
          <div className="max-w-2xl bg-white">
            <div className="mb-10">
              <h2 className="text-[24px] font-bold text-gray-900 mb-2">Seguridad de la cuenta</h2>
              <p className="text-[15px] text-gray-500">
                Administra tu contraseña y mantén tu cuenta de Woz Marketplace protegida.
              </p>
            </div>
            
            <div className="bg-white border border-gray-100 rounded-[20px] shadow-[0_2px_15px_-4px_rgba(0,0,0,0.02)] p-6 md:p-8">
              <div className="flex items-start gap-4 mb-8 pb-8 border-b border-gray-100">
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center shrink-0">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-gray-900 mb-1">Cambiar contraseña</h3>
                  <p className="text-[14px] text-gray-500">Te recomendamos usar una contraseña fuerte que no utilices en otros sitios web.</p>
                </div>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-6 max-w-md">
                <div className="space-y-2">
                  <label className="block text-[14px] font-medium text-gray-700">Contraseña actual</label>
                  <div className="relative">
                    <input 
                      type={showPasswords.current ? "text" : "password"} 
                      required
                      value={passwords.current}
                      onChange={e => setPasswords({...passwords, current: e.target.value})}
                      className="w-full pl-4 pr-12 py-3.5 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all bg-gray-50/50 hover:bg-white text-gray-900 text-[15px]" 
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-[14px] font-medium text-gray-700">Nueva contraseña</label>
                  <div className="relative">
                    <input 
                      type={showPasswords.new ? "text" : "password"} 
                      required
                      value={passwords.new}
                      onChange={e => setPasswords({...passwords, new: e.target.value})}
                      className="w-full pl-4 pr-12 py-3.5 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all bg-gray-50/50 hover:bg-white text-gray-900 text-[15px]" 
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="text-[13px] text-gray-500">Debe tener al menos 8 caracteres y ser segura.</p>
                </div>
                <div className="space-y-2">
                  <label className="block text-[14px] font-medium text-gray-700">Confirmar nueva contraseña</label>
                  <div className="relative">
                    <input 
                      type={showPasswords.confirm ? "text" : "password"} 
                      required
                      value={passwords.confirm}
                      onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                      className={`w-full pl-4 pr-12 py-3.5 rounded-xl border outline-none transition-all bg-gray-50/50 hover:bg-white text-gray-900 text-[15px] ${
                        passwords.confirm.length > 0 
                          ? (passwords.new === passwords.confirm 
                            ? 'border-green-500 focus:border-green-600 focus:ring-1 focus:ring-green-600' 
                            : 'border-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-600')
                          : 'border-gray-200 focus:border-black focus:ring-1 focus:ring-black'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {passwords.confirm.length > 0 && passwords.new !== passwords.confirm && (
                    <p className="text-[13px] text-red-500">Las contraseñas no coinciden.</p>
                  )}
                  {passwords.confirm.length > 0 && passwords.new === passwords.confirm && (
                    <p className="text-[13px] text-green-600">Las contraseñas coinciden perfectamente.</p>
                  )}
                  {passwords.confirm.length === 0 && (
                    <p className="text-[13px] text-gray-500">Vuelve a escribir la nueva contraseña para confirmarla.</p>
                  )}
                </div>
                
                <div className="pt-4">
                  <button 
                    type="submit" 
                    disabled={!(passwords.current.length > 0 && passwords.new.length > 0 && passwords.new === passwords.confirm)}
                    className={`px-8 py-3.5 rounded-xl font-medium transition-colors w-full sm:w-auto shadow-sm text-white bg-blue-600 ${
                      passwords.current.length > 0 && passwords.new.length > 0 && passwords.new === passwords.confirm
                        ? 'hover:bg-blue-700'
                        : 'opacity-50 cursor-not-allowed'
                    }`}
                  >
                    Actualizar contraseña
                  </button>
                </div>
              </form>
            </div>
          </div>
        );

      case 'soporte':
        return (
          <div className="max-w-2xl bg-white">
            <h2 className="text-2xl font-normal text-black mb-6">Escribe con soporte</h2>
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <p className="text-[14px] text-gray-600 mb-6">
                ¿Tienes alguna duda o problema? Escríbenos detallando tu consulta y nuestro equipo te responderá a la brevedad.
              </p>
              <form onSubmit={handleSupportTabSubmit} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-black mb-1.5">Asunto</label>
                  <input 
                    type="text" 
                    required 
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black outline-none transition-colors bg-white text-black" 
                    placeholder="Ej. Problema con mi pedido" 
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-black mb-1.5">Mensaje</label>
                  <textarea 
                    required 
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black outline-none transition-colors h-32 resize-none bg-white text-black" 
                    placeholder="Describe tu consulta en detalle..."
                  ></textarea>
                </div>
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-medium transition-colors">
                  Enviar mensaje
                </button>
              </form>
            </div>
          </div>
        );

      case 'pedidos':
        return (
          <div className="max-w-2xl bg-white">
            <h2 className="text-2xl font-normal text-black mb-6">Pedidos en curso</h2>
            {pendingOrders.length === 0 ? (
              <p className="text-gray-500 font-normal">No tienes pedidos en curso.</p>
            ) : (
              pendingOrders.map(order => <OrderItem key={order.id} order={order} />)
            )}
          </div>
        );

      case 'compras':
        return (
          <div className="max-w-2xl bg-white">
            <h2 className="text-2xl font-normal text-black mb-6">Historial de compras</h2>
            {finishedOrders.length === 0 ? (
              <p className="text-gray-500 font-normal">No tienes compras finalizadas.</p>
            ) : (
              finishedOrders.map(order => <OrderItem key={order.id} order={order} />)
            )}
          </div>
        );

      case 'pagos':
        return (
          <div className="max-w-2xl bg-white">
            <h2 className="text-2xl font-normal text-black mb-6">Métodos de pagos guardados</h2>
            <div className="bg-white rounded-[16px] px-6 py-8 border border-gray-200 text-center shadow-sm md:shadow-none">
              <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-[16px] font-normal text-gray-900 mb-1">No hay métodos guardados</h3>
              <p className="text-[14px] text-gray-500 font-normal mb-4">Los métodos de pago se guardarán automáticamente en tus próximas compras.</p>
            </div>
          </div>
        );

      case 'rastreo':
        return (
          <div className="max-w-2xl bg-white">
            <h2 className="text-2xl font-normal text-black mb-6">Rastreo de pedidos</h2>
            {myOrders.length === 0 ? (
              <p className="text-gray-500 font-normal">No tienes pedidos para rastrear.</p>
            ) : (
              myOrders.map(order => <OrderItem key={order.id} order={order} showStepper={true} />)
            )}
          </div>
        );

      case 'subastas':
        return <ProfileAuctionsPanel />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white flex relative">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Drawer (Fixed on Desktop, Drawer on Mobile) */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-[320px] bg-white transform transition-transform duration-300 ease-in-out border-r border-gray-100 shadow-2xl md:shadow-none ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full min-h-screen p-4 md:p-8 pb-24 md:pb-12 max-w-full overflow-hidden bg-white md:ml-[320px] transition-all">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4 bg-white">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)} 
              className="md:hidden text-gray-900 p-1 -ml-1 rounded-md hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-7 h-7" />
            </button>
            <h1 className="text-2xl md:text-3xl tracking-tight text-black font-normal capitalize">
              Hola {displayName}
            </h1>
          </div>
        </div>

        {/* Dynamic Content */}
        <div className="pb-12 bg-white">
          {renderContent()}
        </div>
      </main>

      {/* Modal de Comercial / Soporte de ventas */}
      {showSupportModal && (
        <div className="fixed inset-0 bg-white z-[60] flex flex-col p-6 animate-in slide-in-from-bottom-4 duration-300">
          <div className="max-w-2xl w-full mx-auto bg-white">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-normal text-gray-900">Vende en Woz marketplace</h2>
              <button onClick={() => setShowSupportModal(false)} className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 font-normal mb-8">
              Únete a nuestra plataforma y expande tus ventas. Déjanos tus datos y nuestro equipo se contactará contigo.
            </p>
            <form onSubmit={handleSupportSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[14px] font-normal text-gray-900">Nombre completo o empresa</label>
                <input type="text" required className="w-full h-12 px-4 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none font-normal bg-white" placeholder="Ej. Juan Pérez" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[14px] font-normal text-gray-900">Correo electrónico</label>
                <input type="email" required className="w-full h-12 px-4 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none font-normal bg-white" placeholder="correo@ejemplo.com" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[14px] font-normal text-gray-900">Teléfono</label>
                <input type="tel" required className="w-full h-12 px-4 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none font-normal bg-white" placeholder="09XX XXX XXX" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[14px] font-normal text-gray-900">Mensaje o consulta</label>
                <textarea required className="w-full h-32 p-4 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none resize-none font-normal bg-white" placeholder="¿Qué tipo de productos te gustaría vender?"></textarea>
                <p className="text-xs text-gray-500 font-normal mt-1">Este mensaje será enviado directamente a wozmarketplace@gmail.com</p>
              </div>
              <button type="submit" className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-normal transition-colors mt-4">
                Enviar solicitud
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

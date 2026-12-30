import { useState, useEffect, useRef } from 'react';
import { useCart } from '@/app/context/CartContext';
import { useOrders, type Order } from '@/app/context/OrderContext';
import { useCountry } from '@/app/context/CountryContext';
import { useNotifications } from '@/app/context/NotificationContext';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { useNavigate, Link } from 'react-router';
import {
  ArrowLeft,
  Copy,
  CreditCard,
  Lock,
  CheckCircle2,
  Loader2,
  Upload,
  MapPin,
  User,
  Check,
  ShoppingBag,
  Truck,
  ChevronRight,
  Landmark,
  Smartphone,
  Wallet,
  Bitcoin,
  Banknote,
  X,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { publicAsset } from '@/app/utils/publicAsset';

const ValidatedField = ({ children, isValid }: { children: React.ReactNode; isValid: boolean }) => (
  <div className="relative">
    {children}
    {isValid && (
      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none z-10">
        <div className="bg-green-100 rounded-full p-0.5">
          <Check className="w-3.5 h-3.5 text-green-600" strokeWidth={3} />
        </div>
      </div>
    )}
  </div>
);

type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';
const detectCardType = (number: string): CardType => {
  const raw = number.replace(/\s/g, '');
  if (/^4/.test(raw)) return 'visa';
  if (/^5[1-5]/.test(raw) || /^2[2-7]/.test(raw)) return 'mastercard';
  if (/^3[47]/.test(raw)) return 'amex';
  return 'unknown';
};

const CardLogo = ({ type }: { type: CardType }) => {
  if (type === 'visa')
    return (
      <div className="w-10 h-6 rounded bg-[#1A1F71] flex items-center justify-center">
        <span className="text-white text-[10px] italic">VISA</span>
      </div>
    );
  if (type === 'mastercard')
    return (
      <div className="w-10 h-6 rounded bg-gray-100 flex items-center justify-center relative overflow-hidden">
        <div className="w-4 h-4 rounded-full bg-[#EB001B] absolute left-1 mix-blend-multiply"></div>
        <div className="w-4 h-4 rounded-full bg-[#F79E1B] absolute right-1 mix-blend-multiply"></div>
      </div>
    );
  if (type === 'amex')
    return (
      <div className="w-10 h-6 rounded bg-[#2E77BC] flex items-center justify-center">
        <span className="text-white text-[8px] text-center leading-none">AMEX</span>
      </div>
    );
  return <CreditCard className="w-5 h-5 text-gray-400" />;
};

type PaymentMethod = 'woz' | 'binance' | 'tigo' | 'personal' | 'transfer' | 'cash' | 'pix' | 'Contra entrega';
type ShippingMethod = 'jahapy' | 'uber' | 'bolt' | 'muv' | 'delivery';

const PaymentBadge = ({ id }: { id: string }) => {
  let fill = '';
  let check = 'white';
  switch (id) {
    case 'woz':
      fill = '#FFB800';
      break;
    case 'tigo':
      fill = '#3B82F6';
      break;
    case 'personal':
      fill = '#20C997';
      break;
    case 'pix':
      fill = '#20C997';
      break;
    case 'binance':
      fill = '#FFB800';
      check = 'black';
      break;
    default:
      return null;
  }

  return (
    <svg
      className="w-[17px] h-[17px] ml-1 shrink-0"
      viewBox="0 0 24 24"
      style={{ verticalAlign: 'middle', display: 'inline-block' }}
    >
      <path
        d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12z"
        fill={fill}
      />
      <path
        d="M10.09 16.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"
        fill={check}
      />
    </svg>
  );
};

export default function Checkout() {
  const navigate = useNavigate();
  const { cart: items, getTotalPrice, clearCart } = useCart();
  const { addOrder } = useOrders();
  const { formatPrice } = useCountry();
  const { addNotification } = useNotifications();

  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderStatus, setOrderStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [isSelectingPayment, setIsSelectingPayment] = useState(true);
  const [showTestModal, setShowTestModal] = useState(true);

  const [formData, setFormData] = useState({
    name: 'Juan Pérez',
    phone: '0981 123 456',
    email: 'juan.perez@example.com',
    ci: '4123456',
    ruc: '4123456-8',
    businessName: 'Juan Pérez',
    address: 'Av. Mariscal López 1234',
    city: 'Asunción',
    houseType: 'casa',
    houseNumber: '1234',
    floor: '2',
    apartment: '201',
    reference: 'Frente al supermercado',
    deliveryTime: 'Turno Mañana (08:00 - 12:00)',
    shippingMethod: 'delivery' as ShippingMethod,
    paymentMethod: 'woz' as PaymentMethod,
    cardNumber: '4111222233334444',
    cardName: 'Juan Perez',
    cardExpiry: '12/28',
    cardCvc: '123',
    transferReceipt: '',
  });

  const stepperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (items.length === 0 && step === 1 && !isProcessing) {
      navigate('/carrito');
    }
  }, [items, navigate, step, isProcessing]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (stepperRef.current) {
      const activeEl = stepperRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [step]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNext = () => {
    setStep((s) => Math.min(4, s + 1));
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
    } else {
      navigate('/carrito');
    }
  };

  const getShippingOptions = () => [
    { id: 'uber', name: 'Uber', sub: 'Entrega rápida en vehículos', color: 'text-black' },
    { id: 'bolt', name: 'Bolt', sub: 'Operador de transporte local', color: 'text-[#34D186]' },
    { id: 'muv', name: 'MUV', sub: 'Operador nacional paraguayo', color: 'text-[#FF6B00]' },
    { id: 'jahapy', name: 'Jahapy Xpress', sub: 'Entrega rápida de Woz Cars', color: 'text-purple-600' },
    { id: 'delivery', name: 'Envío propio', sub: 'Flota de entregas del vendedor', color: 'text-blue-600' },
  ];

  const getPaymentOptions = () => [
    { id: 'woz', name: 'Woz Payments', sub: 'Tarjetas de crédito o débito', icon: CreditCard, badge: 'Más usado' },
    { id: 'Contra entrega', name: 'Contra entrega', sub: 'Pago en efectivo al recibir', icon: Banknote, badge: 'Más usado' },
    { id: 'transfer', name: 'Transferencia bancaria', sub: 'SIPAP - Itaú, Visión, etc.', icon: Landmark },
    { id: 'tigo', name: 'Giros Tigo', sub: 'Billetera móvil Tigo Money', icon: Smartphone },
    { id: 'personal', name: 'Personal Pay', sub: 'Billetera móvil Personal', icon: Smartphone },
    { id: 'pix', name: 'PIX', sub: 'Pago instantáneo Brasil', icon: Wallet },
    { id: 'binance', name: 'Binance Pay', sub: 'Pago con criptomonedas', icon: Bitcoin },
  ];

  const handleCheckout = async () => {
    if (!items || items.length === 0) {
      toast.error('Tu carrito está vacío');
      return;
    }
    if (!formData.paymentMethod) {
      toast.error('Selecciona un método de pago');
      return;
    }

    setIsProcessing(true);
    setOrderStatus('loading');

    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      const newOrder: Order = {
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        customer: formData.name,
        email: formData.email,
        phone: formData.phone,
        status: 'Pendiente',
        total: getTotalPrice(),
        products: items.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        shippingMethod:
          getShippingOptions().find((o) => o.id === formData.shippingMethod)?.name ||
          (formData.shippingMethod as string),
        paymentMethod:
          getPaymentOptions().find((o) => o.id === formData.paymentMethod)?.name ||
          (formData.paymentMethod as string),
        customerData: {
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          document: formData.ci,
          ruc: formData.ruc,
          businessName: formData.businessName,
          address: formData.address,
          city: formData.city,
          houseNumber: formData.houseNumber,
          floor: formData.floor,
          apartment: formData.apartment,
          reference: formData.reference,
          deliveryTime: formData.deliveryTime,
        },
      } as any;

      addOrder(newOrder);
      clearCart();
      addNotification({
        title: 'Nuevo pedido recibido',
        description: `Has recibido un nuevo pedido #${newOrder.id} por ${formatPrice(newOrder.total)} de ${newOrder.customerData.name}.`,
        type: 'order',
        link: '/admin/sales',
      });

      if (!/contra entrega/i.test(newOrder.paymentMethod || '')) {
        setTimeout(() => {
          addNotification({
            title: 'Pago recibido',
            description: `El pago del pedido #${newOrder.id} por ${formatPrice(newOrder.total)} ha sido procesado vía ${newOrder.paymentMethod}.`,
            type: 'payment',
            link: '/admin/sales',
          });
        }, 500);
      }

      setOrderStatus('success');

      setTimeout(() => {
        navigate(`/pedido/${newOrder.id}`, { state: { justPurchased: true } });
      }, 2000);
    } catch (err) {
      console.error(err);
      toast.error('Ocurrió un error al procesar tu pedido');
      setOrderStatus('idle');
      setIsProcessing(false);
    }
  };

  const total = getTotalPrice();
  const remainingForFreeShipping = 500000 - total;
  const iva = Math.round(total / 11);
  const subtotal = total - iva;

  const inputClasses =
    'h-12 md:h-11 text-[15px] md:text-sm bg-white border border-gray-300 focus:border-green-500 focus:ring-1 focus:ring-green-500 rounded-xl shadow-none transition-colors outline-none';

  const copyValue = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copiado al portapapeles');
  };

  const renderStepper = () => {
    const steps = [
      { id: 1, label: 'Resumen', icon: ShoppingBag },
      { id: 2, label: 'Contacto', icon: User },
      { id: 3, label: 'Envíos', icon: Truck },
      { id: 4, label: 'Pagos', icon: CreditCard },
    ];
    return (
      <div className="mb-8 md:mb-10 -mx-4 px-4 overflow-x-auto" ref={stepperRef} style={{ scrollbarWidth: 'none' }}>
        <div className="flex items-center justify-start md:justify-center w-max min-w-full px-2 sm:px-6 pt-1 pb-7">
          {steps.map((s, index) => {
            const Icon = s.icon;
            const isActive = step === s.id;
            const isPast = step > s.id;
            return (
              <div key={s.id} className="flex items-center" data-active={isActive}>
                <button
                  type="button"
                  disabled={!isPast}
                  onClick={() => isPast && setStep(s.id)}
                  className={`flex flex-col items-center relative shrink-0 ${isPast ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <div
                    className={`w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center transition-all duration-300 z-10 ${
                      isActive
                        ? 'bg-[#00D100] text-white ring-4 ring-green-100'
                        : isPast
                        ? 'bg-[#00D100] text-white'
                        : 'bg-gray-100 text-gray-400 border border-gray-200'
                    }`}
                  >
                    {isPast ? <Check className="w-5 h-5" strokeWidth={3} /> : <Icon className="w-4 h-4 md:w-5 md:h-5" />}
                  </div>
                  <span
                    className={`absolute top-[46px] md:top-[50px] text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive ? 'text-green-700' : isPast ? 'text-gray-800' : 'text-gray-400'
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
                {index < steps.length - 1 && (
                  <div
                    className={`w-14 sm:w-24 md:w-28 lg:w-36 h-[2px] mx-2 transition-colors duration-300 shrink-0 ${
                      isPast ? 'bg-[#00D100]' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderDesktopSummarySidebar = () => {
    const selectedShipping = getShippingOptions().find((o) => o.id === formData.shippingMethod);
    const selectedPayment = getPaymentOptions().find((o) => o.id === formData.paymentMethod);

    return (
      <aside className="hidden md:block md:col-span-4 md:sticky md:top-24">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 lg:p-6 shadow-none space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
              <h3 className="text-base font-bold text-gray-900">Resumen de tu compra</h3>
              <span className="text-xs font-semibold text-gray-500">
                {items.reduce((acc, i) => acc + i.quantity, 0)} art.
              </span>
            </div>

            {/* Mini product list */}
            <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img
                    src={publicAsset(item.image)}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-14 object-cover rounded-lg bg-gray-50 border border-gray-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-gray-900 line-clamp-2 leading-snug">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5">Cant.: {item.quantity}</div>
                  </div>
                  <div className="text-xs font-bold text-gray-900 tabular-nums shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Free shipping banner */}
            {remainingForFreeShipping > 0 ? (
              <div className="bg-blue-50/80 border border-blue-100 rounded-xl p-3 text-xs text-blue-800">
                Agrega <strong>{formatPrice(remainingForFreeShipping)}</strong> para obtener envío gratis.
              </div>
            ) : (
              <div className="bg-green-50 border border-green-100 rounded-xl p-3 text-xs text-green-800 font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>¡Tu pedido tiene envío gratis!</span>
              </div>
            )}

            {/* Live step selections */}
            {(step >= 3 || (step === 4 && !isSelectingPayment)) && (
              <div className="pt-3 border-t border-gray-100 space-y-2 text-xs text-gray-600">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
                  <span className="truncate">
                    {formData.address}, {formData.city}
                  </span>
                </div>
                {step >= 4 && selectedShipping && (
                  <div className="flex items-center gap-2">
                    <Truck className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>Envío: <strong className="text-gray-800">{selectedShipping.name}</strong></span>
                  </div>
                )}
                {step === 4 && !isSelectingPayment && selectedPayment && (
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>Pago: <strong className="text-gray-800">{selectedPayment.name}</strong></span>
                  </div>
                )}
              </div>
            )}

            {/* Totals */}
            <div className="space-y-2.5 pt-4 border-t border-gray-100 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal (sin IVA)</span>
                <span className="tabular-nums font-medium text-gray-800">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>IVA (10% inc.)</span>
                <span className="tabular-nums font-medium text-gray-800">{formatPrice(iva)}</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                <span className="font-bold text-gray-900 text-base">Total</span>
                <span className="font-bold text-gray-900 text-xl tabular-nums">{formatPrice(total)}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500">
              <ShieldCheck className="w-4 h-4 text-[#00D100] shrink-0" />
              <span>Compra protegida con garantía Woz Marketplace</span>
            </div>
        </div>
      </aside>
    );
  };

  const renderStep1 = () => (
    <div className="flex-1 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">Resumen del pedido</h2>
        <p className="text-gray-500 text-sm">Revisa los artículos en tu carrito antes de continuar.</p>
      </div>

      {/* Free shipping notice (mobile only since desktop & tablet sidebar also displays it) */}
      <div className="md:hidden">
        {remainingForFreeShipping > 0 ? (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-blue-800 text-sm font-medium">
              Agrega <b>{formatPrice(remainingForFreeShipping)}</b> para envíos gratis.
            </span>
            <Link to="/store" className="text-blue-600 text-sm font-semibold hover:underline shrink-0">
              Ver productos
            </Link>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-100 rounded-xl p-4">
            <span className="text-green-800 text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> ¡Tienes envío gratis!
            </span>
          </div>
        )}
      </div>

      <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl px-4 bg-white">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 py-4">
            <img
              src={publicAsset(item.image)}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-16 h-20 md:w-20 md:h-24 object-cover rounded-xl bg-gray-50 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 text-sm md:text-base line-clamp-2">{item.name}</h3>
              <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                Cantidad: {item.quantity} · {formatPrice(item.price)} c/u
              </p>
            </div>
            <div className="text-gray-900 font-bold text-sm md:text-base tabular-nums shrink-0">
              {formatPrice(item.price * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      {/* Mobile inline breakdown */}
      <div className="md:hidden pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center py-3 border-b border-gray-100 text-sm text-gray-600 font-medium">
          <span>Subtotal (sin IVA)</span>
          <span className="text-gray-800">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between items-center py-3 border-b border-gray-100 text-sm text-gray-600 font-medium">
          <span>IVA (10% inc.)</span>
          <span className="text-gray-800">{formatPrice(iva)}</span>
        </div>
        <div className="flex justify-between items-center py-4">
          <span className="font-bold text-gray-900 text-base">Total</span>
          <span className="text-lg font-bold text-gray-900">{formatPrice(total)}</span>
        </div>
      </div>

      {/* Compact well-proportioned buttons */}
      <div className="mt-auto flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-gray-100">
        <Button
          variant="outline"
          className="w-full sm:w-auto sm:px-6 h-12 sm:h-11 rounded-xl font-medium text-sm border-gray-300 text-gray-700 hover:bg-gray-50"
          onClick={() => navigate('/store')}
        >
          Seguir comprando
        </Button>
        <Button
          className="w-full sm:w-auto sm:px-8 h-12 sm:h-11 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white"
          onClick={handleNext}
        >
          Continuar a contacto
        </Button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="flex-1 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">Información de contacto</h2>
        <p className="text-gray-500 text-sm">Completa tus datos para el envío y la facturación.</p>
      </div>

      <div className="space-y-6">
        {/* Datos personales — 2-column grid on md+ */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500 border-b border-gray-100 pb-2">
            Datos personales
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">Nombre completo</label>
              <ValidatedField isValid={formData.name.trim().length > 3}>
                <Input name="name" value={formData.name} onChange={handleChange} className={inputClasses} placeholder="Ej: Juan Pérez" />
              </ValidatedField>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">Cédula de identidad</label>
              <ValidatedField isValid={formData.ci.trim().length > 5}>
                <Input name="ci" value={formData.ci} onChange={handleChange} className={inputClasses} placeholder="Ej: 4123456" />
              </ValidatedField>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">Teléfono</label>
              <ValidatedField isValid={formData.phone.trim().length > 8}>
                <Input type="tel" name="phone" value={formData.phone} onChange={handleChange} className={inputClasses} placeholder="Ej: 0981 234 567" />
              </ValidatedField>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">Correo electrónico</label>
              <ValidatedField isValid={formData.email.includes('@')}>
                <Input type="email" name="email" value={formData.email} onChange={handleChange} className={inputClasses} placeholder="tucorreo@ejemplo.com" />
              </ValidatedField>
            </div>
          </div>
        </div>

        {/* Datos de facturación — 2-column grid on md+ */}
        <div className="space-y-4 pt-2">
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500 border-b border-gray-100 pb-2">
            Datos de facturación <span className="normal-case font-normal text-gray-400">(opcional)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">RUC o cédula</label>
              <Input name="ruc" value={formData.ruc} onChange={handleChange} className={inputClasses} placeholder="Ej: 80000000-1" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">Razón social / titular</label>
              <Input name="businessName" value={formData.businessName} onChange={handleChange} className={inputClasses} placeholder="Ej: Mi Empresa S.A." />
            </div>
          </div>
        </div>

        {/* Dirección de entrega — 2-column grid on md+ */}
        <div className="space-y-4 pt-2">
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500 border-b border-gray-100 pb-2">
            Dirección de entrega
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">Ciudad</label>
              <ValidatedField isValid={formData.city.trim().length > 2}>
                <Input name="city" value={formData.city} onChange={handleChange} className={inputClasses} placeholder="Asunción, Luque, etc." />
              </ValidatedField>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">Dirección principal (calle)</label>
              <ValidatedField isValid={formData.address.trim().length > 5}>
                <Input name="address" value={formData.address} onChange={handleChange} className={inputClasses} placeholder="Calle principal y transversal" />
              </ValidatedField>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-800">
              <input
                type="radio"
                name="houseType"
                value="casa"
                checked={formData.houseType === 'casa'}
                onChange={handleChange}
                className="w-4 h-4 text-green-600 focus:ring-green-500"
              />
              <span>Casa</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-800">
              <input
                type="radio"
                name="houseType"
                value="departamento"
                checked={formData.houseType === 'departamento'}
                onChange={handleChange}
                className="w-4 h-4 text-green-600 focus:ring-green-500"
              />
              <span>Departamento</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">Nº de casa / edif.</label>
              <Input name="houseNumber" value={formData.houseNumber} onChange={handleChange} className={inputClasses} placeholder="Ej: 123" />
            </div>
            {formData.houseType === 'departamento' && (
              <>
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-gray-800">Piso</label>
                  <Input name="floor" value={formData.floor} onChange={handleChange} className={inputClasses} placeholder="Ej: 4" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-gray-800">Nº depto.</label>
                  <Input name="apartment" value={formData.apartment} onChange={handleChange} className={inputClasses} placeholder="Ej: 4B" />
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">Referencias adicionales</label>
              <Input name="reference" value={formData.reference} onChange={handleChange} className={inputClasses} placeholder="Frente a una plaza, portón negro..." />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5 text-gray-800">Horario preferido de entrega</label>
              <Input name="deliveryTime" value={formData.deliveryTime} onChange={handleChange} className={inputClasses} placeholder="Ej: Mañana 08:00 a 12:00" />
            </div>
          </div>
        </div>
      </div>

      {/* Compact inline action buttons */}
      <div className="mt-auto flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-gray-100">
        <Button
          variant="outline"
          className="w-full sm:w-auto sm:px-6 h-12 sm:h-11 rounded-xl font-medium text-sm border-gray-300 text-gray-700 hover:bg-gray-50"
          onClick={handleBack}
        >
          Volver al resumen
        </Button>
        <Button
          className="w-full sm:w-auto sm:px-8 h-12 sm:h-11 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white"
          onClick={handleNext}
          disabled={!formData.name || !formData.phone || !formData.address || !formData.city}
        >
          Continuar a envíos
        </Button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="flex-1 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">Método de envío</h2>
        <p className="text-gray-500 text-sm">Selecciona el operador con el que deseas recibir tu pedido.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {getShippingOptions().map((opt) => {
          const isSelected = formData.shippingMethod === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFormData({ ...formData, shippingMethod: opt.id as ShippingMethod })}
              className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600/30'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50'
              }`}
            >
              <div
                className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  isSelected ? 'border-blue-600 bg-blue-600' : 'border-gray-300 bg-white'
                }`}
              >
                {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="font-semibold text-base text-gray-900 leading-none">{opt.name}</span>
                  <VerifiedBadge colorClass={opt.color} />
                </div>
                <div className="text-xs text-gray-500 leading-snug">{opt.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-auto flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-gray-100">
        <Button
          variant="outline"
          className="w-full sm:w-auto sm:px-6 h-12 sm:h-11 rounded-xl font-medium text-sm border-gray-300 text-gray-700 hover:bg-gray-50"
          onClick={handleBack}
        >
          Volver a contacto
        </Button>
        <Button
          className="w-full sm:w-auto sm:px-8 h-12 sm:h-11 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white"
          onClick={handleNext}
          disabled={!formData.shippingMethod}
        >
          Continuar a pagos
        </Button>
      </div>
    </div>
  );

  const renderReceiptUpload = () => (
    <div className="h-full flex flex-col">
      <label className="block text-sm font-semibold mb-2 text-gray-800">Sube tu comprobante</label>
      <div className="flex-1 min-h-[130px] flex items-center justify-center w-full border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors p-4 text-center">
        <div className="flex flex-col items-center gap-2">
          <Upload className="w-6 h-6 text-gray-400" />
          <span className="text-xs text-gray-600 font-medium">Toca para adjuntar imagen o PDF</span>
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => {
    const selectedPayment = getPaymentOptions().find((o) => o.id === formData.paymentMethod);

    return (
      <div className="flex-1 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">Método de pago</h2>
          <p className="text-gray-500 text-sm">Selecciona cómo deseas abonar tu compra.</p>
        </div>

        {isSelectingPayment ? (
          <div className="flex-1 flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {getPaymentOptions().map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, paymentMethod: opt.id as PaymentMethod });
                    setIsSelectingPayment(false);
                  }}
                  className="text-left p-4 rounded-xl border border-gray-200 bg-white hover:border-blue-500 hover:bg-blue-50/30 transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0 group-hover:bg-white">
                      <opt.icon className="w-5 h-5 text-gray-700" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-gray-900 leading-tight flex items-center flex-wrap gap-1">
                        <span>{opt.name}</span>
                        <PaymentBadge id={opt.id} />
                      </div>
                      {opt.badge && (
                        <span className="inline-block text-[11px] text-blue-600 font-semibold mt-0.5">
                          {opt.badge}
                        </span>
                      )}
                      <div className="text-xs text-gray-500 mt-0.5 leading-snug">{opt.sub}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 group-hover:text-blue-600" />
                </button>
              ))}
            </div>

            <div className="mt-auto flex justify-start pt-4 border-t border-gray-100">
              <Button
                variant="outline"
                className="w-full sm:w-auto sm:px-6 h-12 sm:h-11 rounded-xl font-medium text-sm border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleBack}
              >
                Volver a envíos
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Selected method header */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-200">
              <div className="flex items-center gap-3">
                {selectedPayment && (
                  <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                    <selectedPayment.icon className="w-5 h-5 text-gray-700" />
                  </div>
                )}
                <div>
                  <div className="font-semibold text-sm md:text-base text-gray-900 flex items-center gap-1">
                    {selectedPayment?.name}
                    {selectedPayment && <PaymentBadge id={selectedPayment.id} />}
                  </div>
                  <div className="text-xs text-gray-500">{selectedPayment?.sub}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSelectingPayment(true)}
                className="text-blue-600 font-semibold text-xs md:text-sm hover:underline px-2 py-1"
              >
                Cambiar método
              </button>
            </div>

            {/* Payment method details */}
            <div>
              {formData.paymentMethod === 'woz' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold mb-1.5 text-gray-800">Número de tarjeta</label>
                    <div className="relative">
                      <Input
                        name="cardNumber"
                        value={formData.cardNumber}
                        onChange={handleChange}
                        className={`${inputClasses} pl-4 pr-14`}
                        placeholder="0000 0000 0000 0000"
                      />
                      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                        <CardLogo type={detectCardType(formData.cardNumber)} />
                      </div>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold mb-1.5 text-gray-800">Nombre en la tarjeta</label>
                    <Input name="cardName" value={formData.cardName} onChange={handleChange} className={inputClasses} placeholder="Juan Pérez" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5 text-gray-800">Vencimiento</label>
                    <Input name="cardExpiry" value={formData.cardExpiry} onChange={handleChange} className={inputClasses} placeholder="MM/YY" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5 text-gray-800">CVC</label>
                    <Input name="cardCvc" value={formData.cardCvc} onChange={handleChange} className={inputClasses} placeholder="123" />
                  </div>
                </div>
              )}

              {formData.paymentMethod === 'Contra entrega' && (
                <div className="bg-green-50/70 border border-green-200 rounded-xl p-4 text-sm text-green-900">
                  Abonarás <strong>{formatPrice(total)}</strong> en efectivo o transferencia al momento de recibir tu pedido en <strong>{formData.address}, {formData.city}</strong>.
                </div>
              )}

              {formData.paymentMethod === 'transfer' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="border border-gray-200 rounded-xl bg-white divide-y divide-gray-100">
                    {[
                      { label: 'Entidad bancaria', value: 'Banco Itaú', icon: Landmark },
                      { label: 'Titular de la cuenta', value: 'Juan Pérez', icon: User },
                      { label: 'Alias (cédula)', value: '4123456', icon: CreditCard },
                      { label: 'Número de cuenta', value: '123456789', icon: Landmark },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center gap-3 p-3.5">
                        <row.icon className="w-4 h-4 text-gray-500 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] text-gray-500">{row.label}</div>
                          <div className="text-sm font-medium text-gray-900 truncate">{row.value}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyValue(row.value)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  {renderReceiptUpload()}
                </div>
              )}

              {formData.paymentMethod === 'tigo' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-3">
                    <div className="border border-gray-200 rounded-xl bg-white divide-y divide-gray-100">
                      {[
                        { label: 'Línea de envío', value: '0981 123 456', icon: Smartphone },
                        { label: 'Titular', value: 'Juan Pérez', icon: User },
                      ].map((row) => (
                        <div key={row.label} className="flex items-center gap-3 p-3.5">
                          <row.icon className="w-4 h-4 text-gray-500 shrink-0" />
                          <div className="flex-1">
                            <div className="text-[11px] text-gray-500">{row.label}</div>
                            <div className="text-sm font-medium text-gray-900">{row.value}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyValue(row.value)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500">El costo del giro corre por cuenta del comprador.</p>
                  </div>
                  {renderReceiptUpload()}
                </div>
              )}

              {formData.paymentMethod === 'personal' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-3">
                    <div className="border border-gray-200 rounded-xl bg-white divide-y divide-gray-100">
                      {[
                        { label: 'Línea de envío', value: '0971 123 456', icon: Smartphone },
                        { label: 'Titular', value: 'Juan Pérez', icon: User },
                      ].map((row) => (
                        <div key={row.label} className="flex items-center gap-3 p-3.5">
                          <row.icon className="w-4 h-4 text-gray-500 shrink-0" />
                          <div className="flex-1">
                            <div className="text-[11px] text-gray-500">{row.label}</div>
                            <div className="text-sm font-medium text-gray-900">{row.value}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyValue(row.value)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500">El costo del giro corre por cuenta del comprador.</p>
                  </div>
                  {renderReceiptUpload()}
                </div>
              )}

              {formData.paymentMethod === 'pix' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="border border-gray-200 rounded-xl bg-white divide-y divide-gray-100">
                    {[
                      { label: 'Chave aleatória', value: 'asdf1234zxcv5678', icon: Wallet },
                      { label: 'Nome', value: 'Juan Pérez', icon: User },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center gap-3 p-3.5">
                        <row.icon className="w-4 h-4 text-gray-500 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] text-gray-500">{row.label}</div>
                          <div className="text-sm font-medium text-gray-900 truncate">{row.value}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyValue(row.value)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  {renderReceiptUpload()}
                </div>
              )}

              {formData.paymentMethod === 'binance' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="border border-gray-200 rounded-xl bg-white p-4 flex items-center gap-3">
                    <Bitcoin className="w-5 h-5 text-gray-600 shrink-0" />
                    <div className="flex-1">
                      <div className="text-[11px] text-gray-500">Pay ID</div>
                      <div className="text-sm font-medium text-gray-900">123456789</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue('123456789')}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  {renderReceiptUpload()}
                </div>
              )}
            </div>

            {/* Compact final action bar */}
            <div className="mt-auto flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-5 border-t border-gray-100">
              <Button
                variant="outline"
                className="w-full sm:w-auto sm:px-6 h-12 sm:h-11 rounded-xl font-medium text-sm border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={() => setIsSelectingPayment(true)}
                disabled={isProcessing}
              >
                Otros métodos
              </Button>
              <Button
                className="w-full sm:w-auto sm:px-8 h-12 sm:h-11 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleCheckout}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Procesando...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    <span>Confirmar pedido · {formatPrice(total)}</span>
                  </div>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white lg:bg-gray-50/70 pb-16">
      {showTestModal && step === 2 && (
        <div className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowTestModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mb-4 mt-2">
              <h3 className="text-[20px] font-bold text-gray-900 mb-2 leading-tight">Modo de prueba</h3>
              <p className="text-gray-600 text-[15px] leading-relaxed">
                Hemos rellenado automáticamente el formulario con datos ficticios para que puedas probar la plataforma más rápido.
              </p>
            </div>
            <button
              onClick={() => setShowTestModal(false)}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Loading / Success Overlay */}
      {(orderStatus === 'loading' || orderStatus === 'success') && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center animate-in fade-in duration-300">
          {orderStatus === 'loading' ? (
            <div className="flex flex-col items-center animate-in zoom-in-95 duration-300">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
              </div>
              <h2 className="text-2xl text-gray-900 mb-2">Procesando...</h2>
              <p className="text-gray-500">Estamos verificando tu información</p>
            </div>
          ) : (
            <div className="flex flex-col items-center animate-in zoom-in-95 duration-500">
              <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-6">
                <Check className="w-12 h-12 text-green-600 stroke-[3px]" />
              </div>
              <h2 className="text-2xl text-gray-900 mb-2">
                {/contra entrega/i.test(formData.paymentMethod) ? '¡Pedido exitoso!' : '¡Compra exitosa!'}
              </h2>
              <p className="text-gray-500">Redirigiendo a tu pedido...</p>
            </div>
          )}
        </div>
      )}

      {/* Checkout Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200/80 shadow-none">
        <div className="max-w-6xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="hover:bg-gray-100 -ml-2 rounded-full w-10 h-10"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </Button>
            <div className="flex items-center gap-2.5">
              <span className="font-semibold text-base md:text-lg text-gray-900">
                Finalizar compra
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-xs font-medium text-[#00D100] pl-2.5 border-l border-gray-200">
                Woz marketplace
                <VerifiedBadge colorClass="text-blue-500" className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-gray-500">
              <Lock className="w-3.5 h-3.5 text-green-600" />
              <span>Pago seguro</span>
            </span>
            <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
              Paso {step} de 4
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 md:py-8">
        {renderStepper()}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="md:col-span-8 bg-white md:border md:border-gray-200 md:rounded-2xl md:p-5 lg:p-7 shadow-none">
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
            {step === 4 && renderStep4()}
          </div>

          {renderDesktopSummarySidebar()}
        </div>
      </div>
    </div>
  );
}

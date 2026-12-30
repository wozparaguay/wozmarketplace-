import { useState } from 'react';
import { useCountry } from '@/app/context/CountryContext';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { useNavigate, useSearchParams } from 'react-router';
import {
  Check,
  CreditCard,
  Building2,
  Wallet,
  ShoppingBag,
  Code,
  Globe,
  Zap,
  TrendingUp,
  Package,
  ArrowLeft,
  Upload,
  CheckCircle2,
  Loader2,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group';

type PaymentMethod = 'woz' | 'transfer';

const BuyStore = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isApp = searchParams.get('type') === 'app';

  const { t } = useCountry();
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('woz');
  const [selectedBank, setSelectedBank] = useState('sudameris');
  const [processing, setProcessing] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [uploadedFile, setUploadedFile] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    businessName: '',
    // Woz Payments
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    // Binance
    binanceId: '',
  });

  const storePriceUSD = 499;
  const wozCommission = selectedPayment === 'woz' ? Math.round(storePriceUSD * 0.04 * 100) / 100 : 0;
  const totalPrice = Math.round((storePriceUSD + wozCommission) * 100) / 100;

  const formatUSD = (amount: number) => {
    const formatted = Number.isInteger(amount) ? amount.toString() : amount.toFixed(2);
    return `${formatted} USD`;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'cardNumber') {
      const formatted = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      setFormData({ ...formData, [name]: formatted });
      return;
    }
    
    if (name === 'expiryDate') {
      let formatted = value.replace(/\D/g, '');
      if (formatted.length >= 2) {
        formatted = formatted.substring(0, 2) + '/' + formatted.substring(2, 4);
      }
      setFormData({ ...formData, [name]: formatted });
      return;
    }
    
    if (name === 'cvv') {
      const formatted = value.replace(/\D/g, '').substring(0, 3);
      setFormData({ ...formData, [name]: formatted });
      return;
    }
    
    setFormData({ ...formData, [name]: value });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file.name);
      toast.success(t('buy.proof_uploaded'));
    }
  };

  const validateForm = () => {
    if (!formData.fullName || !formData.email || !formData.phone) {
      toast.error(t('buy.validate_fields'));
      return false;
    }

    if (selectedPayment === 'woz') {
      // No extra fields needed for Stripe checkout
    }

    if (selectedPayment === 'transfer' && !uploadedFile) {
      toast.error(t('buy.validate_proof'));
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setProcessing(true);
    
    if (selectedPayment === 'woz') {
      try {
        window.open('https://buy.stripe.com/fZu7sN7UrgSB5EOfZN9fW0b', '_blank');
      } catch (e) {
        console.error(e);
      }
      
      setTimeout(() => {
        const newOrderId = 'STORE-' + Date.now().toString().substring(6);
        setOrderId(newOrderId);
        setPurchaseSuccess(true);
        setProcessing(false);
        toast.success(t('buy.process_success'));
      }, 1500);
      return;
    }

    setTimeout(() => {
      const newOrderId = 'STORE-' + Date.now().toString().substring(6);
      setOrderId(newOrderId);
      setPurchaseSuccess(true);
      setProcessing(false);
      toast.success(t('buy.process_success'));
    }, 3000);
  };

  const bankData = {
    sudameris: { alias: '0983994268', titular: 'Hector Gonzalez' },
    ueno: { alias: '4920791', titular: 'Hector Gonzalez' },
    basa: { account: '155340477', cedula: '4920791', titular: 'Hector Gonzalez' },
    continental: { account: '660019700501', cedula: '4902791', titular: 'Hector Gonzalez' },
  };

  const formatPrice = formatUSD;

  if (purchaseSuccess) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card>
            <CardContent className="p-12 text-center">
              <button 
                onClick={() => navigate('/')}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
              
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold mb-4">{t('buy.success_title')}</h1>
              <p className="text-gray-600 mb-6">
                {t('buy.success_msg')}
              </p>
              
              <Card className="bg-gray-50 mb-6">
                <CardContent className="p-6">
                  <div className="space-y-3 text-left">
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t('buy.order_number')}</span>
                      <span className="font-bold">{orderId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t('buy.total_paid')}</span>
                      <span className="font-bold">{formatPrice(totalPrice)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-blue-50 p-4 rounded-lg mb-6 text-sm text-left">
                <p className="font-semibold mb-2">{t('buy.next_steps')}</p>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  <li>{t('buy.step_email').replace('{email}', formData.email)}</li>
                  <li>{t('buy.step_verify')}</li>
                  <li>{t('buy.step_install')}</li>
                  <li>{t('buy.step_access')}</li>
                </ul>
              </div>

              <Button className="w-full" onClick={() => navigate('/')}>
                {t('buy.back_home')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <Card className="shadow-2xl">
          <CardContent className="p-6 md:p-12">
            <button 
              onClick={() => navigate('/')}
              className="flex items-center text-gray-600 hover:text-gray-900 transition mb-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver a la tienda
            </button>

            <div className="text-center mb-10">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-gray-900">
                Comprá tu tienda online
              </h1>
              <p className="text-lg text-gray-600 mb-6 max-w-xl mx-auto">
                Agregá tu logo y marca y empezá a vender con tecnología propia.
              </p>

              <div className="flex items-baseline justify-center gap-2 mb-2">
                <p className="text-4xl sm:text-5xl font-extrabold text-[#00C923] tabular-nums">
                  {formatUSD(storePriceUSD)}
                </p>
              </div>
              <p className="text-gray-600 text-sm sm:text-base font-medium">
                {isApp
                  ? 'Tienda personalizada completa con todo incluido · Pago único'
                  : 'Pago único por toda la tienda personalizada completa · Todo incluido, sin mensualidades'}
              </p>
            </div>

            {/* What's Included - Enhanced */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-center">¿Qué incluye?</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-2 border-blue-100">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="bg-blue-100 p-3 rounded-full flex-shrink-0">
                        <ShoppingBag className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">Tienda E-commerce Completa</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          Plataforma profesional lista para usar con diseño moderno y responsive que se adapta 
                          perfectamente a cualquier dispositivo. Incluye catálogo de productos, carrito de compras, 
                          sistema de checkout y gestión de pedidos. Simplemente agregá tu logo, nombre de marca y 
                          productos para empezar a vender inmediatamente.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-blue-100">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="bg-blue-100 p-3 rounded-full flex-shrink-0">
                        <Code className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">Código Fuente Completo</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          Recibís acceso total al código fuente desarrollado en React y TypeScript. Podés 
                          personalizarlo, modificarlo y adaptarlo a tus necesidades específicas sin limitaciones. 
                          Es 100% tuyo, sin restricciones de licencia. Ideal si querés agregar funcionalidades 
                          personalizadas o cambiar completamente el diseño.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-blue-100">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="bg-blue-100 p-3 rounded-full flex-shrink-0">
                        <Zap className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">Instalación y Configuración</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          Nuestro equipo técnico se encarga de instalar tu tienda en un servidor, configurar 
                          todos los aspectos técnicos y dejarlo 100% funcional. No necesitás conocimientos de 
                          programación. Te entregamos tu tienda lista para empezar a cargar productos y vender.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-blue-100">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="bg-blue-100 p-3 rounded-full flex-shrink-0">
                        <Globe className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">Dominio Propio de por Vida</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          Incluye tu dominio web personalizado (ej: tutienda.com) sin costo adicional ni renovaciones 
                          anuales. Es tuyo de por vida. Tu marca tendrá presencia profesional en internet con un 
                          dominio único que fortalece tu imagen comercial.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-green-100">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="bg-green-100 p-3 rounded-full flex-shrink-0">
                        <TrendingUp className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">Ventas Internacionales con Woz Payments</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          <strong className="text-green-600">¡SÍ PODÉS VENDER INTERNACIONALMENTE!</strong> Con Woz Payments 
                          integrado, tu tienda acepta pagos de clientes de todo el mundo. Recibí pagos con tarjetas 
                          internacionales, transferencias bancarias y múltiples métodos de pago. Expandí tu mercado 
                          más allá de las fronteras sin complicaciones ni trámites adicionales.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-green-100">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="bg-green-100 p-3 rounded-full flex-shrink-0">
                        <Package className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">Productos Físicos y Digitales</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          Vendé cualquier tipo de producto: desde ropa, electrónica y electrodomésticos hasta 
                          ebooks, cursos online, software, música, plantillas y servicios digitales. La plataforma 
                          está preparada para manejar inventario físico con envíos y también productos digitales 
                          con entrega instantánea.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Benefits */}
            <div className="mb-12 bg-gradient-to-r from-blue-50 to-purple-50 p-8 rounded-2xl">
              <h2 className="text-2xl font-bold mb-6 text-center">Beneficios Únicos</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 bg-white p-4 rounded-lg">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-sm">Comisiones al 0% en tus ventas</span>
                </div>
                <div className="flex items-center gap-3 bg-white p-4 rounded-lg">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-sm">Sin costos mensuales ni ocultos</span>
                </div>
                <div className="flex items-center gap-3 bg-white p-4 rounded-lg">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-sm">Integración con Woz Dropshipping</span>
                </div>
                <div className="flex items-center gap-3 bg-white p-4 rounded-lg">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-sm">Actualizaciones incluidas</span>
                </div>
                <div className="flex items-center gap-3 bg-white p-4 rounded-lg">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-sm">Soporte técnico inicial</span>
                </div>
                <div className="flex items-center gap-3 bg-white p-4 rounded-lg">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-sm">Es tuyo para siempre</span>
                </div>
              </div>
            </div>

            {/* Purchase Form */}
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  {/* Contact Information */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Información de Contacto</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="fullName">Nombre Completo *</Label>
                        <Input
                          id="fullName"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          placeholder="Juan Pérez"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="email">Email *</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="juan@example.com"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="phone">Teléfono *</Label>
                          <Input
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="0981 123 456"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="businessName">Nombre del negocio (opcional)</Label>
                        <Input
                          id="businessName"
                          name="businessName"
                          value={formData.businessName}
                          onChange={handleInputChange}
                          placeholder="Mi tienda online"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Payment Methods */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Método de pago</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedPayment('woz')}
                          className={`p-4 rounded-lg border-2 transition ${
                            selectedPayment === 'woz'
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <CreditCard className={`w-6 h-6 mx-auto mb-2 ${
                            selectedPayment === 'woz' ? 'text-blue-600' : 'text-gray-600'
                          }`} />
                          <div className="font-semibold">Woz Payments</div>
                          <div className="text-xs text-gray-600">+4% comisión</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedPayment('transfer')}
                          className={`p-4 rounded-lg border-2 transition ${
                            selectedPayment === 'transfer'
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <Building2 className={`w-6 h-6 mx-auto mb-2 ${
                            selectedPayment === 'transfer' ? 'text-blue-600' : 'text-gray-600'
                          }`} />
                          <div className="font-semibold">Transferencia</div>
                          <div className="text-xs text-green-600">0% comisión</div>
                        </button>
                      </div>

                      {/* Woz Payments Form */}
                      {selectedPayment === 'woz' && (
                        <div className="space-y-4 pt-4 border-t">
                          <div className="bg-blue-50 p-4 rounded-lg">
                            <p className="text-sm text-gray-700">
                              <strong>Pago único</strong> - Solo 4% de comisión
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Transfer Form */}
                      {selectedPayment === 'transfer' && (
                        <div className="space-y-4 pt-4 border-t">
                          <div>
                            <Label>Seleccioná tu banco</Label>
                            <RadioGroup value={selectedBank} onValueChange={setSelectedBank} className="mt-2">
                              <div className="flex items-center space-x-2 p-3 border rounded-lg">
                                <RadioGroupItem value="sudameris" id="sudameris" />
                                <Label htmlFor="sudameris" className="flex-1 cursor-pointer">Sudameris Bank</Label>
                              </div>
                              <div className="flex items-center space-x-2 p-3 border rounded-lg">
                                <RadioGroupItem value="ueno" id="ueno" />
                                <Label htmlFor="ueno" className="flex-1 cursor-pointer">Ueno Bank</Label>
                              </div>
                              <div className="flex items-center space-x-2 p-3 border rounded-lg">
                                <RadioGroupItem value="basa" id="basa" />
                                <Label htmlFor="basa" className="flex-1 cursor-pointer">Banco Basa</Label>
                              </div>
                              <div className="flex items-center space-x-2 p-3 border rounded-lg">
                                <RadioGroupItem value="continental" id="continental" />
                                <Label htmlFor="continental" className="flex-1 cursor-pointer">Banco Continental</Label>
                              </div>
                            </RadioGroup>
                          </div>

                          <div className="bg-blue-50 p-4 rounded-lg">
                            <div className="font-semibold mb-2">Datos para la transferencia:</div>
                            {selectedBank === 'sudameris' && (
                              <>
                                <div className="text-sm mb-1"><strong>Alias:</strong> {bankData.sudameris.alias}</div>
                                <div className="text-sm"><strong>Titular:</strong> {bankData.sudameris.titular}</div>
                              </>
                            )}
                            {selectedBank === 'ueno' && (
                              <>
                                <div className="text-sm mb-1"><strong>Alias:</strong> {bankData.ueno.alias}</div>
                                <div className="text-sm"><strong>Titular:</strong> {bankData.ueno.titular}</div>
                              </>
                            )}
                            {selectedBank === 'basa' && (
                              <>
                                <div className="text-sm mb-1"><strong>Caja de Ahorro N°:</strong> {bankData.basa.account}</div>
                                <div className="text-sm mb-1"><strong>Cédula:</strong> {bankData.basa.cedula}</div>
                                <div className="text-sm"><strong>Titular:</strong> {bankData.basa.titular}</div>
                              </>
                            )}
                            {selectedBank === 'continental' && (
                              <>
                                <div className="text-sm mb-1"><strong>Caja de Ahorro N°:</strong> {bankData.continental.account}</div>
                                <div className="text-sm mb-1"><strong>Cédula:</strong> {bankData.continental.cedula}</div>
                                <div className="text-sm"><strong>Titular:</strong> {bankData.continental.titular}</div>
                              </>
                            )}
                          </div>

                          <div>
                            <Label htmlFor="transferProof">Comprobante de Pago *</Label>
                            <div className="mt-2">
                              <label className="flex items-center justify-center w-full p-4 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50">
                                <div className="text-center">
                                  <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                  <span className="text-sm text-gray-600">
                                    {uploadedFile || 'Clic para cargar comprobante'}
                                  </span>
                                </div>
                                <input
                                  id="transferProof"
                                  type="file"
                                  className="hidden"
                                  accept="image/*,.pdf"
                                  onChange={handleFileUpload}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Summary */}
                <div className="lg:col-span-1">
                  <Card className="sticky top-8">
                    <CardHeader>
                      <CardTitle>Resumen de compra</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">
                            Tienda personalizada completa
                          </span>
                          <span className="font-semibold tabular-nums">
                            {formatUSD(storePriceUSD)}
                          </span>
                        </div>
                        {selectedPayment === 'woz' && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Comisión Woz (4%)</span>
                            <span className="tabular-nums">{formatUSD(wozCommission)}</span>
                          </div>
                        )}
                        <div className="border-t pt-2 flex justify-between text-lg font-bold">
                          <span>Total</span>
                          <span className="text-[#00C923] tabular-nums">
                            {formatUSD(totalPrice)}
                          </span>
                        </div>
                      </div>

                      <Button 
                        type="submit"
                        className="w-full" 
                        size="lg"
                        disabled={processing}
                      >
                        {processing ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Procesando...
                          </>
                        ) : (
                          <>
                            Confirmar compra
                          </>
                        )}
                      </Button>

                      <p className="text-xs text-center text-gray-500">
                        Al confirmar aceptás nuestros términos y condiciones
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BuyStore;
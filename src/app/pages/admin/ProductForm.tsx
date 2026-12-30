import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useProducts } from '@/app/context/ProductContext';
import { useCountry } from '@/app/context/CountryContext';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Switch } from '@/app/components/ui/switch';
import { ProductVideo } from '@/app/context/CartContext';
import { VideoThumbnailPicker } from '@/app/components/VideoThumbnailPicker';
import { Package, Save, Upload, Plus, AlertCircle, ArrowLeft, Tag, Image as ImageIcon, Truck, CreditCard, ChevronRight, ChevronLeft, Check, Video } from 'lucide-react';
import { toast } from 'sonner';
import { publicAsset } from '@/app/utils/publicAsset';

const ProductForm = () => {
  const { user, isAdmin } = useAuth();
  const { products, addProduct, updateProduct } = useProducts();
  const { t } = useCountry();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Electrónica',
    newCategory: '',
    description: '',
    stock: '',
    image: '',
    type: 'Físico' as 'Físico' | 'Digital',
    currency: 'PYG' as 'PYG' | 'USD',
    // Envíos
    shippingUber: false,
    shippingBolt: false,
    shippingMuv: false,
    shippingOwn: false,
    shippingOwnPrice: '',
    // Impuestos
    ivaEnabled: true,
    // Métodos de pago
    paymentWozPay: true,
    paymentTransfer: true,
    paymentBinance: false,
    paymentPix: false,
    paymentGirosTigo: false,
    paymentPersonalPay: false,
    paymentCOD: false,
  });

  const [showNewCategory, setShowNewCategory] = useState(false);
  const [productVideos, setProductVideos] = useState<ProductVideo[]>([]);
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoDuration, setNewVideoDuration] = useState('0:45');
  const [lastAddedVideoId, setLastAddedVideoId] = useState<string | null>(null);
  const [categories, setCategories] = useState([
    'Electrónica',
    'Calzados',
    'Celulares y iPhone',
    'Cases y accesorios',
    'Lentes',
    'Ropa',
    'Electrodomésticos',
    'Construcción',
    'Hogar',
    'Iluminación',
    'Bazar',
    'Accesorios',
    'Digital',
  ]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
    }
  }, [isAdmin, navigate]);

  useEffect(() => {
    if (isEditing && id) {
      const product = products.find(p => p.id === parseInt(id));
      if (product) {
        setFormData({
          name: product.name,
          price: product.price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'),
          category: product.category,
          newCategory: '',
          description: product.description,
          stock: product.stock.toString(),
          image: product.image,
          type: 'Físico',
          currency: 'PYG',
          shippingUber: false,
          shippingBolt: false,
          shippingMuv: false,
          shippingOwn: false,
          shippingOwnPrice: '',
          ivaEnabled: true,
          paymentWozPay: true,
          paymentTransfer: true,
          paymentBinance: false,
          paymentPix: false,
          paymentGirosTigo: false,
          paymentPersonalPay: false,
          paymentCOD: false,
        });
        setProductVideos(product.videos || []);
      }
    }
  }, [isEditing, id, products]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const formatPriceInput = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPriceInput(e.target.value);
    setFormData(prev => ({ ...prev, price: formatted }));
  };

  const handleAddCategory = () => {
    if (formData.newCategory.trim() && !categories.includes(formData.newCategory.trim())) {
      const newCat = formData.newCategory.trim();
      setCategories(prev => [...prev, newCat]);
      setFormData(prev => ({ ...prev, category: newCat, newCategory: '' }));
      setShowNewCategory(false);
      toast.success('Categoría creada correctamente');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      toast.error('Selecciona un archivo de video válido (MP4, WebM o MOV)');
      return;
    }
    const url = URL.createObjectURL(file);
    const title = newVideoTitle.trim() || file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.src = url;
    tempVideo.onloadedmetadata = () => {
      const secs = Math.max(1, Math.floor(tempVideo.duration || 30));
      const formatted = `${Math.floor(secs / 60)}:${(secs % 60).toString().padStart(2, '0')}`;
      const vw = tempVideo.videoWidth;
      const vh = tempVideo.videoHeight;
      const ratio = vw && vh ? vw / vh : 9 / 16;
      const newId = `vid-${Date.now()}`;
      setProductVideos(prev => [
        ...prev,
        {
          id: newId,
          title,
          creatorName: user?.username || 'Vendedor verificado',
          creatorRole: 'Video del vendedor',
          thumbnail: formData.image || '',
          thumbnailSource: 'default',
          videoUrl: url,
          duration: formatted,
        },
      ]);
      setLastAddedVideoId(newId);
      setNewVideoTitle('');
      if (vw && vw < 720) {
        toast.warning(`Video agregado (${vw}×${vh}). Se recomienda mínimo 720px de ancho (ideal 1080×1920).`);
      } else {
        const formatLabel = ratio > 1.15 ? '1.91:1' : '9:16';
        toast.success(`Video ${vw && vh ? `${vw}×${vh} (${formatLabel}) ` : ''}agregado. Ahora puedes elegir su miniatura.`);
      }
    };
  };

  const handleAddVideoUrl = () => {
    if (!newVideoUrl.trim()) {
      toast.error('Ingresa el enlace del video (YouTube o MP4)');
      return;
    }
    const newId = `vid-${Date.now()}`;
    setProductVideos(prev => [
      ...prev,
      {
        id: newId,
        title: newVideoTitle.trim() || `Demostración de ${formData.name || 'producto'}`,
        creatorName: user?.username || 'Vendedor verificado',
        creatorRole: 'Video del vendedor',
        thumbnail: formData.image || '',
        thumbnailSource: 'default',
        videoUrl: newVideoUrl.trim(),
        duration: newVideoDuration || '0:45',
      },
    ]);
    setLastAddedVideoId(newId);
    setNewVideoTitle('');
    setNewVideoUrl('');
    toast.success('Video agregado. Ahora puedes elegir su miniatura.');
  };

  const handleUpdateVideo = (vidId: string, updates: Partial<ProductVideo>) => {
    setProductVideos((prev) =>
      prev.map((item) => (item.id === vidId ? { ...item, ...updates } : item))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.price || !formData.description || !formData.image) {
      toast.error('Por favor completa todos los campos obligatorios');
      return;
    }

    const priceValue = parseFloat(formData.price.replace(/\./g, ''));

    // Determinamos shippingMethod a partir de los booleanos
    let selectedShippings: string[] = [];
    if (formData.shippingUber) selectedShippings.push('Uber');
    if (formData.shippingBolt) selectedShippings.push('Bolt');
    if (formData.shippingMuv) selectedShippings.push('Muv');
    if (formData.shippingOwn) selectedShippings.push('Envío Propio');

    let shippingMethod = selectedShippings.length > 0 
      ? selectedShippings.join(', ')
      : 'No especificado';

    // Formatear si son varios (poner Uber y otros, al tocar se despliegan en el detail)
    // El frontend ProductDetail manejará si es muy largo, pero por defecto lo guardamos con comas.
    // Opcionalmente podemos usar un formato específico, pero un string separado por comas es estándar.

    const productData = {
      name: formData.name,
      price: calculateTotal(),
      category: formData.category,
      description: formData.description,
      stock: parseInt(formData.stock) || 0,
      image: formData.image,
      vendorName: user?.username || 'Desconocido',
      shippingMethod: shippingMethod,
      videos: productVideos.map(v => ({
        ...v,
        thumbnail: v.thumbnail || formData.image,
      })),
    };

    if (isEditing && id) {
      updateProduct(parseInt(id), productData);
      toast.success('Producto actualizado correctamente');
    } else {
      addProduct(productData);
      toast.success('Producto creado correctamente');
    }

    navigate('/admin/products');
  };

  const calculateIVA = () => {
    if (!formData.ivaEnabled || !formData.price) return 0;
    const priceValue = parseFloat(formData.price.replace(/\./g, ''));
    return Math.round(priceValue * 0.1);
  };

  const calculateTotal = () => {
    const priceValue = parseFloat(formData.price.replace(/\./g, '')) || 0;
    return priceValue + calculateIVA();
  };


  const stepperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll window to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Scroll stepper horizontally to center active step
    if (stepperRef.current) {
      const activeEl = stepperRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [step]);

  const renderStepper = () => {
    const steps = [
      { id: 1, label: 'Sobre el producto', icon: Package },
      { id: 2, label: 'Precio', icon: Tag },
      { id: 3, label: 'Imagen y videos', icon: ImageIcon },
      { id: 4, label: 'Envíos', icon: Truck },
      { id: 5, label: 'Pagos', icon: CreditCard },
    ];
    return (
      <div className="mb-16 -mx-4 px-4 overflow-x-auto" ref={stepperRef} style={{ scrollbarWidth: 'none' }}>
        <div className="flex items-center w-max min-w-full px-2 sm:px-6 py-2">
          {steps.map((s, index) => {
            const Icon = s.icon;
            const isActive = step === s.id;
            const isPast = step > s.id;
            return (
              <div key={s.id} className="flex items-center" data-active={isActive}>
                <div className="flex flex-col items-center relative shrink-0">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 z-10 ${
                    isActive ? 'bg-blue-600 text-white shadow-md ring-4 ring-blue-50' : 
                    isPast ? 'bg-blue-600 text-white' : 'bg-gray-50 border-2 border-gray-200 text-gray-400'
                  }`}>
                    {isPast ? <Check className="w-6 h-6" strokeWidth={3} /> : <Icon className="w-6 h-6" />}
                  </div>
                  <span className={`absolute top-[65px] text-[13px] md:text-[14px] font-bold whitespace-nowrap transition-colors ${
                    isActive ? 'text-blue-700' : 
                    isPast ? 'text-gray-700' : 'text-gray-400'
                  }`}>
                    {s.label}
                  </span>
                </div>
                
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className={`w-24 sm:w-32 md:w-48 h-[2px] mx-1 transition-colors duration-300 shrink-0 ${
                    isPast ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };


  const ValidatedField = ({ children, isValid }: { children: React.ReactNode, isValid: boolean }) => (
    <div className="relative">
      {children}
      {isValid && (
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none z-10">
          <div className="bg-green-100 rounded-full p-0.5">
            <Check className="w-4 h-4 text-green-600" strokeWidth={3} />
          </div>
        </div>
      )}
    </div>
  );


  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">1. Sobre el producto</h2>
              <p className="text-sm text-gray-500 mt-1">Información básica y clasificación de lo que vas a vender.</p>
            </div>
            
            <div>
              <label className="block text-[15px] font-semibold mb-1 text-gray-800">
                Vendido por
              </label>
              <p className="text-sm text-gray-500 mb-3">Este es el nombre registrado que se exportará públicamente.</p>
              <ValidatedField isValid={true}>
                <Input
                  type="text"
                  value={user?.username || 'Admin'}
                  disabled
                  className="bg-gray-50 text-gray-500 h-12 text-[15px]"
                />
              </ValidatedField>
            </div>

            <div>
              <label className="block text-[15px] font-semibold mb-1 text-gray-800">
                Nombre del Producto *
              </label>
              <p className="text-sm text-gray-500 mb-3">El título principal que verán tus clientes.</p>
              <ValidatedField isValid={formData.name.trim().length > 0}>
                <Input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ej: Auriculares Bluetooth"
                  required
                  className="h-12 text-[15px]"
                />
              </ValidatedField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[15px] font-semibold mb-1 text-gray-800">
                  Tipo de Producto *
                </label>
                <p className="text-sm text-gray-500 mb-3">Clasificación de formato.</p>
                <ValidatedField isValid={!!formData.type}>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full px-3 h-12 border rounded-md text-[15px] focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white"
                  >
                    <option value="Físico">Físico</option>
                    <option value="Digital">Digital</option>
                  </select>
                </ValidatedField>
              </div>

              <div>
                <label className="block text-[15px] font-semibold mb-1 text-gray-800">
                  Categoría *
                </label>
                <p className="text-sm text-gray-500 mb-3">Agrupa tu producto.</p>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <ValidatedField isValid={!!formData.category}>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full px-3 h-12 border rounded-md text-[15px] focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white"
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </ValidatedField>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-12 w-12 shrink-0"
                    onClick={() => setShowNewCategory(!showNewCategory)}
                  >
                    <Plus className="w-5 h-5" />
                  </Button>
                </div>
                {showNewCategory && (
                  <div className="mt-3 flex gap-2 animate-in fade-in">
                    <div className="flex-1">
                      <ValidatedField isValid={formData.newCategory.trim().length > 0}>
                        <Input
                          type="text"
                          name="newCategory"
                          value={formData.newCategory}
                          onChange={handleChange}
                          placeholder="Nueva categoría"
                          className="w-full h-12"
                        />
                      </ValidatedField>
                    </div>
                    <Button
                      type="button"
                      className="bg-green-600 hover:bg-green-700 h-12 px-6"
                      onClick={handleAddCategory}
                    >
                      Agregar
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[15px] font-semibold mb-1 text-gray-800">
                Descripción Detallada *
              </label>
              <p className="text-sm text-gray-500 mb-3">Describe las características, material y beneficios de tu producto.</p>
              <ValidatedField isValid={formData.description.trim().length > 0}>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Escribe aquí los detalles..."
                  rows={6}
                  className="w-full px-4 py-3 border rounded-md text-[15px] focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </ValidatedField>
            </div>

            <div>
              <label className="block text-[15px] font-semibold mb-1 text-gray-800">
                Stock Disponible *
              </label>
              <p className="text-sm text-gray-500 mb-3">Cantidad de unidades listas para vender.</p>
              <div className="md:w-1/3">
                <ValidatedField isValid={formData.stock.toString().trim().length > 0}>
                  <Input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="Ej: 50"
                    required
                    className="h-12 text-[15px]"
                  />
                </ValidatedField>
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">2. Precio del producto</h2>
              <p className="text-sm text-gray-500 mt-1">Configura el valor y los impuestos aplicables de este artículo.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-[15px] font-semibold mb-1 text-gray-800">
                  Moneda *
                </label>
                <p className="text-sm text-gray-500 mb-3">Divisa de cobro.</p>
                <ValidatedField isValid={!!formData.currency}>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-3 h-12 border rounded-md text-[15px] focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white"
                  >
                    <option value="PYG">Guaraníes (Gs)</option>
                    <option value="USD">Dólares (USD)</option>
                  </select>
                </ValidatedField>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[15px] font-semibold mb-1 text-gray-800">
                  Precio Base *
                </label>
                <p className="text-sm text-gray-500 mb-3">Valor de venta al público sin impuestos.</p>
                <ValidatedField isValid={formData.price.toString().trim().length > 0}>
                  <Input
                    type="text"
                    name="price"
                    value={formData.price}
                    onChange={handlePriceChange}
                    placeholder="150.000"
                    required
                    className="h-12 text-[15px] font-semibold"
                  />
                </ValidatedField>
                {formData.price && (
                  <p className="text-sm text-gray-500 mt-2">
                    Valor ingresado: <span className="font-semibold text-gray-700">Gs {formData.price}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="pt-4">
              <label className="block text-[15px] font-semibold mb-1 text-gray-800">
                Impuestos (IVA)
              </label>
              <p className="text-sm text-gray-500 mb-4">Aplica el IVA sobre el precio base si corresponde.</p>
              
              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl bg-gray-50">
                <div className="flex-1">
                  <span className="font-semibold text-[15px]">Aplicar IVA 10%</span>
                  <p className="text-sm text-gray-500 mt-0.5">Se suma automáticamente al total del cliente.</p>
                </div>
                <Switch
                  checked={formData.ivaEnabled}
                  onCheckedChange={(checked) => handleSwitchChange('ivaEnabled', checked)}
                />
              </div>
              
              {formData.ivaEnabled && formData.price && (
                <div className="bg-blue-50/50 border border-blue-100 p-5 rounded-xl mt-4 space-y-2">
                  <div className="flex justify-between text-[15px]">
                    <span className="text-gray-600">Precio base:</span>
                    <span className="font-medium text-gray-900">Gs {formData.price}</span>
                  </div>
                  <div className="flex justify-between text-[15px]">
                    <span className="text-gray-600">IVA (10%):</span>
                    <span className="font-medium text-gray-900">Gs {calculateIVA().toLocaleString('es-PY')}</span>
                  </div>
                  <div className="pt-2 mt-2 border-t border-blue-200/50 flex justify-between">
                    <span className="font-bold text-gray-900">Total a cobrar:</span>
                    <span className="font-bold text-blue-700 text-lg">Gs {calculateTotal().toLocaleString('es-PY')}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">3. Imagen del producto</h2>
              <p className="text-sm text-gray-500 mt-1">Sube una foto clara y atractiva que destaque tu artículo.</p>
            </div>

            <div>
              <label className="block text-[15px] font-semibold mb-1 text-gray-800">
                Archivo de imagen *
              </label>
              <p className="text-sm text-gray-500 mb-4">Puedes colocar una URL directa o cargar el archivo desde tu dispositivo.</p>
              
              <div className="space-y-4">
                <ValidatedField isValid={formData.image.trim().length > 0}>
                  <Input
                    type="text"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="URL de la imagen (ej: https://...)"
                    className="h-12 text-[15px]"
                  />
                </ValidatedField>
                
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer flex-1 md:flex-none">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <div className="flex items-center justify-center gap-2 px-6 h-12 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg transition text-[15px] font-medium text-gray-700">
                      <Upload className="w-5 h-5" />
                      <span>Examinar Galería</span>
                    </div>
                  </label>
                </div>

                {formData.image && (
                  <div className="mt-6 border rounded-xl p-2 bg-gray-50 inline-block relative">
                    <img
                      src={publicAsset(formData.image)}
                      alt="Preview"
                      className="w-48 h-48 object-contain rounded-lg bg-white"
                    />
                    <div className="absolute top-4 right-4 bg-green-100 rounded-full p-1 shadow-sm">
                      <Check className="w-5 h-5 text-green-600" strokeWidth={3} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Product Videos Upload Block */}
            <div className="pt-6 border-t border-gray-200 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Video className="w-5 h-5 text-[#009400]" />
                  <span>Videos demostrativos del producto (opcional)</span>
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Muestra cómo funciona tu producto en la sección de videos para aumentar la conversión.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input
                  type="text"
                  value={newVideoTitle}
                  onChange={(e) => setNewVideoTitle(e.target.value)}
                  placeholder="Título del video (ej: Prueba real de funciones)"
                  className="h-11"
                />
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    placeholder="URL de YouTube o MP4 directo"
                    className="h-11 flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddVideoUrl}
                    className="h-11 px-4 shrink-0 font-semibold"
                  >
                    Agregar
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="cursor-pointer inline-block">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoFileUpload}
                    className="hidden"
                  />
                  <div className="inline-flex items-center gap-2 px-5 h-11 bg-green-50 hover:bg-green-100 border border-green-300 text-[#007d00] rounded-lg transition text-sm font-semibold">
                    <Upload className="w-4 h-4" />
                    <span>Subir video desde dispositivo (MP4, MOV, WebM)</span>
                  </div>
                </label>
                <p className="text-xs text-gray-500">
                  Ideal: 1080×1920 (relación 9:16). Admite 9:16 y 1.91:1 · Mínimo recomendado: 720px de ancho.
                </p>
              </div>

              <VideoThumbnailPicker
                videos={productVideos}
                fallbackImage={formData.image}
                autoExpandId={lastAddedVideoId}
                onUpdateVideo={handleUpdateVideo}
                onRemoveVideo={(vidId) =>
                  setProductVideos((prev) => prev.filter((item) => item.id !== vidId))
                }
              />
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">4. Envíos del producto</h2>
              <p className="text-sm text-gray-500 mt-1">Define los métodos y operadores de entrega disponibles para el comprador.</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 border border-gray-200 hover:border-blue-300 transition-colors rounded-xl bg-white">
                <div>
                  <span className="font-semibold text-[15px] text-gray-800">Uber Envios</span>
                  <p className="text-sm text-gray-500 mt-0.5">Entrega rápida en vehículos</p>
                </div>
                <Switch
                  checked={formData.shippingUber}
                  onCheckedChange={(checked) => handleSwitchChange('shippingUber', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 border border-gray-200 hover:border-blue-300 transition-colors rounded-xl bg-white">
                <div>
                  <span className="font-semibold text-[15px] text-gray-800">Bolt Moto/Auto</span>
                  <p className="text-sm text-gray-500 mt-0.5">Operador de transporte local</p>
                </div>
                <Switch
                  checked={formData.shippingBolt}
                  onCheckedChange={(checked) => handleSwitchChange('shippingBolt', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 border border-gray-200 hover:border-blue-300 transition-colors rounded-xl bg-white">
                <div>
                  <span className="font-semibold text-[15px] text-gray-800">MUV Envíos</span>
                  <p className="text-sm text-gray-500 mt-0.5">Operador nacional paraguayo</p>
                </div>
                <Switch
                  checked={formData.shippingMuv}
                  onCheckedChange={(checked) => handleSwitchChange('shippingMuv', checked)}
                />
              </div>

              <div className="border border-gray-200 hover:border-blue-300 transition-colors rounded-xl bg-white p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="font-semibold text-[15px] text-gray-800">Envío Propio</span>
                    <p className="text-sm text-gray-500 mt-0.5">Tu propia flota de entregas</p>
                  </div>
                  <Switch
                    checked={formData.shippingOwn}
                    onCheckedChange={(checked) => handleSwitchChange('shippingOwn', checked)}
                  />
                </div>
                {formData.shippingOwn && (
                  <div className="mt-4 pt-4 border-t border-gray-100 animate-in fade-in">
                    <label className="block text-sm font-semibold mb-2 text-gray-700">Costo o indicaciones</label>
                    <ValidatedField isValid={formData.shippingOwnPrice.trim().length > 0}>
                      <Input
                        type="text"
                        name="shippingOwnPrice"
                        value={formData.shippingOwnPrice}
                        onChange={handleChange}
                        placeholder="Ej: 15.000 Gs por km o Zonas específicas"
                        className="h-11 text-[14px]"
                      />
                    </ValidatedField>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">5. Métodos de pago</h2>
              <p className="text-sm text-gray-500 mt-1">Configura cómo te pagarán tus clientes al adquirir este producto.</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex gap-4 items-start">
              <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-blue-900 mb-1">
                  Integración Woz Payments
                </p>
                <p className="text-sm text-blue-800 leading-relaxed">
                  Activa Woz Payments si deseas cobrar automáticamente y permitir compras internacionales con tarjetas de crédito.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { key: 'paymentWozPay', label: 'Woz Payments', sub: 'Tarjetas, API directa' },
                { key: 'paymentTransfer', label: 'Transferencia Bancaria', sub: 'SIPAP' },
                { key: 'paymentBinance', label: 'Binance Pay', sub: 'Criptomonedas' },
                { key: 'paymentPix', label: 'PIX', sub: 'Pago Brasil' },
                { key: 'paymentGirosTigo', label: 'Giros Tigo', sub: 'Billetera Móvil' },
                { key: 'paymentPersonalPay', label: 'Personal Pay', sub: 'Billetera Móvil' },
                { key: 'paymentCOD', label: 'Contra Entrega', sub: 'Efectivo al recibir' },
              ].map((pm) => (
                <div key={pm.key} className="flex items-center justify-between p-4 border border-gray-200 hover:border-blue-300 transition-colors rounded-xl bg-white">
                  <div>
                    <span className="font-semibold text-[15px] text-gray-800">{pm.label}</span>
                    <p className="text-xs text-gray-500 mt-0.5">{pm.sub}</p>
                  </div>
                  <Switch
                    checked={(formData as any)[pm.key]}
                    onCheckedChange={(checked) => handleSwitchChange(pm.key, checked)}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Header Full Screen */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-4xl">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => navigate('/admin/products')}
              className="hover:bg-gray-100 -ml-2 rounded-full w-10 h-10"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </Button>
            <div className="font-bold text-lg text-gray-900">
              {isEditing ? 'Editar Producto' : 'Crear Producto'}
            </div>
          </div>
          <div className="text-sm font-medium text-gray-500">
            Paso {step} de 5
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {renderStepper()}

        <form onSubmit={step === 5 ? handleSubmit : (e) => { e.preventDefault(); setStep(step + 1); }}>
          <div className="min-h-[400px]">
            {renderStepContent()}
          </div>
          
          <div className="flex justify-between items-center mt-12 pt-6 border-t border-gray-100">
            {step > 1 ? (
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setStep(step - 1)} 
                className="h-12 px-6 rounded-xl font-semibold border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                <ChevronLeft className="w-5 h-5 mr-1" /> Anterior
              </Button>
            ) : <div />}
            
            {step < 5 ? (
              <Button 
                type="submit" 
                className="bg-blue-600 hover:bg-blue-700 text-white h-12 px-8 rounded-xl font-semibold shadow-sm"
              >
                Siguiente <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
            ) : (
              <Button 
                type="submit" 
                className="bg-[#00D100] hover:bg-green-600 text-white h-12 px-8 rounded-xl font-bold shadow-sm"
              >
                <Save className="w-5 h-5 mr-2" />
                {isEditing ? 'Actualizar Producto' : 'Crear Producto'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;

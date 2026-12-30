import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useStore } from '@/app/context/StoreContext';
import { useCountry } from '@/app/context/CountryContext';
import { AdminCountrySelector } from '@/app/components/AdminCountrySelector';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Switch } from '@/app/components/ui/switch';
import { ArrowLeft, Save, Plus, Trash2, Key, User } from 'lucide-react';
import { toast } from 'sonner';

interface BankAccount {
  id: string;
  bankName: string;
  aliasType: 'Cédula de Identidad' | 'RUC' | 'Correo Electrónico' | 'Celular';
  aliasValue: string;
  enabled: boolean;
}

const StoreConfig = () => {
  const { isAdmin } = useAuth();
  const { 
    storeConfig, 
    updateStoreConfig,
    paymentMethods,
    updatePaymentMethods,
    banners,
    updateBanners
  } = useStore();
  const { t } = useCountry();
  const navigate = useNavigate();

  const [config, setConfig] = useState(storeConfig);
  const [payments, setPayments] = useState(
    paymentMethods.filter(p => p.name !== 'Pago Móvil' && p.name !== 'Billetera Electrónica')
  );
  const [bannerList, setBannerList] = useState(banners);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([
    {
      id: '1',
      bankName: '',
      aliasType: 'Cédula de Identidad',
      aliasValue: '',
      enabled: true,
    }
  ]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
    }
  }, [isAdmin, navigate]);

  const handleConfigChange = (field: string, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveConfig = () => {
    updateStoreConfig(config);
    toast.success('Configuración guardada correctamente');
  };

  const handlePaymentToggle = (id: string, checked: boolean) => {
    const updated = payments.map(p => 
      p.id === id ? { ...p, enabled: checked } : p
    );
    setPayments(updated);
  };

  const handlePaymentInfoChange = (id: string, info: string) => {
    const updated = payments.map(p => 
      p.id === id ? { ...p, accountInfo: info } : p
    );
    setPayments(updated);
  };

  const handleSavePayments = () => {
    updatePaymentMethods(payments);
    toast.success('Métodos de pago guardados');
  };

  const handleBankChange = (id: string, field: string, value: any) => {
    setBankAccounts(prev => prev.map(b => 
      b.id === id ? { ...b, [field]: value } : b
    ));
  };

  const handleAddBank = () => {
    const newBank: BankAccount = {
      id: Date.now().toString(),
      bankName: '',
      aliasType: 'Cédula de Identidad',
      aliasValue: '',
      enabled: true,
    };
    setBankAccounts([...bankAccounts, newBank]);
  };

  const handleDeleteBank = (id: string) => {
    if (bankAccounts.length > 1) {
      setBankAccounts(bankAccounts.filter(b => b.id !== id));
    } else {
      toast.error('Debe tener al menos un banco configurado');
    }
  };

  const handleSaveBanks = () => {
    toast.success('Información bancaria guardada');
  };

  const handleBannerChange = (id: string, field: string, value: any) => {
    const updated = bannerList.map(b => 
      b.id === id ? { ...b, [field]: value } : b
    );
    setBannerList(updated);
  };

  const handleAddBanner = () => {
    const newBanner = {
      id: Date.now().toString(),
      title: 'Nuevo Banner',
      subtitle: 'Descripción del banner',
      imageUrl: '',
      link: '/',
      enabled: true,
    };
    setBannerList([...bannerList, newBanner]);
  };

  const handleDeleteBanner = (id: string) => {
    setBannerList(bannerList.filter(b => b.id !== id));
  };

  const handleSaveBanners = () => {
    updateBanners(bannerList);
    toast.success('Banners guardados correctamente');
  };

  const getAliasPlaceholder = (type: string) => {
    switch (type) {
      case 'Cédula de Identidad':
        return 'Ej: 1.234.567';
      case 'RUC':
        return 'Ej: 12345678-9';
      case 'Correo Electrónico':
        return 'Ej: correo@ejemplo.com';
      case 'Celular':
        return 'Ej: 0981 123 456';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/admin/dashboard')}
                className="hover:bg-gray-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">{t('config.title')}</h1>
              </div>
            </div>
            <AdminCountrySelector />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
        {/* Configuración General */}
        <Card>
          <CardHeader>
            <CardTitle>Configuración General</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-4">
                Nombre de la Tienda
              </label>
              <Input
                type="text"
                value={config.storeName}
                onChange={(e) => handleConfigChange('storeName', e.target.value)}
                placeholder="Woz Marketplace"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-4">
                Subtítulo
              </label>
              <Input
                type="text"
                value={config.storeSubtitle}
                onChange={(e) => handleConfigChange('storeSubtitle', e.target.value)}
                placeholder="Tu tienda de confianza"
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="text-sm font-medium">Mostrar subtítulo en la tienda</span>
              <Switch
                checked={config.showSubtitle}
                onCheckedChange={(checked) => handleConfigChange('showSubtitle', checked)}
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="text-sm font-medium">Mostrar cronómetro de ofertas</span>
              <Switch
                checked={config.showTimer}
                onCheckedChange={(checked) => handleConfigChange('showTimer', checked)}
              />
            </div>

            <Button onClick={handleSaveConfig} className="bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 mr-2" />
              Guardar Configuración
            </Button>
          </CardContent>
        </Card>

        {/* Banners */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Banners Promocionales</CardTitle>
              <Button onClick={handleAddBanner} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Agregar Banner
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {bannerList.map((banner) => (
              <div key={banner.id} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center justify-between flex-1 mr-3">
                    <span className="text-sm font-medium">Banner activo</span>
                    <Switch
                      checked={banner.enabled}
                      onCheckedChange={(checked) => handleBannerChange(banner.id, 'enabled', checked)}
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteBanner(banner.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    placeholder="Título"
                    value={banner.title}
                    onChange={(e) => handleBannerChange(banner.id, 'title', e.target.value)}
                  />
                  <Input
                    placeholder="Subtítulo"
                    value={banner.subtitle}
                    onChange={(e) => handleBannerChange(banner.id, 'subtitle', e.target.value)}
                  />
                  <Input
                    placeholder="URL de imagen"
                    value={banner.imageUrl}
                    onChange={(e) => handleBannerChange(banner.id, 'imageUrl', e.target.value)}
                  />
                  <Input
                    placeholder="Enlace"
                    value={banner.link}
                    onChange={(e) => handleBannerChange(banner.id, 'link', e.target.value)}
                  />
                </div>
              </div>
            ))}

            <Button onClick={handleSaveBanners} className="bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 mr-2" />
              Guardar Banners
            </Button>
          </CardContent>
        </Card>

        {/* Métodos de Pago */}
        <Card>
          <CardHeader>
            <CardTitle>Métodos de Pago</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {payments.map((payment) => (
              <div key={payment.id} className="space-y-2">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="font-medium">{payment.name}</span>
                  <Switch
                    checked={payment.enabled}
                    onCheckedChange={(checked) => handlePaymentToggle(payment.id, checked)}
                  />
                </div>
                {payment.enabled && (payment.name.includes('Giro') || payment.name.includes('Personal')) && (
                  <Input
                    placeholder="Número de cuenta"
                    value={payment.accountInfo || ''}
                    onChange={(e) => handlePaymentInfoChange(payment.id, e.target.value)}
                    className="ml-4"
                  />
                )}
              </div>
            ))}
            <Button onClick={handleSavePayments} className="bg-blue-600 hover:bg-blue-700 mt-4">
              <Save className="w-4 h-4 mr-2" />
              Guardar
            </Button>
          </CardContent>
        </Card>

        {/* Transferencias Bancarias */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Datos de Transferencia</CardTitle>
              <Button onClick={handleAddBank} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Agregar Banco
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {bankAccounts.map((bank, index) => (
              <div key={bank.id} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Banco #{index + 1}</span>
                  {bankAccounts.length > 1 && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteBank(bank.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                <div className="space-y-3">
                  <Input
                    placeholder="Nombre del banco"
                    value={bank.bankName}
                    onChange={(e) => handleBankChange(bank.id, 'bankName', e.target.value)}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-4">
                        Tipo de Alias
                      </label>
                      <select
                        value={bank.aliasType}
                        onChange={(e) => handleBankChange(bank.id, 'aliasType', e.target.value)}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="Cédula de Identidad">Cédula de Identidad</option>
                        <option value="RUC">RUC</option>
                        <option value="Correo Electrónico">Correo Electrónico</option>
                        <option value="Celular">Celular</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-4">
                        Alias
                      </label>
                      <Input
                        placeholder={getAliasPlaceholder(bank.aliasType)}
                        value={bank.aliasValue}
                        onChange={(e) => handleBankChange(bank.id, 'aliasValue', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                    <span className="text-sm font-medium">Banco activo</span>
                    <Switch
                      checked={bank.enabled}
                      onCheckedChange={(checked) => handleBankChange(bank.id, 'enabled', checked)}
                    />
                  </div>
                </div>
              </div>
            ))}

            <Button onClick={handleSaveBanks} className="bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 mr-2" />
              Guardar
            </Button>
          </CardContent>
        </Card>

        {/* Cambiar Contraseña y Usuario */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="w-5 h-5" />
              Seguridad - Cambiar Contraseña y Usuario
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 mb-4">
              <p className="text-sm font-semibold text-yellow-800 mb-2">
                🔒 Función bloqueada
              </p>
              <p className="text-sm text-yellow-800">
                Para cambiar el usuario y contraseña, primero debe confirmar el pago de la tienda. Esta función estará disponible después de realizar el pago de <strong>499 USD</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-50 pointer-events-none">
              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Nuevo Usuario
                </label>
                <Input
                  type="text"
                  placeholder="Ingrese nuevo usuario"
                  defaultValue="Admin"
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <Key className="w-4 h-4" />
                  Nueva Contraseña
                </label>
                <Input
                  type="password"
                  placeholder="Ingrese nueva contraseña"
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Confirmar Contraseña
                </label>
                <Input
                  type="password"
                  placeholder="Confirme la nueva contraseña"
                  disabled
                />
              </div>
            </div>

            <Button 
              disabled
              className="bg-gray-400 cursor-not-allowed"
            >
              <Key className="w-4 h-4 mr-2" />
              Actualizar Credenciales (Bloqueado)
            </Button>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
              <p className="text-sm text-green-800">
                💡 <strong>¿Cómo desbloquear?</strong> Complete el pago de la tienda para activar esta función. Contacte al botón de WhatsApp para más información.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StoreConfig;
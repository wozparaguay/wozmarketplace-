import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { safeGetJSON, safeSetJSON } from '@/app/utils/safeStorage';

export interface StoreConfig {
  storeName: string;
  storeSubtitle: string;
  showSubtitle: boolean;
  showTimer: boolean;
  timerEndTime: string;
  primaryColor: string;
  secondaryColor: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  enabled: boolean;
  accountInfo?: string;
}

export interface BankTransfer {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  enabled: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  link: string;
  enabled: boolean;
  gradient?: string;
  cta?: string;
}

export interface FooterConfig {
  aboutUs: string;
  termsAndConditions: string;
  faq: string;
  shipping: string;
  address: string;
  phone: string;
  email: string;
  facebook: string;
  instagram: string;
  twitter: string;
  whatsapp: string;
}

interface StoreContextType {
  storeConfig: StoreConfig;
  updateStoreConfig: (config: Partial<StoreConfig>) => void;
  paymentMethods: PaymentMethod[];
  updatePaymentMethods: (methods: PaymentMethod[]) => void;
  bankTransfers: BankTransfer[];
  updateBankTransfers: (transfers: BankTransfer[]) => void;
  banners: Banner[];
  updateBanners: (banners: Banner[]) => void;
  footerConfig: FooterConfig;
  updateFooterConfig: (config: Partial<FooterConfig>) => void;
  storeAddress: string;
}

const defaultStoreConfig: StoreConfig = {
  storeName: 'Woz Marketplace',
  storeSubtitle: 'Tu tienda de confianza',
  showSubtitle: true,
  showTimer: true,
  timerEndTime: '23:45:12',
  primaryColor: '#2563eb',
  secondaryColor: '#16a34a',
};

const defaultPaymentMethods: PaymentMethod[] = [
  { id: '1', name: 'Tarjeta de Crédito/Débito', enabled: true },
  { id: '2', name: 'Transferencia Bancaria', enabled: true },
  { id: '3', name: 'Giro Tigo Money', enabled: true, accountInfo: '' },
  { id: '4', name: 'Personal Pay', enabled: true, accountInfo: '' },
  { id: '5', name: 'Efectivo', enabled: true },
  { id: '6', name: 'Pago Móvil', enabled: true },
  { id: '7', name: 'Billetera Electrónica', enabled: true },
];

const defaultBankTransfers: BankTransfer[] = [
  { id: '1', bankName: 'Banco Itaú', accountNumber: '', accountHolder: '', enabled: false },
  { id: '2', bankName: 'Banco Continental', accountNumber: '', accountHolder: '', enabled: false },
  { id: '3', bankName: 'Banco Regional', accountNumber: '', accountHolder: '', enabled: false },
];

const defaultBanners: Banner[] = [
  {
    id: '1',
    title: '¡Gran Venta de Tecnología!',
    subtitle: 'Hasta 50% de descuento en productos seleccionados',
    imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&h=400&fit=crop',
    link: '/',
    enabled: true,
    gradient: 'from-blue-600 to-cyan-500',
    cta: 'Ver ofertas',
  },
];

const defaultFooterConfig: FooterConfig = {
  aboutUs: 'Somos una tienda comprometida con ofrecer los mejores productos a los mejores precios.',
  termsAndConditions: 'Términos y condiciones de uso de la tienda.',
  faq: 'Preguntas frecuentes sobre nuestros productos y servicios.',
  shipping: 'Realizamos envíos a todo el país. Tiempo de entrega: 2-5 días hábiles.',
  address: 'Asunción, Paraguay',
  phone: '+595 21 123 4567',
  email: 'contacto@wozmarketplace.com',
  facebook: '',
  instagram: '',
  twitter: '',
  whatsapp: '',
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(defaultStoreConfig);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(defaultPaymentMethods);
  const [bankTransfers, setBankTransfers] = useState<BankTransfer[]>(defaultBankTransfers);
  const [banners, setBanners] = useState<Banner[]>(defaultBanners);
  const [footerConfig, setFooterConfig] = useState<FooterConfig>(defaultFooterConfig);

  useEffect(() => {
    const savedConfig = safeGetJSON<StoreConfig | null>('storeConfig', null);
    if (savedConfig) setStoreConfig(savedConfig);

    const savedPayments = safeGetJSON<PaymentMethod[] | null>('paymentMethods', null);
    if (Array.isArray(savedPayments)) setPaymentMethods(savedPayments);

    const savedTransfers = safeGetJSON<BankTransfer[] | null>('bankTransfers', null);
    if (Array.isArray(savedTransfers)) setBankTransfers(savedTransfers);

    const savedBanners = safeGetJSON<Banner[] | null>('banners', null);
    if (Array.isArray(savedBanners)) setBanners(savedBanners);

    const savedFooter = safeGetJSON<FooterConfig | null>('footerConfig', null);
    if (savedFooter) setFooterConfig(savedFooter);
  }, []);

  const updateStoreConfig = (config: Partial<StoreConfig>) => {
    const newConfig = { ...storeConfig, ...config };
    setStoreConfig(newConfig);
    safeSetJSON('storeConfig', newConfig);
  };

  const updatePaymentMethods = (methods: PaymentMethod[]) => {
    setPaymentMethods(methods);
    safeSetJSON('paymentMethods', methods);
  };

  const updateBankTransfers = (transfers: BankTransfer[]) => {
    setBankTransfers(transfers);
    safeSetJSON('bankTransfers', transfers);
  };

  const updateBanners = (newBanners: Banner[]) => {
    setBanners(newBanners);
    safeSetJSON('banners', newBanners);
  };

  const updateFooterConfig = (config: Partial<FooterConfig>) => {
    const newConfig = { ...footerConfig, ...config };
    setFooterConfig(newConfig);
    safeSetJSON('footerConfig', newConfig);
  };

  return (
    <StoreContext.Provider
      value={{
        storeConfig,
        updateStoreConfig,
        paymentMethods,
        updatePaymentMethods,
        bankTransfers,
        updateBankTransfers,
        banners,
        updateBanners,
        footerConfig,
        updateFooterConfig,
        storeAddress: 'Asunción, Paraguay',
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
};
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { safeGetJSON, safeSetJSON } from '@/app/utils/safeStorage';

export type CompanyType = 'unipersonal' | 'sa' | 'srl';

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  ciRuc: string;
}

export interface Store {
  id: number;
  ownerUserId?: number;
  name: string;
  slug: string;
  description: string;
  logoUrl: string;
  cedula: string;
  ruc: string;
  companyType: CompanyType;
  shippingPolicy: string;
  bankAccount: BankAccount;
  status: 'pending' | 'active' | 'suspended';
  commissionRate: number;
  createdAt: string;
}

export const PRODUCT_LIMIT_PER_STORE = 100;
export const COMMISSION_RATE = 0.039;

interface StoresContextType {
  stores: Store[];
  getStoreById: (id: number) => Store | undefined;
  getStoreBySlug: (slug: string) => Store | undefined;
  createStore: (data: Omit<Store, 'id' | 'status' | 'commissionRate' | 'createdAt' | 'slug'>) => Store;
  updateStore: (id: number, patch: Partial<Store>) => void;
  deleteStore: (id: number) => void;
  setStoreStatus: (id: number, status: Store['status']) => void;
}

const KEY = 'wm_stores';

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const seedStore: Store = {
  id: 1,
  ownerUserId: 1,
  name: 'Woz Oficial',
  slug: 'woz-oficial',
  description: 'Tienda oficial de Woz Marketplace.',
  logoUrl: '',
  cedula: '0000000',
  ruc: '80000000-0',
  companyType: 'sa',
  shippingPolicy: 'Envíos a todo el país en 2-5 días hábiles.',
  bankAccount: {
    bankName: 'Banco Itaú',
    accountNumber: '0000000000',
    accountHolder: 'Woz S.A.',
    ciRuc: '80000000-0',
  },
  status: 'active',
  commissionRate: COMMISSION_RATE,
  createdAt: new Date().toISOString(),
};

const StoresContext = createContext<StoresContextType | undefined>(undefined);

export const StoresProvider = ({ children }: { children: ReactNode }) => {
  const [stores, setStores] = useState<Store[]>([seedStore]);

  useEffect(() => {
    const parsed = safeGetJSON<Store[] | null>(KEY, null);
    if (Array.isArray(parsed)) {
      if (!parsed.find(s => s?.id === 1)) parsed.unshift(seedStore);
      setStores(parsed);
    } else {
      safeSetJSON(KEY, [seedStore]);
    }
  }, []);

  const persist = (next: Store[]) => {
    setStores(next);
    safeSetJSON(KEY, next);
  };

  const createStore: StoresContextType['createStore'] = (data) => {
    const id = Math.max(0, ...stores.map(s => s.id)) + 1;
    const baseSlug = slugify(data.name) || `tienda-${id}`;
    let slug = baseSlug;
    let i = 2;
    while (stores.some(s => s.slug === slug)) slug = `${baseSlug}-${i++}`;
    const store: Store = {
      ...data,
      id,
      slug,
      status: 'pending',
      commissionRate: COMMISSION_RATE,
      createdAt: new Date().toISOString(),
    };
    persist([...stores, store]);
    return store;
  };

  const updateStore: StoresContextType['updateStore'] = (id, patch) =>
    persist(stores.map(s => (s.id === id ? { ...s, ...patch } : s)));

  const deleteStore: StoresContextType['deleteStore'] = (id) => {
    if (id === 1) return; // tienda semilla protegida
    persist(stores.filter(s => s.id !== id));
  };

  const setStoreStatus: StoresContextType['setStoreStatus'] = (id, status) =>
    updateStore(id, { status });

  return (
    <StoresContext.Provider
      value={{
        stores,
        getStoreById: (id) => stores.find(s => s.id === id),
        getStoreBySlug: (slug) => stores.find(s => s.slug === slug),
        createStore,
        updateStore,
        deleteStore,
        setStoreStatus,
      }}
    >
      {children}
    </StoresContext.Provider>
  );
};

export const useStores = () => {
  const ctx = useContext(StoresContext);
  if (!ctx) throw new Error('useStores must be used within StoresProvider');
  return ctx;
};

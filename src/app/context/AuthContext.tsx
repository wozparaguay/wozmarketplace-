import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { safeGetJSON, safeSetJSON, safeRemoveItem } from '@/app/utils/safeStorage';

export type Role = 'super_admin' | 'store_admin' | 'customer';

export interface User {
  id: number;
  username: string;
  email?: string;
  role: Role;
  storeId?: number;
}

interface StoredUser extends User {
  password: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  registerCustomer: (username: string, email: string, password: string) => User | null;
  registerStoreOwner: (username: string, email: string, password: string, storeId: number) => User | null;
  deleteAccount: () => void;
  isSuperAdmin: boolean;
  isStoreAdmin: boolean;
  isAdmin: boolean; // legacy
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_KEY = 'wm_users_v2';

const seedUsers = (): StoredUser[] => {
  const existing = safeGetJSON<StoredUser[] | null>(USERS_KEY, null);
  if (Array.isArray(existing) && existing.length > 0) {
    // Add default buyer if missing
    if (!existing.some((u: any) => u?.username === '4920799')) {
      existing.push({ id: existing.length + 1, username: '4920799', password: '123', role: 'customer' });
      safeSetJSON(USERS_KEY, existing);
    }
    return existing;
  }
  const seed: StoredUser[] = [
    { id: 1, username: 'admin', password: 'admin', role: 'super_admin' },
    { id: 2, username: '4920799', password: '123', role: 'customer' },
  ];
  safeSetJSON(USERS_KEY, seed);
  return seed;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => safeGetJSON<User | null>('currentUser_v2', null));

  useEffect(() => {
    seedUsers();
  }, []);

  const persistUsers = (users: StoredUser[]) => safeSetJSON(USERS_KEY, users);

  const setCurrent = (u: User | null) => {
    setUser(u);
    if (u) safeSetJSON('currentUser_v2', u);
    else safeRemoveItem('currentUser_v2');
  };

  const login = (username: string, password: string) => {
    const users = seedUsers();
    const found = users.find(u => u.username === username && u.password === password);
    if (!found) return false;
    const { password: _p, ...pub } = found;
    setCurrent(pub);
    return true;
  };

  const logout = () => setCurrent(null);

  const createUser = (
    username: string,
    email: string,
    password: string,
    role: Role,
    storeId?: number
  ): User | null => {
    const users = seedUsers();
    if (users.some(u => u.username === username)) return null;
    const id = Math.max(0, ...users.map(u => u.id)) + 1;
    const stored: StoredUser = { id, username, email, password, role, storeId };
    persistUsers([...users, stored]);
    const { password: _p, ...pub } = stored;
    setCurrent(pub);
    return pub;
  };

  const registerCustomer = (username: string, email: string, password: string) =>
    createUser(username, email, password, 'customer');

  const registerStoreOwner = (username: string, email: string, password: string, storeId: number) =>
    createUser(username, email, password, 'store_admin', storeId);

  const deleteAccount = () => {
    if (!user) return;
    const users = seedUsers();
    const updatedUsers = users.filter(u => u.id !== user.id);
    persistUsers(updatedUsers);
    logout();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        registerCustomer,
        registerStoreOwner,
        deleteAccount,
        isSuperAdmin: user?.role === 'super_admin',
        isStoreAdmin: user?.role === 'store_admin',
        isAdmin: user?.role === 'super_admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

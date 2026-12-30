import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useStores } from '@/app/context/StoresContext';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { toast } from 'sonner';

const StoreSettings = () => {
  const { user, isStoreAdmin, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const { getStoreById, updateStore } = useStores();

  const store = getStoreById(user.storeId)!;
  const [s, setS] = useState(store);
  const [confirming, setConfirming] = useState(false);

  if (!user || !isStoreAdmin || !user.storeId) return <Navigate to="/login" replace />;

  const save = () => {
    updateStore(store.id, {
      name: s.name, description: s.description, logoUrl: s.logoUrl,
      shippingPolicy: s.shippingPolicy, cedula: s.cedula, ruc: s.ruc,
      companyType: s.companyType, bankAccount: s.bankAccount,
    });
    toast.success('Tienda actualizada');
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-4">
      <h1>Configuración de tienda</h1>
      <div><Label>Nombre</Label><Input value={s.name} onChange={e => setS({ ...s, name: e.target.value })} /></div>
      <div><Label>Descripción</Label><Input value={s.description} onChange={e => setS({ ...s, description: e.target.value })} /></div>
      <div><Label>Logo URL</Label><Input value={s.logoUrl} onChange={e => setS({ ...s, logoUrl: e.target.value })} /></div>
      <div><Label>Política de envío</Label><Input value={s.shippingPolicy} onChange={e => setS({ ...s, shippingPolicy: e.target.value })} /></div>
      <div><Label>Cédula</Label><Input value={s.cedula} onChange={e => setS({ ...s, cedula: e.target.value })} /></div>
      <div><Label>RUC</Label><Input value={s.ruc} onChange={e => setS({ ...s, ruc: e.target.value })} /></div>
      <h2 className="pt-2">Cuenta bancaria</h2>
      <div><Label>Banco</Label><Input value={s.bankAccount.bankName} onChange={e => setS({ ...s, bankAccount: { ...s.bankAccount, bankName: e.target.value } })} /></div>
      <div><Label>Número de cuenta</Label><Input value={s.bankAccount.accountNumber} onChange={e => setS({ ...s, bankAccount: { ...s.bankAccount, accountNumber: e.target.value } })} /></div>
      <div><Label>Titular</Label><Input value={s.bankAccount.accountHolder} onChange={e => setS({ ...s, bankAccount: { ...s.bankAccount, accountHolder: e.target.value } })} /></div>
      <Button onClick={save} className="bg-[#EFB810] text-black hover:bg-[#d9a60e] w-full">Guardar</Button>
      
      <div className="pt-8 border-t mt-8">
        <h3 className="text-red-600 font-medium mb-2">Zona de peligro</h3>
        <p className="text-sm text-gray-500 mb-4">Al eliminar tu cuenta de vendedor, tu tienda y todos los datos asociados serán eliminados permanentemente.</p>
        
        {!confirming ? (
          <Button 
            variant="destructive"
            onClick={() => setConfirming(true)} 
            className="w-full flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Eliminar cuenta de vendedor
          </Button>
        ) : (
          <div className="space-y-3 bg-red-50 p-4 rounded-xl border border-red-100">
            <p className="text-sm text-red-600 font-semibold">¿Estás completamente seguro? Esta acción es irreversible.</p>
            <div className="flex items-center gap-2">
              <Button 
                variant="destructive"
                onClick={() => {
                  deleteAccount();
                  navigate('/');
                }} 
                className="flex-1"
              >
                Sí, eliminar
              </Button>
              <Button 
                variant="outline"
                onClick={() => setConfirming(false)} 
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default StoreSettings;

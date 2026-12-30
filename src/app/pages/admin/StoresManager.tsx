import { Navigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useStores, Store } from '@/app/context/StoresContext';
import { Button } from '@/app/components/ui/button';
import { toast } from 'sonner';

const StoresManager = () => {
  const { user, isSuperAdmin } = useAuth();
  const { stores, setStoreStatus, deleteStore } = useStores();
  if (!user || !isSuperAdmin) return <Navigate to="/login" replace />;

  const cycle = (s: Store) => {
    const next: Store['status'] = s.status === 'pending' ? 'active' : s.status === 'active' ? 'suspended' : 'active';
    setStoreStatus(s.id, next);
    toast.success(`Tienda ${next}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="mb-4">Tiendas</h1>
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Nombre</th>
              <th className="p-3">RUC</th>
              <th className="p-3">Tipo</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {stores.map(s => (
              <tr key={s.id} className="border-t">
                <td className="p-3">{s.name}</td>
                <td className="p-3">{s.ruc}</td>
                <td className="p-3 uppercase">{s.companyType}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${s.status === 'active' ? 'bg-green-100 text-green-700' : s.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {s.status}
                  </span>
                </td>
                <td className="p-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => cycle(s)}>Cambiar estado</Button>
                  {s.id !== 1 && (
                    <Button size="sm" variant="outline" onClick={() => { if (confirm('¿Eliminar tienda?')) deleteStore(s.id); }}>
                      Eliminar
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StoresManager;

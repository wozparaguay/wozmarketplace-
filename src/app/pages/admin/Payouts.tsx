import { useMemo } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useOrders } from '@/app/context/OrderContext';
import { useProducts } from '@/app/context/ProductContext';
import { useStores } from '@/app/context/StoresContext';
import { useCountry } from '@/app/context/CountryContext';
import { computePayouts, getMondayOfWeek } from '@/app/utils/payouts';

const Payouts = () => {
  const { user, isSuperAdmin } = useAuth();
  const { orders } = useOrders();
  const { products } = useProducts();
  const { stores } = useStores();
  const { formatPrice } = useCountry();

  if (!user || !isSuperAdmin) return <Navigate to="/login" replace />;

  const { thisMonday, lastMonday, rows } = useMemo(() => {
    const tm = getMondayOfWeek(new Date());
    const lm = new Date(tm); lm.setDate(lm.getDate() - 7);
    return { thisMonday: tm, lastMonday: lm, rows: computePayouts(orders, products, lm, tm) };
  }, [orders, products]);

  const storeName = (id: number) => stores.find(s => s.id === id)?.name ?? `Tienda #${id}`;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="mb-1">Payouts semanales</h1>
      <p className="text-sm text-gray-500 mb-5">
        Periodo: {lastMonday.toLocaleDateString()} → {thisMonday.toLocaleDateString()} · Comisión 3.9%
      </p>
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Tienda</th>
              <th className="p-3">Bruto</th>
              <th className="p-3">Comisión</th>
              <th className="p-3">Neto a transferir</th>
              <th className="p-3">Pedidos</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.storeId} className="border-t">
                <td className="p-3">{storeName(r.storeId)}</td>
                <td className="p-3">{formatPrice(r.gross)}</td>
                <td className="p-3 text-red-600">-{formatPrice(r.commission)}</td>
                <td className="p-3">{formatPrice(r.net)}</td>
                <td className="p-3 text-gray-500">{r.orderIds.length}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td className="p-6 text-center text-gray-500" colSpan={5}>Sin ventas en el periodo.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Payouts;

import { useMemo } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useOrders } from '@/app/context/OrderContext';
import { useProducts } from '@/app/context/ProductContext';
import { useCountry } from '@/app/context/CountryContext';
import { computePayouts, getMondayOfWeek } from '@/app/utils/payouts';

const StorePayouts = () => {
  const { user, isStoreAdmin } = useAuth();
  const { orders } = useOrders();
  const { products } = useProducts();
  const { formatPrice } = useCountry();

  if (!user || !isStoreAdmin || !user.storeId) return <Navigate to="/login" replace />;

  const { rows, lastMonday, thisMonday } = useMemo(() => {
    const tm = getMondayOfWeek(new Date());
    const lm = new Date(tm); lm.setDate(lm.getDate() - 7);
    const all = computePayouts(orders, products, lm, tm);
    return { thisMonday: tm, lastMonday: lm, rows: all.filter(r => r.storeId === user.storeId) };
  }, [orders, products, user.storeId]);

  const row = rows[0];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="mb-1">Mi payout semanal</h1>
      <p className="text-sm text-gray-500 mb-5">
        Periodo: {lastMonday.toLocaleDateString()} → {thisMonday.toLocaleDateString()}
      </p>
      <div className="bg-white rounded-xl shadow-sm p-5 space-y-2">
        <div className="flex justify-between"><span>Bruto</span><span>{formatPrice(row?.gross ?? 0)}</span></div>
        <div className="flex justify-between text-red-600"><span>Comisión 3.9%</span><span>-{formatPrice(row?.commission ?? 0)}</span></div>
        <div className="border-t pt-2 flex justify-between"><span>Neto a transferir</span><span>{formatPrice(row?.net ?? 0)}</span></div>
        <p className="text-xs text-gray-500 pt-3">Pedidos incluidos: {row?.orderIds.length ?? 0}</p>
      </div>
    </div>
  );
};

export default StorePayouts;

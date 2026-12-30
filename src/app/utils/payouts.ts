import { Order } from '@/app/context/OrderContext';
import { Product } from '@/app/context/CartContext';

export interface PayoutRow {
  storeId: number;
  gross: number;
  commission: number;
  net: number;
  orderIds: string[];
}

const COMMISSION_RATE = 0.039;

export function getMondayOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function computePayouts(
  orders: Order[],
  products: Product[],
  from: Date,
  to: Date
): PayoutRow[] {
  const productStoreMap = new Map<number, number>();
  for (const product of products) {
    productStoreMap.set(product.id, product.storeId ?? 1);
  }

  const byStore = new Map<number, { gross: number; orderIds: Set<string> }>();

  for (const order of orders) {
    if (order.status === 'Cancelado') continue;
    const orderDate = new Date(order.date);
    if (isNaN(orderDate.getTime()) || orderDate < from || orderDate >= to) {
      continue;
    }

    for (const item of order.products) {
      const storeId = productStoreMap.get(item.id) ?? 1;
      const lineTotal = item.price * item.quantity;
      const entry = byStore.get(storeId) ?? { gross: 0, orderIds: new Set<string>() };
      entry.gross += lineTotal;
      entry.orderIds.add(order.id);
      byStore.set(storeId, entry);
    }
  }

  return Array.from(byStore.entries()).map(([storeId, { gross, orderIds }]) => {
    const commission = Math.round(gross * COMMISSION_RATE);
    return {
      storeId,
      gross,
      commission,
      net: gross - commission,
      orderIds: Array.from(orderIds),
    };
  });
}

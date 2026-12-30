import { useState } from 'react';
import {
  X,
  CreditCard,
  Building2,
  Smartphone,
  QrCode,
  ShieldCheck,
  Check,
  Lock,
  Loader2,
} from 'lucide-react';
import { formatApproxGs, formatUsd } from '@/app/context/AuctionsContext';
import type { WozPaymentMethodId } from '@/shared/auctionsTypes';

interface WozPaymentModalProps {
  open: boolean;
  onClose: () => void;
  mode: 'credits' | 'award';
  title: string;
  subtitle: string;
  amountUsd: number;
  summaryRows: Array<{ label: string; value: string }>;
  defaultCity?: string;
  onConfirm: (payload: {
    paymentMethod: WozPaymentMethodId;
    transactionId: string;
    deliveryAddress?: string;
    deliveryCity?: string;
    deliveryPhone?: string;
  }) => Promise<void>;
}

const PAYMENT_OPTIONS: Array<{
  id: WozPaymentMethodId;
  label: string;
  icon: typeof CreditCard;
}> = [
  { id: 'card', label: 'Tarjeta Woz Payments', icon: CreditCard },
  { id: 'transfer', label: 'Transferencia bancaria', icon: Building2 },
  { id: 'tigo', label: 'Giros Tigo', icon: Smartphone },
  { id: 'personal', label: 'Personal Pay', icon: Smartphone },
  { id: 'pix', label: 'PIX', icon: QrCode },
  { id: 'binance', label: 'Binance Pay', icon: QrCode },
];

export const WozPaymentModal = ({
  open,
  onClose,
  mode,
  title,
  subtitle,
  amountUsd,
  summaryRows,
  defaultCity = 'Asunción',
  onConfirm,
}: WozPaymentModalProps) => {
  const [method, setMethod] = useState<WozPaymentMethodId>('card');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [referenceCode, setReferenceCode] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryCity, setDeliveryCity] = useState(defaultCity);
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (method === 'card') {
      const digits = cardNumber.replace(/\s/g, '');
      if (!cardHolder.trim() || digits.length < 13 || cardExpiry.length < 5 || cardCvv.length < 3) {
        setError('Completa los datos de tu tarjeta para confirmar.');
        return;
      }
    } else if (!referenceCode.trim() || referenceCode.trim().length < 4) {
      setError('Ingresa el número de comprobante o referencia.');
      return;
    }

    if (mode === 'award') {
      if (!deliveryAddress.trim() || !deliveryCity.trim() || !deliveryPhone.trim()) {
        setError('Completa los datos de entrega para coordinar el envío.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const uniqueTxId = `WOZ-${mode === 'credits' ? 'CRD' : 'AWD'}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()}`;

      await onConfirm({
        paymentMethod: method,
        transactionId: uniqueTxId,
        deliveryAddress: mode === 'award' ? deliveryAddress.trim() : undefined,
        deliveryCity: mode === 'award' ? deliveryCity.trim() : undefined,
        deliveryPhone: mode === 'award' ? deliveryPhone.trim() : undefined,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar el pago.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-black/50 flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Clean Minimal Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="font-semibold text-base text-gray-900">{title}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Unboxed Summary */}
          <div className="space-y-2 pb-4 border-b border-gray-100">
            {summaryRows.map((row) => (
              <div key={row.label} className="flex items-center justify-between text-sm gap-4">
                <span className="text-gray-500">{row.label}</span>
                <span className="font-medium text-gray-900 text-right truncate">{row.value}</span>
              </div>
            ))}
            <div className="pt-2 flex items-baseline justify-between">
              <span className="text-sm font-semibold text-gray-900">Total a pagar</span>
              <div className="text-right">
                <span className="text-lg font-bold text-gray-900 tabular-nums">
                  {formatUsd(amountUsd)}
                </span>
                <span className="text-xs text-gray-400 ml-2 tabular-nums">
                  {formatApproxGs(amountUsd)}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery details for awarded product */}
          {mode === 'award' && (
            <div className="space-y-3 pb-4 border-b border-gray-100">
              <div className="text-sm font-semibold text-gray-900">Datos de entrega</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={deliveryCity}
                  onChange={(e) => setDeliveryCity(e.target.value)}
                  placeholder="Ciudad"
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-900"
                  required
                />
                <input
                  type="tel"
                  value={deliveryPhone}
                  onChange={(e) => setDeliveryPhone(e.target.value)}
                  placeholder="Teléfono o WhatsApp"
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-900"
                  required
                />
              </div>
              <input
                type="text"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Dirección completa y referencia"
                className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-900"
                required
              />
            </div>
          )}

          {/* Clean Payment Method Selector */}
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold text-gray-900">Método de pago</label>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMethod(opt.id);
                      setError(null);
                    }}
                    className={`h-11 px-3 rounded-xl border text-left transition-colors flex items-center gap-2 text-xs font-medium ${
                      active
                        ? 'border-[#00C400] bg-green-50/60 text-gray-900 font-semibold'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-[#009900]' : 'text-gray-400'}`}
                    />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Fields */}
          {method === 'card' ? (
            <div className="space-y-3">
              <input
                type="text"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
                placeholder="Nombre en la tarjeta"
                className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-900"
              />
              <input
                type="text"
                inputMode="numeric"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                placeholder="Número de tarjeta"
                className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm tabular-nums focus:outline-none focus:border-gray-900"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  inputMode="numeric"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                  placeholder="MM/AA"
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm tabular-nums focus:outline-none focus:border-gray-900"
                />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="CVV"
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm tabular-nums focus:outline-none focus:border-gray-900"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-gray-600 leading-relaxed">
                {method === 'transfer' && 'Alias SIPAP: woz.marketplace.py · Woz Paraguay Holding S.A.'}
                {method === 'tigo' && 'Giros Tigo al comercio Woz Marketplace · 0981 555 200.'}
                {method === 'personal' && 'Transferencia Personal Pay a Woz Marketplace PY.'}
                {method === 'pix' && 'Clave PIX: pagos@wozmarketplace.com.'}
                {method === 'binance' && 'Binance Pay ID: WOZ-PAY-492088.'}
              </p>
              <input
                type="text"
                value={referenceCode}
                onChange={(e) => setReferenceCode(e.target.value)}
                placeholder="Número de comprobante o referencia"
                className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-900"
              />
            </div>
          )}

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Confirmando pago...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Confirmar pago ({formatUsd(amountUsd)})</span>
                </>
              )}
            </button>
            <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400">
              <Lock className="w-3.5 h-3.5" />
              <ShieldCheck className="w-3.5 h-3.5 text-[#00A800]" />
              <span>Pago verificado por Woz Payments</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

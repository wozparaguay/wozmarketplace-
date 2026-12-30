import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { RotateCcw, Clock, X, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { formatUsd, formatApproxGs } from '@/app/context/AuctionsContext';
import type { Auction } from '@/shared/auctionsTypes';

interface AuctionResultModalProps {
  open: boolean;
  onClose: () => void;
  auction: Auction;
  currentUserId: number | null;
  userParticipated: boolean;
  onOpenAwardPayment: () => void;
}

export const AuctionResultModal: React.FC<AuctionResultModalProps> = ({
  open,
  onClose,
  auction,
  currentUserId,
  userParticipated,
  onOpenAwardPayment,
}) => {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  const isWinner = Boolean(
    currentUserId && auction.status === 'finished' && auction.winnerUserId === currentUserId,
  );
  const isReserveUnmet = auction.status === 'finished' && auction.closeReason === 'reserve_unmet';
  const isCancelled = auction.status === 'cancelled' || auction.closeReason === 'cancelled';
  const isAwardedToOther =
    auction.status === 'finished' &&
    auction.closeReason === 'awarded' &&
    !isWinner;
  const finalPrice = auction.finalPriceUsd ?? auction.currentPriceUsd;

  let badgeTone = 'bg-gray-100 text-gray-700';
  let title = 'Subasta finalizada';
  let subtitle = 'Esta subasta cerró sin pujas registradas.';
  let icon = <Clock className="w-8 h-8" />;

  if (isWinner) {
    badgeTone = 'bg-green-50 text-[#009900]';
    title =
      auction.paymentStatus === 'paid'
        ? 'Producto adjudicado y pagado'
        : '¡Ganaste esta subasta!';
    subtitle =
      auction.paymentStatus === 'paid'
        ? 'Tu pago fue confirmado y Woz Marketplace ya prepara tu envío.'
        : 'Fuiste el último postor al llegar el reloj a cero. Completa el pago para recibir tu producto.';
    icon = <CheckCircle2 className="w-8 h-8" />;
  } else if (isReserveUnmet) {
    badgeTone = 'bg-amber-50 text-amber-700';
    title = 'Subasta cerrada · Reserva no alcanzada';
    subtitle =
      'El reloj llegó a cero antes de completar la reserva mínima. El producto no se adjudicó y el 100% de los créditos comprados fue devuelto automáticamente a sus cuentas.';
    icon = <RotateCcw className="w-8 h-8" />;
  } else if (isCancelled) {
    badgeTone = 'bg-red-50 text-red-600';
    title = 'Subasta cancelada';
    subtitle =
      'Esta subasta fue cancelada por la administración y se aplicó la política de reembolso correspondiente.';
    icon = <RotateCcw className="w-8 h-8" />;
  } else if (isAwardedToOther) {
    badgeTone = 'bg-blue-50 text-blue-700';
    title = userParticipated ? 'No ganaste esta subasta' : 'Subasta adjudicada';
    subtitle = userParticipated
      ? 'Otro participante cerró la última puja antes de llegar a cero. Puedes seguir intentando en las subastas activas.'
      : 'La subasta finalizó con la reserva completada y ya tiene ganador oficial.';
    icon = <Info className="w-8 h-8" />;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[105] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        {/* Top Close Row */}
        <div className="px-6 pt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition-colors"
            aria-label="Cerrar resultado"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6 text-center space-y-5">
          <div
            className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${badgeTone}`}
          >
            {icon}
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{subtitle}</p>
          </div>

          {/* Clean Stacked Key-Value Summary */}
          <div className="divide-y divide-gray-200/80 border-y border-gray-200/80 text-left text-sm">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-gray-500">Producto</span>
              <span className="font-semibold text-gray-900 text-right truncate max-w-[60%]">
                {auction.title}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-gray-500">
                {isWinner || isAwardedToOther ? 'Precio final' : 'Último precio'}
              </span>
              <span className="font-semibold text-gray-900 tabular-nums text-right">
                {formatUsd(finalPrice)}{' '}
                <span className="text-xs font-normal text-gray-500">
                  ({formatApproxGs(finalPrice)})
                </span>
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-gray-500">
                {isReserveUnmet || isCancelled ? 'Créditos comprados' : 'Ganador'}
              </span>
              <span className="font-semibold text-gray-900 text-right">
                {isReserveUnmet || isCancelled
                  ? 'Devueltos 100%'
                  : isWinner
                    ? 'Tú'
                    : auction.winnerDisplayName || 'Sin pujas'}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-gray-500">Total de pujas</span>
              <span className="font-semibold text-gray-900 tabular-nums">
                {auction.totalBids}
              </span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5 pt-1">
            {isWinner && auction.paymentStatus === 'pending' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAwardPayment();
                }}
                className="w-full h-12 rounded-xl bg-[#00C400] hover:bg-[#00ad00] text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Pagar ahora con Woz Payments</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {!isWinner && (
              <Link
                to="/subastas"
                onClick={onClose}
                className="w-full h-12 rounded-xl bg-[#1E2E4F] hover:bg-[#16233d] text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Explorar subastas activas</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-sm transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

import { useState } from 'react';
import { Link } from 'react-router';
import {
  Coins,
  Gavel,
  Trophy,
  ArrowRight,
  CreditCard,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  useAuctions,
  formatUsd,
  formatUsdShort,
  formatApproxGs,
} from '@/app/context/AuctionsContext';
import { AuctionCountdown } from '@/app/components/auctions/AuctionCountdown';
import { WozPaymentModal } from '@/app/components/auctions/WozPaymentModal';
import type { Auction } from '@/shared/auctionsTypes';
import { publicAsset } from '@/app/utils/publicAsset';

export const ProfileAuctionsPanel = () => {
  const { auctions, userSummary, payAuctionAward } = useAuctions();
  const [payingAuction, setPayingAuction] = useState<Auction | null>(null);
  const [subTab, setSubTab] = useState<'overview' | 'bids' | 'purchases'>('overview');

  const activeParticipations = auctions.filter(
    (a) => userSummary?.activeAuctionIds.includes(a.id),
  );

  return (
    <div className="max-w-4xl space-y-7 bg-white">
      {/* Header + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-gray-100">
        <div>
          <h2 className="text-2xl font-normal text-gray-900">Woz Subastas</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Créditos, participaciones activas y subastas ganadas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/subastas/creditos"
            className="h-10 px-4 rounded-xl bg-[#00C400] hover:bg-[#00ad00] text-white text-sm font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Coins className="w-4 h-4" />
            <span>Comprar créditos</span>
          </Link>
          <Link
            to="/subastas"
            className="h-10 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-medium transition-colors inline-flex items-center gap-1.5"
          >
            <Gavel className="w-4 h-4" />
            <span>Ir a subastas</span>
          </Link>
        </div>
      </div>

      {/* Unboxed Clean Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pb-6 border-b border-gray-100">
        <div>
          <div className="text-xs text-gray-500">Créditos disponibles</div>
          <div className="text-2xl font-bold text-[#009900] mt-0.5 tabular-nums">
            {(userSummary?.creditsBalance ?? 0).toLocaleString('es-PY')}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500">Pujas realizadas</div>
          <div className="text-2xl font-semibold text-gray-900 mt-0.5 tabular-nums">
            {(userSummary?.totalBidsPlaced ?? 0).toLocaleString('es-PY')}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500">Subastas ganadas</div>
          <div className="text-2xl font-semibold text-gray-900 mt-0.5 tabular-nums">
            {(userSummary?.wonAuctions.length ?? 0).toLocaleString('es-PY')}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500">Pagos pendientes</div>
          <div className="text-2xl font-semibold text-blue-600 mt-0.5 tabular-nums">
            {(userSummary?.pendingPayments.length ?? 0).toLocaleString('es-PY')}
          </div>
        </div>
      </div>

      {/* Pending Award Payments */}
      {userSummary && userSummary.pendingPayments.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-blue-950 font-semibold text-sm">
            <Trophy className="w-4 h-4 text-blue-600" />
            <span>Pagos pendientes</span>
          </div>
          <div className="divide-y divide-blue-100 rounded-xl bg-blue-50/60 px-4">
            {userSummary.pendingPayments.map((auction) => (
              <div
                key={auction.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={publicAsset(auction.images[0] || '/assets/products/woz-001-1.jpg')}
                    alt={auction.title}
                    className="w-12 h-12 object-contain rounded-lg bg-white p-1 shrink-0"
                  />
                  <div className="min-w-0">
                    <Link
                      to={`/subastas/${auction.id}`}
                      className="text-sm font-semibold text-gray-900 hover:text-blue-600 line-clamp-1"
                    >
                      {auction.title}
                    </Link>
                    <div className="text-xs text-gray-600 mt-0.5">
                      {formatUsd(auction.finalPriceUsd ?? auction.currentPriceUsd)} (
                      {formatApproxGs(auction.finalPriceUsd ?? auction.currentPriceUsd)})
                      {auction.paymentDeadlineAt
                        ? ` · Vence ${new Date(auction.paymentDeadlineAt).toLocaleString('es-PY', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}`
                        : ''}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPayingAuction(auction)}
                  className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pagar ahora</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clean Underline Tabs */}
      <div className="border-b border-gray-100 flex items-center gap-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => setSubTab('overview')}
          className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            subTab === 'overview'
              ? 'border-gray-900 text-gray-900'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Participaciones
        </button>
        <button
          type="button"
          onClick={() => setSubTab('bids')}
          className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            subTab === 'bids'
              ? 'border-gray-900 text-gray-900'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Pujas ({userSummary?.bids.length ?? 0})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('purchases')}
          className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            subTab === 'purchases'
              ? 'border-gray-900 text-gray-900'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Compras de créditos ({userSummary?.purchases.length ?? 0})
        </button>
      </div>

      {/* Tab Content */}
      {subTab === 'overview' && (
        <div className="space-y-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Subastas activas donde participas
            </h3>
            {activeParticipations.length === 0 ? (
              <p className="text-sm text-gray-500 py-4">
                No tienes participaciones activas en este momento.
              </p>
            ) : (
              <div className="divide-y divide-gray-100 border-y border-gray-100">
                {activeParticipations.map((auction) => (
                  <Link
                    key={auction.id}
                    to={`/subastas/${auction.id}`}
                    className="py-3.5 hover:bg-gray-50/70 transition-colors flex items-center gap-4"
                  >
                    <img
                      src={publicAsset(auction.images[0] || '/assets/products/woz-001-1.jpg')}
                      alt={auction.title}
                      className="w-14 h-14 object-contain rounded-lg bg-[#FAFAFB] p-1.5 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-sm font-semibold text-gray-900 truncate">
                        {auction.title}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-600 tabular-nums">
                        <span className="font-semibold text-gray-900">
                          {formatUsd(auction.currentPriceUsd)}
                        </span>
                        <AuctionCountdown auction={auction} variant="compact" />
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Productos adjudicados
            </h3>
            {!userSummary || userSummary.awardedProducts.length === 0 ? (
              <p className="text-sm text-gray-500 py-4">
                Aún no tienes productos adjudicados pagados.
              </p>
            ) : (
              <div className="divide-y divide-gray-100 border-y border-gray-100">
                {userSummary.awardedProducts.map((auction) => (
                  <div
                    key={auction.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={publicAsset(auction.images[0] || '/assets/products/woz-001-1.jpg')}
                        alt={auction.title}
                        className="w-12 h-12 object-contain rounded-lg bg-[#FAFAFB] p-1 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-900 truncate">
                          {auction.title}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          Pagado {formatUsd(auction.finalPriceUsd ?? auction.currentPriceUsd)} ·{' '}
                          {auction.awardTransactionId}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#009900]">
                      Adjudicado y pagado
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'bids' && (
        <div className="overflow-x-auto">
          {!userSummary || userSummary.bids.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">No hay pujas registradas.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-gray-400 border-b border-gray-100">
                <tr>
                  <th className="py-2.5 font-medium">Fecha</th>
                  <th className="py-2.5 font-medium">Subasta</th>
                  <th className="py-2.5 font-medium">Precio</th>
                  <th className="py-2.5 font-medium text-right">Créditos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {userSummary.bids.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 text-xs text-gray-500 whitespace-nowrap tabular-nums">
                      {new Date(b.createdAt).toLocaleString('es-PY')}
                    </td>
                    <td className="py-3">
                      <Link
                        to={`/subastas/${b.auctionId}`}
                        className="text-xs font-medium text-blue-600 hover:underline"
                      >
                        {auctions.find((a) => a.id === b.auctionId)?.title || b.auctionId}
                      </Link>
                    </td>
                    <td className="py-3 text-xs font-semibold text-gray-900 tabular-nums">
                      {formatUsd(b.priceAfterBidUsd)}
                    </td>
                    <td className="py-3 text-right text-xs text-gray-600 tabular-nums">
                      -{b.creditsUsed}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {subTab === 'purchases' && (
        <div className="overflow-x-auto">
          {!userSummary || userSummary.purchases.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              Todavía no compraste paquetes de créditos.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-gray-400 border-b border-gray-100">
                <tr>
                  <th className="py-2.5 font-medium">Fecha</th>
                  <th className="py-2.5 font-medium">Paquete</th>
                  <th className="py-2.5 font-medium">Créditos</th>
                  <th className="py-2.5 font-medium">Método</th>
                  <th className="py-2.5 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {userSummary.purchases.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 text-xs text-gray-500 whitespace-nowrap tabular-nums">
                      {new Date(p.createdAt).toLocaleString('es-PY')}
                    </td>
                    <td className="py-3 text-xs font-medium text-gray-900">{p.packageName}</td>
                    <td className="py-3 text-xs font-semibold text-[#009900] tabular-nums">
                      +{p.credits.toLocaleString('es-PY')}
                    </td>
                    <td className="py-3 text-xs text-gray-500">{p.paymentLabel}</td>
                    <td className="py-3 text-right text-xs font-semibold text-gray-900 tabular-nums">
                      {formatUsdShort(p.amountUsd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {payingAuction && (
        <WozPaymentModal
          open={Boolean(payingAuction)}
          onClose={() => setPayingAuction(null)}
          mode="award"
          title="Pagar producto adjudicado"
          subtitle="Completa tu pago con Woz Payments"
          amountUsd={payingAuction.finalPriceUsd ?? payingAuction.currentPriceUsd}
          summaryRows={[
            { label: 'Producto', value: payingAuction.title },
            {
              label: 'Precio adjudicado',
              value: formatUsd(payingAuction.finalPriceUsd ?? payingAuction.currentPriceUsd),
            },
          ]}
          onConfirm={async ({
            paymentMethod,
            transactionId,
            deliveryAddress,
            deliveryCity,
            deliveryPhone,
          }) => {
            await payAuctionAward({
              auctionId: payingAuction.id,
              paymentMethod,
              transactionId,
              deliveryAddress: deliveryAddress || 'Asunción',
              deliveryCity: deliveryCity || 'Asunción',
              deliveryPhone: deliveryPhone || '',
            });
            toast.success('Pago confirmado. Tu producto ya está en preparación.');
          }}
        />
      )}
    </div>
  );
};

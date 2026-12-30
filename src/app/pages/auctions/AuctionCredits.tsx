import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, Check, ArrowRight, Gift, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/app/context/AuthContext';
import {
  useAuctions,
  formatUsd,
  formatUsdShort,
  formatApproxGs,
} from '@/app/context/AuctionsContext';
import { WozPaymentModal } from '@/app/components/auctions/WozPaymentModal';
import type { CreditPackage } from '@/shared/auctionsTypes';

type LedgerTab = 'purchases' | 'bids' | 'movements';

const AuctionCredits = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { config, userSummary, purchaseCredits, claimWelcomeBonus } = useAuctions();

  const [selectedPkg, setSelectedPkg] = useState<CreditPackage | null>(null);
  const [ledgerTab, setLedgerTab] = useState<LedgerTab>('purchases');
  const [claimingBonus, setClaimingBonus] = useState(false);

  const packages = (config?.creditPackages ?? []).filter((p) => p.active);
  const bidCostUsd = config?.bidCostUsd ?? 0.25;
  const welcomeBonusCredits = config?.welcomeBonusCredits ?? 5;
  const canClaimWelcome = Boolean(
    user && userSummary && !userSummary.welcomeBonusClaimed && welcomeBonusCredits > 0,
  );

  const handleClaimWelcome = async () => {
    setClaimingBonus(true);
    try {
      const res = await claimWelcomeBonus();
      if (res.alreadyClaimed) {
        toast.info('Ya reclamaste tu bono de bienvenida.');
      } else {
        toast.success(
          `Recibiste ${res.creditsGranted} créditos gratis de bienvenida. Nuevo saldo: ${res.creditsBalance}.`,
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo reclamar el bono.');
    } finally {
      setClaimingBonus(false);
    }
  };

  const handleSelectPackage = (pkg: CreditPackage) => {
    if (!user) {
      toast.error('Inicia sesión para comprar créditos.');
      navigate('/login');
      return;
    }
    setSelectedPkg(pkg);
  };

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Top Breadcrumb */}
      <div className="border-b border-gray-100">
        <div className="max-w-[1160px] mx-auto px-4 lg:px-8 h-12 flex items-center justify-between gap-3">
          <Link
            to="/subastas"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Woz Subastas</span>
          </Link>
          <Link to="/perfil" className="text-xs sm:text-sm font-medium text-gray-600 hover:text-gray-900">
            Mi perfil
          </Link>
        </div>
      </div>

      <div className="max-w-[1160px] mx-auto px-4 lg:px-8 pt-7 space-y-10">
        {/* Clean Header + Unboxed Balance Metrics */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-7 border-b border-gray-100">
          <div className="max-w-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              Mis créditos
            </h1>
            <p className="text-sm text-gray-600 mt-1.5">
              Cada puja consume 1 crédito ({formatUsd(bidCostUsd)}). Se acreditan al instante tras
              confirmar tu pago con Woz Payments.
            </p>
          </div>

          {user ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
              <div>
                <div className="text-xs text-gray-500">Disponibles</div>
                <div className="text-2xl font-bold text-[#009900] tabular-nums mt-0.5">
                  {(userSummary?.creditsBalance ?? 0).toLocaleString('es-PY')}
                </div>
                {(userSummary?.promoCreditsBalance ?? 0) > 0 && (
                  <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums">
                    {userSummary?.promoCreditsBalance} de bienvenida
                  </div>
                )}
              </div>
              <div>
                <div className="text-xs text-gray-500">Comprados</div>
                <div className="text-2xl font-semibold text-gray-900 tabular-nums mt-0.5">
                  {(userSummary?.totalCreditsPurchased ?? 0).toLocaleString('es-PY')}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Pujas</div>
                <div className="text-2xl font-semibold text-gray-900 tabular-nums mt-0.5">
                  {(userSummary?.totalBidsPlaced ?? 0).toLocaleString('es-PY')}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Invertido</div>
                <div className="text-2xl font-semibold text-gray-900 tabular-nums mt-0.5">
                  {formatUsdShort(userSummary?.totalSpentOnCreditsUsd ?? 0)}
                </div>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="h-11 px-5 rounded-xl bg-[#00C400] hover:bg-[#00ad00] text-white text-sm font-semibold inline-flex items-center self-start lg:self-end"
            >
              Iniciar sesión
            </Link>
          )}
        </div>

        {/* Welcome Bonus Banner (One-time free credits to try live auctions) */}
        {canClaimWelcome && (
          <div className="rounded-xl bg-green-50/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <Gift className="w-5 h-5 text-[#009900] shrink-0 mt-0.5" />
              <div className="text-sm text-green-950">
                <p className="font-semibold">
                  Tienes {welcomeBonusCredits} créditos gratis de bienvenida
                </p>
                <p className="text-xs text-green-900/80 mt-0.5">
                  Créditos de prueba de un solo uso para conocer cómo funciona el reloj y las pujas
                  en vivo sin compromiso.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClaimWelcome}
              disabled={claimingBonus}
              className="h-10 px-4 rounded-xl bg-[#00C400] hover:bg-[#00ad00] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
            >
              {claimingBonus ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Gift className="w-4 h-4" />
              )}
              <span>Reclamar {welcomeBonusCredits} créditos</span>
            </button>
          </div>
        )}

        {/* Packages Grid */}
        <section className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Paquetes disponibles</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Tarjeta Woz Payments, transferencia bancaria, Giros Tigo, Personal Pay, PIX o Binance Pay.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {packages.map((pkg) => {
              const unitCost = pkg.credits > 0 ? pkg.priceUsd / pkg.credits : bidCostUsd;
              return (
                <div
                  key={pkg.id}
                  className={`rounded-2xl p-6 flex flex-col transition-colors border ${
                    pkg.popular
                      ? 'border-[#00C400] bg-green-50/25'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-gray-900">{pkg.name}</h3>
                    {pkg.popular && (
                      <span className="text-xs font-semibold text-[#009900]">Más elegido</span>
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <div>
                      <span className="text-3xl font-bold text-gray-900 tabular-nums">
                        {pkg.credits.toLocaleString('es-PY')}
                      </span>
                      <span className="text-sm text-gray-500 ml-1.5">créditos</span>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-gray-900 tabular-nums">
                        {formatUsdShort(pkg.priceUsd)}
                      </div>
                      <div className="text-xs text-gray-400 tabular-nums">
                        {formatApproxGs(pkg.priceUsd)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-600 space-y-1.5 mb-6">
                    <div className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#00A800] shrink-0" />
                      <span>{formatUsd(unitCost)} por puja</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#00A800] shrink-0" />
                      <span>Acreditación inmediata al confirmar</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPackage(pkg)}
                    className={`mt-auto h-11 px-4 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                      pkg.popular
                        ? 'bg-[#00C400] hover:bg-[#00ad00] text-white'
                        : 'bg-[#1E2E4F] hover:bg-[#16233d] text-white'
                    }`}
                  >
                    <span>Elegir {pkg.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Clean Unboxed Ledger Section */}
        {user && userSummary && (
          <section className="pt-4">
            <div className="flex items-center gap-6 border-b border-gray-100 overflow-x-auto scrollbar-hide">
              {(
                [
                  ['purchases', 'Compras', userSummary.purchases.length],
                  ['bids', 'Pujas', userSummary.bids.length],
                  ['movements', 'Movimientos', userSummary.movements.length],
                ] as const
              ).map(([tabKey, label, count]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setLedgerTab(tabKey)}
                  className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    ledgerTab === tabKey
                      ? 'border-gray-900 text-gray-900'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {label} <span className="text-xs font-normal text-gray-400">({count})</span>
                </button>
              ))}
            </div>

            <div className="pt-4 overflow-x-auto">
              {ledgerTab === 'purchases' &&
                (userSummary.purchases.length === 0 ? (
                  <p className="text-sm text-gray-500 py-8 text-center">
                    Todavía no compraste créditos.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-gray-400 border-b border-gray-100">
                      <tr>
                        <th className="py-2.5 font-medium">Fecha</th>
                        <th className="py-2.5 font-medium">Paquete</th>
                        <th className="py-2.5 font-medium">Créditos</th>
                        <th className="py-2.5 font-medium">Método</th>
                        <th className="py-2.5 font-medium text-right">Monto</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {userSummary.purchases.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 text-xs text-gray-500 whitespace-nowrap tabular-nums">
                            {new Date(p.createdAt).toLocaleString('es-PY')}
                          </td>
                          <td className="py-3 font-medium text-gray-900">{p.packageName}</td>
                          <td className="py-3 font-semibold text-[#009900] tabular-nums">
                            +{p.credits.toLocaleString('es-PY')}
                          </td>
                          <td className="py-3 text-xs text-gray-600">{p.paymentLabel}</td>
                          <td className="py-3 text-right font-semibold text-gray-900 tabular-nums">
                            {formatUsd(p.amountUsd)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}

              {ledgerTab === 'bids' &&
                (userSummary.bids.length === 0 ? (
                  <p className="text-sm text-gray-500 py-8 text-center">
                    Aún no realizaste pujas.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-gray-400 border-b border-gray-100">
                      <tr>
                        <th className="py-2.5 font-medium">Fecha</th>
                        <th className="py-2.5 font-medium">Subasta</th>
                        <th className="py-2.5 font-medium">Precio</th>
                        <th className="py-2.5 font-medium text-right">Estado</th>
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
                              className="font-medium text-blue-600 hover:underline text-xs"
                            >
                              Ver subasta
                            </Link>
                          </td>
                          <td className="py-3 font-semibold text-gray-900 tabular-nums">
                            {formatUsd(b.priceAfterBidUsd)}
                          </td>
                          <td className="py-3 text-right text-xs font-medium text-gray-600">
                            {b.refunded ? 'Reembolsada' : 'Confirmada'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}

              {ledgerTab === 'movements' &&
                (userSummary.movements.length === 0 ? (
                  <p className="text-sm text-gray-500 py-8 text-center">
                    No hay movimientos registrados.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-gray-400 border-b border-gray-100">
                      <tr>
                        <th className="py-2.5 font-medium">Fecha</th>
                        <th className="py-2.5 font-medium">Detalle</th>
                        <th className="py-2.5 font-medium text-right">Créditos</th>
                        <th className="py-2.5 font-medium text-right">Saldo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {userSummary.movements.map((m) => (
                        <tr key={m.id}>
                          <td className="py-3 text-xs text-gray-500 whitespace-nowrap tabular-nums">
                            {new Date(m.createdAt).toLocaleString('es-PY')}
                          </td>
                          <td className="py-3 text-xs text-gray-700">{m.description}</td>
                          <td
                            className={`py-3 text-right font-semibold tabular-nums ${
                              m.creditsDelta > 0 ? 'text-[#009900]' : 'text-red-600'
                            }`}
                          >
                            {m.creditsDelta > 0 ? `+${m.creditsDelta}` : m.creditsDelta}
                          </td>
                          <td className="py-3 text-right font-semibold text-gray-900 tabular-nums">
                            {m.balanceAfter.toLocaleString('es-PY')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}
            </div>
          </section>
        )}
      </div>

      {/* Purchase Credits Woz Payments Modal */}
      {selectedPkg && (
        <WozPaymentModal
          open={Boolean(selectedPkg)}
          onClose={() => setSelectedPkg(null)}
          mode="credits"
          title={`Paquete ${selectedPkg.name}`}
          subtitle="Acreditación inmediata con Woz Payments"
          amountUsd={selectedPkg.priceUsd}
          summaryRows={[
            { label: 'Paquete', value: selectedPkg.name },
            {
              label: 'Créditos',
              value: `${selectedPkg.credits.toLocaleString('es-PY')} créditos`,
            },
          ]}
          onConfirm={async ({ paymentMethod, transactionId }) => {
            const res = await purchaseCredits({
              packageId: selectedPkg.id,
              paymentMethod,
              transactionId,
            });
            toast.success(
              `Se acreditaron ${res.purchase.credits} créditos. Nuevo saldo: ${res.creditsBalance}.`,
            );
          }}
        />
      )}
    </div>
  );
};

export default AuctionCredits;

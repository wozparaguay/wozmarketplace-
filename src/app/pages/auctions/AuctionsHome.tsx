import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  Gavel,
  Coins,
  Trophy,
  ArrowRight,
  SlidersHorizontal,
  Gift,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/app/context/AuthContext';
import {
  useAuctions,
  formatUsd,
  formatApproxGs,
} from '@/app/context/AuctionsContext';
import { AuctionCountdown } from '@/app/components/auctions/AuctionCountdown';
import type { Auction } from '@/shared/auctionsTypes';
import { publicAsset } from '@/app/utils/publicAsset';

type AuctionTab = 'active' | 'scheduled' | 'finished';

const AuctionsHome = () => {
  const { user, isAdmin } = useAuth();
  const { auctions, config, userSummary, loading, claimWelcomeBonus } = useAuctions();

  const [activeTab, setActiveTab] = useState<AuctionTab>('active');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [claimingBonus, setClaimingBonus] = useState(false);

  const activeAuctions = useMemo(
    () => auctions.filter((a) => a.status === 'active' || a.status === 'paused'),
    [auctions],
  );
  const scheduledAuctions = useMemo(
    () =>
      auctions
        .filter((a) => a.status === 'scheduled')
        .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)),
    [auctions],
  );
  const finishedAuctions = useMemo(
    () =>
      auctions
        .filter((a) => a.status === 'finished' || a.status === 'cancelled')
        .sort(
          (a, b) =>
            Date.parse(b.finishedAt || b.updatedAt) - Date.parse(a.finishedAt || a.updatedAt),
        ),
    [auctions],
  );

  const categories = useMemo(() => {
    const set = new Set<string>(['Todas']);
    for (const a of auctions) {
      if (a.category) set.add(a.category);
    }
    return Array.from(set);
  }, [auctions]);

  const currentList: Auction[] = useMemo(() => {
    const base =
      activeTab === 'active'
        ? activeAuctions
        : activeTab === 'scheduled'
          ? scheduledAuctions
          : finishedAuctions;
    if (selectedCategory === 'Todas') return base;
    return base.filter((a) => a.category === selectedCategory);
  }, [activeTab, activeAuctions, scheduledAuctions, finishedAuctions, selectedCategory]);

  const bidCost = config?.bidCostUsd ?? 0.25;
  const countdownSec = config?.countdownSeconds ?? 10;
  const welcomeBonusCredits = config?.welcomeBonusCredits ?? 5;
  const canClaimWelcome = Boolean(
    user && userSummary && !userSummary.welcomeBonusClaimed && welcomeBonusCredits > 0,
  );
  const pendingAwardsCount = userSummary?.pendingPayments.length ?? 0;

  const handleClaimWelcome = async () => {
    setClaimingBonus(true);
    try {
      const res = await claimWelcomeBonus();
      if (res.alreadyClaimed) {
        toast.info('Ya reclamaste tu bono de bienvenida.');
      } else {
        toast.success(
          `Recibiste ${res.creditsGranted} créditos gratis de bienvenida. Ya puedes pujar.`,
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo reclamar el bono.');
    } finally {
      setClaimingBonus(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Clean Editorial Header — Zero Box Clutter */}
      <section className="border-b border-gray-100">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-6 lg:py-9">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            <div className="max-w-xl">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                Woz Subastas
              </h1>
              <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
                Cada puja cuesta 1 crédito ({formatUsd(bidCost)}) y reinicia el reloj a{' '}
                {countdownSec} segundos. Gana el último postor al llegar a cero.
              </p>
            </div>

            {/* Unboxed Credits & Primary Action Row */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-5">
              {user ? (
                <>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs text-gray-500">Tus créditos</span>
                    <span className="text-xl font-bold text-gray-900 tabular-nums">
                      {(userSummary?.creditsBalance ?? 0).toLocaleString('es-PY')}
                    </span>
                  </div>
                  <Link
                    to="/subastas/creditos"
                    className="h-11 px-4 rounded-xl bg-[#00C400] hover:bg-[#00ad00] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Coins className="w-4 h-4" />
                    <span>Comprar créditos</span>
                  </Link>
                  <Link
                    to="/perfil"
                    className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors whitespace-nowrap"
                  >
                    Mis subastas
                  </Link>
                </>
              ) : (
                <Link
                  to="/login"
                  className="h-11 px-5 rounded-xl bg-[#00C400] hover:bg-[#00ad00] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Iniciar sesión para pujar</span>
                </Link>
              )}

              {isAdmin && (
                <Link
                  to="/admin/subastas"
                  className="h-11 px-3.5 rounded-xl bg-[#1E2E4F] hover:bg-[#16233d] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Gestionar</span>
                </Link>
              )}
            </div>
          </div>

          {/* Welcome Bonus Strip (Shown once per account when unclaimed) */}
          {canClaimWelcome && (
            <div className="mt-5 px-4 py-3.5 rounded-xl bg-green-50/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm text-green-950">
                <Gift className="w-4 h-4 text-[#009900] shrink-0" />
                <span>
                  Prueba Woz Subastas gratis: reclama{' '}
                  <strong>{welcomeBonusCredits} créditos de bienvenida</strong> (un solo uso) para
                  pujar en vivo.
                </span>
              </div>
              <button
                type="button"
                onClick={handleClaimWelcome}
                disabled={claimingBonus}
                className="h-9 px-4 rounded-lg bg-[#00C400] hover:bg-[#00ad00] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
              >
                {claimingBonus ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Gift className="w-3.5 h-3.5" />
                )}
                <span>Reclamar {welcomeBonusCredits} créditos</span>
              </button>
            </div>
          )}

          {/* Pending Award Alert (Shown only when user actually won and hasn't paid) */}
          {pendingAwardsCount > 0 && userSummary && (
            <div className="mt-5 px-4 py-3.5 rounded-xl bg-blue-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm text-blue-950">
                <Trophy className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  Tienes{' '}
                  <strong>
                    {pendingAwardsCount}{' '}
                    {pendingAwardsCount === 1 ? 'subasta ganada' : 'subastas ganadas'}
                  </strong>{' '}
                  pendiente de pago.
                </span>
              </div>
              <Link
                to={`/subastas/${userSummary.pendingPayments[0].id}`}
                className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>Completar pago</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 pt-6">
        {/* Clean Underline Tabs + Category Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-100 pb-3 mb-7">
          <div className="flex items-center gap-6 overflow-x-auto scrollbar-hide">
            {(
              [
                ['active', 'Activas', activeAuctions.length],
                ['scheduled', 'Próximas', scheduledAuctions.length],
                ['finished', 'Finalizadas', finishedAuctions.length],
              ] as const
            ).map(([tabKey, label, count]) => {
              const selected = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`pb-2.5 -mb-[13px] text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    selected
                      ? 'border-gray-900 text-gray-900'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <span>{label}</span>
                  <span className="text-xs font-normal text-gray-400 tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
            {categories.map((cat) => {
              const selected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#1E2E4F] text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Product Grid — Minimal Borders, Generous Whitespace */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-3 animate-pulse">
                <div className="w-full aspect-square bg-gray-100 rounded-2xl" />
                <div className="h-4 bg-gray-100 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
                <div className="h-10 bg-gray-100 rounded-xl" />
              </div>
            ))}
          </div>
        ) : currentList.length === 0 ? (
          <div className="py-16 text-center max-w-md mx-auto">
            <Gavel className="w-9 h-9 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-gray-900">
              {activeTab === 'active'
                ? 'No hay subastas activas en esta categoría'
                : activeTab === 'scheduled'
                  ? 'No hay próximas subastas programadas'
                  : 'Aún no hay subastas finalizadas'}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {activeTab === 'finished'
                ? 'Las subastas cerradas aparecerán aquí con su precio final y ganador.'
                : 'Prueba seleccionando otra categoría o pestaña.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-9">
            {currentList.map((auction) => {
              const displayPrice =
                auction.status === 'finished' && auction.finalPriceUsd !== null
                  ? auction.finalPriceUsd
                  : auction.currentPriceUsd;

              const statusLabel =
                auction.status === 'active'
                  ? 'En vivo'
                  : auction.status === 'scheduled'
                    ? 'Próxima'
                    : auction.status === 'paused'
                      ? 'Pausada'
                      : auction.status === 'cancelled'
                        ? 'Cancelada'
                        : 'Finalizada';

              return (
                <article key={auction.id} className="flex flex-col group">
                  {/* Studio Product Frame (Clean solid neutral canvas, zero badge overlays) */}
                  <Link
                    to={`/subastas/${auction.id}`}
                    className="bg-[#FAFAFB] rounded-2xl p-6 flex items-center justify-center aspect-[4/3] overflow-hidden mb-3.5 transition-colors group-hover:bg-gray-100/80"
                  >
                    <img
                      src={publicAsset(auction.images[0] || '/assets/products/woz-001-1.jpg')}
                      alt={auction.title}
                      referrerPolicy="no-referrer"
                      className="max-h-full w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </Link>

                  {/* Quiet 1-Line Unboxed Metadata */}
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                    <span
                      className={
                        auction.status === 'active'
                          ? 'text-[#009900] font-semibold'
                          : auction.status === 'scheduled'
                            ? 'text-blue-600 font-medium'
                            : 'text-gray-500'
                      }
                    >
                      {statusLabel}
                    </span>
                    <span>·</span>
                    <span className="truncate">{auction.category}</span>
                  </div>

                  {/* Product Title */}
                  <Link
                    to={`/subastas/${auction.id}`}
                    className="text-[15px] font-semibold text-gray-900 group-hover:text-[#009900] transition-colors line-clamp-2 min-h-[42px] leading-snug"
                  >
                    {auction.title}
                  </Link>

                  {/* Live Countdown Progress Bar (No nested gray box!) */}
                  <div className="mt-3">
                    <AuctionCountdown auction={auction} variant="card" />
                  </div>

                  {/* Price Row */}
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-xl font-bold text-gray-900 tabular-nums">
                        {formatUsd(displayPrice)}
                      </span>
                      <span className="text-xs text-gray-400 ml-1.5 tabular-nums">
                        {formatApproxGs(displayPrice)}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 line-through tabular-nums shrink-0">
                      {formatUsd(auction.retailReferenceUsd)}
                    </span>
                  </div>

                  {/* Contextual 1-Line Footer Info */}
                  <div className="mt-1.5 text-xs text-gray-500 min-h-[18px] truncate">
                    {auction.status === 'scheduled' && (
                      <>
                        Abre{' '}
                        {new Date(auction.startsAt).toLocaleString('es-PY', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </>
                    )}
                    {auction.status === 'finished' && (
                      <>
                        {auction.closeReason === 'reserve_unmet'
                          ? 'Reserva no alcanzada · Créditos devueltos'
                          : `Ganador: ${auction.winnerDisplayName || 'Sin pujas'}`}
                      </>
                    )}
                    {auction.status === 'active' && (
                      <>
                        {auction.reserveReached ? (
                          <span className="text-[#009900] font-medium">
                            Reserva alcanzada
                            {auction.lastBidderDisplayName
                              ? ` · Líder: ${auction.lastBidderDisplayName}`
                              : ''}
                          </span>
                        ) : auction.lastBidderDisplayName ? (
                          `Última puja: ${auction.lastBidderDisplayName} · Reserva ${auction.reserveProgressPercent}%`
                        ) : (
                          `Reserva mínima ${auction.reserveProgressPercent}% · +${formatUsd(auction.bidIncrementUsd)}/puja`
                        )}
                      </>
                    )}
                  </div>

                  {/* Single Clean Primary Button */}
                  <Link
                    to={`/subastas/${auction.id}`}
                    className={`mt-4 h-11 px-4 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                      auction.status === 'active'
                        ? 'bg-[#00C400] hover:bg-[#00ad00] text-white'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                    }`}
                  >
                    <span>
                      {auction.status === 'active'
                        ? 'Participar'
                        : auction.status === 'scheduled'
                          ? 'Ver subasta'
                          : 'Ver resultado'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuctionsHome;

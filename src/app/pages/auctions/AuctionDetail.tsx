import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  Gavel,
  Coins,
  ShieldCheck,
  AlertCircle,
  Truck,
  ChevronDown,
  Loader2,
  Check,
  Gift,
  Repeat,
  FlaskConical,
  ArrowUpRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/app/context/AuthContext';
import {
  useAuctions,
  formatUsd,
  formatApproxGs,
} from '@/app/context/AuctionsContext';
import { AuctionCountdown } from '@/app/components/auctions/AuctionCountdown';
import { WozPaymentModal } from '@/app/components/auctions/WozPaymentModal';
import { LiveBidRoomModal } from '@/app/components/auctions/LiveBidRoomModal';
import { AuctionResultModal } from '@/app/components/auctions/AuctionResultModal';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { publicAsset } from '@/app/utils/publicAsset';

const AuctionDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const {
    auctions,
    config,
    userSummary,
    fetchAuctionDetail,
    placeBid,
    setAutoBid,
    cancelAutoBid,
    claimWelcomeBonus,
    payAuctionAward,
    adminTriggerQaBid,
    adminSetQaSimulator,
  } = useAuctions();

  const auctionFromStore = auctions.find((a) => a.id === id) ?? null;
  const [fallbackAuction, setFallbackAuction] = useState(auctionFromStore);
  const [loadingDetail, setLoadingDetail] = useState(!auctionFromStore);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [bidding, setBidding] = useState(false);
  const [claimingBonus, setClaimingBonus] = useState(false);
  const [savingAutoBid, setSavingAutoBid] = useState(false);
  const [qaBusy, setQaBusy] = useState(false);
  const [liveRoomOpen, setLiveRoomOpen] = useState(false);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [showAwardPayment, setShowAwardPayment] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const shownResultForIdRef = useRef<string | null>(null);

  const auction = auctionFromStore ?? fallbackAuction;

  useEffect(() => {
    shownResultForIdRef.current = null;
    setLiveRoomOpen(false);
    setResultModalOpen(false);
  }, [id]);

  useEffect(() => {
    if (!auction) return;
    if (auction.status === 'finished' || auction.status === 'cancelled') {
      if (shownResultForIdRef.current !== auction.id) {
        shownResultForIdRef.current = auction.id;
        setLiveRoomOpen(false);
        setResultModalOpen(true);
      }
    }
  }, [auction?.id, auction?.status]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      const fresh = await fetchAuctionDetail(id);
      if (!active) return;
      if (fresh) setFallbackAuction(fresh);
      setLoadingDetail(false);
    })();
    return () => {
      active = false;
    };
  }, [id, fetchAuctionDetail]);

  if (loadingDetail) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="flex items-center gap-2 text-gray-500 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#00C400]" />
          <span>Cargando subasta...</span>
        </div>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="max-w-sm w-full text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-gray-400 mx-auto" />
          <h2 className="text-lg font-semibold text-gray-900">Subasta no encontrada</h2>
          <p className="text-sm text-gray-500">
            Esta subasta ya no está disponible.
          </p>
          <Link
            to="/subastas"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C400] text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a subastas</span>
          </Link>
        </div>
      </div>
    );
  }

  const images = auction.images.length > 0 ? auction.images : [publicAsset('/assets/products/woz-001-1.jpg')];
  const activeImg = images[Math.min(selectedImageIdx, images.length - 1)];
  const bidCostUsd = config?.bidCostUsd ?? 0.25;
  const welcomeBonusCredits = config?.welcomeBonusCredits ?? 5;
  const canClaimWelcome = Boolean(
    user && userSummary && !userSummary.welcomeBonusClaimed && welcomeBonusCredits > 0,
  );
  const userCredits = userSummary?.creditsBalance ?? 0;
  const isWinner = Boolean(user && auction.status === 'finished' && auction.winnerUserId === user.id);
  const isLatestBidder = Boolean(user && auction.lastBidderUserId === user.id);
  const isReserveUnmet = auction.status === 'finished' && auction.closeReason === 'reserve_unmet';
  const displayPrice =
    auction.status === 'finished' && auction.finalPriceUsd !== null
      ? auction.finalPriceUsd
      : auction.currentPriceUsd;
  const nextBidPrice = auction.currentPriceUsd + auction.bidIncrementUsd;

  const statusText =
    auction.status === 'active'
      ? 'En vivo'
      : auction.status === 'scheduled'
        ? 'Próxima'
        : auction.status === 'paused'
          ? 'Pausada'
          : auction.status === 'cancelled'
            ? 'Cancelada'
            : 'Finalizada';

  const handlePlaceBid = async () => {
    if (!user) {
      toast.error('Inicia sesión para realizar pujas.');
      navigate('/login');
      return;
    }
    if (userCredits < 1) {
      toast.error('No tienes créditos disponibles. Recarga para continuar.');
      navigate('/subastas/creditos');
      return;
    }
    setBidding(true);
    try {
      const res = await placeBid(auction.id);
      if (!liveRoomOpen) {
        toast.success(
          `Puja confirmada · ${formatUsd(res.auction.currentPriceUsd)} · Te quedan ${res.creditsBalance} créditos`,
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo registrar la puja.');
    } finally {
      setBidding(false);
    }
  };

  const handleClaimWelcome = async () => {
    setClaimingBonus(true);
    try {
      const res = await claimWelcomeBonus();
      if (!res.alreadyClaimed) {
        toast.success(`Recibiste ${res.creditsGranted} créditos gratis de bienvenida.`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo reclamar el bono.');
    } finally {
      setClaimingBonus(false);
    }
  };

  const userParticipated = Boolean(
    user &&
      (auction.recentBids.some((b) => b.userId === user.id) ||
        userSummary?.bids?.some((b) => b.auctionId === auction.id)),
  );

  const activeAutoBid =
    userSummary?.autoBids?.find((r) => r.auctionId === auction.id && r.active) ?? null;

  const handleActivateAutoBid = async (requestedMaxBids: number) => {
    if (!user) {
      navigate('/login');
      return;
    }
    const maxBids = Math.max(1, Math.min(500, Math.round(requestedMaxBids || 0)));
    if (userCredits < 1) {
      toast.error('Necesitas créditos disponibles para activar la puja automática.');
      navigate('/subastas/creditos');
      return;
    }
    setSavingAutoBid(true);
    try {
      const res = await setAutoBid(auction.id, maxBids);
      toast.success(
        `Puja automática activada (hasta ${res.rule.maxBids} pujas · quedan ${res.rule.remainingBids}).`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo activar la puja automática.');
    } finally {
      setSavingAutoBid(false);
    }
  };

  const handleCancelAutoBid = async () => {
    setSavingAutoBid(true);
    try {
      await cancelAutoBid(auction.id);
      toast.info('Puja automática detenida.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo detener la puja automática.');
    } finally {
      setSavingAutoBid(false);
    }
  };

  const handleQaSingleBid = async () => {
    setQaBusy(true);
    try {
      await adminTriggerQaBid(auction.id);
      toast.info('Puja de prueba QA lanzada (visible como Simulador QA).');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo lanzar puja de prueba.');
    } finally {
      setQaBusy(false);
    }
  };

  const handleToggleQaSimulator = async () => {
    setQaBusy(true);
    try {
      const nextState = !auction.qaSimulatorActive;
      await adminSetQaSimulator(auction.id, nextState, 8);
      toast.info(
        nextState
          ? 'Modo prueba QA activado (hasta 8 respuestas visibles al bajar el reloj).'
          : 'Modo prueba QA detenido.',
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo actualizar el modo prueba QA.');
    } finally {
      setQaBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-28 lg:pb-16">
      {/* Slim Top Breadcrumb Bar */}
      <div className="border-b border-gray-100">
        <div className="max-w-[1240px] mx-auto px-4 lg:px-8 h-12 flex items-center justify-between gap-3">
          <Link
            to="/subastas"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Woz Subastas</span>
          </Link>

          {user ? (
            <Link
              to="/subastas/creditos"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700 hover:text-[#009900] transition-colors"
            >
              <Coins className="w-4 h-4 text-[#00A800]" />
              <span className="tabular-nums">
                {userCredits.toLocaleString('es-PY')} créditos
              </span>
              <span className="text-[#009900] font-semibold">· Recargar</span>
            </Link>
          ) : (
            <Link to="/login" className="text-xs sm:text-sm font-semibold text-[#009900]">
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 lg:px-8 pt-5 lg:pt-8">
        {/* Transparent QA Test Mode Banner (Visible whenever admin turns on QA competition test) */}
        {auction.qaSimulatorActive && auction.status === 'active' && (
          <div className="mb-6 rounded-xl px-5 py-3.5 bg-amber-50 text-amber-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5">
              <FlaskConical className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>Modo prueba QA activo:</strong> el simulador visible responderá pujas para
                probar competencia y puja automática (sin costo ni impacto financiero).
              </span>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={handleToggleQaSimulator}
                disabled={qaBusy}
                className="font-semibold text-amber-800 hover:underline shrink-0 text-left sm:text-right"
              >
                Detener prueba QA
              </button>
            )}
          </div>
        )}

        {/* Main Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Clean Product Media Gallery */}
          <div className="lg:col-span-6 space-y-6">
            {/* Mobile-only Title above photo for instant context */}
            <div className="lg:hidden space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className={auction.status === 'active' ? 'text-[#009900] font-semibold' : ''}>
                  {statusText}
                </span>
                <span>·</span>
                <span>{auction.category}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  Woz Marketplace
                  <VerifiedBadge colorClass="text-blue-500" className="w-3.5 h-3.5" />
                </span>
              </div>
              <h1 className="text-xl font-bold text-gray-900 leading-snug">
                {auction.title}
              </h1>
            </div>

            {/* Studio Photo Stage (Clean off-white, zero nested border clutter) */}
            <div className="bg-[#FAFAFB] rounded-2xl flex items-center justify-center h-64 sm:h-96 lg:h-[460px] p-6 sm:p-10">
              <img
                src={publicAsset(activeImg)}
                alt={auction.title}
                referrerPolicy="no-referrer"
                className="max-h-full w-auto object-contain"
              />
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`w-16 h-16 rounded-xl p-1.5 bg-[#FAFAFB] shrink-0 transition-all ${
                      idx === selectedImageIdx
                        ? 'ring-2 ring-[#00C400]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={publicAsset(img)} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}

            {/* Product Details — Desktop sits cleanly below gallery; Mobile sits below bidding section */}
            <div className="hidden lg:block pt-4 border-t border-gray-100 space-y-6">
              <div>
                <h2 className="text-base font-semibold text-gray-900 mb-2">Sobre el producto</h2>
                <p className="text-sm text-gray-600 leading-relaxed">{auction.description}</p>
              </div>

              {auction.specs.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Características</h3>
                  <ul className="divide-y divide-gray-200/80 border-y border-gray-200/80">
                    {auction.specs.map((spec) => (
                      <li key={spec} className="py-3 flex items-start gap-2.5 text-sm text-gray-700">
                        <Check className="w-4 h-4 text-[#00A800] shrink-0 mt-0.5" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Collapsible Rules */}
              <div className="border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setRulesOpen((v) => !v)}
                  className="w-full flex items-center justify-between text-sm font-semibold text-gray-900 py-1"
                >
                  <span>Condiciones y reglas de participación</span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 transition-transform ${
                      rulesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {rulesOpen && (
                  <div className="mt-3 space-y-2.5 text-sm text-gray-600 leading-relaxed">
                    <p>{auction.conditions}</p>
                    {config && (
                      <ul className="space-y-1.5 pl-4 list-disc text-xs text-gray-500">
                        {config.participationRules.map((rule, i) => (
                          <li key={i}>{rule}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Clean Live Auction Console (Sticky on Desktop, Immediate on Mobile) */}
          <div className="lg:col-span-6 lg:sticky lg:top-[128px] space-y-6">
            {/* Desktop Title & Clean Unboxed Metadata */}
            <div className="hidden lg:block space-y-2">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className={auction.status === 'active' ? 'text-[#009900] font-semibold' : ''}>
                  {statusText}
                </span>
                <span>·</span>
                <span>{auction.category}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  Vendido por Woz Marketplace
                  <VerifiedBadge colorClass="text-blue-500" className="w-3.5 h-3.5" />
                </span>
              </div>
              <h1 className="text-2xl xl:text-[28px] font-bold text-gray-900 leading-tight text-balance">
                {auction.title}
              </h1>
            </div>

            {/* Live Hero Timer (Breathable, High-Clarity Progress Bar) */}
            <div className="py-4 border-y border-gray-100">
              <AuctionCountdown auction={auction} variant="hero" />
            </div>

            {/* Price & Leading Bidder Row */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs text-gray-500">
                  {auction.status === 'finished' ? 'Precio final adjudicado' : 'Precio actual'}
                </div>
                <div className="flex items-baseline gap-2.5 mt-0.5">
                  <span className="text-3xl sm:text-4xl font-bold text-gray-900 tabular-nums tracking-tight">
                    {formatUsd(displayPrice)}
                  </span>
                  <span className="text-xs font-medium text-gray-400">USD</span>
                </div>
                <div className="text-xs text-gray-500 tabular-nums mt-0.5">
                  {formatApproxGs(displayPrice)} · Referencia{' '}
                  <span className="line-through">{formatUsd(auction.retailReferenceUsd)}</span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                {auction.status === 'finished' ? (
                  <>
                    <div className="text-xs text-gray-500">
                      {isReserveUnmet ? 'Resultado' : 'Ganador'}
                    </div>
                    <div className="text-sm font-semibold text-gray-900 mt-0.5">
                      {isReserveUnmet
                        ? 'Sin adjudicar (créditos devueltos)'
                        : auction.winnerDisplayName || 'Sin pujas'}
                    </div>
                  </>
                ) : auction.lastBidderDisplayName ? (
                  <>
                    <div className="text-xs text-gray-500">
                      {isLatestBidder ? 'Vas ganando' : 'Último postor'}
                    </div>
                    <div
                      className={`text-sm font-semibold mt-0.5 ${
                        isLatestBidder ? 'text-[#009900]' : 'text-gray-900'
                      }`}
                    >
                      {auction.lastBidderDisplayName}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xs text-gray-500">Pujas registradas</div>
                    <div className="text-sm font-semibold text-gray-900 mt-0.5 tabular-nums">
                      0 pujas
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Primary Action Area: Open Dedicated Distraction-Free Live Bidding Room */}
            {auction.status === 'active' && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setLiveRoomOpen(true)}
                  className="w-full h-13 py-3.5 px-6 rounded-xl bg-[#00C400] hover:bg-[#00ad00] active:scale-[0.99] text-white font-semibold text-base transition-all flex items-center justify-center gap-2.5"
                >
                  <Gavel className="w-5 h-5" />
                  <span>Abrir sala de puja en vivo · {formatUsd(nextBidPrice)}</span>
                </button>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  {user ? (
                    <>
                      <span>
                        Saldo disponible:{' '}
                        <strong className={userCredits > 0 ? 'text-gray-900' : 'text-red-600'}>
                          {userCredits.toLocaleString('es-PY')} créditos
                        </strong>
                      </span>
                      <Link
                        to="/subastas/creditos"
                        className="font-semibold text-blue-600 hover:underline"
                      >
                        Comprar créditos
                      </Link>
                    </>
                  ) : (
                    <>
                      <span>Necesitas tu cuenta de Woz Marketplace</span>
                      <Link to="/login" className="font-semibold text-[#009900] hover:underline">
                        Iniciar sesión
                      </Link>
                    </>
                  )}
                </div>

                {canClaimWelcome && (
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-gray-200/80 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-gray-700">
                      <Gift className="w-3.5 h-3.5 text-[#009900] shrink-0" />
                      <span>
                        Tienes <strong>{welcomeBonusCredits} créditos gratis</strong> de bienvenida
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleClaimWelcome}
                      disabled={claimingBonus}
                      className="font-semibold text-[#009900] hover:underline disabled:opacity-60 shrink-0"
                    >
                      {claimingBonus ? 'Reclamando...' : 'Reclamar ahora'}
                    </button>
                  </div>
                )}

                {activeAutoBid && (
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-gray-200/80 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#009900] font-semibold">
                      <Repeat className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Puja automática activa · Quedan {activeAutoBid.remainingBids}/
                        {activeAutoBid.maxBids}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCancelAutoBid}
                      disabled={savingAutoBid}
                      className="font-semibold text-red-600 hover:underline disabled:opacity-60 shrink-0"
                    >
                      Detener
                    </button>
                  </div>
                )}
              </div>
            )}

            {(auction.status === 'finished' || auction.status === 'cancelled') && (
              <div className="flex flex-wrap items-center gap-2.5">
                {isWinner && auction.paymentStatus === 'pending' && (
                  <button
                    type="button"
                    onClick={() => setShowAwardPayment(true)}
                    className="flex-1 min-w-[200px] h-12 px-5 rounded-xl bg-[#00C400] hover:bg-[#00ad00] text-white font-semibold text-sm transition-colors"
                  >
                    Pagar con Woz Payments
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setResultModalOpen(true)}
                  className="flex-1 min-w-[180px] h-12 px-5 rounded-xl bg-[#1E2E4F] hover:bg-[#16233d] text-white font-semibold text-sm transition-colors"
                >
                  Ver resultado completo
                </button>
              </div>
            )}

            {auction.status === 'scheduled' && (
              <div className="py-4 border-y border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-sm text-gray-700">
                  Inicia el{' '}
                  <strong className="text-gray-900">
                    {new Date(auction.startsAt).toLocaleString('es-PY', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </strong>
                </div>
                <Link
                  to="/subastas/creditos"
                  className="px-4 py-2 rounded-xl bg-[#1E2E4F] hover:bg-[#16233d] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>Cargar créditos</span>
                </Link>
              </div>
            )}

            {/* Stacked Key-Value Terms List (Items Left, Values Right, Clean Gray Dividers) */}
            <div className="divide-y divide-gray-200/80 border-y border-gray-200/80 text-sm">
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-gray-500">Incremento</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  +{formatUsd(auction.bidIncrementUsd)}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-gray-500">Costo puja</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  1 crédito ({formatUsd(bidCostUsd)})
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-gray-500">Actividad</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  {auction.totalBids} {auction.totalBids === 1 ? 'puja' : 'pujas'}
                </span>
              </div>
            </div>

            {/* Transparent Reserve Progress (Unboxed Hairline Section) */}
            {(auction.status === 'active' || auction.status === 'paused') &&
              config?.enforceReservePrice !== false && (
                <div className="space-y-2 pb-4 border-b border-gray-200/80">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="text-gray-500">Reserva mínima de adjudicación</span>
                    {auction.reserveReached ? (
                      <span className="font-semibold text-[#009900]">
                        Alcanzada · Adjudicación garantizada
                      </span>
                    ) : (
                      <span className="font-semibold text-gray-900 tabular-nums">
                        {auction.reserveProgressPercent}%
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        auction.reserveReached ? 'bg-[#00C400]' : 'bg-[#1E2E4F]'
                      }`}
                      style={{
                        width: `${Math.min(100, Math.max(2, auction.reserveProgressPercent))}%`,
                      }}
                    />
                  </div>
                  <p className="text-[11.5px] text-gray-500 leading-relaxed">
                    {auction.reserveReached
                      ? 'La reserva ya se completó. El último postor cuando el reloj llegue a cero gana el producto automáticamente.'
                      : 'Si el reloj llega a cero antes de alcanzar el 100%, la subasta cierra sin adjudicar y se devuelve el 100% de tus créditos comprados (los gratis de bienvenida son de un solo uso).'}
                  </p>
                </div>
              )}

            {/* Compact Live Activity Preview with Direct Link to Live Room */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-semibold text-gray-900">Actividad reciente</h2>
                {auction.status === 'active' ? (
                  <button
                    type="button"
                    onClick={() => setLiveRoomOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#009900] hover:underline"
                  >
                    <span>Ver sala en vivo</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-xs text-gray-400">Historial final</span>
                )}
              </div>

              {auction.recentBids.length === 0 ? (
                <p className="text-sm text-gray-500 py-4 border-y border-gray-200/80">
                  Todavía no hay pujas. Abre la sala en vivo para iniciar el reloj de{' '}
                  {auction.countdownSeconds} segundos.
                </p>
              ) : (
                <div className="divide-y divide-gray-200/80 border-y border-gray-200/80">
                  {auction.recentBids.slice(0, 5).map((bid, idx) => {
                    const isMine = Boolean(user && bid.userId === user.id);
                    return (
                      <div
                        key={bid.id}
                        className={`py-2.5 flex items-center justify-between gap-3 text-sm ${
                          isMine ? 'bg-green-50/60 px-2 -mx-2 rounded-lg' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <span
                            className={`font-medium ${
                              isMine ? 'text-[#008a00]' : 'text-gray-900'
                            }`}
                          >
                            {isMine ? 'Tú' : bid.displayUsername}
                          </span>
                          {bid.isAutoBid && (
                            <span className="ml-1.5 text-[11px] font-medium text-blue-600">
                              Auto
                            </span>
                          )}
                          {bid.isQaTest && (
                            <span className="ml-1.5 text-[11px] font-medium text-amber-700">
                              Prueba QA
                            </span>
                          )}
                          {idx === 0 && auction.status === 'active' && (
                            <span className="ml-2 text-xs font-semibold text-[#009900]">Líder</span>
                          )}
                          <div className="text-xs text-gray-400 tabular-nums">
                            {new Date(bid.createdAt).toLocaleTimeString('es-PY', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </div>
                        </div>
                        <div className="text-right font-semibold text-gray-900 tabular-nums shrink-0">
                          {formatUsd(bid.priceAfterBidUsd)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quiet Guarantee Row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-500 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#00A800]" />
                <span>Woz Payments habilitado</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-blue-600" />
                <span>Enviado por Woz Marketplace</span>
              </span>
            </div>

            {/* Mobile-only Description, Gray-Divided Specs & Collapsible Rules */}
            <div className="lg:hidden pt-6 border-t border-gray-200/80 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900 mb-1.5">Sobre el producto</h2>
                <p className="text-sm text-gray-600 leading-relaxed">{auction.description}</p>
              </div>

              {auction.specs.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Características</h3>
                  <ul className="divide-y divide-gray-200/80 border-y border-gray-200/80">
                    {auction.specs.map((spec) => (
                      <li key={spec} className="py-3 flex items-start gap-2.5 text-sm text-gray-700">
                        <Check className="w-4 h-4 text-[#00A800] shrink-0 mt-0.5" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setRulesOpen((v) => !v)}
                  className="w-full flex items-center justify-between text-sm font-semibold text-gray-900 py-1"
                >
                  <span>Condiciones y reglas</span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 transition-transform ${
                      rulesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {rulesOpen && (
                  <div className="mt-3 space-y-2 text-sm text-gray-600 leading-relaxed">
                    <p>{auction.conditions}</p>
                    {config && (
                      <ul className="space-y-1.5 pl-4 list-disc text-xs text-gray-500">
                        {config.participationRules.map((rule, i) => (
                          <li key={i}>{rule}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM BAR — Opens Independent Live Bidding Room */}
      {auction.status === 'active' && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-gray-900 tabular-nums leading-none">
                  {formatUsd(displayPrice)}
                </span>
                <AuctionCountdown auction={auction} variant="compact" />
              </div>
              <div className="text-[11px] text-gray-500 mt-1 truncate">
                {user
                  ? `${userCredits.toLocaleString('es-PY')} créditos disponibles`
                  : 'Inicia sesión para pujar'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLiveRoomOpen(true)}
              className="h-12 px-5 rounded-xl bg-[#00C400] hover:bg-[#00ad00] active:scale-[0.98] text-white font-semibold text-sm transition-all inline-flex items-center gap-2 shrink-0"
            >
              <Gavel className="w-4 h-4" />
              <span>Pujar en vivo</span>
            </button>
          </div>
        </div>
      )}

      {/* Independent Real-Time Bidding Window (Zero Product Images Mixed In) */}
      <LiveBidRoomModal
        open={liveRoomOpen}
        onClose={() => setLiveRoomOpen(false)}
        auction={auction}
        config={config}
        currentUserId={user?.id ?? null}
        isAdmin={isAdmin}
        userCredits={userCredits}
        canClaimWelcome={canClaimWelcome}
        welcomeBonusCredits={welcomeBonusCredits}
        claimingBonus={claimingBonus}
        onClaimWelcome={handleClaimWelcome}
        bidding={bidding}
        onPlaceBid={handlePlaceBid}
        activeAutoBid={activeAutoBid}
        savingAutoBid={savingAutoBid}
        onActivateAutoBid={handleActivateAutoBid}
        onCancelAutoBid={handleCancelAutoBid}
        qaBusy={qaBusy}
        onQaSingleBid={handleQaSingleBid}
        onToggleQaSimulator={handleToggleQaSimulator}
      />

      {/* Full Result Modal on Close / Win / Loss / Reserve Unmet */}
      <AuctionResultModal
        open={resultModalOpen}
        onClose={() => setResultModalOpen(false)}
        auction={auction}
        currentUserId={user?.id ?? null}
        userParticipated={userParticipated}
        onOpenAwardPayment={() => setShowAwardPayment(true)}
      />

      {/* Winner Final Award Payment Modal */}
      {isWinner && auction.paymentStatus === 'pending' && (
        <WozPaymentModal
          open={showAwardPayment}
          onClose={() => setShowAwardPayment(false)}
          mode="award"
          title="Pagar producto adjudicado"
          subtitle="Completa el pago de tu subasta ganada con Woz Payments"
          amountUsd={auction.finalPriceUsd ?? auction.currentPriceUsd}
          summaryRows={[
            { label: 'Producto', value: auction.title },
            { label: 'Valor de referencia', value: formatUsd(auction.retailReferenceUsd) },
            {
              label: 'Precio adjudicado',
              value: formatUsd(auction.finalPriceUsd ?? auction.currentPriceUsd),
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
              auctionId: auction.id,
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

export default AuctionDetail;

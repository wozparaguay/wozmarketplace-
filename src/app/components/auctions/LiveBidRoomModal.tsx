import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import {
  X,
  Gavel,
  Coins,
  Repeat,
  Gift,
  Loader2,
  FlaskConical,
  Plus,
} from 'lucide-react';
import { formatUsd, formatApproxGs } from '@/app/context/AuctionsContext';
import { AuctionCountdown } from '@/app/components/auctions/AuctionCountdown';
import type { Auction, AuctionConfig, AutoBidRule } from '@/shared/auctionsTypes';

interface LiveBidRoomModalProps {
  open: boolean;
  onClose: () => void;
  auction: Auction;
  config: AuctionConfig | null;
  currentUserId: number | null;
  isAdmin: boolean;
  userCredits: number;
  canClaimWelcome: boolean;
  welcomeBonusCredits: number;
  claimingBonus: boolean;
  onClaimWelcome: () => void;
  bidding: boolean;
  onPlaceBid: () => void;
  activeAutoBid: AutoBidRule | null;
  savingAutoBid: boolean;
  onActivateAutoBid: (maxBids: number) => void;
  onCancelAutoBid: () => void;
  qaBusy: boolean;
  onQaSingleBid: () => void;
  onToggleQaSimulator: () => void;
}

export const LiveBidRoomModal: React.FC<LiveBidRoomModalProps> = ({
  open,
  onClose,
  auction,
  config,
  currentUserId,
  isAdmin,
  userCredits,
  canClaimWelcome,
  welcomeBonusCredits,
  claimingBonus,
  onClaimWelcome,
  bidding,
  onPlaceBid,
  activeAutoBid,
  savingAutoBid,
  onActivateAutoBid,
  onCancelAutoBid,
  qaBusy,
  onQaSingleBid,
  onToggleQaSimulator,
}) => {
  const [autoBidOpen, setAutoBidOpen] = useState(false);
  const [autoBidMaxInput, setAutoBidMaxInput] = useState('10');

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  const isLatestBidder = Boolean(currentUserId && auction.lastBidderUserId === currentUserId);
  const nextBidPrice = auction.currentPriceUsd + auction.bidIncrementUsd;
  const isActive = auction.status === 'active';
  const myBidsCount = currentUserId
    ? auction.recentBids.filter((b) => b.userId === currentUserId).length
    : 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-[2px] flex items-stretch sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Sala de puja en vivo: ${auction.title}`}
    >
      <div className="bg-white w-full h-full max-h-full sm:h-[min(86%,740px)] sm:max-h-[88%] sm:max-w-[540px] sm:rounded-2xl shadow-2xl flex flex-col min-h-0 overflow-hidden">
        {/* Clean Top Header — No Product Photos */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-gray-200/80 flex items-center justify-between gap-3 shrink-0 bg-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span
                className={`inline-flex items-center gap-1.5 font-semibold ${
                  isActive ? 'text-[#009900]' : 'text-gray-500'
                }`}
              >
                {isActive && (
                  <span className="w-2 h-2 rounded-full bg-[#00C400] animate-pulse" />
                )}
                <span>{isActive ? 'Sala en vivo' : 'Subasta cerrada'}</span>
              </span>
              <span>·</span>
              <span className="tabular-nums">{auction.totalBids} pujas</span>
            </div>
            <h2 className="text-[15px] font-bold text-gray-900 truncate mt-0.5">
              {auction.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-900 flex items-center justify-center shrink-0 transition-colors"
            aria-label="Cerrar ventana de puja"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Telemetry Band: Timer + Price + Leading Status + Reserve */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-gray-200/80 space-y-3 shrink-0 bg-[#FAFAFB]">
          <AuctionCountdown auction={auction} variant="hero" />

          <div className="flex items-end justify-between gap-3 pt-0.5">
            <div>
              <div className="text-xs text-gray-500">Precio actual</div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-gray-900 tabular-nums tracking-tight">
                  {formatUsd(auction.currentPriceUsd)}
                </span>
                <span className="text-xs text-gray-500 tabular-nums">
                  {formatApproxGs(auction.currentPriceUsd)}
                </span>
              </div>
            </div>

            <div className="text-right min-w-0">
              <div className="text-xs text-gray-500">
                {isLatestBidder
                  ? 'Estado'
                  : auction.lastBidderDisplayName
                    ? 'Líder actual'
                    : 'Sin postores'}
              </div>
              <div
                className={`text-sm font-semibold truncate ${
                  isLatestBidder
                    ? 'text-[#009900]'
                    : auction.lastBidderDisplayName
                      ? 'text-gray-900'
                      : 'text-gray-400'
                }`}
              >
                {isLatestBidder
                  ? 'Vas ganando'
                  : auction.lastBidderDisplayName || 'Sé el primero'}
              </div>
            </div>
          </div>

          {config?.enforceReservePrice !== false && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-gray-500">
                <span>Reserva mínima</span>
                <span
                  className={`font-semibold tabular-nums ${
                    auction.reserveReached ? 'text-[#009900]' : 'text-gray-800'
                  }`}
                >
                  {auction.reserveReached
                    ? 'Alcanzada · Adjudicación garantizada'
                    : `${auction.reserveProgressPercent}%`}
                </span>
              </div>
              <div className="h-1.5 w-full bg-gray-200/80 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    auction.reserveReached ? 'bg-[#00C400]' : 'bg-[#1E2E4F]'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(2, auction.reserveProgressPercent))}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Real-Time Bid Feed (Scrollable Middle, Guaranteed min-h-0 so Dock Never Clips) */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-3">
          <div className="flex items-center justify-between text-xs text-gray-500 pb-2 border-b border-gray-200/80">
            <span className="font-semibold text-gray-900">Pujas en tiempo real</span>
            <span className="tabular-nums">
              {myBidsCount > 0 ? `Tus pujas recientes: ${myBidsCount}` : 'Actualización en vivo'}
            </span>
          </div>

          {auction.recentBids.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-500">
              Todavía no hay pujas. Presiona el botón verde para iniciar el reloj de{' '}
              {auction.countdownSeconds} segundos.
            </div>
          ) : (
            <div className="divide-y divide-gray-200/80">
              {auction.recentBids.map((bid, idx) => {
                const isMine = Boolean(currentUserId && bid.userId === currentUserId);
                return (
                  <div
                    key={bid.id}
                    className={`py-2.5 px-2.5 -mx-2.5 flex items-center justify-between gap-3 transition-colors ${
                      isMine ? 'bg-green-50/70' : ''
                    }`}
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          isMine
                            ? 'bg-[#00C400]'
                            : bid.isQaTest
                              ? 'bg-amber-500'
                              : idx === 0
                                ? 'bg-[#1E2E4F]'
                                : 'bg-gray-300'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center flex-wrap gap-1.5 text-sm">
                          <span
                            className={`font-semibold truncate ${
                              isMine ? 'text-[#008a00]' : 'text-gray-900'
                            }`}
                          >
                            {isMine ? 'Tú' : bid.displayUsername}
                          </span>
                          {bid.isAutoBid && (
                            <span className="text-[11px] font-medium text-blue-600">Auto</span>
                          )}
                          {bid.isQaTest && (
                            <span className="text-[11px] font-medium text-amber-700">
                              Prueba QA
                            </span>
                          )}
                          {idx === 0 && isActive && (
                            <span className="text-[11px] font-semibold text-[#009900]">
                              · Líder
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-gray-400 tabular-nums">
                          {new Date(bid.createdAt).toLocaleTimeString('es-PY', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-sm font-bold text-gray-900">
                        {formatUsd(bid.priceAfterBidUsd)}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        +{formatUsd(bid.bidIncrementUsd)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Always-Visible Bottom Action Dock (Tactile, High-Contrast Buttons, Zero Clipping) */}
        <div className="px-4 sm:px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-gray-200 bg-white shadow-[0_-6px_24px_rgba(15,23,42,0.06)] space-y-2.5 shrink-0">
          {isActive ? (
            <>
              {/* Expandable Auto-Bid Drawer (Opens Cleanly Above Action Buttons) */}
              {currentUserId && autoBidOpen && !activeAutoBid && (
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-gray-900">
                      Configurar límite de puja automática
                    </span>
                    <button
                      type="button"
                      onClick={() => setAutoBidOpen(false)}
                      className="text-gray-500 hover:text-gray-800 font-medium"
                    >
                      Cerrar
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[5, 10, 25, 50].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAutoBidMaxInput(String(preset))}
                        className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                          autoBidMaxInput === String(preset)
                            ? 'bg-[#1E2E4F] text-white'
                            : 'bg-white border border-gray-200 text-gray-800 hover:bg-gray-100'
                        }`}
                      >
                        {preset} pujas
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max="500"
                      value={autoBidMaxInput}
                      onChange={(e) => setAutoBidMaxInput(e.target.value)}
                      className="flex-1 h-10 px-3 rounded-lg bg-white border border-gray-200 text-sm font-medium text-gray-900 tabular-nums"
                      aria-label="Límite personalizado de pujas automáticas"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const n = Math.max(
                          1,
                          Math.min(500, Math.round(Number(autoBidMaxInput) || 10)),
                        );
                        onActivateAutoBid(n);
                        setAutoBidOpen(false);
                      }}
                      disabled={savingAutoBid}
                      className="h-10 px-4 rounded-lg bg-[#1E2E4F] hover:bg-[#16233d] disabled:opacity-60 text-white text-xs font-semibold transition-colors shrink-0"
                    >
                      {savingAutoBid ? 'Activando...' : 'Activar auto-puja'}
                    </button>
                  </div>
                </div>
              )}

              {/* Welcome Bonus Bar (Only if Unclaimed) */}
              {canClaimWelcome && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-green-50 border border-green-200/70 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-green-900 font-medium">
                    <Gift className="w-4 h-4 text-[#009900] shrink-0" />
                    <span>{welcomeBonusCredits} créditos gratis disponibles</span>
                  </span>
                  <button
                    type="button"
                    onClick={onClaimWelcome}
                    disabled={claimingBonus}
                    className="h-8 px-3 rounded-lg bg-[#00C400] hover:bg-[#00ad00] text-white font-semibold shrink-0 transition-colors"
                  >
                    {claimingBonus ? 'Cargando...' : 'Reclamar'}
                  </button>
                </div>
              )}

              {/* Primary Full-Width Bid Button */}
              <button
                type="button"
                onClick={onPlaceBid}
                disabled={bidding}
                className="w-full h-14 px-5 rounded-xl bg-[#00C400] hover:bg-[#00ad00] active:scale-[0.985] disabled:opacity-60 text-white font-semibold text-base transition-all flex items-center justify-between gap-3 shadow-sm"
              >
                <span className="inline-flex items-center gap-2.5">
                  {bidding ? (
                    <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                  ) : (
                    <Gavel className="w-5 h-5 shrink-0" />
                  )}
                  <span>
                    {bidding ? 'Enviando puja...' : `Pujar por ${formatUsd(nextBidPrice)}`}
                  </span>
                </span>
                <span className="text-xs font-semibold bg-black/15 px-2.5 py-1 rounded-lg tabular-nums shrink-0">
                  1 crédito
                </span>
              </button>

              {/* Secondary Ergonomic 2-Button Row: Auto-Bid + Credits/Recharge */}
              <div className="grid grid-cols-2 gap-2">
                {currentUserId ? (
                  activeAutoBid ? (
                    <button
                      type="button"
                      onClick={onCancelAutoBid}
                      disabled={savingAutoBid}
                      className="h-11 px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Repeat className="w-4 h-4 shrink-0" />
                      <span className="truncate">
                        Detener ({activeAutoBid.remainingBids}/{activeAutoBid.maxBids})
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAutoBidOpen((v) => !v)}
                      className={`h-11 px-3 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                        autoBidOpen
                          ? 'border-[#1E2E4F] bg-[#1E2E4F] text-white'
                          : 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900'
                      }`}
                    >
                      <Repeat className="w-4 h-4 shrink-0" />
                      <span>Puja automática</span>
                    </button>
                  )
                ) : (
                  <Link
                    to="/login"
                    onClick={onClose}
                    className="h-11 px-3 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 text-xs sm:text-sm font-semibold inline-flex items-center justify-center transition-colors"
                  >
                    Iniciar sesión
                  </Link>
                )}

                <Link
                  to="/subastas/creditos"
                  onClick={onClose}
                  className="h-11 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-900 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 tabular-nums transition-colors"
                >
                  <Coins className="w-4 h-4 text-[#00A800] shrink-0" />
                  <span>
                    {currentUserId
                      ? `${userCredits.toLocaleString('es-PY')} créd.`
                      : 'Créditos'}
                  </span>
                  <Plus className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                </Link>
              </div>

              {/* Admin-Only QA Test Controls (Clean Full-Width 2-Button Grid) */}
              {isAdmin && (
                <div className="pt-2 border-t border-gray-200/80 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onQaSingleBid}
                    disabled={qaBusy}
                    className="h-10 px-3 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 disabled:opacity-60 text-gray-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>+1 prueba QA</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleQaSimulator}
                    disabled={qaBusy}
                    className={`h-10 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60 transition-colors ${
                      auction.qaSimulatorActive
                        ? 'bg-amber-600 hover:bg-amber-700 text-white'
                        : 'bg-[#1E2E4F] hover:bg-[#16233d] text-white'
                    }`}
                  >
                    <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                    <span>{auction.qaSimulatorActive ? 'Detener QA' : 'Auto QA (8)'}</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full h-12 rounded-xl bg-[#1E2E4F] hover:bg-[#16233d] text-white font-semibold text-sm transition-colors"
            >
              Cerrar ventana
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

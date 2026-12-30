import { useEffect, useRef, useState } from 'react';
import { Clock, PauseCircle, CheckCircle2, Ban, CalendarClock } from 'lucide-react';
import { useAuctions } from '@/app/context/AuctionsContext';
import type { Auction } from '@/shared/auctionsTypes';

interface AuctionCountdownProps {
  auction: Auction;
  variant?: 'card' | 'hero' | 'compact';
  size?: 'sm' | 'lg';
}

function formatDurationMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${String(mins).padStart(2, '0')}m`;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const AuctionCountdown = ({
  auction,
  variant,
  size = 'sm',
}: AuctionCountdownProps) => {
  const resolvedVariant = variant ?? (size === 'lg' ? 'hero' : 'card');
  const { getServerNow } = useAuctions();
  const [now, setNow] = useState<number>(() => getServerNow());
  const [justReset, setJustReset] = useState(false);
  const prevEndsAtRef = useRef<string | null>(auction.endsAt);

  const needsFastTick =
    (auction.status === 'active' && Boolean(auction.endsAt)) || auction.status === 'scheduled';

  useEffect(() => {
    if (auction.endsAt && prevEndsAtRef.current && auction.endsAt !== prevEndsAtRef.current) {
      setJustReset(true);
      const t = setTimeout(() => setJustReset(false), 380);
      prevEndsAtRef.current = auction.endsAt;
      return () => clearTimeout(t);
    }
    prevEndsAtRef.current = auction.endsAt;
  }, [auction.endsAt]);

  useEffect(() => {
    setNow(getServerNow());
    if (!needsFastTick) return;
    const interval = setInterval(
      () => setNow(getServerNow()),
      auction.status === 'active' ? 50 : 1000,
    );
    return () => clearInterval(interval);
  }, [needsFastTick, auction.status, auction.endsAt, auction.startsAt, getServerNow]);

  // Terminal & non-running states
  if (auction.status === 'finished') {
    return (
      <div className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500">
        <CheckCircle2 className="w-4 h-4 text-gray-400 shrink-0" />
        <span>Finalizada</span>
      </div>
    );
  }

  if (auction.status === 'cancelled') {
    return (
      <div className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600">
        <Ban className="w-4 h-4 shrink-0" />
        <span>Cancelada</span>
      </div>
    );
  }

  if (auction.status === 'paused') {
    const remSec = auction.pausedRemainingMs ? Math.ceil(auction.pausedRemainingMs / 1000) : null;
    return (
      <div className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 tabular-nums">
        <PauseCircle className="w-4 h-4 shrink-0" />
        <span>Pausada{remSec !== null ? ` · ${remSec} s` : ''}</span>
      </div>
    );
  }

  if (auction.status === 'scheduled') {
    const remaining = Math.max(0, Date.parse(auction.startsAt) - now);
    return (
      <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E2E4F] tabular-nums">
        <CalendarClock className="w-4 h-4 text-blue-600 shrink-0" />
        <span>Abre en {formatDurationMs(remaining)}</span>
      </div>
    );
  }

  // Active auction waiting for first real bid
  if (!auction.endsAt) {
    if (resolvedVariant === 'compact') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 tabular-nums">
          <Clock className="w-3.5 h-3.5 text-[#00A800]" />
          <span>{auction.countdownSeconds} s</span>
        </span>
      );
    }

    if (resolvedVariant === 'hero') {
      return (
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="text-4xl sm:text-[42px] font-bold tracking-tight text-gray-900 tabular-nums leading-none">
                00:{String(auction.countdownSeconds).padStart(2, '0')}
              </span>
              <span className="text-xs font-medium text-gray-500">
                Listo para iniciar
              </span>
            </div>
            <span className="text-xs text-gray-500 tabular-nums">
              +{auction.countdownSeconds} s por puja
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full w-full rounded-full bg-[#00C400] origin-left transition-transform duration-150"
              style={{ transform: 'scaleX(1)' }}
            />
          </div>
          <p className="text-xs text-gray-500">
            El reloj comienza con la primera puja válida.
          </p>
        </div>
      );
    }

    // Card variant
    return (
      <div className="space-y-1.5 w-full">
        <div className="flex items-center justify-between text-xs tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
            <Clock className="w-3.5 h-3.5 text-[#00A800]" />
            <span>00:{String(auction.countdownSeconds).padStart(2, '0')}</span>
          </span>
          <span className="text-gray-500">Sin pujas aún</span>
        </div>
        <div className="h-1 w-full rounded-full bg-gray-100 overflow-hidden">
          <div className="h-full w-full rounded-full bg-[#00C400]/75" />
        </div>
      </div>
    );
  }

  // Active live countdown
  const totalWindowMs = Math.max(1000, auction.countdownSeconds * 1000);
  const remainingMs = Math.max(0, Date.parse(auction.endsAt) - now);
  const progress = Math.max(0, Math.min(1, remainingMs / totalWindowMs));
  const remainingSec = remainingMs / 1000;
  const isUrgent = remainingSec <= 4 && remainingSec > 0;
  const isWarning = remainingSec <= 6 && remainingSec > 4;
  const isClosing = remainingMs === 0;

  const displayTime = isClosing
    ? '00:00'
    : remainingSec < 10
      ? `00:0${remainingSec.toFixed(1)}`
      : formatDurationMs(remainingMs);

  const barColor = isClosing
    ? 'bg-gray-400'
    : isUrgent
      ? 'bg-red-600'
      : isWarning
        ? 'bg-amber-500'
        : 'bg-[#00C400]';

  const textColor = isClosing
    ? 'text-gray-500'
    : isUrgent
      ? 'text-red-600'
      : isWarning
        ? 'text-amber-700'
        : 'text-[#009900]';

  if (resolvedVariant === 'compact') {
    return (
      <span
        className={`inline-flex items-center gap-1 text-sm font-bold tabular-nums transition-transform duration-150 ${textColor} ${
          justReset ? 'scale-105' : ''
        }`}
      >
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{isClosing ? 'Cerrando' : displayTime}</span>
      </span>
    );
  }

  if (resolvedVariant === 'hero') {
    return (
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-3">
          <div
            className={`flex items-baseline gap-2.5 transition-transform duration-150 ${
              justReset ? 'scale-[1.03]' : ''
            }`}
          >
            <span
              className={`text-4xl sm:text-[42px] font-bold tracking-tight tabular-nums leading-none ${textColor}`}
            >
              {isClosing ? '00:00' : displayTime}
            </span>
            <span className={`text-xs font-semibold ${textColor}`}>
              {isClosing
                ? 'Cerrando subasta...'
                : isUrgent
                  ? 'Últimos segundos'
                  : 'En curso'}
            </span>
          </div>
          <span className="text-xs text-gray-500 tabular-nums">
            Se reinicia a {auction.countdownSeconds} s
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
          <div
            className={`h-full w-full rounded-full origin-left ${barColor}`}
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </div>
    );
  }

  // Card variant
  return (
    <div className="space-y-1.5 w-full">
      <div className="flex items-center justify-between text-xs tabular-nums">
        <span className={`inline-flex items-center gap-1.5 font-bold ${textColor}`}>
          <Clock className="w-3.5 h-3.5" />
          <span>{isClosing ? 'Cerrando...' : displayTime}</span>
        </span>
        <span className="text-gray-500">
          {auction.totalBids} {auction.totalBids === 1 ? 'puja' : 'pujas'}
        </span>
      </div>
      <div className="h-1 w-full rounded-full bg-gray-100 overflow-hidden">
        <div
          className={`h-full w-full rounded-full origin-left ${barColor}`}
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
};

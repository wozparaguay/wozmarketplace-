import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/app/context/AuthContext';
import { useNotifications } from '@/app/context/NotificationContext';
import type {
  AdminAuditLog,
  Auction,
  AuctionBid,
  AuctionConfig,
  AuctionParticipantSummary,
  AuctionStatus,
  AutoBidRule,
  AwardPaymentRecord,
  CreditPurchase,
  FinancialGranularity,
  FinancialMetrics,
  OperatingExpense,
  UserAuctionSummary,
  WozPaymentMethodId,
  WsAuctionEvent,
} from '@/shared/auctionsTypes';

export const USD_TO_PYG = 7300;

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatUsdShort(amount: number): string {
  const isWhole = Math.abs(amount - Math.round(amount)) < 0.001;
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatApproxGs(amountUsd: number): string {
  const gs = Math.round(amountUsd * USD_TO_PYG);
  return `Gs. ${gs.toLocaleString('es-PY')}`;
}

interface AdminCreateAuctionPayload {
  title: string;
  category: string;
  description: string;
  specs: string[];
  conditions: string;
  images: string[];
  retailReferenceUsd: number;
  productCostUsd: number;
  startingPriceUsd: number;
  bidIncrementUsd?: number;
  countdownSeconds?: number;
  targetMarginPercent?: number;
  status: 'scheduled' | 'active';
  startsAt: string;
}

interface AuctionsContextValue {
  auctions: Auction[];
  config: AuctionConfig | null;
  userSummary: UserAuctionSummary | null;
  loading: boolean;
  serverTimeOffsetMs: number;
  getServerNow: () => number;
  refreshPublic: () => Promise<void>;
  refreshUserSummary: () => Promise<void>;
  fetchAuctionDetail: (id: string) => Promise<Auction | null>;
  placeBid: (auctionId: string) => Promise<{ auction: Auction; bid: AuctionBid; creditsBalance: number }>;
  setAutoBid: (
    auctionId: string,
    maxBids: number,
  ) => Promise<{ rule: AutoBidRule; auction: Auction; creditsBalance: number }>;
  cancelAutoBid: (auctionId: string) => Promise<void>;
  purchaseCredits: (params: {
    packageId: string;
    paymentMethod: WozPaymentMethodId;
    transactionId: string;
  }) => Promise<{ purchase: CreditPurchase; creditsBalance: number; idempotentReplay: boolean }>;
  claimWelcomeBonus: () => Promise<{
    creditsGranted: number;
    creditsBalance: number;
    alreadyClaimed: boolean;
  }>;
  payAuctionAward: (params: {
    auctionId: string;
    paymentMethod: WozPaymentMethodId;
    transactionId: string;
    deliveryAddress: string;
    deliveryCity: string;
    deliveryPhone: string;
  }) => Promise<{ auction: Auction; payment: AwardPaymentRecord }>;
  // Admin methods
  fetchAdminOverview: () => Promise<{
    auctions: Auction[];
    config: AuctionConfig;
    participants: AuctionParticipantSummary[];
    recentBids: AuctionBid[];
    auditLogs: AdminAuditLog[];
  }>;
  adminCreateAuction: (payload: AdminCreateAuctionPayload) => Promise<Auction>;
  adminUpdateAuction: (auctionId: string, payload: Partial<AdminCreateAuctionPayload>) => Promise<Auction>;
  adminSetAuctionStatus: (auctionId: string, status: AuctionStatus) => Promise<Auction>;
  adminTriggerQaBid: (auctionId: string) => Promise<{ auction: Auction; bid: AuctionBid }>;
  adminSetQaSimulator: (auctionId: string, enabled: boolean, maxReplies?: number) => Promise<Auction>;
  adminDeleteAuction: (auctionId: string) => Promise<void>;
  adminUpdateConfig: (payload: Partial<Omit<AuctionConfig, 'updatedAt'>>) => Promise<AuctionConfig>;
  fetchAdminFinance: (granularity: FinancialGranularity) => Promise<FinancialMetrics>;
  adminAddExpense: (payload: {
    label: string;
    category: OperatingExpense['category'];
    amountUsd: number;
    notes?: string;
  }) => Promise<OperatingExpense>;
  adminDeleteExpense: (expenseId: string) => Promise<void>;
}

const AuctionsContext = createContext<AuctionsContextValue | undefined>(undefined);

function upsertAuction(list: Auction[], incoming: Auction): Auction[] {
  const idx = list.findIndex((a) => a.id === incoming.id);
  if (idx === -1) return [incoming, ...list];
  const next = list.slice();
  next[idx] = incoming;
  return next;
}

export const AuctionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();

  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [config, setConfig] = useState<AuctionConfig | null>(null);
  const [userSummary, setUserSummary] = useState<UserAuctionSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [serverTimeOffsetMs, setServerTimeOffsetMs] = useState<number>(0);

  // Security: session Bearer token stays strictly in React memory ref (never localStorage)
  const tokenRef = useRef<string | null>(null);
  const tokenUserIdRef = useRef<number | null>(null);
  const pendingAuthPromiseRef = useRef<Promise<string | null> | null>(null);
  const notifiedWinsRef = useRef<Set<string>>(new Set());

  const syncServerTime = useCallback((serverTime?: number) => {
    if (typeof serverTime === 'number' && Number.isFinite(serverTime)) {
      setServerTimeOffsetMs(serverTime - Date.now());
    }
  }, []);

  const getServerNow = useCallback(() => Date.now() + serverTimeOffsetMs, [serverTimeOffsetMs]);

  const ensureSessionToken = useCallback(async (): Promise<string | null> => {
    if (!user) {
      tokenRef.current = null;
      tokenUserIdRef.current = null;
      return null;
    }
    if (tokenRef.current && tokenUserIdRef.current === user.id) {
      return tokenRef.current;
    }
    if (pendingAuthPromiseRef.current) {
      return pendingAuthPromiseRef.current;
    }

    const promise = (async () => {
      try {
        const res = await fetch('/api/auctions/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            username: user.username,
            role: user.role,
          }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        syncServerTime(data.serverTime);
        tokenRef.current = data.token;
        tokenUserIdRef.current = user.id;
        return data.token as string;
      } catch {
        return null;
      } finally {
        pendingAuthPromiseRef.current = null;
      }
    })();

    pendingAuthPromiseRef.current = promise;
    return promise;
  }, [user, syncServerTime]);

  const authFetch = useCallback(
    async <T,>(url: string, init: RequestInit = {}, requireLogin = true): Promise<T> => {
      const token = await ensureSessionToken();
      if (requireLogin && !token) {
        throw new Error('Debes iniciar sesión para realizar esta acción.');
      }
      const headers = new Headers(init.headers);
      if (!headers.has('Content-Type') && init.body) {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(url, { ...init, headers });
      const data = await res.json().catch(() => ({}));
      if (data?.serverTime) syncServerTime(data.serverTime);
      if (!res.ok) {
        throw new Error(data?.error || 'Error al comunicarse con Woz Subastas.');
      }
      return data as T;
    },
    [ensureSessionToken, syncServerTime],
  );

  const refreshPublic = useCallback(async () => {
    try {
      const data = await authFetch<{
        auctions: Auction[];
        config: AuctionConfig;
        serverTime: number;
      }>('/api/auctions', { method: 'GET' }, false);
      setAuctions(data.auctions);
      setConfig(data.config);
    } catch {
      // ignore transient network errors on background refresh
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  const refreshUserSummary = useCallback(async () => {
    if (!user) {
      setUserSummary(null);
      return;
    }
    try {
      const data = await authFetch<{ summary: UserAuctionSummary }>('/api/auctions/me/summary');
      setUserSummary(data.summary);
    } catch {
      // ignore transient errors
    }
  }, [user, authFetch]);

  // Initial load + reload when user logs in/out
  useEffect(() => {
    tokenRef.current = null;
    tokenUserIdRef.current = null;
    let active = true;
    (async () => {
      await ensureSessionToken();
      if (!active) return;
      await refreshPublic();
      if (!active) return;
      await refreshUserSummary();
    })();
    return () => {
      active = false;
    };
  }, [user?.id, user?.role, ensureSessionToken, refreshPublic, refreshUserSummary]);

  // Real-time WebSocket subscription with exponential backoff reconnect
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0;
    let disposed = false;

    const connect = () => {
      if (disposed) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/auctions`;
      try {
        ws = new WebSocket(wsUrl);
      } catch {
        scheduleReconnect();
        return;
      }

      ws.onopen = () => {
        attempt = 0;
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as WsAuctionEvent;
          if (msg.serverTime) syncServerTime(msg.serverTime);

          if (msg.type === 'auction:created' || msg.type === 'auction:updated') {
            setAuctions((prev) => upsertAuction(prev, msg.auction));
          } else if (msg.type === 'auction:bid') {
            setAuctions((prev) => upsertAuction(prev, msg.auction));
            if (user && msg.bid.userId === user.id) {
              refreshUserSummary();
            }
          } else if (msg.type === 'auction:finished') {
            setAuctions((prev) => upsertAuction(prev, msg.auction));
            if (user) {
              refreshUserSummary();
            }
          } else if (msg.type === 'winner:notified') {
            if (user && msg.winnerUserId === user.id && !notifiedWinsRef.current.has(msg.auctionId)) {
              notifiedWinsRef.current.add(msg.auctionId);
              const priceTxt = formatUsd(msg.finalPriceUsd);
              addNotification({
                type: 'promo',
                title: `¡Ganaste la subasta: ${msg.auctionTitle}!`,
                message: `Precio final adjudicado: ${priceTxt}. Completa el pago desde Woz Subastas o tu perfil para coordinar el envío.`,
                actionUrl: `/subastas/${msg.auctionId}`,
              });
              toast.success(
                `¡Felicitaciones! Ganaste "${msg.auctionTitle}" por ${priceTxt}. Completa el pago para recibir tu producto.`,
                { duration: 8000 },
              );
              refreshUserSummary();
            }
          } else if (msg.type === 'config:updated') {
            setConfig(msg.config);
          }
        } catch {
          // ignore malformed WS frames
        }
      };

      ws.onclose = () => {
        if (!disposed) scheduleReconnect();
      };

      ws.onerror = () => {
        try {
          ws?.close();
        } catch {
          // ignore
        }
      };
    };

    const scheduleReconnect = () => {
      if (disposed) return;
      attempt += 1;
      const delay = Math.min(8000, 600 * Math.pow(1.6, attempt));
      reconnectTimer = setTimeout(connect, delay);
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      try {
        ws?.close();
      } catch {
        // ignore
      }
    };
  }, [user, syncServerTime, refreshUserSummary, addNotification]);

  const fetchAuctionDetail = useCallback(
    async (id: string): Promise<Auction | null> => {
      try {
        const data = await authFetch<{ auction: Auction; config: AuctionConfig }>(
          `/api/auctions/${encodeURIComponent(id)}`,
          { method: 'GET' },
          false,
        );
        setAuctions((prev) => upsertAuction(prev, data.auction));
        setConfig(data.config);
        return data.auction;
      } catch {
        return null;
      }
    },
    [authFetch],
  );

  const placeBid = useCallback(
    async (auctionId: string) => {
      const clientBidId = `cbid-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const data = await authFetch<{
        auction: Auction;
        bid: AuctionBid;
        creditsBalance: number;
      }>(`/api/auctions/${encodeURIComponent(auctionId)}/bid`, {
        method: 'POST',
        body: JSON.stringify({ clientBidId }),
      });
      setAuctions((prev) => upsertAuction(prev, data.auction));
      setUserSummary((prev) =>
        prev ? { ...prev, creditsBalance: data.creditsBalance } : prev,
      );
      refreshUserSummary();
      return data;
    },
    [authFetch, refreshUserSummary],
  );

  const setAutoBid = useCallback(
    async (auctionId: string, maxBids: number) => {
      const data = await authFetch<{
        rule: AutoBidRule;
        auction: Auction;
        creditsBalance: number;
      }>(`/api/auctions/${encodeURIComponent(auctionId)}/auto-bid`, {
        method: 'POST',
        body: JSON.stringify({ maxBids }),
      });
      setAuctions((prev) => upsertAuction(prev, data.auction));
      await refreshUserSummary();
      return data;
    },
    [authFetch, refreshUserSummary],
  );

  const cancelAutoBid = useCallback(
    async (auctionId: string) => {
      await authFetch(`/api/auctions/${encodeURIComponent(auctionId)}/auto-bid`, {
        method: 'DELETE',
      });
      await refreshUserSummary();
    },
    [authFetch, refreshUserSummary],
  );

  const purchaseCredits = useCallback(
    async (params: {
      packageId: string;
      paymentMethod: WozPaymentMethodId;
      transactionId: string;
    }) => {
      const data = await authFetch<{
        purchase: CreditPurchase;
        creditsBalance: number;
        idempotentReplay: boolean;
      }>('/api/auctions/credits/purchase', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      await refreshUserSummary();
      return data;
    },
    [authFetch, refreshUserSummary],
  );

  const claimWelcomeBonus = useCallback(async () => {
    const data = await authFetch<{
      creditsGranted: number;
      creditsBalance: number;
      alreadyClaimed: boolean;
    }>('/api/auctions/credits/claim-welcome', {
      method: 'POST',
    });
    await refreshUserSummary();
    return data;
  }, [authFetch, refreshUserSummary]);

  const payAuctionAward = useCallback(
    async (params: {
      auctionId: string;
      paymentMethod: WozPaymentMethodId;
      transactionId: string;
      deliveryAddress: string;
      deliveryCity: string;
      deliveryPhone: string;
    }) => {
      const data = await authFetch<{
        auction: Auction;
        payment: AwardPaymentRecord;
      }>(`/api/auctions/${encodeURIComponent(params.auctionId)}/pay-award`, {
        method: 'POST',
        body: JSON.stringify({
          paymentMethod: params.paymentMethod,
          transactionId: params.transactionId,
          deliveryAddress: params.deliveryAddress,
          deliveryCity: params.deliveryCity,
          deliveryPhone: params.deliveryPhone,
        }),
      });
      setAuctions((prev) => upsertAuction(prev, data.auction));
      await refreshUserSummary();
      return data;
    },
    [authFetch, refreshUserSummary],
  );

  // ==================== ADMIN CALLS ====================
  const fetchAdminOverview = useCallback(async () => {
    const data = await authFetch<{
      auctions: Auction[];
      config: AuctionConfig;
      participants: AuctionParticipantSummary[];
      recentBids: AuctionBid[];
      auditLogs: AdminAuditLog[];
    }>('/api/auctions/admin/overview');
    setAuctions(data.auctions);
    setConfig(data.config);
    return data;
  }, [authFetch]);

  const adminCreateAuction = useCallback(
    async (payload: AdminCreateAuctionPayload) => {
      const data = await authFetch<{ auction: Auction }>('/api/auctions/admin/auctions', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setAuctions((prev) => upsertAuction(prev, data.auction));
      return data.auction;
    },
    [authFetch],
  );

  const adminUpdateAuction = useCallback(
    async (auctionId: string, payload: Partial<AdminCreateAuctionPayload>) => {
      const data = await authFetch<{ auction: Auction }>(
        `/api/auctions/admin/auctions/${encodeURIComponent(auctionId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        },
      );
      setAuctions((prev) => upsertAuction(prev, data.auction));
      return data.auction;
    },
    [authFetch],
  );

  const adminSetAuctionStatus = useCallback(
    async (auctionId: string, status: AuctionStatus) => {
      const data = await authFetch<{ auction: Auction }>(
        `/api/auctions/admin/auctions/${encodeURIComponent(auctionId)}/status`,
        {
          method: 'POST',
          body: JSON.stringify({ status }),
        },
      );
      setAuctions((prev) => upsertAuction(prev, data.auction));
      await refreshUserSummary();
      return data.auction;
    },
    [authFetch, refreshUserSummary],
  );

  const adminTriggerQaBid = useCallback(
    async (auctionId: string) => {
      const data = await authFetch<{ auction: Auction; bid: AuctionBid }>(
        `/api/auctions/admin/auctions/${encodeURIComponent(auctionId)}/qa-bid`,
        { method: 'POST' },
      );
      setAuctions((prev) => upsertAuction(prev, data.auction));
      return data;
    },
    [authFetch],
  );

  const adminSetQaSimulator = useCallback(
    async (auctionId: string, enabled: boolean, maxReplies = 8) => {
      const data = await authFetch<{ auction: Auction }>(
        `/api/auctions/admin/auctions/${encodeURIComponent(auctionId)}/qa-simulator`,
        {
          method: 'POST',
          body: JSON.stringify({ enabled, maxReplies }),
        },
      );
      setAuctions((prev) => upsertAuction(prev, data.auction));
      return data.auction;
    },
    [authFetch],
  );

  const adminDeleteAuction = useCallback(
    async (auctionId: string) => {
      await authFetch(`/api/auctions/admin/auctions/${encodeURIComponent(auctionId)}`, {
        method: 'DELETE',
      });
      setAuctions((prev) => prev.filter((a) => a.id !== auctionId));
    },
    [authFetch],
  );

  const adminUpdateConfig = useCallback(
    async (payload: Partial<Omit<AuctionConfig, 'updatedAt'>>) => {
      const data = await authFetch<{ config: AuctionConfig }>('/api/auctions/admin/config', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setConfig(data.config);
      return data.config;
    },
    [authFetch],
  );

  const fetchAdminFinance = useCallback(
    async (granularity: FinancialGranularity) => {
      const data = await authFetch<{ metrics: FinancialMetrics }>(
        `/api/auctions/admin/finance?granularity=${encodeURIComponent(granularity)}`,
      );
      return data.metrics;
    },
    [authFetch],
  );

  const adminAddExpense = useCallback(
    async (payload: {
      label: string;
      category: OperatingExpense['category'];
      amountUsd: number;
      notes?: string;
    }) => {
      const data = await authFetch<{ expense: OperatingExpense }>('/api/auctions/admin/expenses', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.expense;
    },
    [authFetch],
  );

  const adminDeleteExpense = useCallback(
    async (expenseId: string) => {
      await authFetch(`/api/auctions/admin/expenses/${encodeURIComponent(expenseId)}`, {
        method: 'DELETE',
      });
    },
    [authFetch],
  );

  const value = useMemo<AuctionsContextValue>(
    () => ({
      auctions,
      config,
      userSummary,
      loading,
      serverTimeOffsetMs,
      getServerNow,
      refreshPublic,
      refreshUserSummary,
      fetchAuctionDetail,
      placeBid,
      setAutoBid,
      cancelAutoBid,
      purchaseCredits,
      claimWelcomeBonus,
      payAuctionAward,
      fetchAdminOverview,
      adminCreateAuction,
      adminUpdateAuction,
      adminSetAuctionStatus,
      adminTriggerQaBid,
      adminSetQaSimulator,
      adminDeleteAuction,
      adminUpdateConfig,
      fetchAdminFinance,
      adminAddExpense,
      adminDeleteExpense,
    }),
    [
      auctions,
      config,
      userSummary,
      loading,
      serverTimeOffsetMs,
      getServerNow,
      refreshPublic,
      refreshUserSummary,
      fetchAuctionDetail,
      placeBid,
      setAutoBid,
      cancelAutoBid,
      purchaseCredits,
      claimWelcomeBonus,
      payAuctionAward,
      fetchAdminOverview,
      adminCreateAuction,
      adminUpdateAuction,
      adminSetAuctionStatus,
      adminTriggerQaBid,
      adminSetQaSimulator,
      adminDeleteAuction,
      adminUpdateConfig,
      fetchAdminFinance,
      adminAddExpense,
      adminDeleteExpense,
    ],
  );

  return <AuctionsContext.Provider value={value}>{children}</AuctionsContext.Provider>;
};

export const useAuctions = (): AuctionsContextValue => {
  const ctx = useContext(AuctionsContext);
  if (!ctx) {
    throw new Error('useAuctions must be used within an AuctionsProvider');
  }
  return ctx;
};

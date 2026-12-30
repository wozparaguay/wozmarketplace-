import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  AdminAuditLog,
  Auction,
  AuctionBid,
  AuctionConfig,
  AuctionParticipantSummary,
  AuctionStatus,
  AutoBidRule,
  AwardPaymentRecord,
  CreditMovement,
  CreditPackage,
  CreditPurchase,
  FinancialChartPoint,
  FinancialGranularity,
  FinancialMetrics,
  OperatingExpense,
  UserAuctionSummary,
  WozPaymentMethodId,
  WsAuctionEvent,
} from '../src/shared/auctionsTypes.js';

const QA_SIMULATOR_USER_ID = -999;
const QA_SIMULATOR_LABEL = 'Simulador QA (Prueba)';

interface StoredWallet {
  userId: number;
  username: string;
  credits: number;
  promoCredits: number;
  welcomeBonusClaimed: boolean;
  updatedAt: string;
}

interface AuctionsDatabase {
  version: number;
  config: AuctionConfig;
  auctions: Auction[];
  bids: AuctionBid[];
  autoBids: AutoBidRule[];
  wallets: Record<string, StoredWallet>;
  creditPurchases: CreditPurchase[];
  creditMovements: CreditMovement[];
  awardPayments: AwardPaymentRecord[];
  operatingExpenses: OperatingExpense[];
  auditLogs: AdminAuditLog[];
}

export interface CreateAuctionInput {
  title: string;
  category: string;
  description: string;
  specs: string[];
  conditions: string;
  images: string[];
  retailReferenceUsd: number;
  productCostUsd: number;
  targetMarginPercent?: number;
  startingPriceUsd: number;
  bidIncrementUsd?: number;
  countdownSeconds?: number;
  status: 'scheduled' | 'active';
  startsAt: string;
}

export interface UpdateAuctionInput {
  title?: string;
  category?: string;
  description?: string;
  specs?: string[];
  conditions?: string;
  images?: string[];
  retailReferenceUsd?: number;
  productCostUsd?: number;
  targetMarginPercent?: number;
  startingPriceUsd?: number;
  bidIncrementUsd?: number;
  countdownSeconds?: number;
  startsAt?: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'woz_auctions_db.json');

export const PAYMENT_METHOD_LABELS: Record<WozPaymentMethodId, string> = {
  card: 'Woz Payments · Tarjeta',
  transfer: 'Transferencia bancaria (SIPAP)',
  tigo: 'Giros Tigo',
  personal: 'Personal Pay',
  pix: 'PIX Internacional',
  binance: 'Binance Pay (USDT)',
};

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export function calculateMinReserveUsd(
  productCostUsd: number,
  targetMarginPercent: number,
  paymentFeePercent: number,
): number {
  if (productCostUsd <= 0) return 0;
  const feeFactor = Math.max(0.5, 1 - Math.min(30, Math.max(0, paymentFeePercent)) / 100);
  return round2((productCostUsd * (1 + Math.max(0, targetMarginPercent) / 100)) / feeFactor);
}

export function maskUsername(username: string, mode: 'masked' | 'full'): string {
  const clean = username.trim();
  if (!clean) return 'Usuario';
  if (mode === 'full') return clean;
  if (clean.length <= 2) return `${clean[0]}*`;
  if (clean.length <= 4) return `${clean[0]}**${clean[clean.length - 1]}`;
  return `${clean.slice(0, 2)}${'*'.repeat(Math.min(4, clean.length - 3))}${clean.slice(-2)}`;
}

// Commercial psychological pricing (.99) with generous credit bundles (base ~$0.25/credit, $0.01 increment = 25:1 ratio)
const DEFAULT_CREDIT_PACKAGES: CreditPackage[] = [
  {
    id: 'pkg-starter',
    name: 'Starter',
    credits: 20,
    priceUsd: 4.99,
    active: true,
    description: 'Ideal para empezar a pujar en subastas activas.',
  },
  {
    id: 'pkg-inicial',
    name: 'Inicial',
    credits: 45,
    priceUsd: 9.99,
    active: true,
    description: 'Incluye 5 créditos extra sobre la tarifa base.',
  },
  {
    id: 'pkg-plus',
    name: 'Plus',
    credits: 65,
    priceUsd: 12.99,
    active: true,
    popular: true,
    description: 'El favorito: 65 pujas por solo $0.20 cada una.',
  },
  {
    id: 'pkg-pro',
    name: 'Pro',
    credits: 140,
    priceUsd: 24.99,
    active: true,
    description: 'Pensado para competir fuerte en consolas y tablets.',
  },
  {
    id: 'pkg-premium',
    name: 'Premium',
    credits: 300,
    priceUsd: 49.99,
    active: true,
    description: 'Alto volumen con $0.17 por puja.',
  },
  {
    id: 'pkg-vip',
    name: 'VIP',
    credits: 650,
    priceUsd: 99.99,
    active: true,
    description: 'Máximo rendimiento: $0.15 por puja para múltiples subastas.',
  },
];

function createDefaultConfig(): AuctionConfig {
  return {
    bidCostUsd: 0.25,
    countdownSeconds: 10,
    defaultBidIncrementUsd: 0.01,
    targetMarginPercent: 30,
    enforceReservePrice: true,
    welcomeBonusCredits: 5,
    paymentWindowHours: 48,
    paymentFeePercent: 3.5,
    winnerPrivacyMode: 'masked',
    cancellationRefundPolicy: 'full_credits',
    allowConsecutiveSelfBid: true,
    participationRules: [
      'Cada puja válida consume 1 crédito, sube el precio del producto en $0.01 y reinicia el reloj a 10 segundos.',
      'Los nuevos usuarios pueden reclamar 5 créditos de bienvenida gratuitos (de un solo uso) para probar la dinámica real.',
      'Cada subasta cuenta con una reserva mínima de adjudicación visible en tiempo real para garantizar entregas oficiales de Woz Marketplace.',
      'Si el reloj llega a cero con la reserva alcanzada, el último postor gana automáticamente y abona el precio final con Woz Payments.',
      'Si una subasta cierra sin alcanzar su reserva mínima, el producto no se adjudica y se devuelve automáticamente el 100% de los créditos comprados. Los créditos gratis de bienvenida son de un solo uso y no son reembolsables.',
    ],
    cancellationRules: [
      'Si una subasta se cancela o finaliza sin alcanzar la reserva mínima, el 100% de los créditos comprados utilizados en ella se reembolsan automáticamente al instante.',
      'Los créditos promocionales de bienvenida son de prueba única y no son reembolsables.',
      'En subastas adjudicadas normalmente, los créditos consumidos no son reembolsables.',
      'El ganador tiene el plazo indicado para completar el pago del precio final y coordinar el envío.',
    ],
    creditPackages: DEFAULT_CREDIT_PACKAGES,
    updatedAt: new Date().toISOString(),
  };
}

function makeSeedAuction(
  config: AuctionConfig,
  params: {
    id: string;
    title: string;
    category: string;
    description: string;
    specs: string[];
    conditions: string;
    images: string[];
    retailReferenceUsd: number;
    productCostUsd: number;
    startingPriceUsd: number;
    status: 'active' | 'scheduled';
    startsAt: string;
  },
): Auction {
  const isoNow = new Date().toISOString();
  const minReserve = calculateMinReserveUsd(
    params.productCostUsd,
    config.targetMarginPercent,
    config.paymentFeePercent,
  );
  return {
    id: params.id,
    title: params.title,
    category: params.category,
    description: params.description,
    specs: params.specs,
    conditions: params.conditions,
    images: params.images,
    retailReferenceUsd: params.retailReferenceUsd,
    productCostUsd: params.productCostUsd,
    targetMarginPercent: config.targetMarginPercent,
    minReserveRevenueUsd: minReserve,
    paidBidsRevenueUsd: 0,
    reserveProgressPercent: 0,
    reserveReached: !config.enforceReservePrice || minReserve <= 0,
    startingPriceUsd: params.startingPriceUsd,
    currentPriceUsd: params.startingPriceUsd,
    bidIncrementUsd: config.defaultBidIncrementUsd,
    countdownSeconds: config.countdownSeconds,
    status: params.status,
    closeReason: null,
    startsAt: params.startsAt,
    endsAt: null,
    pausedRemainingMs: null,
    finishedAt: null,
    totalBids: 0,
    uniqueBiddersCount: 0,
    lastBidderUserId: null,
    lastBidderUsername: null,
    lastBidderDisplayName: null,
    lastBidAt: null,
    winnerUserId: null,
    winnerUsername: null,
    winnerDisplayName: null,
    finalPriceUsd: null,
    paymentStatus: 'none',
    paymentDeadlineAt: null,
    awardPaidAt: null,
    awardTransactionId: null,
    awardPaymentMethod: null,
    createdAt: isoNow,
    updatedAt: isoNow,
    recentBids: [],
  };
}

function createInitialAuctions(config: AuctionConfig): Auction[] {
  const now = Date.now();
  const isoNow = new Date(now).toISOString();
  const inHours = (h: number) => new Date(now + h * 3600_000).toISOString();

  return [
    makeSeedAuction(config, {
      id: 'sub-iphone-17-pro-max',
      title: 'Apple iPhone 17 Pro Max 256GB — Titanio Natural',
      category: 'iPhone',
      description:
        'Apple iPhone 17 Pro Max 256GB Dual SIM en Titanio Natural, chip A19 Pro y pantalla Super Retina XDR de 6.9". Nuevo en caja sellada, vendido y enviado por Woz Marketplace.',
      specs: [
        '256 GB · Dual SIM 5G',
        'Pantalla 6.9" Super Retina XDR 120Hz',
        'Nuevo en caja sellada con garantía Woz',
        'Envío asegurado en Paraguay',
      ],
      conditions:
        'Precio base $7.99 e incremento de $0.01 por puja. Si cierra sin alcanzar la reserva mínima, se devuelve el 100% de tus créditos comprados.',
      images: [
        '/assets/products/woz-001-1.jpg',
        '/assets/products/woz-001-2.jpg',
        '/assets/products/woz-001-3.jpg',
        '/assets/products/woz-001-4.jpg',
      ],
      retailReferenceUsd: 1199,
      productCostUsd: 920,
      startingPriceUsd: 7.99,
      status: 'active',
      startsAt: isoNow,
    }),
    makeSeedAuction(config, {
      id: 'sub-ipad-pro-m5',
      title: 'Apple iPad Pro 13" Chip M5 256GB Wi-Fi',
      category: 'iPad y Tablets',
      description:
        'iPad Pro 13 pulgadas con procesador Apple M5 y pantalla Ultra Retina XDR. Producto original sellado, vendido y enviado por Woz Marketplace.',
      specs: [
        'Chip Apple M5 · 256 GB',
        'Pantalla 13" Ultra Retina XDR 120Hz',
        'Wi-Fi 7 · Puerto Thunderbolt',
        'Garantía directa Woz Marketplace',
      ],
      conditions:
        'Precio base $5.99 e incremento de $0.01 por puja. Al alcanzarse la reserva mínima, la adjudicación queda garantizada para el último postor.',
      images: [
        '/assets/products/woz-017-1.jpg',
        '/assets/products/woz-017-2.jpg',
        '/assets/products/woz-017-3.jpg',
        '/assets/products/woz-017-4.jpg',
      ],
      retailReferenceUsd: 1099,
      productCostUsd: 840,
      startingPriceUsd: 5.99,
      status: 'active',
      startsAt: isoNow,
    }),
    makeSeedAuction(config, {
      id: 'sub-ps5-slim',
      title: 'PlayStation 5 Slim 1TB + Control DualSense',
      category: 'Consolas y Gaming',
      description:
        'Consola Sony PlayStation 5 Slim de 1TB con unidad de disco y control inalámbrico DualSense original. Nueva y sellada.',
      specs: [
        'SSD NVMe de 1 TB · 4K 120Hz',
        'Incluye 1 control DualSense original',
        'Caja sellada · Garantía Woz Marketplace',
        'Envío asegurado a todo Paraguay',
      ],
      conditions:
        'Precio base $4.99 e incremento de $0.01 por puja. Reembolso automático del 100% de créditos comprados si cierra sin reserva.',
      images: ['/assets/products/woz-ps5-1.jpg'],
      retailReferenceUsd: 549,
      productCostUsd: 410,
      startingPriceUsd: 4.99,
      status: 'active',
      startsAt: isoNow,
    }),
    makeSeedAuction(config, {
      id: 'sub-airpods-pro-3',
      title: 'Apple AirPods Pro 3 con Cancelación Activa de Ruido',
      category: 'Tecnología',
      description:
        'Auriculares inalámbricos Apple AirPods Pro 3 con estuche de carga USB-C y cancelación activa de ruido adaptativa. Ideales como subasta de entrada rápida.',
      specs: [
        'Cancelación activa de ruido adaptativa',
        'Estuche MagSafe USB-C',
        'Producto nuevo sellado Woz Marketplace',
        'Entrega rápida en Asunción y Gran Asunción',
      ],
      conditions:
        'Subasta ágil desde $1.99 con reserva accesible. Cada puja suma $0.01 y reinicia el reloj a 10 segundos.',
      images: [
        '/assets/products/woz-037-1.jpg',
        '/assets/products/woz-037-2.jpg',
        '/assets/products/woz-037-3.jpg',
        '/assets/products/woz-037-4.jpg',
      ],
      retailReferenceUsd: 249,
      productCostUsd: 165,
      startingPriceUsd: 1.99,
      status: 'active',
      startsAt: isoNow,
    }),
    makeSeedAuction(config, {
      id: 'sub-xiaomi-robot-s40',
      title: 'Aspiradora Robot Xiaomi Vacuum S40 con Trapeo',
      category: 'Electrodomésticos',
      description:
        'Aspiradora robot inteligente Xiaomi S40 con mapeo láser LDS, control desde celular y trapeo electrónico. Voltaje 220V.',
      specs: [
        'Navegación láser LDS multi-habitación',
        'Aspirado + trapeo electrónico',
        '220V apto para Paraguay',
        'Garantía directa Woz Marketplace',
      ],
      conditions:
        'Subasta programada desde $3.99. Se habilita automáticamente a la hora indicada.',
      images: [
        '/assets/products/woz-049-1.jpg',
        '/assets/products/woz-049-2.jpg',
        '/assets/products/woz-049-3.jpg',
        '/assets/products/woz-049-4.jpg',
      ],
      retailReferenceUsd: 349,
      productCostUsd: 225,
      startingPriceUsd: 3.99,
      status: 'scheduled',
      startsAt: inHours(4),
    }),
    makeSeedAuction(config, {
      id: 'sub-combo-apple-pro',
      title: 'Combo Apple: AirPods Pro 3 + Apple Watch Series 12',
      category: 'Combos',
      description:
        'Combo sellado compuesto por AirPods Pro 3 (USB-C) y Apple Watch Series 12 GPS 46mm en Bronce Oscuro.',
      specs: [
        'AirPods Pro 3 con cancelación activa',
        'Apple Watch Series 12 GPS 46mm',
        'Dos productos nuevos sellados',
        'Envío prioritario Woz Marketplace',
      ],
      conditions:
        'Subasta programada desde $6.99. Incremento de $0.01 por puja con reserva transparente.',
      images: [
        '/assets/products/woz-038-1.jpg',
        '/assets/products/woz-037-1.jpg',
        '/assets/products/woz-038-2.jpg',
      ],
      retailReferenceUsd: 689,
      productCostUsd: 495,
      startingPriceUsd: 6.99,
      status: 'scheduled',
      startsAt: inHours(12),
    }),
  ];
}

function createInitialDb(): AuctionsDatabase {
  const config = createDefaultConfig();
  return {
    version: 3,
    config,
    auctions: createInitialAuctions(config),
    bids: [],
    autoBids: [],
    wallets: {},
    creditPurchases: [],
    creditMovements: [],
    awardPayments: [],
    operatingExpenses: [],
    auditLogs: [],
  };
}

export class AuctionsStore {
  private db: AuctionsDatabase;
  private listeners = new Set<(event: WsAuctionEvent) => void>();
  private auctionLocks = new Map<string, Promise<unknown>>();
  private qaRemainingReplies = new Map<string, number>();
  private tickHandle: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.db = this.loadFromDisk();
    this.startTicker();
  }

  private loadFromDisk(): AuctionsDatabase {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf8');
        const parsed = JSON.parse(raw) as AuctionsDatabase;
        if (parsed && parsed.version === 3 && parsed.config && Array.isArray(parsed.auctions)) {
          if (!Array.isArray(parsed.autoBids)) parsed.autoBids = [];
          return parsed;
        }
      }
    } catch (err) {
      console.error('[WozSubastas] Error reading DB file, initializing fresh store:', err);
    }
    const fresh = createInitialDb();
    this.persist(fresh);
    return fresh;
  }

  private persist(data: AuctionsDatabase = this.db): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tempPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
      fs.renameSync(tempPath, DB_PATH);
    } catch (err) {
      console.error('[WozSubastas] Error persisting DB:', err);
    }
  }

  public subscribe(listener: (event: WsAuctionEvent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(event: WsAuctionEvent): void {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch (err) {
        console.error('[WozSubastas] Subscriber callback error:', err);
      }
    }
  }

  private withAuctionLock<T>(auctionId: string, fn: () => T | Promise<T>): Promise<T> {
    const previous = this.auctionLocks.get(auctionId) ?? Promise.resolve();
    const next = previous.then(() => fn());
    const cleanup = next.finally(() => {
      if (this.auctionLocks.get(auctionId) === cleanup) {
        this.auctionLocks.delete(auctionId);
      }
    });
    this.auctionLocks.set(auctionId, cleanup);
    return next;
  }

  private startTicker(): void {
    if (this.tickHandle) clearInterval(this.tickHandle);
    this.tickHandle = setInterval(() => {
      this.processClockTransitions();
    }, 250);
  }

  public stopTicker(): void {
    if (this.tickHandle) {
      clearInterval(this.tickHandle);
      this.tickHandle = null;
    }
  }

  private recomputeReserveFields(auction: Auction): void {
    const margin =
      typeof auction.targetMarginPercent === 'number'
        ? auction.targetMarginPercent
        : this.db.config.targetMarginPercent;
    const minReserve = calculateMinReserveUsd(
      auction.productCostUsd,
      margin,
      this.db.config.paymentFeePercent,
    );
    const paidBidsUsd = round2(
      this.db.bids
        .filter((b) => b.auctionId === auction.id && !b.refunded && !b.isPromoCredit && !b.isQaTest)
        .reduce((acc, b) => acc + b.bidCostUsd, 0),
    );
    const effectiveEarned = round2(paidBidsUsd + (auction.totalBids > 0 ? auction.currentPriceUsd : 0));

    auction.targetMarginPercent = margin;
    auction.minReserveRevenueUsd = minReserve;
    auction.paidBidsRevenueUsd = paidBidsUsd;
    if (!this.db.config.enforceReservePrice || minReserve <= 0) {
      auction.reserveProgressPercent = 100;
      auction.reserveReached = true;
    } else {
      const pct = Math.min(100, Math.floor((effectiveEarned / minReserve) * 100));
      auction.reserveProgressPercent = pct;
      auction.reserveReached = effectiveEarned >= minReserve;
    }
  }

  private formatAuctionForView(auction: Auction, includeRawNames = false): Auction {
    this.recomputeReserveFields(auction);
    const mode = includeRawNames ? 'full' : this.db.config.winnerPrivacyMode;
    const auctionBids = this.db.bids
      .filter((b) => b.auctionId === auction.id)
      .slice(-40)
      .reverse()
      .map((b) => ({
        ...b,
        displayUsername: b.isQaTest ? QA_SIMULATOR_LABEL : maskUsername(b.username, mode),
      }));

    return {
      ...auction,
      qaSimulatorActive: (this.qaRemainingReplies.get(auction.id) ?? 0) > 0,
      lastBidderDisplayName:
        auction.lastBidderUserId === QA_SIMULATOR_USER_ID
          ? QA_SIMULATOR_LABEL
          : auction.lastBidderUsername
            ? maskUsername(auction.lastBidderUsername, mode)
            : null,
      winnerDisplayName: auction.winnerUsername
        ? maskUsername(auction.winnerUsername, mode)
        : null,
      recentBids: auctionBids,
    };
  }

  private refundAuctionCreditsInternal(auction: Auction, reasonLabel: string, isoNow: string): void {
    // Only paid credits are refunded; free welcome bonus credits are strictly single-use trial credits.
    const paidAuctionBids = this.db.bids.filter(
      (b) => b.auctionId === auction.id && !b.refunded && !b.isPromoCredit,
    );
    const refundByUser = new Map<
      number,
      { username: string; paidCredits: number; amountUsd: number }
    >();

    for (const bid of paidAuctionBids) {
      bid.refunded = true;
      const prev = refundByUser.get(bid.userId) ?? {
        username: bid.username,
        paidCredits: 0,
        amountUsd: 0,
      };
      prev.paidCredits += bid.creditsUsed;
      prev.amountUsd = round2(prev.amountUsd + bid.bidCostUsd);
      refundByUser.set(bid.userId, prev);
    }

    for (const [uid, info] of refundByUser.entries()) {
      if (info.paidCredits <= 0) continue;
      const wallet = this.getOrCreateWallet(uid, info.username);
      wallet.credits += info.paidCredits;
      wallet.updatedAt = isoNow;
      this.db.creditMovements.push({
        id: `cmv-${crypto.randomUUID().slice(0, 10)}`,
        userId: uid,
        username: info.username,
        type: 'auction_refund',
        creditsDelta: info.paidCredits,
        balanceAfter: wallet.credits + wallet.promoCredits,
        amountUsd: info.amountUsd,
        description: `${reasonLabel} en "${auction.title}" (${info.paidCredits} créditos comprados devueltos)`,
        auctionId: auction.id,
        auctionTitle: auction.title,
        referenceId: auction.id,
        createdAt: isoNow,
      });
    }
  }

  private processClockTransitions(): void {
    const now = Date.now();
    const isoNow = new Date(now).toISOString();
    let changed = false;

    for (const auction of this.db.auctions) {
      if (auction.status === 'scheduled' && Date.parse(auction.startsAt) <= now) {
        auction.status = 'active';
        auction.updatedAt = isoNow;
        changed = true;
        this.emit({
          type: 'auction:updated',
          auction: this.formatAuctionForView(auction),
          serverTime: now,
        });
      }

      if (auction.status === 'active' && auction.endsAt && Date.parse(auction.endsAt) <= now) {
        this.finalizeAuctionInternal(auction, now);
        changed = true;
        continue;
      }

      // Real User Auto-Bid Engine (transparent, uses real user credits, paced smoothly ~1.2s after last bid)
      if (auction.status === 'active') {
        const lastBidMs = auction.lastBidAt ? Date.parse(auction.lastBidAt) : 0;
        const remainingMs = auction.endsAt ? Date.parse(auction.endsAt) - now : Infinity;
        const readyForAutoBid =
          lastBidMs === 0 || now - lastBidMs >= 1200 || remainingMs <= 2500;

        if (readyForAutoBid) {
          const candidates = this.db.autoBids
            .filter(
              (r) =>
                r.auctionId === auction.id &&
                r.active &&
                r.remainingBids > 0 &&
                r.userId !== auction.lastBidderUserId,
            )
            .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));

          for (const rule of candidates) {
            const wallet = this.getOrCreateWallet(rule.userId, rule.username);
            if (wallet.credits + wallet.promoCredits < 1) {
              rule.active = false;
              rule.updatedAt = isoNow;
              changed = true;
              continue;
            }
            this.executeRealBidSync({
              auction,
              userId: rule.userId,
              username: rule.username,
              now,
              isoNow,
              isAutoBid: true,
            });
            rule.usedBids += 1;
            rule.remainingBids = Math.max(0, rule.remainingBids - 1);
            rule.updatedAt = isoNow;
            if (rule.remainingBids <= 0) {
              rule.active = false;
            }
            changed = true;
            break; // 1 auto-bid per tick per auction so humans see each turn clearly
          }
        }

        // Transparent Admin QA Simulator (OFF by default; only runs when admin explicitly enables QA test mode)
        const qaRepliesLeft = this.qaRemainingReplies.get(auction.id) ?? 0;
        if (
          qaRepliesLeft > 0 &&
          auction.endsAt &&
          auction.lastBidderUserId !== QA_SIMULATOR_USER_ID
        ) {
          const msLeft = Date.parse(auction.endsAt) - now;
          if (msLeft > 0 && msLeft <= 3200) {
            this.executeQaTestBidSync(auction, now, isoNow);
            const nextLeft = qaRepliesLeft - 1;
            if (nextLeft <= 0) {
              this.qaRemainingReplies.delete(auction.id);
            } else {
              this.qaRemainingReplies.set(auction.id, nextLeft);
            }
            changed = true;
          }
        }
      }

      if (
        auction.status === 'finished' &&
        auction.paymentStatus === 'pending' &&
        auction.paymentDeadlineAt &&
        Date.parse(auction.paymentDeadlineAt) <= now
      ) {
        auction.paymentStatus = 'expired';
        auction.updatedAt = isoNow;
        changed = true;
        this.emit({
          type: 'auction:updated',
          auction: this.formatAuctionForView(auction),
          serverTime: now,
        });
      }
    }

    if (changed) {
      this.persist();
    }
  }

  private finalizeAuctionInternal(auction: Auction, nowMs: number): void {
    const isoNow = new Date(nowMs).toISOString();
    this.recomputeReserveFields(auction);
    this.qaRemainingReplies.delete(auction.id);
    for (const rule of this.db.autoBids) {
      if (rule.auctionId === auction.id && rule.active) {
        rule.active = false;
        rule.updatedAt = isoNow;
      }
    }

    auction.status = 'finished';
    auction.finishedAt = isoNow;
    auction.updatedAt = isoNow;
    auction.pausedRemainingMs = null;

    if (!auction.lastBidderUserId || !auction.lastBidderUsername) {
      auction.closeReason = 'no_bids';
      auction.winnerUserId = null;
      auction.winnerUsername = null;
      auction.winnerDisplayName = null;
      auction.finalPriceUsd = null;
      auction.paymentStatus = 'none';
      auction.paymentDeadlineAt = null;
    } else if (
      auction.lastBidderUserId === QA_SIMULATOR_USER_ID ||
      (this.db.config.enforceReservePrice && !auction.reserveReached)
    ) {
      // Transparent Reserve Safeguard (and QA simulator guard): never sell at a loss or award to QA test simulator; refund 100% of paid credits
      auction.closeReason = 'reserve_unmet';
      auction.winnerUserId = null;
      auction.winnerUsername = null;
      auction.winnerDisplayName = null;
      auction.finalPriceUsd = null;
      auction.paymentStatus = 'none';
      auction.paymentDeadlineAt = null;
      this.refundAuctionCreditsInternal(
        auction,
        'Reembolso automático: reserva mínima no alcanzada',
        isoNow,
      );
    } else {
      auction.closeReason = 'awarded';
      auction.winnerUserId = auction.lastBidderUserId;
      auction.winnerUsername = auction.lastBidderUsername;
      auction.winnerDisplayName = maskUsername(
        auction.lastBidderUsername,
        this.db.config.winnerPrivacyMode,
      );
      auction.finalPriceUsd = auction.currentPriceUsd;
      auction.paymentStatus = 'pending';
      auction.paymentDeadlineAt = new Date(
        nowMs + this.db.config.paymentWindowHours * 3600_000,
      ).toISOString();
    }

    const formatted = this.formatAuctionForView(auction);
    this.emit({
      type: 'auction:finished',
      auction: formatted,
      winnerUserId: auction.winnerUserId,
      winnerDisplayName: formatted.winnerDisplayName,
      serverTime: nowMs,
    });

    if (auction.winnerUserId && auction.finalPriceUsd !== null) {
      this.emit({
        type: 'winner:notified',
        auctionId: auction.id,
        auctionTitle: auction.title,
        winnerUserId: auction.winnerUserId,
        finalPriceUsd: auction.finalPriceUsd,
        paymentDeadlineAt: auction.paymentDeadlineAt,
        serverTime: nowMs,
      });
    }
  }

  private getOrCreateWallet(userId: number, username: string): StoredWallet {
    const key = String(userId);
    let wallet = this.db.wallets[key];
    if (!wallet) {
      wallet = {
        userId,
        username,
        credits: 0,
        promoCredits: 0,
        welcomeBonusClaimed: false,
        updatedAt: new Date().toISOString(),
      };
      this.db.wallets[key] = wallet;
    } else {
      if (typeof wallet.promoCredits !== 'number') wallet.promoCredits = 0;
      if (typeof wallet.welcomeBonusClaimed !== 'boolean') wallet.welcomeBonusClaimed = false;
      if (username && wallet.username !== username) wallet.username = username;
    }
    return wallet;
  }

  private recordAudit(
    adminUsername: string,
    action: string,
    entityType: AdminAuditLog['entityType'],
    entityId: string,
    summary: string,
  ): void {
    this.db.auditLogs.unshift({
      id: `aud-${crypto.randomUUID().slice(0, 10)}`,
      action,
      entityType,
      entityId,
      summary,
      adminUsername,
      createdAt: new Date().toISOString(),
    });
    if (this.db.auditLogs.length > 500) {
      this.db.auditLogs = this.db.auditLogs.slice(0, 500);
    }
  }

  // ==================== PUBLIC READS ====================

  public getConfig(): AuctionConfig {
    return { ...this.db.config, creditPackages: this.db.config.creditPackages.map((p) => ({ ...p })) };
  }

  public getAuctions(includeRawNames = false): Auction[] {
    this.processClockTransitions();
    return this.db.auctions.map((a) => this.formatAuctionForView(a, includeRawNames));
  }

  public getAuctionById(id: string, includeRawNames = false): Auction | null {
    this.processClockTransitions();
    const auction = this.db.auctions.find((a) => a.id === id);
    return auction ? this.formatAuctionForView(auction, includeRawNames) : null;
  }

  public getUserSummary(userId: number, username: string): UserAuctionSummary {
    this.processClockTransitions();
    const wallet = this.getOrCreateWallet(userId, username);
    const userBids = this.db.bids
      .filter((b) => b.userId === userId)
      .slice()
      .reverse()
      .map((b) => ({
        ...b,
        displayUsername: b.username,
      }));
    const userPurchases = this.db.creditPurchases
      .filter((p) => p.userId === userId)
      .slice()
      .reverse();
    const userMovements = this.db.creditMovements
      .filter((m) => m.userId === userId)
      .slice()
      .reverse();

    const activeAuctionIdSet = new Set<string>();
    for (const bid of userBids) {
      const a = this.db.auctions.find((item) => item.id === bid.auctionId);
      if (a && (a.status === 'active' || a.status === 'paused')) {
        activeAuctionIdSet.add(a.id);
      }
    }

    const wonAuctions = this.db.auctions
      .filter((a) => a.status === 'finished' && a.winnerUserId === userId)
      .map((a) => this.formatAuctionForView(a, true));

    const pendingPayments = wonAuctions.filter((a) => a.paymentStatus === 'pending');
    const awardedProducts = wonAuctions.filter((a) => a.paymentStatus === 'paid');

    const totalCreditsPurchased = userPurchases
      .filter((p) => p.status === 'confirmed')
      .reduce((acc, p) => acc + p.credits, 0);
    const totalSpentOnCreditsUsd = round2(
      userPurchases
        .filter((p) => p.status === 'confirmed')
        .reduce((acc, p) => acc + p.amountUsd, 0),
    );
    const totalCreditsUsed = userMovements
      .filter((m) => m.type === 'bid_used')
      .reduce((acc, m) => acc + Math.abs(m.creditsDelta), 0);
    const totalCreditsRefunded = userMovements
      .filter((m) => m.type === 'auction_refund')
      .reduce((acc, m) => acc + Math.max(0, m.creditsDelta), 0);

    return {
      userId,
      username: wallet.username,
      creditsBalance: wallet.credits + wallet.promoCredits,
      paidCreditsBalance: wallet.credits,
      promoCreditsBalance: wallet.promoCredits,
      welcomeBonusClaimed: wallet.welcomeBonusClaimed,
      totalCreditsPurchased,
      totalCreditsUsed,
      totalCreditsRefunded,
      totalSpentOnCreditsUsd,
      totalBidsPlaced: userBids.length,
      activeAuctionIds: Array.from(activeAuctionIdSet),
      wonAuctions,
      pendingPayments,
      awardedProducts,
      bids: userBids,
      purchases: userPurchases,
      movements: userMovements,
      autoBids: this.db.autoBids.filter((r) => r.userId === userId && r.active),
    };
  }

  // ==================== WELCOME BONUS CREDITS (IDEMPOTENT) ====================

  public claimWelcomeBonus(params: {
    userId: number;
    username: string;
  }): { creditsGranted: number; creditsBalance: number; alreadyClaimed: boolean } {
    const bonus = Math.max(0, Math.round(this.db.config.welcomeBonusCredits));
    const wallet = this.getOrCreateWallet(params.userId, params.username);
    if (wallet.welcomeBonusClaimed || bonus === 0) {
      return {
        creditsGranted: 0,
        creditsBalance: wallet.credits + wallet.promoCredits,
        alreadyClaimed: true,
      };
    }

    const nowIso = new Date().toISOString();
    wallet.promoCredits += bonus;
    wallet.welcomeBonusClaimed = true;
    wallet.updatedAt = nowIso;

    this.db.creditMovements.push({
      id: `cmv-${crypto.randomUUID().slice(0, 10)}`,
      userId: params.userId,
      username: params.username,
      type: 'welcome_bonus',
      creditsDelta: bonus,
      balanceAfter: wallet.credits + wallet.promoCredits,
      amountUsd: 0,
      description: `Bono de bienvenida: ${bonus} créditos gratis para probar Woz Subastas`,
      referenceId: `welcome-${params.userId}`,
      createdAt: nowIso,
    });
    this.persist();

    return {
      creditsGranted: bonus,
      creditsBalance: wallet.credits + wallet.promoCredits,
      alreadyClaimed: false,
    };
  }

  // ==================== CREDITS PURCHASE (IDEMPOTENT) ====================

  public purchaseCredits(params: {
    userId: number;
    username: string;
    packageId: string;
    paymentMethod: WozPaymentMethodId;
    transactionId: string;
  }): { purchase: CreditPurchase; creditsBalance: number; idempotentReplay: boolean } {
    const cleanTx = params.transactionId.trim();
    if (!cleanTx || cleanTx.length < 6 || cleanTx.length > 96) {
      throw new Error('Identificador de transacción inválido.');
    }

    const existing = this.db.creditPurchases.find((p) => p.transactionId === cleanTx);
    if (existing) {
      if (existing.userId !== params.userId) {
        const err = new Error('Esta transacción ya fue registrada por otra cuenta.');
        (err as Error & { statusCode?: number }).statusCode = 409;
        throw err;
      }
      const wallet = this.getOrCreateWallet(params.userId, params.username);
      return {
        purchase: existing,
        creditsBalance: wallet.credits + wallet.promoCredits,
        idempotentReplay: true,
      };
    }

    const pkg = this.db.config.creditPackages.find(
      (p) => p.id === params.packageId && p.active,
    );
    if (!pkg) {
      const err = new Error('El paquete de créditos seleccionado no está disponible.');
      (err as Error & { statusCode?: number }).statusCode = 404;
      throw err;
    }

    if (!PAYMENT_METHOD_LABELS[params.paymentMethod]) {
      const err = new Error('Método de pago no válido.');
      (err as Error & { statusCode?: number }).statusCode = 400;
      throw err;
    }

    const nowIso = new Date().toISOString();
    const wallet = this.getOrCreateWallet(params.userId, params.username);
    wallet.credits += pkg.credits;
    wallet.updatedAt = nowIso;

    const paymentFeeUsd = round2(pkg.priceUsd * (this.db.config.paymentFeePercent / 100));

    const purchase: CreditPurchase = {
      id: `cpr-${crypto.randomUUID().slice(0, 10)}`,
      transactionId: cleanTx,
      userId: params.userId,
      username: params.username,
      packageId: pkg.id,
      packageName: pkg.name,
      credits: pkg.credits,
      amountUsd: round2(pkg.priceUsd),
      paymentFeeUsd,
      paymentMethod: params.paymentMethod,
      paymentLabel: PAYMENT_METHOD_LABELS[params.paymentMethod],
      status: 'confirmed',
      createdAt: nowIso,
    };

    const movement: CreditMovement = {
      id: `cmv-${crypto.randomUUID().slice(0, 10)}`,
      userId: params.userId,
      username: params.username,
      type: 'purchase',
      creditsDelta: pkg.credits,
      balanceAfter: wallet.credits + wallet.promoCredits,
      amountUsd: purchase.amountUsd,
      description: `Compra paquete ${pkg.name} (${pkg.credits} créditos) vía ${purchase.paymentLabel}`,
      referenceId: purchase.id,
      createdAt: nowIso,
    };

    this.db.creditPurchases.push(purchase);
    this.db.creditMovements.push(movement);
    this.persist();

    return {
      purchase,
      creditsBalance: wallet.credits + wallet.promoCredits,
      idempotentReplay: false,
    };
  }

  // ==================== PLACE BID (SERVER-AUTHORITATIVE & SERIALIZED) ====================

  public async placeBid(params: {
    auctionId: string;
    userId: number;
    username: string;
    clientBidId?: string;
  }): Promise<{ auction: Auction; bid: AuctionBid; creditsBalance: number }> {
    return this.withAuctionLock(params.auctionId, () => {
      this.processClockTransitions();
      const now = Date.now();
      const isoNow = new Date(now).toISOString();

      const auction = this.db.auctions.find((a) => a.id === params.auctionId);
      if (!auction) {
        const err = new Error('Subasta no encontrada.');
        (err as Error & { statusCode?: number }).statusCode = 404;
        throw err;
      }

      if (params.clientBidId) {
        const existingBid = this.db.bids.find(
          (b) => b.auctionId === auction.id && b.clientBidId === params.clientBidId,
        );
        if (existingBid) {
          const wallet = this.getOrCreateWallet(params.userId, params.username);
          return {
            auction: this.formatAuctionForView(auction),
            bid: existingBid,
            creditsBalance: wallet.credits + wallet.promoCredits,
          };
        }
      }

      if (auction.status !== 'active') {
        const statusMsg: Record<AuctionStatus, string> = {
          scheduled: 'Esta subasta aún no ha comenzado.',
          paused: 'Esta subasta está pausada temporalmente.',
          finished: 'Esta subasta ya finalizó.',
          cancelled: 'Esta subasta fue cancelada.',
          active: '',
        };
        const err = new Error(statusMsg[auction.status] || 'La subasta no acepta pujas.');
        (err as Error & { statusCode?: number }).statusCode = 409;
        throw err;
      }

      if (auction.endsAt && Date.parse(auction.endsAt) <= now) {
        this.finalizeAuctionInternal(auction, now);
        this.persist();
        const err = new Error('El tiempo de esta subasta acaba de finalizar.');
        (err as Error & { statusCode?: number }).statusCode = 409;
        throw err;
      }

      if (
        !this.db.config.allowConsecutiveSelfBid &&
        auction.lastBidderUserId === params.userId
      ) {
        const err = new Error(
          'Ya eres el último postor en esta subasta. Espera a que otro participante puje.',
        );
        (err as Error & { statusCode?: number }).statusCode = 409;
        throw err;
      }

      const wallet = this.getOrCreateWallet(params.userId, params.username);
      const totalAvailable = wallet.credits + wallet.promoCredits;
      if (totalAvailable < 1) {
        const err = new Error(
          'No tienes créditos suficientes para pujar. Compra un paquete para continuar.',
        );
        (err as Error & { statusCode?: number }).statusCode = 402;
        throw err;
      }

      const { formattedAuction, bid, creditsBalance } = this.executeRealBidSync({
        auction,
        userId: params.userId,
        username: params.username,
        now,
        isoNow,
        clientBidId: params.clientBidId,
        isAutoBid: false,
      });
      this.persist();

      return {
        auction: formattedAuction,
        bid,
        creditsBalance,
      };
    });
  }

  private executeRealBidSync(params: {
    auction: Auction;
    userId: number;
    username: string;
    now: number;
    isoNow: string;
    clientBidId?: string;
    isAutoBid: boolean;
  }): { formattedAuction: Auction; bid: AuctionBid; creditsBalance: number } {
    const { auction, userId, username, now, isoNow, clientBidId, isAutoBid } = params;
    const wallet = this.getOrCreateWallet(userId, username);

    // Consume promo credits first (tracked cleanly with $0 real cash cost so reserve & profit stay 100% accurate)
    let isPromoCredit = false;
    if (wallet.promoCredits >= 1) {
      wallet.promoCredits -= 1;
      isPromoCredit = true;
    } else {
      wallet.credits -= 1;
    }
    wallet.updatedAt = isoNow;

    const increment =
      auction.bidIncrementUsd > 0
        ? auction.bidIncrementUsd
        : this.db.config.defaultBidIncrementUsd;
    const countdownSec =
      auction.countdownSeconds > 0
        ? auction.countdownSeconds
        : this.db.config.countdownSeconds;

    auction.currentPriceUsd = round2(auction.currentPriceUsd + increment);
    auction.totalBids += 1;
    auction.lastBidderUserId = userId;
    auction.lastBidderUsername = username;
    auction.lastBidderDisplayName = maskUsername(username, this.db.config.winnerPrivacyMode);
    auction.lastBidAt = isoNow;
    auction.endsAt = new Date(now + countdownSec * 1000).toISOString();
    auction.updatedAt = isoNow;

    // Calculate real cash value per paid credit based on user's actual pack purchases
    let realBidValueUsd = 0;
    if (!isPromoCredit) {
      const userConfirmedPurchases = this.db.creditPurchases.filter(
        (p) => p.userId === userId && p.status === 'confirmed' && p.credits > 0,
      );
      const totalPurchasedCredits = userConfirmedPurchases.reduce((acc, p) => acc + p.credits, 0);
      const totalPurchasedUsd = userConfirmedPurchases.reduce((acc, p) => acc + p.amountUsd, 0);
      const effectiveUnitCost =
        totalPurchasedCredits > 0
          ? totalPurchasedUsd / totalPurchasedCredits
          : this.db.config.bidCostUsd;
      realBidValueUsd = Math.round((effectiveUnitCost + Number.EPSILON) * 10000) / 10000;
    }

    const bid: AuctionBid = {
      id: `bid-${crypto.randomUUID().slice(0, 10)}`,
      auctionId: auction.id,
      userId,
      username,
      displayUsername: maskUsername(username, this.db.config.winnerPrivacyMode),
      priceAfterBidUsd: auction.currentPriceUsd,
      bidIncrementUsd: increment,
      creditsUsed: 1,
      bidCostUsd: realBidValueUsd,
      isPromoCredit,
      isAutoBid,
      createdAt: isoNow,
      clientBidId,
    };

    this.db.bids.push(bid);

    const distinctBidders = new Set(
      this.db.bids.filter((b) => b.auctionId === auction.id && !b.isQaTest).map((b) => b.userId),
    );
    auction.uniqueBiddersCount = distinctBidders.size;

    const movement: CreditMovement = {
      id: `cmv-${crypto.randomUUID().slice(0, 10)}`,
      userId,
      username,
      type: 'bid_used',
      creditsDelta: -1,
      balanceAfter: wallet.credits + wallet.promoCredits,
      amountUsd: realBidValueUsd,
      description: `${isAutoBid ? 'Puja automática' : 'Puja'}${isPromoCredit ? ' (crédito de bienvenida)' : ''} en "${auction.title}" ($${auction.currentPriceUsd.toFixed(2)})`,
      auctionId: auction.id,
      auctionTitle: auction.title,
      referenceId: bid.id,
      createdAt: isoNow,
    };
    this.db.creditMovements.push(movement);

    this.recomputeReserveFields(auction);
    const formattedAuction = this.formatAuctionForView(auction);
    this.emit({
      type: 'auction:bid',
      auction: formattedAuction,
      bid,
      serverTime: now,
    });

    return {
      formattedAuction,
      bid,
      creditsBalance: wallet.credits + wallet.promoCredits,
    };
  }

  private executeQaTestBidSync(
    auction: Auction,
    now: number,
    isoNow: string,
  ): { formattedAuction: Auction; bid: AuctionBid } {
    const increment =
      auction.bidIncrementUsd > 0
        ? auction.bidIncrementUsd
        : this.db.config.defaultBidIncrementUsd;
    const countdownSec =
      auction.countdownSeconds > 0
        ? auction.countdownSeconds
        : this.db.config.countdownSeconds;

    auction.currentPriceUsd = round2(auction.currentPriceUsd + increment);
    auction.totalBids += 1;
    auction.lastBidderUserId = QA_SIMULATOR_USER_ID;
    auction.lastBidderUsername = QA_SIMULATOR_LABEL;
    auction.lastBidderDisplayName = QA_SIMULATOR_LABEL;
    auction.lastBidAt = isoNow;
    auction.endsAt = new Date(now + countdownSec * 1000).toISOString();
    auction.updatedAt = isoNow;

    const bid: AuctionBid = {
      id: `bid-qa-${crypto.randomUUID().slice(0, 8)}`,
      auctionId: auction.id,
      userId: QA_SIMULATOR_USER_ID,
      username: QA_SIMULATOR_LABEL,
      displayUsername: QA_SIMULATOR_LABEL,
      priceAfterBidUsd: auction.currentPriceUsd,
      bidIncrementUsd: increment,
      creditsUsed: 0,
      bidCostUsd: 0,
      isPromoCredit: true,
      isQaTest: true,
      createdAt: isoNow,
    };
    this.db.bids.push(bid);

    this.recomputeReserveFields(auction);
    const formattedAuction = this.formatAuctionForView(auction);
    this.emit({
      type: 'auction:bid',
      auction: formattedAuction,
      bid,
      serverTime: now,
    });
    return { formattedAuction, bid };
  }

  // ==================== REAL USER AUTO-BID ====================

  public async setAutoBid(params: {
    auctionId: string;
    userId: number;
    username: string;
    maxBids: number;
  }): Promise<{ rule: AutoBidRule; auction: Auction; creditsBalance: number }> {
    return this.withAuctionLock(params.auctionId, () => {
      this.processClockTransitions();
      const now = Date.now();
      const isoNow = new Date(now).toISOString();

      const auction = this.db.auctions.find((a) => a.id === params.auctionId);
      if (!auction || auction.status !== 'active') {
        const err = new Error('Solo puedes activar la puja automática en subastas activas.');
        (err as Error & { statusCode?: number }).statusCode = 409;
        throw err;
      }

      const cleanMax = Math.max(1, Math.min(500, Math.round(Number(params.maxBids) || 0)));
      const wallet = this.getOrCreateWallet(params.userId, params.username);
      if (wallet.credits + wallet.promoCredits < 1) {
        const err = new Error('Necesitas al menos 1 crédito disponible para activar la puja automática.');
        (err as Error & { statusCode?: number }).statusCode = 402;
        throw err;
      }

      let rule = this.db.autoBids.find(
        (r) => r.auctionId === auction.id && r.userId === params.userId,
      );
      if (rule) {
        rule.maxBids = cleanMax;
        rule.usedBids = 0;
        rule.remainingBids = cleanMax;
        rule.active = true;
        rule.username = params.username;
        rule.updatedAt = isoNow;
      } else {
        rule = {
          id: `ab-${crypto.randomUUID().slice(0, 10)}`,
          auctionId: auction.id,
          userId: params.userId,
          username: params.username,
          maxBids: cleanMax,
          usedBids: 0,
          remainingBids: cleanMax,
          active: true,
          createdAt: isoNow,
          updatedAt: isoNow,
        };
        this.db.autoBids.push(rule);
      }

      // If the user is not currently leading, place their opening auto-bid immediately
      if (auction.lastBidderUserId !== params.userId && rule.remainingBids > 0) {
        this.executeRealBidSync({
          auction,
          userId: params.userId,
          username: params.username,
          now,
          isoNow,
          isAutoBid: true,
        });
        rule.usedBids += 1;
        rule.remainingBids = Math.max(0, rule.remainingBids - 1);
        rule.updatedAt = isoNow;
        if (rule.remainingBids <= 0) {
          rule.active = false;
        }
      }

      this.persist();
      const updatedWallet = this.getOrCreateWallet(params.userId, params.username);
      return {
        rule: { ...rule },
        auction: this.formatAuctionForView(auction),
        creditsBalance: updatedWallet.credits + updatedWallet.promoCredits,
      };
    });
  }

  public cancelAutoBid(params: { auctionId: string; userId: number }): { ok: true } {
    const isoNow = new Date().toISOString();
    let changed = false;
    for (const rule of this.db.autoBids) {
      if (rule.auctionId === params.auctionId && rule.userId === params.userId && rule.active) {
        rule.active = false;
        rule.updatedAt = isoNow;
        changed = true;
      }
    }
    if (changed) this.persist();
    return { ok: true };
  }

  // ==================== ADMIN TRANSPARENT QA TEST SIMULATOR ====================

  public adminTriggerQaBid(
    auctionId: string,
    adminUsername: string,
  ): { auction: Auction; bid: AuctionBid } {
    const auction = this.db.auctions.find((a) => a.id === auctionId);
    if (!auction || auction.status !== 'active') {
      const err = new Error('La subasta debe estar activa para lanzar una puja de prueba QA.');
      (err as Error & { statusCode?: number }).statusCode = 409;
      throw err;
    }
    const now = Date.now();
    const isoNow = new Date(now).toISOString();
    const { formattedAuction, bid } = this.executeQaTestBidSync(auction, now, isoNow);
    this.recordAudit(
      adminUsername,
      'qa_test_bid',
      'auction',
      auction.id,
      `Lanzó 1 puja de prueba QA visible en "${auction.title}"`,
    );
    this.persist();
    return { auction: formattedAuction, bid };
  }

  public adminSetQaSimulator(
    auctionId: string,
    enabled: boolean,
    adminUsername: string,
    maxReplies = 8,
  ): Auction {
    const auction = this.db.auctions.find((a) => a.id === auctionId);
    if (!auction) {
      const err = new Error('Subasta no encontrada.');
      (err as Error & { statusCode?: number }).statusCode = 404;
      throw err;
    }
    if (enabled && auction.status !== 'active') {
      const err = new Error('La subasta debe estar activa para encender el simulador QA.');
      (err as Error & { statusCode?: number }).statusCode = 409;
      throw err;
    }
    if (enabled) {
      this.qaRemainingReplies.set(auction.id, Math.max(1, Math.min(20, Math.round(maxReplies))));
    } else {
      this.qaRemainingReplies.delete(auction.id);
    }
    this.recordAudit(
      adminUsername,
      enabled ? 'qa_simulator_on' : 'qa_simulator_off',
      'auction',
      auction.id,
      `${enabled ? 'Activó' : 'Detuvo'} modo prueba QA visible en "${auction.title}"`,
    );
    const formatted = this.formatAuctionForView(auction);
    this.emit({
      type: 'auction:updated',
      auction: formatted,
      serverTime: Date.now(),
    });
    this.persist();
    return formatted;
  }

  // ==================== WINNER FINAL AWARD PAYMENT ====================

  public payAuctionAward(params: {
    auctionId: string;
    userId: number;
    username: string;
    paymentMethod: WozPaymentMethodId;
    transactionId: string;
    deliveryAddress: string;
    deliveryCity: string;
    deliveryPhone: string;
  }): { auction: Auction; payment: AwardPaymentRecord; idempotentReplay: boolean } {
    this.processClockTransitions();
    const cleanTx = params.transactionId.trim();
    if (!cleanTx || cleanTx.length < 6) {
      const err = new Error('Identificador de transacción inválido.');
      (err as Error & { statusCode?: number }).statusCode = 400;
      throw err;
    }

    const existing = this.db.awardPayments.find((p) => p.transactionId === cleanTx);
    if (existing) {
      if (existing.userId !== params.userId) {
        const err = new Error('Transacción ya registrada por otro usuario.');
        (err as Error & { statusCode?: number }).statusCode = 409;
        throw err;
      }
      const a = this.db.auctions.find((item) => item.id === existing.auctionId)!;
      return {
        auction: this.formatAuctionForView(a, true),
        payment: existing,
        idempotentReplay: true,
      };
    }

    const auction = this.db.auctions.find((a) => a.id === params.auctionId);
    if (!auction) {
      const err = new Error('Subasta no encontrada.');
      (err as Error & { statusCode?: number }).statusCode = 404;
      throw err;
    }
    if (auction.status !== 'finished' || auction.winnerUserId !== params.userId) {
      const err = new Error('Solo el ganador de la subasta puede pagar esta adjudicación.');
      (err as Error & { statusCode?: number }).statusCode = 403;
      throw err;
    }
    if (auction.paymentStatus === 'paid') {
      const err = new Error('Esta subasta ya fue pagada.');
      (err as Error & { statusCode?: number }).statusCode = 409;
      throw err;
    }
    if (auction.paymentStatus === 'expired') {
      const err = new Error('El plazo para completar el pago de esta adjudicación expiró.');
      (err as Error & { statusCode?: number }).statusCode = 409;
      throw err;
    }

    const nowIso = new Date().toISOString();
    const finalAmount = round2(auction.finalPriceUsd ?? auction.currentPriceUsd);
    const paymentFeeUsd = round2(finalAmount * (this.db.config.paymentFeePercent / 100));

    auction.paymentStatus = 'paid';
    auction.awardPaidAt = nowIso;
    auction.awardTransactionId = cleanTx;
    auction.awardPaymentMethod = params.paymentMethod;
    auction.updatedAt = nowIso;

    const payment: AwardPaymentRecord = {
      id: `awd-${crypto.randomUUID().slice(0, 10)}`,
      transactionId: cleanTx,
      auctionId: auction.id,
      auctionTitle: auction.title,
      userId: params.userId,
      username: params.username,
      amountUsd: finalAmount,
      paymentFeeUsd,
      paymentMethod: params.paymentMethod,
      paymentLabel: PAYMENT_METHOD_LABELS[params.paymentMethod],
      deliveryAddress: params.deliveryAddress.trim().slice(0, 240),
      deliveryCity: params.deliveryCity.trim().slice(0, 80),
      deliveryPhone: params.deliveryPhone.trim().slice(0, 40),
      createdAt: nowIso,
    };

    this.db.awardPayments.push(payment);
    this.persist();

    const formatted = this.formatAuctionForView(auction);
    this.emit({
      type: 'auction:updated',
      auction: formatted,
      serverTime: Date.now(),
    });

    return {
      auction: this.formatAuctionForView(auction, true),
      payment,
      idempotentReplay: false,
    };
  }

  // ==================== ADMIN OPERATIONS ====================

  public createAuction(input: CreateAuctionInput, adminUsername: string): Auction {
    const nowIso = new Date().toISOString();
    const bidIncrement = round2(
      input.bidIncrementUsd && input.bidIncrementUsd > 0
        ? input.bidIncrementUsd
        : this.db.config.defaultBidIncrementUsd,
    );
    const countdownSec = Math.max(
      3,
      Math.min(120, Math.round(input.countdownSeconds ?? this.db.config.countdownSeconds)),
    );
    const startingPrice = round2(Math.max(0.01, input.startingPriceUsd));
    const productCost = round2(Math.max(0, input.productCostUsd));
    const marginPercent =
      input.targetMarginPercent !== undefined && input.targetMarginPercent >= 0
        ? round2(Math.min(300, input.targetMarginPercent))
        : this.db.config.targetMarginPercent;

    const safeImages = input.images
      .map((img) => img.trim())
      .filter((img) => img.startsWith('/') || img.startsWith('https://') || img.startsWith('data:image/'));

    const minReserve = calculateMinReserveUsd(
      productCost,
      marginPercent,
      this.db.config.paymentFeePercent,
    );

    const auction: Auction = {
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      title: input.title.trim().slice(0, 160),
      category: input.category.trim().slice(0, 60) || 'Tecnología',
      description: input.description.trim().slice(0, 2000),
      specs: input.specs.map((s) => s.trim()).filter(Boolean).slice(0, 12),
      conditions:
        input.conditions.trim().slice(0, 1000) ||
        'Producto nuevo vendido y enviado por Woz Marketplace.',
      images: safeImages.length > 0 ? safeImages : ['/assets/products/woz-001-1.jpg'],
      retailReferenceUsd: round2(Math.max(1, input.retailReferenceUsd)),
      productCostUsd: productCost,
      targetMarginPercent: marginPercent,
      minReserveRevenueUsd: minReserve,
      paidBidsRevenueUsd: 0,
      reserveProgressPercent: !this.db.config.enforceReservePrice || minReserve <= 0 ? 100 : 0,
      reserveReached: !this.db.config.enforceReservePrice || minReserve <= 0,
      startingPriceUsd: startingPrice,
      currentPriceUsd: startingPrice,
      bidIncrementUsd: bidIncrement,
      countdownSeconds: countdownSec,
      status: input.status === 'scheduled' ? 'scheduled' : 'active',
      closeReason: null,
      startsAt: input.startsAt || nowIso,
      endsAt: null,
      pausedRemainingMs: null,
      finishedAt: null,
      totalBids: 0,
      uniqueBiddersCount: 0,
      lastBidderUserId: null,
      lastBidderUsername: null,
      lastBidderDisplayName: null,
      lastBidAt: null,
      winnerUserId: null,
      winnerUsername: null,
      winnerDisplayName: null,
      finalPriceUsd: null,
      paymentStatus: 'none',
      paymentDeadlineAt: null,
      awardPaidAt: null,
      awardTransactionId: null,
      awardPaymentMethod: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      recentBids: [],
    };

    this.db.auctions.unshift(auction);
    this.recordAudit(
      adminUsername,
      'create_auction',
      'auction',
      auction.id,
      `Creó subasta "${auction.title}" (reserva $${minReserve.toFixed(2)}, margen ${marginPercent}%, inc. $${bidIncrement.toFixed(2)})`,
    );
    this.persist();

    const formatted = this.formatAuctionForView(auction);
    this.emit({
      type: 'auction:created',
      auction: formatted,
      serverTime: Date.now(),
    });
    return this.formatAuctionForView(auction, true);
  }

  public updateAuction(
    auctionId: string,
    input: UpdateAuctionInput,
    adminUsername: string,
  ): Auction {
    const auction = this.db.auctions.find((a) => a.id === auctionId);
    if (!auction) {
      const err = new Error('Subasta no encontrada.');
      (err as Error & { statusCode?: number }).statusCode = 404;
      throw err;
    }

    if (input.title !== undefined) auction.title = input.title.trim().slice(0, 160);
    if (input.category !== undefined) auction.category = input.category.trim().slice(0, 60);
    if (input.description !== undefined) auction.description = input.description.trim().slice(0, 2000);
    if (input.specs !== undefined) {
      auction.specs = input.specs.map((s) => s.trim()).filter(Boolean).slice(0, 12);
    }
    if (input.conditions !== undefined) auction.conditions = input.conditions.trim().slice(0, 1000);
    if (input.images !== undefined) {
      const safeImages = input.images
        .map((img) => img.trim())
        .filter((img) => img.startsWith('/') || img.startsWith('https://') || img.startsWith('data:image/'));
      if (safeImages.length > 0) auction.images = safeImages;
    }
    if (input.retailReferenceUsd !== undefined && input.retailReferenceUsd > 0) {
      auction.retailReferenceUsd = round2(input.retailReferenceUsd);
    }
    if (input.productCostUsd !== undefined && input.productCostUsd >= 0) {
      auction.productCostUsd = round2(input.productCostUsd);
    }
    if (input.targetMarginPercent !== undefined && input.targetMarginPercent >= 0) {
      auction.targetMarginPercent = round2(Math.min(300, input.targetMarginPercent));
    }
    if (input.bidIncrementUsd !== undefined && input.bidIncrementUsd > 0) {
      auction.bidIncrementUsd = round2(input.bidIncrementUsd);
    }
    if (input.countdownSeconds !== undefined && input.countdownSeconds >= 3) {
      auction.countdownSeconds = Math.min(120, Math.round(input.countdownSeconds));
    }
    if (input.startingPriceUsd !== undefined && input.startingPriceUsd > 0 && auction.totalBids === 0) {
      auction.startingPriceUsd = round2(input.startingPriceUsd);
      auction.currentPriceUsd = round2(input.startingPriceUsd);
    }
    if (input.startsAt !== undefined && auction.status === 'scheduled') {
      auction.startsAt = input.startsAt;
    }

    this.recomputeReserveFields(auction);
    auction.updatedAt = new Date().toISOString();

    this.recordAudit(
      adminUsername,
      'update_auction',
      'auction',
      auction.id,
      `Actualizó "${auction.title}" (reserva $${auction.minReserveRevenueUsd.toFixed(2)}, margen ${auction.targetMarginPercent}%)`,
    );
    this.persist();

    this.emit({
      type: 'auction:updated',
      auction: this.formatAuctionForView(auction),
      serverTime: Date.now(),
    });
    return this.formatAuctionForView(auction, true);
  }

  public setAuctionStatus(
    auctionId: string,
    targetStatus: AuctionStatus,
    adminUsername: string,
  ): Auction {
    this.processClockTransitions();
    const auction = this.db.auctions.find((a) => a.id === auctionId);
    if (!auction) {
      const err = new Error('Subasta no encontrada.');
      (err as Error & { statusCode?: number }).statusCode = 404;
      throw err;
    }

    const now = Date.now();
    const isoNow = new Date(now).toISOString();

    if (targetStatus === 'active') {
      if (auction.status === 'paused') {
        auction.status = 'active';
        if (auction.pausedRemainingMs && auction.pausedRemainingMs > 0) {
          auction.endsAt = new Date(now + auction.pausedRemainingMs).toISOString();
        }
        auction.pausedRemainingMs = null;
      } else if (auction.status === 'scheduled') {
        auction.status = 'active';
        auction.startsAt = isoNow;
      }
    } else if (targetStatus === 'paused') {
      if (auction.status === 'active') {
        auction.status = 'paused';
        if (auction.endsAt) {
          auction.pausedRemainingMs = Math.max(1000, Date.parse(auction.endsAt) - now);
          auction.endsAt = null;
        }
      }
    } else if (targetStatus === 'finished') {
      if (auction.status === 'active' || auction.status === 'paused') {
        this.finalizeAuctionInternal(auction, now);
      }
    } else if (targetStatus === 'cancelled') {
      if (auction.status !== 'cancelled') {
        auction.status = 'cancelled';
        auction.closeReason = 'cancelled';
        auction.endsAt = null;
        auction.pausedRemainingMs = null;
        auction.finishedAt = isoNow;
        auction.paymentStatus = 'none';

        if (this.db.config.cancellationRefundPolicy === 'full_credits') {
          this.refundAuctionCreditsInternal(auction, 'Reembolso por cancelación', isoNow);
        }
      }
    }

    auction.updatedAt = isoNow;
    this.recordAudit(
      adminUsername,
      `status_${targetStatus}`,
      'auction',
      auction.id,
      `Cambió estado de "${auction.title}" a ${targetStatus}`,
    );
    this.persist();

    this.emit({
      type: 'auction:updated',
      auction: this.formatAuctionForView(auction),
      serverTime: now,
    });
    return this.formatAuctionForView(auction, true);
  }

  public deleteAuction(auctionId: string, adminUsername: string): void {
    const idx = this.db.auctions.findIndex((a) => a.id === auctionId);
    if (idx === -1) {
      const err = new Error('Subasta no encontrada.');
      (err as Error & { statusCode?: number }).statusCode = 404;
      throw err;
    }
    const [removed] = this.db.auctions.splice(idx, 1);
    this.db.bids = this.db.bids.filter((b) => b.auctionId !== auctionId);
    this.recordAudit(
      adminUsername,
      'delete_auction',
      'auction',
      auctionId,
      `Eliminó subasta "${removed.title}"`,
    );
    this.persist();
  }

  public updateConfig(
    partial: Partial<Omit<AuctionConfig, 'updatedAt'>>,
    adminUsername: string,
  ): AuctionConfig {
    const current = this.db.config;
    const next: AuctionConfig = {
      ...current,
      bidCostUsd:
        partial.bidCostUsd !== undefined && partial.bidCostUsd > 0
          ? round2(partial.bidCostUsd)
          : current.bidCostUsd,
      countdownSeconds:
        partial.countdownSeconds !== undefined && partial.countdownSeconds >= 3
          ? Math.min(120, Math.round(partial.countdownSeconds))
          : current.countdownSeconds,
      defaultBidIncrementUsd:
        partial.defaultBidIncrementUsd !== undefined && partial.defaultBidIncrementUsd > 0
          ? round2(partial.defaultBidIncrementUsd)
          : current.defaultBidIncrementUsd,
      targetMarginPercent:
        partial.targetMarginPercent !== undefined && partial.targetMarginPercent >= 0
          ? round2(Math.min(300, partial.targetMarginPercent))
          : current.targetMarginPercent,
      enforceReservePrice:
        partial.enforceReservePrice !== undefined
          ? Boolean(partial.enforceReservePrice)
          : current.enforceReservePrice,
      welcomeBonusCredits:
        partial.welcomeBonusCredits !== undefined && partial.welcomeBonusCredits >= 0
          ? Math.min(100, Math.round(partial.welcomeBonusCredits))
          : current.welcomeBonusCredits,
      paymentWindowHours:
        partial.paymentWindowHours !== undefined && partial.paymentWindowHours >= 1
          ? Math.min(720, Math.round(partial.paymentWindowHours))
          : current.paymentWindowHours,
      paymentFeePercent:
        partial.paymentFeePercent !== undefined && partial.paymentFeePercent >= 0
          ? round2(Math.min(30, partial.paymentFeePercent))
          : current.paymentFeePercent,
      winnerPrivacyMode:
        partial.winnerPrivacyMode === 'full' || partial.winnerPrivacyMode === 'masked'
          ? partial.winnerPrivacyMode
          : current.winnerPrivacyMode,
      cancellationRefundPolicy:
        partial.cancellationRefundPolicy === 'full_credits' ||
        partial.cancellationRefundPolicy === 'no_refund'
          ? partial.cancellationRefundPolicy
          : current.cancellationRefundPolicy,
      allowConsecutiveSelfBid:
        partial.allowConsecutiveSelfBid !== undefined
          ? Boolean(partial.allowConsecutiveSelfBid)
          : current.allowConsecutiveSelfBid,
      participationRules: Array.isArray(partial.participationRules)
        ? partial.participationRules.map((r) => r.trim()).filter(Boolean)
        : current.participationRules,
      cancellationRules: Array.isArray(partial.cancellationRules)
        ? partial.cancellationRules.map((r) => r.trim()).filter(Boolean)
        : current.cancellationRules,
      creditPackages: Array.isArray(partial.creditPackages)
        ? partial.creditPackages
            .filter((p) => p.name && p.credits > 0 && p.priceUsd > 0)
            .map((p) => ({
              id: p.id || `pkg-${crypto.randomUUID().slice(0, 6)}`,
              name: p.name.trim().slice(0, 50),
              credits: Math.round(p.credits),
              priceUsd: round2(p.priceUsd),
              active: Boolean(p.active),
              popular: Boolean(p.popular),
              description: p.description?.trim().slice(0, 140),
            }))
        : current.creditPackages,
      updatedAt: new Date().toISOString(),
    };

    this.db.config = next;
    for (const a of this.db.auctions) {
      this.recomputeReserveFields(a);
    }

    this.recordAudit(
      adminUsername,
      'update_config',
      'config',
      'global',
      `Actualizó configuración (puja $${next.bidCostUsd.toFixed(2)}, inc. $${next.defaultBidIncrementUsd.toFixed(2)}, margen ${next.targetMarginPercent}%, reserva ${next.enforceReservePrice ? 'activa' : 'desactivada'})`,
    );
    this.persist();

    this.emit({
      type: 'config:updated',
      config: this.getConfig(),
      serverTime: Date.now(),
    });
    return this.getConfig();
  }

  public addOperatingExpense(
    input: {
      label: string;
      category: OperatingExpense['category'];
      amountUsd: number;
      notes?: string;
    },
    adminUsername: string,
  ): OperatingExpense {
    const expense: OperatingExpense = {
      id: `exp-${crypto.randomUUID().slice(0, 8)}`,
      label: input.label.trim().slice(0, 120),
      category: input.category,
      amountUsd: round2(Math.max(0.01, input.amountUsd)),
      notes: input.notes?.trim().slice(0, 240),
      createdAt: new Date().toISOString(),
      createdBy: adminUsername,
    };

    this.db.operatingExpenses.unshift(expense);
    this.recordAudit(
      adminUsername,
      'add_expense',
      'expense',
      expense.id,
      `Registró gasto operativo "${expense.label}" por $${expense.amountUsd.toFixed(2)}`,
    );
    this.persist();
    return expense;
  }

  public deleteOperatingExpense(expenseId: string, adminUsername: string): void {
    const idx = this.db.operatingExpenses.findIndex((e) => e.id === expenseId);
    if (idx === -1) return;
    const [removed] = this.db.operatingExpenses.splice(idx, 1);
    this.recordAudit(
      adminUsername,
      'delete_expense',
      'expense',
      expenseId,
      `Eliminó gasto operativo "${removed.label}"`,
    );
    this.persist();
  }

  public getAdminOverview(): {
    participants: AuctionParticipantSummary[];
    recentBids: AuctionBid[];
    auditLogs: AdminAuditLog[];
  } {
    const map = new Map<number, AuctionParticipantSummary>();
    for (const wallet of Object.values(this.db.wallets)) {
      map.set(wallet.userId, {
        userId: wallet.userId,
        username: wallet.username,
        creditsBalance: wallet.credits + (wallet.promoCredits || 0),
        totalBids: 0,
        auctionsParticipated: 0,
        auctionsWon: 0,
        totalSpentUsd: 0,
      });
    }

    const auctionsByUser = new Map<number, Set<string>>();
    for (const bid of this.db.bids) {
      if (bid.isQaTest) continue;
      const entry = map.get(bid.userId) ?? {
        userId: bid.userId,
        username: bid.username,
        creditsBalance: 0,
        totalBids: 0,
        auctionsParticipated: 0,
        auctionsWon: 0,
        totalSpentUsd: 0,
      };
      entry.totalBids += 1;
      map.set(bid.userId, entry);
      if (!auctionsByUser.has(bid.userId)) auctionsByUser.set(bid.userId, new Set());
      auctionsByUser.get(bid.userId)!.add(bid.auctionId);
    }

    for (const [uid, set] of auctionsByUser.entries()) {
      const entry = map.get(uid);
      if (entry) entry.auctionsParticipated = set.size;
    }

    for (const auction of this.db.auctions) {
      if (auction.status === 'finished' && auction.winnerUserId) {
        const entry = map.get(auction.winnerUserId);
        if (entry) entry.auctionsWon += 1;
      }
    }

    for (const purchase of this.db.creditPurchases) {
      if (purchase.status === 'confirmed') {
        const entry = map.get(purchase.userId);
        if (entry) entry.totalSpentUsd = round2(entry.totalSpentUsd + purchase.amountUsd);
      }
    }
    for (const awd of this.db.awardPayments) {
      const entry = map.get(awd.userId);
      if (entry) entry.totalSpentUsd = round2(entry.totalSpentUsd + awd.amountUsd);
    }

    return {
      participants: Array.from(map.values()).sort((a, b) => b.totalBids - a.totalBids),
      recentBids: this.db.bids.slice(-80).reverse(),
      auditLogs: this.db.auditLogs.slice(0, 100),
    };
  }

  // ==================== FINANCIAL DASHBOARD METRICS ====================

  public computeFinancialMetrics(granularity: FinancialGranularity): FinancialMetrics {
    this.processClockTransitions();
    const confirmedPurchases = this.db.creditPurchases.filter((p) => p.status === 'confirmed');
    const validPaidBids = this.db.bids.filter((b) => !b.refunded && !b.isPromoCredit && !b.isQaTest);
    const validPromoBids = this.db.bids.filter((b) => !b.refunded && b.isPromoCredit && !b.isQaTest);
    const refundedPaidBids = this.db.bids.filter((b) => b.refunded && !b.isPromoCredit && !b.isQaTest);

    const cashCollectedCreditsUsd = round2(
      confirmedPurchases.reduce((acc, p) => acc + p.amountUsd, 0),
    );
    const packagesSoldCount = confirmedPurchases.length;
    const creditsSoldTotal = confirmedPurchases.reduce((acc, p) => acc + p.credits, 0);
    const creditsUsedTotal = validPaidBids.reduce((acc, b) => acc + b.creditsUsed, 0);
    const creditsRefundedTotal = refundedPaidBids.reduce((acc, b) => acc + b.creditsUsed, 0);

    const promoCreditsGrantedTotal = this.db.creditMovements
      .filter((m) => m.type === 'welcome_bonus')
      .reduce((acc, m) => acc + Math.max(0, m.creditsDelta), 0);
    const promoCreditsUsedTotal = validPromoBids.reduce((acc, b) => acc + b.creditsUsed, 0);

    const creditsPendingTotal = Object.values(this.db.wallets).reduce(
      (acc, w) => acc + Math.max(0, w.credits),
      0,
    );

    const recognizedCreditsRevenueUsd = round2(
      validPaidBids.reduce((acc, b) => acc + b.bidCostUsd, 0),
    );

    const refundsUsd = round2(refundedPaidBids.reduce((acc, b) => acc + b.bidCostUsd, 0));

    const deferredCreditsLiabilityUsd = round2(
      Math.max(0, cashCollectedCreditsUsd - recognizedCreditsRevenueUsd),
    );

    const finishedWithWinner = this.db.auctions.filter(
      (a) => a.status === 'finished' && a.winnerUserId !== null,
    );
    const reserveUnmetCount = this.db.auctions.filter(
      (a) => a.status === 'finished' && a.closeReason === 'reserve_unmet',
    ).length;
    const completedAwardPayments = this.db.awardPayments;
    const pendingAwardAuctions = finishedWithWinner.filter((a) => a.paymentStatus === 'pending');
    const expiredAwardAuctions = finishedWithWinner.filter((a) => a.paymentStatus === 'expired');

    const awardRevenueCollectedUsd = round2(
      completedAwardPayments.reduce((acc, p) => acc + p.amountUsd, 0),
    );
    const pendingAwardRevenueUsd = round2(
      pendingAwardAuctions.reduce((acc, a) => acc + (a.finalPriceUsd ?? a.currentPriceUsd), 0),
    );

    const paidAuctionIds = new Set(completedAwardPayments.map((p) => p.auctionId));
    const productCostsUsd = round2(
      this.db.auctions
        .filter((a) => paidAuctionIds.has(a.id))
        .reduce((acc, a) => acc + a.productCostUsd, 0),
    );

    const paymentFeesUsd = round2(
      confirmedPurchases.reduce((acc, p) => acc + p.paymentFeeUsd, 0) +
        completedAwardPayments.reduce((acc, p) => acc + p.paymentFeeUsd, 0),
    );

    const operatingExpensesUsd = round2(
      this.db.operatingExpenses.reduce((acc, e) => acc + e.amountUsd, 0),
    );

    const totalCashCollectedUsd = round2(cashCollectedCreditsUsd + awardRevenueCollectedUsd);
    const totalRecognizedRevenueUsd = round2(
      recognizedCreditsRevenueUsd + awardRevenueCollectedUsd,
    );
    const grossProfitUsd = round2(
      totalRecognizedRevenueUsd - productCostsUsd - paymentFeesUsd,
    );
    const netProfitUsd = round2(grossProfitUsd - operatingExpensesUsd);

    const grossMarginPercent =
      totalRecognizedRevenueUsd > 0
        ? round2((grossProfitUsd / totalRecognizedRevenueUsd) * 100)
        : 0;
    const netMarginPercent =
      totalRecognizedRevenueUsd > 0
        ? round2((netProfitUsd / totalRecognizedRevenueUsd) * 100)
        : 0;

    const series = this.buildTimeSeries(granularity);

    return {
      granularity,
      generatedAt: new Date().toISOString(),
      credits: {
        cashCollectedUsd: cashCollectedCreditsUsd,
        packagesSoldCount,
        creditsSoldTotal,
        creditsUsedTotal,
        creditsRefundedTotal,
        creditsPendingTotal,
        promoCreditsGrantedTotal,
        promoCreditsUsedTotal,
        recognizedRevenueUsd: recognizedCreditsRevenueUsd,
        deferredLiabilityUsd: deferredCreditsLiabilityUsd,
      },
      awards: {
        awardedAuctionsCount: finishedWithWinner.length,
        reserveUnmetCount,
        completedPaymentsCount: completedAwardPayments.length,
        pendingPaymentsCount: pendingAwardAuctions.length,
        expiredPaymentsCount: expiredAwardAuctions.length,
        revenueCollectedUsd: awardRevenueCollectedUsd,
        pendingRevenueUsd: pendingAwardRevenueUsd,
      },
      profitability: {
        totalCashCollectedUsd,
        totalRecognizedRevenueUsd,
        productCostsUsd,
        paymentFeesUsd,
        refundsUsd,
        operatingExpensesUsd,
        grossProfitUsd,
        netProfitUsd,
        grossMarginPercent,
        netMarginPercent,
      },
      series,
      expenses: this.db.operatingExpenses.slice(0, 100),
      recentPurchases: this.db.creditPurchases.slice(-50).reverse(),
      recentAwardPayments: this.db.awardPayments.slice(-50).reverse(),
    };
  }

  private getBucketKey(date: Date, granularity: FinancialGranularity): { key: string; label: string } {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    if (granularity === 'day') {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return { key, label: `${day} ${monthNames[month]}` };
    }
    if (granularity === 'week') {
      const startOfWeek = new Date(year, month, day - ((date.getDay() + 6) % 7));
      const key = `${startOfWeek.getFullYear()}-W${String(startOfWeek.getMonth() + 1).padStart(2, '0')}-${String(startOfWeek.getDate()).padStart(2, '0')}`;
      return {
        key,
        label: `Sem ${startOfWeek.getDate()} ${monthNames[startOfWeek.getMonth()]}`,
      };
    }
    if (granularity === 'month') {
      const key = `${year}-${String(month + 1).padStart(2, '0')}`;
      return { key, label: `${monthNames[month]} ${String(year).slice(-2)}` };
    }
    return { key: String(year), label: String(year) };
  }

  private buildTimeSeries(granularity: FinancialGranularity): FinancialChartPoint[] {
    const now = new Date();
    const buckets = new Map<string, FinancialChartPoint>();

    const initBucket = (date: Date) => {
      const { key, label } = this.getBucketKey(date, granularity);
      if (!buckets.has(key)) {
        buckets.set(key, {
          bucket: key,
          label,
          creditsCashUsd: 0,
          recognizedCreditsUsd: 0,
          awardRevenueUsd: 0,
          productCostsUsd: 0,
          expensesAndFeesUsd: 0,
          netProfitUsd: 0,
          bidsCount: 0,
          packagesSold: 0,
        });
      }
      return buckets.get(key)!;
    };

    if (granularity === 'day') {
      for (let i = 13; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        initBucket(d);
      }
    } else if (granularity === 'week') {
      for (let i = 7; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i * 7);
        initBucket(d);
      }
    } else if (granularity === 'month') {
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        initBucket(d);
      }
    } else {
      for (let i = 3; i >= 0; i--) {
        const d = new Date(now.getFullYear() - i, 0, 1);
        initBucket(d);
      }
    }

    const findBucket = (iso: string): FinancialChartPoint | undefined => {
      const { key } = this.getBucketKey(new Date(iso), granularity);
      return buckets.get(key);
    };

    for (const p of this.db.creditPurchases) {
      if (p.status !== 'confirmed') continue;
      const b = findBucket(p.createdAt);
      if (!b) continue;
      b.creditsCashUsd = round2(b.creditsCashUsd + p.amountUsd);
      b.expensesAndFeesUsd = round2(b.expensesAndFeesUsd + p.paymentFeeUsd);
      b.packagesSold += 1;
    }

    for (const bid of this.db.bids) {
      if (bid.refunded || bid.isPromoCredit) continue;
      const b = findBucket(bid.createdAt);
      if (!b) continue;
      b.recognizedCreditsUsd = round2(b.recognizedCreditsUsd + bid.bidCostUsd);
      b.bidsCount += 1;
    }

    for (const awd of this.db.awardPayments) {
      const b = findBucket(awd.createdAt);
      if (!b) continue;
      b.awardRevenueUsd = round2(b.awardRevenueUsd + awd.amountUsd);
      b.expensesAndFeesUsd = round2(b.expensesAndFeesUsd + awd.paymentFeeUsd);
      const auction = this.db.auctions.find((a) => a.id === awd.auctionId);
      if (auction) {
        b.productCostsUsd = round2(b.productCostsUsd + auction.productCostUsd);
      }
    }

    for (const exp of this.db.operatingExpenses) {
      const b = findBucket(exp.createdAt);
      if (!b) continue;
      b.expensesAndFeesUsd = round2(b.expensesAndFeesUsd + exp.amountUsd);
    }

    for (const point of buckets.values()) {
      point.netProfitUsd = round2(
        point.recognizedCreditsUsd +
          point.awardRevenueUsd -
          point.productCostsUsd -
          point.expensesAndFeesUsd,
      );
    }

    return Array.from(buckets.values());
  }
}

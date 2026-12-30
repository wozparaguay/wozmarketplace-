export type AuctionStatus = 'scheduled' | 'active' | 'paused' | 'finished' | 'cancelled';

export type AuctionCloseReason = 'awarded' | 'reserve_unmet' | 'no_bids' | 'cancelled' | null;

export type AwardPaymentStatus = 'none' | 'pending' | 'paid' | 'expired';

export type WinnerPrivacyMode = 'masked' | 'full';

export type CancellationRefundPolicy = 'full_credits' | 'no_refund';

export type FinancialGranularity = 'day' | 'week' | 'month' | 'year';

export type WozPaymentMethodId =
  | 'card'
  | 'transfer'
  | 'tigo'
  | 'personal'
  | 'pix'
  | 'binance';

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  priceUsd: number;
  active: boolean;
  popular?: boolean;
  description?: string;
}

export interface AuctionConfig {
  bidCostUsd: number;
  countdownSeconds: number;
  defaultBidIncrementUsd: number;
  targetMarginPercent: number;
  enforceReservePrice: boolean;
  welcomeBonusCredits: number;
  paymentWindowHours: number;
  paymentFeePercent: number;
  winnerPrivacyMode: WinnerPrivacyMode;
  cancellationRefundPolicy: CancellationRefundPolicy;
  allowConsecutiveSelfBid: boolean;
  participationRules: string[];
  cancellationRules: string[];
  creditPackages: CreditPackage[];
  updatedAt: string;
}

export interface AuctionBid {
  id: string;
  auctionId: string;
  userId: number;
  username: string;
  displayUsername: string;
  priceAfterBidUsd: number;
  bidIncrementUsd: number;
  creditsUsed: number;
  bidCostUsd: number;
  isPromoCredit?: boolean;
  isAutoBid?: boolean;
  isQaTest?: boolean;
  createdAt: string;
  clientBidId?: string;
  refunded?: boolean;
}

export interface AutoBidRule {
  id: string;
  auctionId: string;
  userId: number;
  username: string;
  maxBids: number;
  usedBids: number;
  remainingBids: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Auction {
  id: string;
  title: string;
  category: string;
  description: string;
  specs: string[];
  conditions: string;
  images: string[];
  retailReferenceUsd: number;
  productCostUsd: number;
  targetMarginPercent: number;
  minReserveRevenueUsd: number;
  paidBidsRevenueUsd: number;
  reserveProgressPercent: number;
  reserveReached: boolean;
  startingPriceUsd: number;
  currentPriceUsd: number;
  bidIncrementUsd: number;
  countdownSeconds: number;
  status: AuctionStatus;
  closeReason: AuctionCloseReason;
  startsAt: string;
  endsAt: string | null;
  pausedRemainingMs: number | null;
  finishedAt: string | null;
  totalBids: number;
  uniqueBiddersCount: number;
  lastBidderUserId: number | null;
  lastBidderUsername: string | null;
  lastBidderDisplayName: string | null;
  lastBidAt: string | null;
  winnerUserId: number | null;
  winnerUsername: string | null;
  winnerDisplayName: string | null;
  finalPriceUsd: number | null;
  paymentStatus: AwardPaymentStatus;
  paymentDeadlineAt: string | null;
  awardPaidAt: string | null;
  awardTransactionId: string | null;
  awardPaymentMethod: WozPaymentMethodId | null;
  createdAt: string;
  updatedAt: string;
  qaSimulatorActive?: boolean;
  recentBids: AuctionBid[];
}

export interface CreditPurchase {
  id: string;
  transactionId: string;
  userId: number;
  username: string;
  packageId: string;
  packageName: string;
  credits: number;
  amountUsd: number;
  paymentFeeUsd: number;
  paymentMethod: WozPaymentMethodId;
  paymentLabel: string;
  status: 'confirmed' | 'refunded';
  createdAt: string;
}

export interface CreditMovement {
  id: string;
  userId: number;
  username: string;
  type: 'purchase' | 'welcome_bonus' | 'bid_used' | 'auction_refund' | 'admin_adjustment';
  creditsDelta: number;
  balanceAfter: number;
  amountUsd: number;
  description: string;
  auctionId?: string;
  auctionTitle?: string;
  referenceId: string;
  createdAt: string;
}

export interface AwardPaymentRecord {
  id: string;
  transactionId: string;
  auctionId: string;
  auctionTitle: string;
  userId: number;
  username: string;
  amountUsd: number;
  paymentFeeUsd: number;
  paymentMethod: WozPaymentMethodId;
  paymentLabel: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryPhone: string;
  createdAt: string;
}

export interface OperatingExpense {
  id: string;
  label: string;
  category: 'Operación' | 'Marketing' | 'Infraestructura' | 'Logística' | 'Otros';
  amountUsd: number;
  notes?: string;
  createdAt: string;
  createdBy: string;
}

export interface AdminAuditLog {
  id: string;
  action: string;
  entityType: 'auction' | 'config' | 'expense' | 'credit';
  entityId: string;
  summary: string;
  adminUsername: string;
  createdAt: string;
}

export interface UserAuctionSummary {
  userId: number;
  username: string;
  creditsBalance: number;
  paidCreditsBalance: number;
  promoCreditsBalance: number;
  welcomeBonusClaimed: boolean;
  totalCreditsPurchased: number;
  totalCreditsUsed: number;
  totalCreditsRefunded: number;
  totalSpentOnCreditsUsd: number;
  totalBidsPlaced: number;
  activeAuctionIds: string[];
  wonAuctions: Auction[];
  pendingPayments: Auction[];
  awardedProducts: Auction[];
  bids: AuctionBid[];
  purchases: CreditPurchase[];
  movements: CreditMovement[];
  autoBids: AutoBidRule[];
}

export interface FinancialChartPoint {
  bucket: string;
  label: string;
  creditsCashUsd: number;
  recognizedCreditsUsd: number;
  awardRevenueUsd: number;
  productCostsUsd: number;
  expensesAndFeesUsd: number;
  netProfitUsd: number;
  bidsCount: number;
  packagesSold: number;
}

export interface FinancialMetrics {
  granularity: FinancialGranularity;
  generatedAt: string;
  credits: {
    cashCollectedUsd: number;
    packagesSoldCount: number;
    creditsSoldTotal: number;
    creditsUsedTotal: number;
    creditsRefundedTotal: number;
    creditsPendingTotal: number;
    promoCreditsGrantedTotal: number;
    promoCreditsUsedTotal: number;
    recognizedRevenueUsd: number;
    deferredLiabilityUsd: number;
  };
  awards: {
    awardedAuctionsCount: number;
    reserveUnmetCount: number;
    completedPaymentsCount: number;
    pendingPaymentsCount: number;
    expiredPaymentsCount: number;
    revenueCollectedUsd: number;
    pendingRevenueUsd: number;
  };
  profitability: {
    totalCashCollectedUsd: number;
    totalRecognizedRevenueUsd: number;
    productCostsUsd: number;
    paymentFeesUsd: number;
    refundsUsd: number;
    operatingExpensesUsd: number;
    grossProfitUsd: number;
    netProfitUsd: number;
    grossMarginPercent: number;
    netMarginPercent: number;
  };
  series: FinancialChartPoint[];
  expenses: OperatingExpense[];
  recentPurchases: CreditPurchase[];
  recentAwardPayments: AwardPaymentRecord[];
}

export interface AuctionParticipantSummary {
  userId: number;
  username: string;
  creditsBalance: number;
  totalBids: number;
  auctionsParticipated: number;
  auctionsWon: number;
  totalSpentUsd: number;
}

export type WsAuctionEvent =
  | { type: 'connected'; serverTime: number }
  | { type: 'auction:created'; auction: Auction; serverTime: number }
  | { type: 'auction:updated'; auction: Auction; serverTime: number }
  | {
      type: 'auction:bid';
      auction: Auction;
      bid: AuctionBid;
      serverTime: number;
    }
  | {
      type: 'auction:finished';
      auction: Auction;
      winnerUserId: number | null;
      winnerDisplayName: string | null;
      serverTime: number;
    }
  | {
      type: 'winner:notified';
      auctionId: string;
      auctionTitle: string;
      winnerUserId: number;
      finalPriceUsd: number;
      paymentDeadlineAt: string | null;
      serverTime: number;
    }
  | { type: 'config:updated'; config: AuctionConfig; serverTime: number };

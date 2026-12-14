export type UserRole = 'customer' | 'merchant';

export type ActiveScreen =
  | 'home'
  | 'discover'
  | 'detail'
  | 'wallet'
  | 'qr'
  | 'missions'
  | 'merchant-redeem'
  | 'merchant-dashboard'
  | 'manager-dashboard';

export type CampaignStatus = 'LIVE' | 'UPCOMING' | 'ENDED';
export type CampaignStatusFilter = 'ALL' | 'LIVE' | 'UPCOMING';
export type VoucherStatus = 'ACTIVE' | 'REDEEMED' | 'EXPIRED';
export type VoucherValidationBadge =
  | 'VALID'
  | 'NOT FOUND'
  | 'WRONG MERCHANT'
  | 'ALREADY USED'
  | 'EXPIRED'
  | 'BELOW MIN.';
export type RedemptionResult =
  | 'REDEEMED'
  | 'ALREADY USED'
  | 'BELOW MIN.'
  | 'EXPIRED'
  | 'WRONG MERCHANT';
export type ArtworkType =
  | 'pizza'
  | 'coffee'
  | 'burger'
  | 'salad'
  | 'sneaker'
  | 'sushi'
  | 'skincare'
  | 'boba';

export interface Merchant {
  id: string;
  code: string;
  name: string;
  category: string;
  subCategory: string;
  badgeColor: string;
  outletsCount: number;
  exampleOutlets: string[];
  openingHours: string;
  rating: number;
  reviewsCount: number;
  activeOffers: number;
}

export interface Campaign {
  id: string;
  code: string;
  merchantId: string;
  title: string;
  badgeLabel: string;
  discountText: string;
  minTransaction: number;
  allocation: number;
  remaining: number;
  status: CampaignStatus;
  /** Unix epoch seconds (WIB formatted only at the UI). */
  startsAt: number;
  endsAt: number;
  expiresAt: number;
  category: string;
  artwork: ArtworkType;
  bannerBg: string;
  terms: string[];
  featured?: boolean;
}

export interface ClaimedVoucher {
  id: string;
  code: string;
  campaignId: string;
  customerId: string;
  customerName: string;
  /** Unix epoch seconds. */
  claimedAt: number;
  status: VoucherStatus;
  expiresAt: number;
  redeemedAt?: number;
}

export type ClaimErrorCode =
  | 'NOT_FOUND'
  | 'CAMPAIGN_NOT_LIVE'
  | 'QUOTA_EXHAUSTED'
  | 'ALREADY_CLAIMED';

/** Mirrors `POST /api/v1/campaigns/:id/claim` (422 not live, 409 quota/already claimed). */
export interface ClaimResult {
  ok: boolean;
  error?: ClaimErrorCode;
  message: string;
  code?: string;
}

export interface RedemptionLog {
  id: string;
  time: string;
  voucherCode: string;
  campaignId: string;
  customerName: string;
  outlet: string;
  billAmount: number | null;
  result: RedemptionResult;
}

export interface MissionItem {
  id: string;
  tab: 'Daily' | 'Weekly' | 'Challenges';
  title: string;
  subtitle: string;
  points: number;
  current: number;
  target: number;
  completed: boolean;
  icon: 'check' | 'scan' | 'store' | 'share';
}

export type UserRole = 'customer' | 'merchant';

export type ActiveScreen =
  | 'home'
  | 'discover'
  | 'detail'
  | 'wallet'
  | 'qr'
  | 'missions'
  | 'merchant-redeem'
  | 'merchant-dashboard';

export type CampaignStatus = 'LIVE' | 'UPCOMING' | 'ENDED';
export type VoucherStatus = 'ACTIVE' | 'REDEEMED' | 'EXPIRED';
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
  merchantId: string;
  title: string;
  badgeLabel: string;
  discountText: string;
  minTransaction: number;
  allocation: number;
  remaining: number;
  status: CampaignStatus;
  timeLabel: string;
  period: string;
  validUntil: string;
  category: string;
  artwork: ArtworkType;
  bannerBg: string;
  terms: string[];
  featured?: boolean;
}

export interface ClaimedVoucher {
  code: string;
  campaignId: string;
  customerId: string;
  customerName: string;
  claimedAt: string;
  status: VoucherStatus;
  expiresAt: string;
  redeemedAt?: string;
}

export interface RedemptionLog {
  id: string;
  time: string;
  voucherCode: string;
  customerName: string;
  billAmount: number | null;
  result: 'REDEEMED' | 'ALREADY USED' | 'BELOW MIN.';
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

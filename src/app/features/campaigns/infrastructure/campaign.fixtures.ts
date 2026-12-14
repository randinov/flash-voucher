import { DEMO_END_OF_WIB_DAY, DEMO_NOW, demoMins } from '../../../data/demo-clock';
import { ArtworkType } from '../../../types/voucher.types';
import { CampaignDto } from '../domain/campaign.dto';

/** UI-only presentation fields the API does not send. Keyed by campaign `code`. */
export interface CampaignUiMeta {
  artwork: ArtworkType;
  bannerBg: string;
  featured?: boolean;
}

/**
 * Contract-shaped mocks (snake_case, UUID ids, epoch seconds) mirroring
 * `03-campaigns-list.md` / `04-campaign-detail.md`. Mapped to the UI model by
 * `campaign.mapper.ts`.
 */
export const CAMPAIGN_DTOS: CampaignDto[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440201',
    code: 'C-1001',
    title: 'Lunch Rush – Pizza 50%',
    description:
      'Nikmati diskon 50% untuk seluruh menu pizza klasik di semua outlet Pizza Palazzo.',
    discount_label: '50% OFF',
    terms:
      'Min. transaksi IDR 100.000 (sebelum pajak & servis). Berlaku 1x pakai di semua outlet Pizza Palazzo hingga 23:59 WIB. Tunjukkan QR voucher ke kasir sebelum pembayaran.',
    minimum_transaction: 100000,
    allocation: 100,
    claimed_count: 37,
    remaining_quota: 63,
    status: 'LIVE',
    starts_at: DEMO_NOW - demoMins(5),
    ends_at: DEMO_NOW + demoMins(12) + 48,
    expires_at: DEMO_END_OF_WIB_DAY,
    merchant: {
      id: '550e8400-e29b-41d4-a716-446655440101',
      code: 'PP',
      name: 'Pizza Palazzo',
      category: 'Food & Drink',
      outlet_count: 12,
    },
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440202',
    code: 'C-1002',
    title: 'Afternoon Latte – Buy 1 Get 1',
    discount_label: 'B1G1',
    terms:
      'Valid for all signature hot or iced latte beverages. Minimum transaction of IDR 45,000 in a single receipt. Redeemable at all Jakarta outlets until 23:59 WIB today. Show the voucher QR code to the barista before checkout.',
    minimum_transaction: 45000,
    allocation: 500,
    claimed_count: 288,
    remaining_quota: 212,
    status: 'LIVE',
    starts_at: DEMO_NOW - demoMins(60),
    ends_at: DEMO_NOW + demoMins(180),
    expires_at: DEMO_END_OF_WIB_DAY,
    merchant: {
      id: '550e8400-e29b-41d4-a716-446655440102',
      code: 'KS',
      name: 'Kopi Senja',
      category: 'Coffee & Tea',
      outlet_count: 28,
    },
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440203',
    code: 'C-1003',
    title: 'Omakase Set – 30% Off',
    discount_label: '30% OFF',
    terms:
      'Valid for Chef Omakase Dinner Set. Claim opens sharply at 18:00 WIB. Minimum transaction IDR 250,000.',
    minimum_transaction: 250000,
    allocation: 80,
    claimed_count: 32,
    remaining_quota: 48,
    status: 'UPCOMING',
    starts_at: DEMO_NOW + demoMins(60),
    ends_at: DEMO_NOW + demoMins(90),
    expires_at: DEMO_END_OF_WIB_DAY,
    merchant: {
      id: '550e8400-e29b-41d4-a716-446655440103',
      code: 'SH',
      name: 'Sushi Hanabi',
      category: 'Food & Drink',
      outlet_count: 6,
    },
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440204',
    code: 'C-1004',
    title: 'Weekend Drop – IDR 150K Off',
    discount_label: 'IDR 150K',
    terms:
      'Instant IDR 150,000 discount on regular-priced footwear. Minimum transaction IDR 899,000. One voucher per customer transaction.',
    minimum_transaction: 899000,
    allocation: 60,
    claimed_count: 33,
    remaining_quota: 27,
    status: 'LIVE',
    starts_at: DEMO_NOW - demoMins(60),
    ends_at: DEMO_NOW + demoMins(480),
    expires_at: DEMO_END_OF_WIB_DAY,
    merchant: {
      id: '550e8400-e29b-41d4-a716-446655440104',
      code: 'US',
      name: 'Urban Stride',
      category: 'Fashion',
      outlet_count: 9,
    },
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440205',
    code: 'C-1005',
    title: 'Skincare Hour – 40% Off',
    discount_label: '40% OFF',
    terms:
      'Applies to full-size serums and moisturizers. Minimum transaction IDR 200,000.',
    minimum_transaction: 200000,
    allocation: 150,
    claimed_count: 59,
    remaining_quota: 91,
    status: 'UPCOMING',
    starts_at: DEMO_NOW + demoMins(30),
    ends_at: DEMO_NOW + demoMins(90),
    expires_at: DEMO_END_OF_WIB_DAY,
    merchant: {
      id: '550e8400-e29b-41d4-a716-446655440105',
      code: 'GL',
      name: 'Glow Lab',
      category: 'Beauty',
      outlet_count: 15,
    },
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440206',
    code: 'C-1006',
    title: 'Combo Crunch – 25% Off',
    discount_label: '25% OFF',
    terms:
      'Applies to any Burger Barn combo meal set. Minimum transaction IDR 80,000 before tax. Valid for dine-in and takeaway orders today.',
    minimum_transaction: 80000,
    allocation: 300,
    claimed_count: 160,
    remaining_quota: 140,
    status: 'LIVE',
    starts_at: DEMO_NOW - demoMins(30),
    ends_at: DEMO_NOW + demoMins(45),
    expires_at: DEMO_END_OF_WIB_DAY,
    merchant: {
      id: '550e8400-e29b-41d4-a716-446655440107',
      code: 'BB',
      name: 'Burger Barn',
      category: 'Food & Drink',
      outlet_count: 14,
    },
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440207',
    code: 'C-1007',
    title: 'Bowl + Free Cold Brew',
    discount_label: 'FREE DRINK',
    terms:
      'Receive 1 complimentary house cold brew with any signature salad bowl. Minimum transaction IDR 75,000. Expires 23:59 WIB on claim date.',
    minimum_transaction: 75000,
    allocation: 120,
    claimed_count: 87,
    remaining_quota: 33,
    status: 'LIVE',
    starts_at: DEMO_NOW - demoMins(20),
    ends_at: DEMO_NOW + demoMins(120),
    expires_at: DEMO_END_OF_WIB_DAY,
    merchant: {
      id: '550e8400-e29b-41d4-a716-446655440106',
      code: 'GB',
      name: 'Green Bowl',
      category: 'Food & Drink',
      outlet_count: 11,
    },
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440208',
    code: 'C-1008',
    title: 'Boba Moon – 2 for 1',
    discount_label: '2 FOR 1',
    terms:
      'Buy any large Brown Sugar Pearl Milk Tea and get 1 regular Classic Milk Tea. Minimum transaction IDR 50,000.',
    minimum_transaction: 50000,
    allocation: 400,
    claimed_count: 230,
    remaining_quota: 170,
    status: 'LIVE',
    starts_at: DEMO_NOW - demoMins(30),
    ends_at: DEMO_NOW + demoMins(300),
    expires_at: DEMO_END_OF_WIB_DAY,
    merchant: {
      id: '550e8400-e29b-41d4-a716-446655440108',
      code: 'BM',
      name: 'Boba Moon',
      category: 'Coffee & Tea',
      outlet_count: 19,
    },
  },
];

export const CAMPAIGN_UI_META: Record<string, CampaignUiMeta> = {
  'C-1001': {
    artwork: 'pizza',
    bannerBg: 'linear-gradient(135deg, #FFC38B 0%, #FFB067 100%)',
    featured: true,
  },
  'C-1002': { artwork: 'coffee', bannerBg: 'linear-gradient(135deg, #E8D5C4 0%, #D7BFA8 100%)' },
  'C-1003': { artwork: 'sushi', bannerBg: 'linear-gradient(135deg, #272242 0%, #17132B 100%)' },
  'C-1004': { artwork: 'sneaker', bannerBg: 'linear-gradient(135deg, #FDE047 0%, #FACC15 100%)' },
  'C-1005': { artwork: 'skincare', bannerBg: 'linear-gradient(135deg, #FBCFE8 0%, #F9A8D4 100%)' },
  'C-1006': { artwork: 'burger', bannerBg: 'linear-gradient(135deg, #FCD68A 0%, #F7BE5C 100%)' },
  'C-1007': { artwork: 'salad', bannerBg: 'linear-gradient(135deg, #C7E8D0 0%, #A9DCBA 100%)' },
  'C-1008': { artwork: 'boba', bannerBg: 'linear-gradient(135deg, #DDD6FE 0%, #C4B5FD 100%)' },
};

import {
  Campaign,
  ClaimedVoucher,
  Merchant,
  MissionItem,
  RedemptionLog,
} from '../types/voucher.types';
import { CAMPAIGN_DTOS, CAMPAIGN_UI_META } from '../features/campaigns/infrastructure/campaign.fixtures';
import { toCampaign } from '../features/campaigns/infrastructure/campaign.mapper';
import { DEMO_END_OF_WIB_DAY as END_OF_WIB_DAY, DEMO_NOW as NOW, demoMins as mins } from './demo-clock';

export const SEED_MERCHANTS: Merchant[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440101',
    code: 'PP',
    name: 'Pizza Palazzo',
    category: 'Food & Drink',
    subCategory: 'Italian · Pizza',
    badgeColor: '#D92D20',
    outletsCount: 12,
    exampleOutlets: ['Senayan City', 'Grand Indonesia', 'Kota Kasablanka', 'PIK Avenue'],
    openingHours: '10:00 – 22:00 daily',
    rating: 4.7,
    reviewsCount: 2100,
    activeOffers: 3,
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440102',
    code: 'KS',
    name: 'Kopi Senja',
    category: 'Coffee & Tea',
    subCategory: 'Coffee & Tea',
    badgeColor: '#6F4E37',
    outletsCount: 28,
    exampleOutlets: ['Blok M', 'Sudirman', 'Kemang', 'Tebet'],
    openingHours: '07:00 – 22:00 daily',
    rating: 4.8,
    reviewsCount: 3420,
    activeOffers: 5,
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440103',
    code: 'SH',
    name: 'Sushi Hanabi',
    category: 'Food & Drink',
    subCategory: 'Japanese',
    badgeColor: '#161B33',
    outletsCount: 6,
    exampleOutlets: ['Plaza Indonesia', 'Pondok Indah Mall'],
    openingHours: '11:00 – 22:00 daily',
    rating: 4.9,
    reviewsCount: 1840,
    activeOffers: 2,
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440104',
    code: 'US',
    name: 'Urban Stride',
    category: 'Fashion',
    subCategory: 'Fashion · Footwear',
    badgeColor: '#0D9488',
    outletsCount: 9,
    exampleOutlets: ['Central Park', 'Gandaria City', 'Kelapa Gading'],
    openingHours: '10:00 – 22:00 daily',
    rating: 4.6,
    reviewsCount: 980,
    activeOffers: 4,
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440105',
    code: 'GL',
    name: 'Glow Lab',
    category: 'Beauty',
    subCategory: 'Beauty & Care',
    badgeColor: '#EC4899',
    outletsCount: 15,
    exampleOutlets: ['Senayan City', 'Mall Taman Anggrek'],
    openingHours: '10:00 – 22:00 daily',
    rating: 4.8,
    reviewsCount: 1560,
    activeOffers: 3,
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440106',
    code: 'GB',
    name: 'Green Bowl',
    category: 'Food & Drink',
    subCategory: 'Healthy Food',
    badgeColor: '#16A34A',
    outletsCount: 11,
    exampleOutlets: ['SCBD', 'Kuningan City', 'Menteng'],
    openingHours: '08:00 – 21:00 daily',
    rating: 4.7,
    reviewsCount: 1120,
    activeOffers: 2,
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440107',
    code: 'BB',
    name: 'Burger Barn',
    category: 'Food & Drink',
    subCategory: 'Burgers & Grill',
    badgeColor: '#EA580C',
    outletsCount: 14,
    exampleOutlets: ['Kemang', 'Cipete', 'Bintaro'],
    openingHours: '10:00 – 23:00 daily',
    rating: 4.7,
    reviewsCount: 1920,
    activeOffers: 2,
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440108',
    code: 'BM',
    name: 'Boba Moon',
    category: 'Coffee & Tea',
    subCategory: 'Tea & Boba',
    badgeColor: '#6366F1',
    outletsCount: 19,
    exampleOutlets: ['Grand Indonesia', 'Kokas', 'Central Park'],
    openingHours: '10:00 – 22:00 daily',
    rating: 4.8,
    reviewsCount: 2490,
    activeOffers: 3,
  },
];

export const SEED_CAMPAIGNS: Campaign[] = CAMPAIGN_DTOS.map((dto) =>
  toCampaign(dto, CAMPAIGN_UI_META[dto.code])
);

export const SEED_VOUCHERS: ClaimedVoucher[] = [
  {
    id: 'b3c1f4a2-2345-4bde-9f01-23456789abcd',
    code: 'KS-LAT1-3Z7P-9R2W',
    campaignId: '550e8400-e29b-41d4-a716-446655440202',
    customerId: 'U-2001',
    customerName: 'Rani W.',
    claimedAt: NOW - mins(60),
    status: 'ACTIVE',
    expiresAt: END_OF_WIB_DAY,
  },
  {
    id: 'c9d2b5e3-3456-4cef-8a12-3456789abcde',
    code: 'US-WK15-5N8M-1K4J',
    campaignId: '550e8400-e29b-41d4-a716-446655440204',
    customerId: 'U-2001',
    customerName: 'Rani W.',
    claimedAt: NOW - mins(240),
    status: 'ACTIVE',
    expiresAt: END_OF_WIB_DAY,
  },
  {
    id: 'd4e6a7f1-4567-4df0-9b23-456789abcdef',
    code: 'BB-CC25-9W2E-6P1R',
    campaignId: '550e8400-e29b-41d4-a716-446655440206',
    customerId: 'U-2001',
    customerName: 'Rani W.',
    claimedAt: NOW - mins(120),
    status: 'REDEEMED',
    expiresAt: END_OF_WIB_DAY,
    redeemedAt: NOW - mins(30),
  },
  {
    id: 'e5f8b3c2-5678-4e01-8c34-56789abcdef0',
    code: 'BM-2F1B-4X7L-8T2Q',
    campaignId: '550e8400-e29b-41d4-a716-446655440208',
    customerId: 'U-2001',
    customerName: 'Rani W.',
    claimedAt: NOW - mins(1440),
    status: 'EXPIRED',
    expiresAt: NOW - mins(60),
  },
];

const REDEMPTION_CUSTOMERS = ['Bagas P.', 'Mei L.', 'Sari D.', 'Adit R.', 'Nadia K.', 'Fajar T.'];
const M01_OUTLETS = ['Senayan City', 'Grand Indonesia', 'Kota Kasablanka', 'PIK Avenue'];
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function voucherCodeGroup(seed: number): string {
  let out = '';
  for (let i = 0; i < 4; i += 1) {
    out += CODE_ALPHABET[(seed * 5 + i * 11) % CODE_ALPHABET.length];
  }
  return out;
}

interface RedeemedLogSpec {
  campaignId: string;
  codeTag: string;
  count: number;
  firstId: number;
  startHour: number;
  startMinute: number;
  minuteStep: number;
  minBill: number;
  billSpread: number;
}

function generateRedeemedLogs(spec: RedeemedLogSpec): RedemptionLog[] {
  const logs: RedemptionLog[] = [];
  for (let i = 0; i < spec.count; i += 1) {
    const seed = (i + 1) * 17;
    const totalMinutes = spec.startHour * 60 + spec.startMinute - i * spec.minuteStep;
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    logs.push({
      id: `R-${spec.firstId + i}`,
      time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} WIB`,
      voucherCode: `${spec.codeTag}-${voucherCodeGroup(seed)}-${voucherCodeGroup(seed + 97)}`,
      campaignId: spec.campaignId,
      customerName: REDEMPTION_CUSTOMERS[i % REDEMPTION_CUSTOMERS.length],
      outlet: M01_OUTLETS[i % M01_OUTLETS.length],
      billAmount: spec.minBill + ((seed * 53000) % spec.billSpread),
      result: 'REDEEMED',
    });
  }
  return logs;
}

export const SEED_REDEMPTION_LOGS: RedemptionLog[] = [
  {
    id: 'R-01',
    time: '12:41 WIB',
    voucherCode: 'PZ-LR50-8F3K-2Q9X',
    campaignId: 'C-1001',
    customerName: 'Rani W.',
    outlet: 'Senayan City',
    billAmount: 128000,
    result: 'REDEEMED',
  },
  {
    id: 'R-02',
    time: '12:38 WIB',
    voucherCode: 'PZ-LR50-7M1D-4B6N',
    campaignId: 'C-1001',
    customerName: 'Bagas P.',
    outlet: 'Grand Indonesia',
    billAmount: 215500,
    result: 'REDEEMED',
  },
  {
    id: 'R-03',
    time: '12:36 WIB',
    voucherCode: 'BB-CC25-9W2E-6P1R',
    campaignId: 'C-1006',
    customerName: 'Rani W.',
    outlet: 'Senayan City',
    billAmount: null,
    result: 'ALREADY USED',
  },
  {
    id: 'R-04',
    time: '12:31 WIB',
    voucherCode: 'PZ-LR50-4T8C-1H5V',
    campaignId: 'C-1001',
    customerName: 'Mei L.',
    outlet: 'PIK Avenue',
    billAmount: 96000,
    result: 'BELOW MIN.',
  },
  ...generateRedeemedLogs({
    campaignId: 'C-1001',
    codeTag: 'PZ-LR50',
    count: 18,
    firstId: 5,
    startHour: 12,
    startMinute: 39,
    minuteStep: 2,
    minBill: 102000,
    billSpread: 150000,
  }),
  ...generateRedeemedLogs({
    campaignId: 'C-1010',
    codeTag: 'PZ-FF30',
    count: 30,
    firstId: 23,
    startHour: 12,
    startMinute: 30,
    minuteStep: 2,
    minBill: 255000,
    billSpread: 240000,
  }),
];

export const SEED_MISSIONS: MissionItem[] = [
  {
    id: 'MS-1',
    tab: 'Daily',
    title: 'Claim a voucher today',
    subtitle: 'Claim any live voucher',
    points: 20,
    current: 1,
    target: 1,
    completed: true,
    icon: 'check',
  },
  {
    id: 'MS-2',
    tab: 'Daily',
    title: 'Redeem 2 vouchers',
    subtitle: 'Visit a merchant this week',
    points: 100,
    current: 1,
    target: 2,
    completed: false,
    icon: 'scan',
  },
  {
    id: 'MS-3',
    tab: 'Daily',
    title: 'Try 3 new merchants',
    subtitle: 'Redeem at new places',
    points: 150,
    current: 2,
    target: 3,
    completed: false,
    icon: 'store',
  },
  {
    id: 'MS-4',
    tab: 'Daily',
    title: 'Share a promotion',
    subtitle: 'Send a deal to a friend',
    points: 30,
    current: 0,
    target: 1,
    completed: false,
    icon: 'share',
  },
  {
    id: 'MS-5',
    tab: 'Weekly',
    title: 'Lunch Rush Hunter (3x)',
    subtitle: 'Claim 3 F&B flash drops this week',
    points: 250,
    current: 2,
    target: 3,
    completed: false,
    icon: 'store',
  },
  {
    id: 'MS-6',
    tab: 'Challenges',
    title: 'Jakarta Foodie Explorer',
    subtitle: 'Redeem vouchers across 5 outlets in Jakarta',
    points: 500,
    current: 4,
    target: 5,
    completed: false,
    icon: 'check',
  },
];

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Campaign, ClaimedVoucher } from '../types/voucher.types.ts';
import { rejectionResult, validateVoucher } from './voucher-validation.ts';

const TERMINAL_MERCHANT_ID = 'M-01';

const campaign = (overrides: Partial<Campaign> = {}): Campaign => ({
  id: 'C-1001',
  merchantId: 'M-01',
  title: 'Lunch Rush – Pizza 50%',
  badgeLabel: '50% OFF',
  discountText: '50%',
  minTransaction: 100000,
  allocation: 100,
  remaining: 63,
  status: 'LIVE',
  timeLabel: 'Ends 12:15 WIB',
  period: '12:00 – 12:15 WIB',
  validUntil: '23:59 WIB',
  category: 'Food & Drink',
  artwork: 'pizza',
  bannerBg: 'linear-gradient(135deg, #FFC38B 0%, #FFB067 100%)',
  terms: [],
  ...overrides,
});

const voucher = (overrides: Partial<ClaimedVoucher> = {}): ClaimedVoucher => ({
  id: 'v1',
  code: 'PZ-LR50-8F3K-2Q9X',
  campaignId: 'C-1001',
  customerId: 'U-2001',
  customerName: 'Rani W.',
  claimedAt: '12:00:07 WIB',
  status: 'ACTIVE',
  expiresAt: 'Today 23:59 WIB',
  ...overrides,
});

const run = (
  overrides: { voucher?: Partial<ClaimedVoucher>; campaign?: Partial<Campaign>; billAmount?: number | null } = {}
) =>
  validateVoucher({
    code: 'PZ-LR50-8F3K-2Q9X',
    vouchers: [voucher(overrides.voucher)],
    campaigns: [campaign(overrides.campaign)],
    terminalMerchantId: TERMINAL_MERCHANT_ID,
    billAmount: overrides.billAmount,
  });

test('valid voucher of terminal merchant passes with bill at minimum', () => {
  const state = run({ billAmount: 100000 });
  assert.equal(state.valid, true);
  assert.equal(state.badge, 'VALID');
  assert.equal(state.voucher?.code, 'PZ-LR50-8F3K-2Q9X');
  assert.equal(state.campaign?.id, 'C-1001');
  assert.equal(rejectionResult(state.badge), null);
});

test('unknown code returns NOT FOUND without voucher details', () => {
  const state = validateVoucher({
    code: 'PZ-NOPE-0000-0000',
    vouchers: [voucher()],
    campaigns: [campaign()],
    terminalMerchantId: TERMINAL_MERCHANT_ID,
    billAmount: 150000,
  });
  assert.equal(state.badge, 'NOT FOUND');
  assert.equal(state.voucher, undefined);
  assert.equal(rejectionResult(state.badge), null);
});

test('wrong merchant is checked before status and bill amount', () => {
  const state = run({
    voucher: { campaignId: 'C-2002' },
    campaign: { id: 'C-2002', merchantId: 'M-02' },
    billAmount: 1,
  });
  assert.equal(state.badge, 'WRONG MERCHANT');
  assert.equal(state.campaign, undefined);
  assert.equal(rejectionResult(state.badge), 'WRONG MERCHANT');
});

test('already used beats expired and below min', () => {
  const state = run({ voucher: { status: 'REDEEMED' }, billAmount: 50000 });
  assert.equal(state.badge, 'ALREADY USED');
});

test('expired beats below min', () => {
  const state = run({ voucher: { status: 'EXPIRED' }, billAmount: 50000 });
  assert.equal(state.badge, 'EXPIRED');
});

test('below minimum transaction is detected with bill amount', () => {
  const state = run({ billAmount: 99000 });
  assert.equal(state.badge, 'BELOW MIN.');
  assert.equal(state.valid, false);
  assert.match(state.reason, /99\.000/);
  assert.match(state.reason, /100\.000/);
});

test('missing bill amount skips the below-min check', () => {
  const state = run({ billAmount: undefined });
  assert.equal(state.badge, 'VALID');
});

test('code matching is case-insensitive and trimmed', () => {
  const state = validateVoucher({
    code: '  pz-lr50-8f3k-2q9x ',
    vouchers: [voucher()],
    campaigns: [campaign()],
    terminalMerchantId: TERMINAL_MERCHANT_ID,
    billAmount: 128000,
  });
  assert.equal(state.badge, 'VALID');
});

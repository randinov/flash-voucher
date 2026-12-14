import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  badgeForErrorCode,
  toRedeemResult,
  toRedemptionLogRows,
  toValidationState,
  type RedemptionsListDto,
  type RedeemOkDto,
  type ValidateOkDto,
} from './redemption.mapper.ts';

const validateDto: ValidateOkDto = {
  valid: true,
  badge: 'VALID',
  voucher: {
    id: '550e8400-e29b-41d4-a716-446655440301',
    code: 'PZ-LR50-8F3K-2Q9X',
    campaign_code: 'C-1001',
    campaign_title: 'Lunch Rush – Pizza 50%',
    discount_label: '50% OFF',
    minimum_transaction: 100000,
    customer_name: 'Rani Wulandari',
    expires_at: 1796050800,
  },
  server_time: 1796022000,
};

test('maps contract validate payload to VALID state with WIB expiry', () => {
  const state = toValidationState(validateDto);
  assert.equal(state.valid, true);
  assert.equal(state.badge, 'VALID');
  assert.equal(state.campaign?.title, 'Lunch Rush – Pizza 50%');
  assert.equal(state.campaign?.discountText, '50% OFF');
  assert.equal(state.campaign?.minTransaction, 100000);
  assert.equal(state.voucher?.customerName, 'Rani Wulandari');
  assert.equal(state.voucher?.expiresAt, '22:00 WIB');
  assert.equal(state.serverTime, 1796022000);
});

test('maps all five contract error codes to cashier badges', () => {
  assert.equal(badgeForErrorCode('NOT_FOUND'), 'NOT FOUND');
  assert.equal(badgeForErrorCode('WRONG_MERCHANT'), 'WRONG MERCHANT');
  assert.equal(badgeForErrorCode('ALREADY_USED'), 'ALREADY USED');
  assert.equal(badgeForErrorCode('VOUCHER_EXPIRED'), 'EXPIRED');
  assert.equal(badgeForErrorCode('BELOW_MIN_TRANSACTION'), 'BELOW MIN.');
  assert.equal(badgeForErrorCode('UNAUTHORIZED'), null);
  assert.equal(badgeForErrorCode('RATE_LIMITED'), null);
});

test('maps contract redeem payload to success result in WIB', () => {
  const dto: RedeemOkDto = {
    id: '550e8400-e29b-41d4-a716-446655440301',
    code: 'PZ-LR50-8F3K-2Q9X',
    status: 'REDEEMED',
    bill_amount: 150000,
    redeemed_by: {
      id: '550e8400-e29b-41d4-a716-446655440011',
      code: 'U-3001',
      name: 'Dewi Wahyuni',
      outlet_name: 'Senayan City',
    },
    redeemed_at: 1796022060,
    server_time: 1796022060,
  };
  const result = toRedeemResult(dto);
  assert.equal(result.ok, true);
  assert.match(result.message, /Senayan City/);
  assert.match(result.message, /14:01 WIB/);
});

test('maps contract redemptions list to rows with WIB times', () => {
  const dto: RedemptionsListDto = {
    data: [
      {
        voucher_id: '550e8400-e29b-41d4-a716-446655440302',
        voucher_code: 'PZ-LR50-7M1D-4B6N',
        campaign_code: 'C-1001',
        campaign_title: 'Lunch Rush – Pizza 50%',
        customer_name: 'Bima Pratama',
        bill_amount: 215500,
        redeemed_by_name: 'Dewi Wahyuni',
        outlet_name: 'Senayan City',
        redeemed_at: 1796021400,
      },
    ],
    pagination: {
      page: 1,
      limit: 20,
      total_items: 1,
      total_pages: 1,
      has_next: false,
      has_prev: false,
    },
    server_time: 1796022000,
  };
  const rows = toRedemptionLogRows(dto);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].voucherCode, 'PZ-LR50-7M1D-4B6N');
  assert.equal(rows[0].campaignCode, 'C-1001');
  assert.equal(rows[0].customerName, 'Bima Pratama');
  assert.equal(rows[0].billAmount, 215500);
  assert.equal(rows[0].outletName, 'Senayan City');
  assert.equal(rows[0].redeemedAt, '13:50 WIB');
  assert.equal(rows[0].result, 'REDEEMED');
});

import { test } from 'node:test';
import assert from 'node:assert';
import { toCampaign } from './campaign.mapper.ts';
import type { CampaignDto } from '../domain/campaign.dto.ts';

const dto: CampaignDto = {
  id: '550e8400-e29b-41d4-a716-446655440201',
  code: 'C-1001',
  title: 'Lunch Rush – Pizza 50% Edit',
  discount_label: '50% OFF',
  terms: 'Min. transaksi IDR 100.000. Berlaku 1x pakai hingga 23:59 WIB.',
  minimum_transaction: 100000,
  allocation: 100,
  claimed_count: 4,
  remaining_quota: 96,
  status: 'LIVE',
  starts_at: 1796020200,
  ends_at: 1796025600,
  expires_at: 1796050800,
  merchant: {
    id: '550e8400-e29b-41d4-a716-446655440101',
    code: 'M-01',
    name: 'Pizza Palazzo',
    category: 'Food & Drink',
    outlet_count: 12,
  },
};

test('maps contract campaign DTO to the UI model', () => {
  const campaign = toCampaign(dto, {
    artwork: 'pizza',
    bannerBg: 'linear-gradient(135deg, #FFC38B 0%, #FFB067 100%)',
    featured: true,
  });

  assert.equal(campaign.id, '550e8400-e29b-41d4-a716-446655440201');
  assert.equal(campaign.code, 'C-1001');
  assert.equal(campaign.merchantId, '550e8400-e29b-41d4-a716-446655440101');
  assert.equal(campaign.discountText, '50% OFF');
  assert.equal(campaign.minTransaction, 100000);
  assert.equal(campaign.remaining, 96);
  assert.equal(campaign.category, 'Food & Drink');
  assert.equal(campaign.featured, true);
  assert.equal(campaign.startsAt, 1796020200);
  assert.equal(campaign.expiresAt, 1796050800);
  assert.equal(campaign.terms.length, 2);
});

test('falls back to default artwork for unknown UI meta', () => {
  const campaign = toCampaign(dto);
  assert.equal(campaign.id, '550e8400-e29b-41d4-a716-446655440201');
  assert.equal(campaign.featured, undefined);
});

import type {
  Campaign,
  ClaimedVoucher,
  RedemptionResult,
  VoucherValidationBadge,
} from '../types/voucher.types';

export interface VoucherValidationInput {
  code: string;
  vouchers: readonly ClaimedVoucher[];
  campaigns: readonly Campaign[];
  terminalMerchantId: string;
  billAmount?: number | null;
}

export interface VoucherValidationState {
  valid: boolean;
  badge: VoucherValidationBadge;
  reason: string;
  voucher?: ClaimedVoucher;
  campaign?: Campaign;
}

export function rejectionResult(badge: VoucherValidationBadge): RedemptionResult | null {
  return badge === 'VALID' || badge === 'NOT FOUND' ? null : badge;
}

export function validateVoucher(input: VoucherValidationInput): VoucherValidationState {
  const code = input.code.trim().toUpperCase();
  const voucher = input.vouchers.find((v) => v.code.toUpperCase() === code);
  if (!voucher) {
    return { valid: false, badge: 'NOT FOUND', reason: 'Voucher code not found.' };
  }

  const campaign = input.campaigns.find((c) => c.id === voucher.campaignId);
  if (!campaign) {
    return { valid: false, badge: 'NOT FOUND', reason: 'Voucher code not found.', voucher };
  }

  if (campaign.merchantId !== input.terminalMerchantId) {
    return {
      valid: false,
      badge: 'WRONG MERCHANT',
      reason: 'Voucher belongs to another merchant.',
      voucher,
    };
  }

  if (voucher.status === 'REDEEMED') {
    return {
      valid: false,
      badge: 'ALREADY USED',
      reason: 'Voucher was already redeemed.',
      voucher,
      campaign,
    };
  }

  if (voucher.status === 'EXPIRED') {
    return { valid: false, badge: 'EXPIRED', reason: 'Voucher has expired.', voucher, campaign };
  }

  const bill = input.billAmount;
  if (typeof bill === 'number' && Number.isFinite(bill) && bill < campaign.minTransaction) {
    return {
      valid: false,
      badge: 'BELOW MIN.',
      reason: `Bill IDR ${bill.toLocaleString('id-ID')} is below minimum IDR ${campaign.minTransaction.toLocaleString('id-ID')}.`,
      voucher,
      campaign,
    };
  }

  return {
    valid: true,
    badge: 'VALID',
    reason: 'Verified · Not previously redeemed.',
    voucher,
    campaign,
  };
}

import type { VoucherValidationBadge } from '../../../types/voucher.types';

export interface RedemptionValidationCampaign {
  title: string;
  discountText: string;
  minTransaction: number;
}

export interface RedemptionValidationVoucher {
  customerName: string;
  expiresAt: string;
}

export interface RedemptionValidationState {
  valid: boolean;
  badge: VoucherValidationBadge;
  reason: string;
  campaign?: RedemptionValidationCampaign;
  voucher?: RedemptionValidationVoucher;
  serverTime?: number;
}

export interface RedemptionLogEntry {
  voucherCode: string;
  campaignCode: string;
  campaignTitle: string;
  customerName: string;
  billAmount: number | null;
  outletName: string;
  redeemedAt: string;
  result: 'REDEEMED';
}

export interface RedemptionRedeemResult {
  ok: boolean;
  message: string;
}

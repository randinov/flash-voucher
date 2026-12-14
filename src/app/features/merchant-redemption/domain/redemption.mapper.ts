import type { VoucherValidationBadge } from '../../../types/voucher.types';
import type {
  RedemptionLogEntry,
  RedemptionRedeemResult,
  RedemptionValidationState,
} from './redemption.types';

const WIB_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function formatWib(epochSeconds: number): string {
  return `${WIB_TIME_FORMAT.format(new Date(epochSeconds * 1000))} WIB`;
}

export interface ValidateOkDto {
  valid: boolean;
  badge: string;
  voucher: {
    id: string;
    code: string;
    campaign_code: string;
    campaign_title: string;
    discount_label: string;
    minimum_transaction: number;
    customer_name: string;
    expires_at: number;
  };
  server_time: number;
}

export interface RedeemOkDto {
  id: string;
  code: string;
  status: string;
  bill_amount: number;
  redeemed_by: { id: string; code: string; name: string; outlet_name: string };
  redeemed_at: number;
  server_time: number;
}

export interface RedemptionsListDto {
  data: Array<{
    voucher_id: string;
    voucher_code: string;
    campaign_code: string;
    campaign_title: string;
    customer_name: string;
    bill_amount: number;
    redeemed_by_name: string;
    outlet_name: string;
    redeemed_at: number;
  }>;
  pagination?: {
    page: number;
    limit: number;
    total_items: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
  server_time: number;
}

const BADGE_BY_ERROR_CODE: Record<string, VoucherValidationBadge> = {
  NOT_FOUND: 'NOT FOUND',
  WRONG_MERCHANT: 'WRONG MERCHANT',
  ALREADY_USED: 'ALREADY USED',
  VOUCHER_EXPIRED: 'EXPIRED',
  BELOW_MIN_TRANSACTION: 'BELOW MIN.',
};

export function badgeForErrorCode(code: string): VoucherValidationBadge | null {
  return BADGE_BY_ERROR_CODE[code] ?? null;
}

export function toValidationState(dto: ValidateOkDto): RedemptionValidationState {
  return {
    valid: true,
    badge: 'VALID',
    reason: 'Verified · Not previously redeemed.',
    campaign: {
      title: dto.voucher.campaign_title,
      discountText: dto.voucher.discount_label,
      minTransaction: dto.voucher.minimum_transaction,
    },
    voucher: {
      customerName: dto.voucher.customer_name,
      expiresAt: formatWib(dto.voucher.expires_at),
    },
    serverTime: dto.server_time,
  };
}

export function toRejectedState(
  badge: VoucherValidationBadge,
  reason: string
): RedemptionValidationState {
  return { valid: false, badge, reason };
}

export function toRedeemResult(dto: RedeemOkDto): RedemptionRedeemResult {
  return {
    ok: true,
    message: `Voucher successfully redeemed at ${dto.redeemed_by.outlet_name} · ${formatWib(dto.redeemed_at)}.`,
  };
}

export function toRedemptionLogRows(dto: RedemptionsListDto): RedemptionLogEntry[] {
  return dto.data.map((row) => ({
    voucherCode: row.voucher_code,
    campaignCode: row.campaign_code,
    campaignTitle: row.campaign_title,
    customerName: row.customer_name,
    billAmount: row.bill_amount,
    outletName: row.outlet_name,
    redeemedAt: formatWib(row.redeemed_at),
    result: 'REDEEMED',
  }));
}

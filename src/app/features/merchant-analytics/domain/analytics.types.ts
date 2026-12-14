import type { CampaignStatus } from '../../../types/voucher.types';

export type AnalyticsErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NETWORK_ERROR'
  | 'INTERNAL_ERROR';

export class AnalyticsApiError extends Error {
  readonly status: number;
  readonly code: AnalyticsErrorCode;

  constructor(init: { status: number; code: AnalyticsErrorCode; message: string }) {
    super(init.message);
    this.name = 'AnalyticsApiError';
    this.status = init.status;
    this.code = init.code;
  }
}

export interface MerchantAnalyticsSummary {
  total_allocated: number;
  total_claimed: number;
  total_redeemed: number;
  conversion_rate_percent: number;
  total_bill_amount: number;
}

export interface MerchantAnalyticsCampaign {
  id: string;
  code: string;
  title: string;
  discount_label: string;
  status: CampaignStatus;
  starts_at?: number;
  ends_at?: number;
  allocation: number;
  claimed_count: number;
  redeemed_count: number;
  conversion_rate_percent: number;
}

export interface MerchantAnalyticsResponse {
  merchant: {
    id: string;
    code: string;
    name: string;
  };
  summary: MerchantAnalyticsSummary;
  campaigns: MerchantAnalyticsCampaign[];
  server_time: number;
}

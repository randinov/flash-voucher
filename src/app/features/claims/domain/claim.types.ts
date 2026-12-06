export type ClaimErrorCode =
  | 'ALREADY_CLAIMED'
  | 'OUT_OF_STOCK'
  | 'CAMPAIGN_NOT_LIVE'
  | 'NOT_FOUND';

export interface ExistingVoucherRef {
  id: string;
  code: string;
  status: 'ACTIVE' | 'REDEEMED' | 'EXPIRED';
}

export class ClaimApiError extends Error {
  readonly status: number;
  readonly code: ClaimErrorCode;
  readonly voucher?: ExistingVoucherRef;

  constructor(init: {
    status: number;
    code: ClaimErrorCode;
    message: string;
    voucher?: ExistingVoucherRef;
  }) {
    super(init.message);
    this.name = 'ClaimApiError';
    this.status = init.status;
    this.code = init.code;
    this.voucher = init.voucher;
  }
}

export interface ClaimVoucherResponse {
  id: string;
  code: string;
  campaign_id: string;
  campaign_title: string;
  merchant_id: string;
  merchant_name: string;
  discount_label: string;
  min_transaction: number;
  status: 'ACTIVE';
  claimed_at: number;
  expires_at: number;
  redeemed_at: null;
}

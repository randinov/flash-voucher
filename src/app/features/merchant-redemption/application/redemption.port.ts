import type {
  RedemptionLogEntry,
  RedemptionRedeemResult,
  RedemptionValidationState,
} from '../domain/redemption.types';

export abstract class MerchantRedemptionPort {
  abstract validateVoucher(
    voucherCode: string,
    billAmount: number
  ): Promise<RedemptionValidationState>;

  abstract redeemVoucher(voucherCode: string, billAmount: number): Promise<RedemptionRedeemResult>;

  abstract listRedemptions(): Promise<RedemptionLogEntry[]>;
}

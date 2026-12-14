import { Injectable, inject } from '@angular/core';
import { VoucherStoreService } from '../../../services/voucher-store.service';
import { formatWibTime } from '../../../shared/wib-time';
import { MerchantRedemptionPort } from '../application/redemption.port';
import type {
  RedemptionLogEntry,
  RedemptionRedeemResult,
  RedemptionValidationState,
} from '../domain/redemption.types';

@Injectable({ providedIn: 'root' })
export class InMemoryMerchantRedemptionAdapter extends MerchantRedemptionPort {
  private readonly store = inject(VoucherStoreService);

  async validateVoucher(
    voucherCode: string,
    billAmount: number
  ): Promise<RedemptionValidationState> {
    const state = this.store.validateVoucherCode(voucherCode, billAmount);
    return {
      valid: state.valid,
      badge: state.badge,
      reason: state.reason,
      campaign: state.campaign
        ? {
            title: state.campaign.title,
            discountText: state.campaign.discountText,
            minTransaction: state.campaign.minTransaction,
          }
        : undefined,
      voucher: state.voucher
        ? {
            customerName: state.voucher.customerName,
            expiresAt: formatWibTime(state.voucher.expiresAt),
          }
        : undefined,
      serverTime: Math.floor(Date.now() / 1000),
    };
  }

  async redeemVoucher(voucherCode: string, billAmount: number): Promise<RedemptionRedeemResult> {
    return this.store.redeemVoucher(voucherCode, billAmount);
  }

  async listRedemptions(): Promise<RedemptionLogEntry[]> {
    return this.store
      .redemptionLogs()
      .filter((log) => log.result === 'REDEEMED')
      .map((log) => ({
        voucherCode: log.voucherCode,
        campaignCode: log.campaignId,
        campaignTitle: this.store.getCampaign(log.campaignId)?.title ?? log.campaignId,
        customerName: log.customerName,
        billAmount: log.billAmount,
        outletName: log.outlet,
        redeemedAt: log.time,
        result: 'REDEEMED' as const,
      }));
  }
}

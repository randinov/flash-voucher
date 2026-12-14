import { Injectable, inject } from '@angular/core';
import { VoucherStoreService } from '../../../services/voucher-store.service';
import { MerchantAnalyticsPort } from '../application/analytics.port';
import {
  AnalyticsApiError,
  MerchantAnalyticsCampaign,
  MerchantAnalyticsResponse,
  MerchantAnalyticsSummary,
} from '../domain/analytics.types';

const MANAGER_MERCHANT_ID = 'M-01';
const INTERNAL_CAMPAIGN_ID = 'C-9001';
const ANALYTICS_LATENCY_MS = 500;

interface CampaignAnalyticsRow {
  campaign: MerchantAnalyticsCampaign;
  redeemedBillTotal: number;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function roundTo1Decimal(value: number): number {
  return Math.round(value * 10) / 10;
}

@Injectable({ providedIn: 'root' })
export class InMemoryMerchantAnalyticsAdapter extends MerchantAnalyticsPort {
  private readonly store = inject(VoucherStoreService);

  async getMerchantAnalytics(): Promise<MerchantAnalyticsResponse> {
    await delay(ANALYTICS_LATENCY_MS);

    const merchant = this.store.merchants().find((m) => m.id === MANAGER_MERCHANT_ID);
    if (!merchant) {
      throw new AnalyticsApiError({
        status: 403,
        code: 'FORBIDDEN',
        message: 'This account is not linked to a merchant.',
      });
    }

    const rows = this.store
      .campaigns()
      .filter(
        (campaign) =>
          campaign.merchantId === MANAGER_MERCHANT_ID && campaign.id !== INTERNAL_CAMPAIGN_ID
      )
      .map((campaign): CampaignAnalyticsRow => {
        const claimedCount = Math.max(0, campaign.allocation - campaign.remaining);
        const redeemedBills = this.redeemedBillsFor(campaign.id);
        const redeemedCount = redeemedBills.length;
        return {
          campaign: {
            id: campaign.id,
            code: campaign.id,
            title: campaign.title,
            discount_label: campaign.discountText,
            status: campaign.status,
            allocation: campaign.allocation,
            claimed_count: claimedCount,
            redeemed_count: redeemedCount,
            conversion_rate_percent:
              claimedCount > 0 ? roundTo1Decimal((redeemedCount / claimedCount) * 100) : 0,
          },
          redeemedBillTotal: redeemedBills.reduce((sum, bill) => sum + bill, 0),
        };
      });

    const totalAllocated = rows.reduce((sum, row) => sum + row.campaign.allocation, 0);
    const totalClaimed = rows.reduce((sum, row) => sum + row.campaign.claimed_count, 0);
    const totalRedeemed = rows.reduce((sum, row) => sum + row.campaign.redeemed_count, 0);
    const totalBillAmount = rows.reduce((sum, row) => sum + row.redeemedBillTotal, 0);

    const summary: MerchantAnalyticsSummary = {
      total_allocated: totalAllocated,
      total_claimed: totalClaimed,
      total_redeemed: totalRedeemed,
      conversion_rate_percent:
        totalClaimed > 0 ? roundTo1Decimal((totalRedeemed / totalClaimed) * 100) : 0,
      total_bill_amount: totalBillAmount,
    };

    return {
      merchant: { id: merchant.id, code: merchant.id, name: merchant.name },
      summary,
      campaigns: rows.map((row) => row.campaign),
      server_time: Math.floor(Date.now() / 1000),
    };
  }

  private redeemedBillsFor(campaignId: string): number[] {
    const billsByCode = new Map<string, number>();
    for (const log of this.store.redemptionLogs()) {
      if (
        log.campaignId === campaignId &&
        log.result === 'REDEEMED' &&
        !billsByCode.has(log.voucherCode)
      ) {
        billsByCode.set(log.voucherCode, log.billAmount ?? 0);
      }
    }
    return [...billsByCode.values()];
  }
}

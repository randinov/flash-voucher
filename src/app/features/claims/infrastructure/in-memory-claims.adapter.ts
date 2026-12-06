import { Injectable, inject } from '@angular/core';
import { VoucherStoreService } from '../../../services/voucher-store.service';
import { ClaimsPort } from '../application/claims.port';
import { ClaimApiError, ClaimVoucherResponse } from '../domain/claim.types';

const CLAIM_LATENCY_MS = 800;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomCodeGroup(): string {
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return out;
}

function campaignCodeTag(badgeLabel: string): string {
  return badgeLabel.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6);
}

function endOfTodayWibEpoch(now = new Date()): number {
  return Math.floor(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 16, 59, 59) / 1000
  );
}

function formatWibTime(epochSeconds: number): string {
  const time = new Date(epochSeconds * 1000).toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour12: false,
  });
  return `${time} WIB`;
}

@Injectable({ providedIn: 'root' })
export class InMemoryClaimsAdapter extends ClaimsPort {
  private readonly store = inject(VoucherStoreService);

  async claimCampaignVoucher(campaignId: string): Promise<ClaimVoucherResponse> {
    await delay(CLAIM_LATENCY_MS);

    const campaign = this.store.campaigns().find((c) => c.id === campaignId);
    if (!campaign) {
      throw new ClaimApiError({
        status: 404,
        code: 'NOT_FOUND',
        message: 'Campaign not found.',
      });
    }

    if (campaign.status !== 'LIVE') {
      throw new ClaimApiError({
        status: 422,
        code: 'CAMPAIGN_NOT_LIVE',
        message: 'This campaign is not currently open for claiming.',
      });
    }

    if (campaign.remaining <= 0) {
      throw new ClaimApiError({
        status: 409,
        code: 'OUT_OF_STOCK',
        message: 'All vouchers for this campaign have been claimed.',
      });
    }

    const existing = this.store.vouchers().find((v) => v.campaignId === campaignId);
    if (existing) {
      throw new ClaimApiError({
        status: 409,
        code: 'ALREADY_CLAIMED',
        message: 'You have already claimed a voucher for this campaign.',
        voucher: { id: existing.id, code: existing.code, status: existing.status },
      });
    }

    const merchant = this.store.getMerchant(campaign.merchantId);
    const id = crypto.randomUUID();
    const code = `${merchant?.code ?? 'FV'}-${campaignCodeTag(campaign.badgeLabel)}-${randomCodeGroup()}-${randomCodeGroup()}`;
    const claimedAt = Math.floor(Date.now() / 1000);
    const expiresAt = endOfTodayWibEpoch();

    this.store.campaigns.update((items) =>
      items.map((item) =>
        item.id === campaignId ? { ...item, remaining: item.remaining - 1 } : item
      )
    );

    this.store.vouchers.update((list) => [
      {
        id,
        code,
        campaignId,
        customerId: 'U-2001',
        customerName: 'Rani W.',
        claimedAt: formatWibTime(claimedAt),
        status: 'ACTIVE',
        expiresAt: 'Today 23:59 WIB',
      },
      ...list,
    ]);
    this.store.loyaltyPoints.update((pts) => pts + 20);

    return {
      id,
      code,
      campaign_id: campaignId,
      campaign_title: campaign.title,
      merchant_id: campaign.merchantId,
      merchant_name: merchant?.name ?? '',
      discount_label: campaign.badgeLabel,
      min_transaction: campaign.minTransaction,
      status: 'ACTIVE',
      claimed_at: claimedAt,
      expires_at: expiresAt,
      redeemed_at: null,
    };
  }
}

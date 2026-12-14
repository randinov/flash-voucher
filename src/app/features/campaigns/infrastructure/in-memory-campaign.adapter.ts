import { Injectable } from '@angular/core';
import type { Campaign, ClaimResult } from '../../../types/voucher.types';
import { CampaignListQuery, CampaignPort } from '../application/campaign.port';
import { CAMPAIGN_DTOS, CAMPAIGN_UI_META } from './campaign.fixtures';
import { toCampaign } from './campaign.mapper';

/** Mock backend: same validate/claim rules as `05-campaign-claim.md`. */
@Injectable({ providedIn: 'root' })
export class InMemoryCampaignAdapter extends CampaignPort {
  private readonly campaigns: Campaign[] = CAMPAIGN_DTOS.map((dto) =>
    toCampaign(dto, CAMPAIGN_UI_META[dto.code])
  );
  private readonly claimedCampaignIds = new Set<string>();

  async list(query: CampaignListQuery = {}): Promise<Campaign[]> {
    const keyword = query.q?.trim().toLowerCase();
    return this.campaigns.filter(
      (campaign) =>
        (!query.status || campaign.status === query.status) &&
        (!keyword || campaign.title.toLowerCase().includes(keyword))
    );
  }

  async detail(campaignId: string): Promise<Campaign | undefined> {
    return this.campaigns.find((campaign) => campaign.id === campaignId);
  }

  async claim(campaignId: string): Promise<ClaimResult> {
    const campaign = await this.detail(campaignId);
    if (!campaign) {
      return { ok: false, error: 'NOT_FOUND', message: 'Campaign not found.' };
    }
    if (campaign.status !== 'LIVE') {
      return {
        ok: false,
        error: 'CAMPAIGN_NOT_LIVE',
        message: 'This campaign is not open for claims right now (422 CAMPAIGN_NOT_LIVE).',
      };
    }
    if (campaign.remaining <= 0) {
      return {
        ok: false,
        error: 'QUOTA_EXHAUSTED',
        message: 'All vouchers in this allocation have been claimed (409 QUOTA_EXHAUSTED).',
      };
    }
    if (this.claimedCampaignIds.has(campaignId)) {
      return {
        ok: false,
        error: 'ALREADY_CLAIMED',
        message: 'You already claimed this campaign (409 ALREADY_CLAIMED).',
      };
    }

    this.claimedCampaignIds.add(campaignId);
    campaign.remaining -= 1;
    const code = `FV-FLSH-${Math.random().toString(36).substring(2, 6).toUpperCase()}-9X2A`;
    return { ok: true, message: 'Voucher claimed! Added to My Vouchers.', code };
  }
}

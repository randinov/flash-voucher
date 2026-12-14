import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import type { Campaign, ClaimErrorCode, ClaimResult } from '../../../types/voucher.types';
import { CampaignDto } from '../domain/campaign.dto';
import { CampaignListQuery, CampaignPort } from '../application/campaign.port';
import { toCampaign } from './campaign.mapper';

const KNOWN_CLAIM_ERRORS: ClaimErrorCode[] = [
  'NOT_FOUND',
  'CAMPAIGN_NOT_LIVE',
  'QUOTA_EXHAUSTED',
  'ALREADY_CLAIMED',
];

@Injectable({ providedIn: 'root' })
export class ApiCampaignAdapter extends CampaignPort {
  async list(query: CampaignListQuery = {}): Promise<Campaign[]> {
    const params = new URLSearchParams();
    if (query.status) params.set('status', query.status);
    if (query.q) params.set('q', query.q);
    if (query.page) params.set('page', String(query.page));
    if (query.limit) params.set('limit', String(query.limit));

    const res = await fetch(`${environment.apiBaseUrl}/campaigns?${params}`);
    if (!res.ok) throw new Error('CAMPAIGNS_UNAVAILABLE');
    const body = (await res.json()) as { data: CampaignDto[] };
    return body.data.map((dto) => toCampaign(dto));
  }

  async detail(campaignId: string): Promise<Campaign | undefined> {
    const res = await fetch(`${environment.apiBaseUrl}/campaigns/${campaignId}`);
    if (res.status === 404) return undefined;
    if (!res.ok) throw new Error('CAMPAIGN_UNAVAILABLE');
    return toCampaign((await res.json()) as CampaignDto);
  }

  async claim(campaignId: string): Promise<ClaimResult> {
    const res = await fetch(`${environment.apiBaseUrl}/campaigns/${campaignId}/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const body = await res.json().catch(() => null);

    if (res.ok) {
      return {
        ok: true,
        message: 'Voucher claimed! Added to My Vouchers.',
        code: body?.code as string | undefined,
      };
    }

    const errorCode = body?.error?.code as ClaimErrorCode | undefined;
    return {
      ok: false,
      error: errorCode && KNOWN_CLAIM_ERRORS.includes(errorCode) ? errorCode : 'NOT_FOUND',
      message: (body?.error?.message as string | undefined) ?? 'Claim failed.',
    };
  }
}

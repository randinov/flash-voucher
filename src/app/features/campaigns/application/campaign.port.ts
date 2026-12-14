import type { Campaign, CampaignStatus, ClaimResult } from '../../../types/voucher.types';

export interface CampaignListQuery {
  status?: CampaignStatus;
  q?: string;
  page?: number;
  limit?: number;
}

/** Customer campaign API (`03/04/05` contracts). */
export abstract class CampaignPort {
  /** `GET /api/v1/campaigns` */
  abstract list(query?: CampaignListQuery): Promise<Campaign[]>;

  /** `GET /api/v1/campaigns/:id` */
  abstract detail(campaignId: string): Promise<Campaign | undefined>;

  /** `POST /api/v1/campaigns/:id/claim` */
  abstract claim(campaignId: string): Promise<ClaimResult>;
}

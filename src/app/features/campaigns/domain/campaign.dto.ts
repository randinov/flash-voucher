/** Wire shapes copied from `04-api-contract/endpoints/03-campaigns-list.md` / `04-campaign-detail.md`. */

export type CampaignStatusDto = 'LIVE' | 'UPCOMING' | 'ENDED';

export interface CampaignMerchantDto {
  id: string;
  code: string;
  name: string;
  category: string;
  outlet_count: number;
}

export interface CampaignDto {
  id: string;
  code: string;
  title: string;
  description?: string;
  discount_label: string;
  terms?: string;
  minimum_transaction: number;
  allocation: number;
  claimed_count: number;
  remaining_quota: number;
  status: CampaignStatusDto;
  /** Unix epoch seconds. */
  starts_at: number;
  ends_at: number;
  expires_at: number;
  merchant: CampaignMerchantDto;
}

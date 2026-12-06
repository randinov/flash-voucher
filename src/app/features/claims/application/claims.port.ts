import { ClaimVoucherResponse } from '../domain/claim.types';

export abstract class ClaimsPort {
  abstract claimCampaignVoucher(campaignId: string): Promise<ClaimVoucherResponse>;
}

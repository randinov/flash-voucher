import type { Campaign } from '../../../types/voucher.types';
import type { CampaignDto } from '../domain/campaign.dto';
import type { CampaignUiMeta } from './campaign.fixtures';

const DEFAULT_UI: CampaignUiMeta = {
  artwork: 'pizza',
  bannerBg: 'linear-gradient(135deg, #F5F4F9 0%, #ECE9F6 100%)',
};

/** `GET /campaigns` DTO (snake_case, UUID, epoch) -> UI campaign model. */
export function toCampaign(dto: CampaignDto, ui: CampaignUiMeta = DEFAULT_UI): Campaign {
  return {
    id: dto.id,
    code: dto.code,
    merchantId: dto.merchant.id,
    title: dto.title,
    badgeLabel: dto.discount_label,
    discountText: dto.discount_label,
    minTransaction: dto.minimum_transaction,
    allocation: dto.allocation,
    remaining: dto.remaining_quota,
    status: dto.status,
    startsAt: dto.starts_at,
    endsAt: dto.ends_at,
    expiresAt: dto.expires_at,
    category: dto.merchant.category,
    artwork: ui.artwork,
    bannerBg: ui.bannerBg,
    terms: dto.terms ? dto.terms.split(/(?<=\.)\s+(?=[A-Z])/).filter(Boolean) : [],
    featured: ui.featured,
  };
}

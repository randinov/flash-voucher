import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { VoucherCardComponent } from '../../shared/components/voucher-card/voucher-card.component';
import { CampaignArtworkComponent } from '../../shared/components/campaign-artwork/campaign-artwork.component';
import { Campaign, CampaignStatusFilter } from '../../types/voucher.types';
import { formatWibTime } from '../../shared/wib-time';

@Component({
  selector: 'app-voucher-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, VoucherCardComponent, CampaignArtworkComponent],
  templateUrl: './voucher-catalog.component.html',
  styleUrls: ['./voucher-catalog.component.scss'],
})
export class VoucherCatalogComponent {
  readonly store = inject(VoucherStoreService);
  readonly categories = ['All', 'Food & Drink', 'Coffee & Tea', 'Fashion', 'Beauty'];
  readonly statusOptions: { value: CampaignStatusFilter; label: string }[] = [
    { value: 'ALL', label: 'All statuses' },
    { value: 'LIVE', label: 'Live now' },
    { value: 'UPCOMING', label: 'Upcoming' },
  ];

  statusLabel(value: CampaignStatusFilter): string {
    return this.statusOptions.find((option) => option.value === value)?.label ?? 'All statuses';
  }

  countByStatus(value: CampaignStatusFilter): number {
    const campaigns = this.store.campaigns();
    if (value === 'ALL') {
      return campaigns.length;
    }
    return campaigns.filter((camp) => camp.status === value).length;
  }

  timeLabel(campaign: Campaign): string {
    const target = campaign.status === 'UPCOMING' ? campaign.startsAt : campaign.endsAt;
    return `${campaign.status === 'UPCOMING' ? 'Starts' : 'Ends'} ${formatWibTime(target)}`;
  }
}

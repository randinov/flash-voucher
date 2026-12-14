import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Campaign, Merchant } from '../../../types/voucher.types';
import { CampaignArtworkComponent } from '../campaign-artwork/campaign-artwork.component';
import { formatWibTime } from '../../wib-time';

@Component({
  selector: 'app-voucher-card',
  standalone: true,
  imports: [CommonModule, CampaignArtworkComponent],
  templateUrl: './voucher-card.component.html',
  styleUrls: ['./voucher-card.component.scss'],
})
export class VoucherCardComponent {
  @Input({ required: true }) campaign!: Campaign;
  @Input() merchant?: Merchant;
  @Output() selectCampaign = new EventEmitter<string>();

  get progressPercent(): number {
    return Math.max(8, Math.min(100, Math.round((this.campaign.remaining / this.campaign.allocation) * 100)));
  }

  get timeLabel(): string {
    const upcoming = this.campaign.status === 'UPCOMING';
    return `${upcoming ? 'Starts' : 'Ends'} ${formatWibTime(upcoming ? this.campaign.startsAt : this.campaign.endsAt)}`;
  }
}

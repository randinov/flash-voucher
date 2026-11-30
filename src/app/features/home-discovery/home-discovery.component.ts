import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { CampaignArtworkComponent } from '../../shared/components/campaign-artwork/campaign-artwork.component';
import { VoucherCardComponent } from '../../shared/components/voucher-card/voucher-card.component';

@Component({
  selector: 'app-home-discovery',
  standalone: true,
  imports: [CommonModule, FormsModule, CampaignArtworkComponent, VoucherCardComponent],
  templateUrl: './home-discovery.component.html',
  styleUrls: ['./home-discovery.component.scss'],
})
export class HomeDiscoveryComponent {
  readonly store = inject(VoucherStoreService);
  readonly categories = ['All', 'Food & Drink', 'Coffee & Tea', 'Fashion', 'Beauty'];
  alertsEnabled = false;

  get liveDeals() {
    const cat = this.store.selectedCategory();
    return this.store
      .campaigns()
      .filter((c) => c.status === 'LIVE' && (cat === 'All' || c.category === cat))
      .slice(0, 4);
  }

  get recommendedDeals() {
    return this.store.campaigns().slice(4, 8);
  }

  filterByMerchant(merchantId: string): void {
    this.store.selectedMerchantIds.set([merchantId]);
    this.store.navigate('discover');
  }
}

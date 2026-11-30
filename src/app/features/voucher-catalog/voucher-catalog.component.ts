import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { VoucherCardComponent } from '../../shared/components/voucher-card/voucher-card.component';

@Component({
  selector: 'app-voucher-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, VoucherCardComponent],
  templateUrl: './voucher-catalog.component.html',
  styleUrls: ['./voucher-catalog.component.scss'],
})
export class VoucherCatalogComponent {
  readonly store = inject(VoucherStoreService);
  readonly categories = ['All', 'Food & Drink', 'Coffee & Tea', 'Fashion', 'Beauty'];
}

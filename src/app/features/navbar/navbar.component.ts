import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoucherStoreService } from '../../services/voucher-store.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  readonly store = inject(VoucherStoreService);

  onSearch(value: string): void {
    this.store.searchQuery.set(value);
    if (value.trim() && this.store.activeScreen() === 'home') {
      this.store.navigate('discover');
    }
  }
}

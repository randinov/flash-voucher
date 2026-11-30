import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VoucherStoreService } from '../../services/voucher-store.service';

@Component({
  selector: 'app-missions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './missions.component.html',
  styleUrls: ['./missions.component.scss'],
})
export class MissionsComponent {
  readonly store = inject(VoucherStoreService);
  readonly tabs: ('Daily' | 'Weekly' | 'Challenges')[] = ['Daily', 'Weekly', 'Challenges'];
  activeTab: 'Daily' | 'Weekly' | 'Challenges' = 'Daily';
  copied = false;

  get visibleMissions() {
    return this.store.missions().filter((m) => m.tab === this.activeTab);
  }
}

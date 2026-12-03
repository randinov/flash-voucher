import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { VoucherStoreService } from './services/voucher-store.service';
import { NavbarComponent } from './features/navbar/navbar.component';
import { HomeDiscoveryComponent } from './features/home-discovery/home-discovery.component';
import { VoucherCatalogComponent } from './features/voucher-catalog/voucher-catalog.component';
import { VoucherDetailComponent } from './features/voucher-detail/voucher-detail.component';
import { MyVouchersComponent } from './features/my-vouchers/my-vouchers.component';
import { MissionsComponent } from './features/missions/missions.component';
import { MerchantConsoleComponent } from './features/merchant-console/merchant-console.component';
import { QrMatrixComponent } from './shared/components/qr-matrix/qr-matrix.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    HomeDiscoveryComponent,
    VoucherCatalogComponent,
    VoucherDetailComponent,
    MyVouchersComponent,
    MissionsComponent,
    MerchantConsoleComponent,
    QrMatrixComponent,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  readonly store = inject(VoucherStoreService);
  readonly router = inject(Router);
}

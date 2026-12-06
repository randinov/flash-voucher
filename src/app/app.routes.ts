import { Routes } from '@angular/router';
import { HomeDiscoveryComponent } from './features/home-discovery/home-discovery.component';
import { VoucherCatalogComponent } from './features/voucher-catalog/voucher-catalog.component';
import { VoucherDetailComponent } from './features/voucher-detail/voucher-detail.component';
import { MyVouchersComponent } from './features/my-vouchers/my-vouchers.component';
import { MissionsComponent } from './features/missions/missions.component';
import { MerchantConsoleComponent } from './features/merchant-console/merchant-console.component';
import { ManagerDashboardComponent } from './features/manager-dashboard/manager-dashboard.component';
import { VoucherQrComponent } from './features/voucher-qr/voucher-qr.component';
import { LoginComponent } from './features/login/login.component';

export const routes: Routes = [
  { path: 'manager/dashboard', component: ManagerDashboardComponent },
  { path: 'manager', redirectTo: 'manager/dashboard' },
  { path: 'merchant/dashboard', component: MerchantConsoleComponent },
  { path: 'merchant', component: MerchantConsoleComponent },
  { path: 'discover', component: VoucherCatalogComponent },
  { path: 'detail/:campaignId', component: VoucherDetailComponent },
  { path: 'wallet', component: MyVouchersComponent },
  { path: 'voucher/:code', component: VoucherQrComponent },
  { path: 'missions', component: MissionsComponent },
  { path: 'login', component: LoginComponent },
  { path: '', pathMatch: 'full', component: HomeDiscoveryComponent },
  { path: '**', redirectTo: '' },
];

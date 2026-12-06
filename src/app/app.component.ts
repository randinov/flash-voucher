import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { VoucherStoreService } from './services/voucher-store.service';
import { NavbarComponent } from './features/navbar/navbar.component';
import { ActiveScreen, UserRole } from './types/voucher.types';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NavbarComponent, RouterOutlet],
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit {
  readonly store = inject(VoucherStoreService);
  readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((event) => this.syncFromUrl(event.urlAfterRedirects));
  }

  private syncFromUrl(url: string): void {
    const segments = url.split('?')[0].split('/').filter(Boolean);
    const first = segments[0];
    const role: UserRole =
      first === 'merchant' || first === 'manager' ? 'merchant' : 'customer';
    this.store.role.set(role);
    this.store.activeScreen.set(this.screenFromSegments(segments));
  }

  private screenFromSegments(segments: string[]): ActiveScreen {
    const first = segments[0];
    if (first === 'manager') {
      return 'manager-dashboard';
    }
    if (first === 'merchant') {
      return segments[1] === 'dashboard' ? 'merchant-dashboard' : 'merchant-redeem';
    }
    switch (first) {
      case 'discover':
        return 'discover';
      case 'detail':
        return 'detail';
      case 'wallet':
        return 'wallet';
      case 'voucher':
        return 'qr';
      case 'missions':
        return 'missions';
      default:
        return 'home';
    }
  }
}

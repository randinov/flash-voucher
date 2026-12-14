import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { AuthPort } from '../auth/application/auth.port';
import { AuthSessionStore } from '../auth/application/auth-session.store';
import type { AuthSession } from '../auth/domain/auth.types';
import { DEMO_PERSONAS } from '../auth/domain/auth-seed';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  readonly store = inject(VoucherStoreService);
  private readonly auth = inject(AuthPort);
  private readonly sessions = inject(AuthSessionStore);

  readonly username = signal<string>('');
  readonly password = signal<string>('');
  readonly loading = signal<boolean>(false);
  readonly error = signal<string>('');

  readonly demoPersonas = DEMO_PERSONAS;

  submit(): void {
    if (!this.username().trim() || !this.password().trim()) {
      this.error.set('Username dan password wajib diisi.');
      return;
    }
    void this.run(() => this.auth.login(this.username(), this.password()));
  }

  quickLogin(demoCode: string): void {
    void this.run(() => this.auth.demoLogin(demoCode));
  }

  private async run(login: () => Promise<AuthSession>): Promise<void> {
    this.error.set('');
    this.loading.set(true);
    try {
      const session = await login();
      this.sessions.setSession(session);
      if (session.user.role === 'CUSTOMER') {
        this.store.setRole('customer');
      } else if (session.user.role === 'MERCHANT_MANAGER') {
        this.store.role.set('merchant');
        this.store.navigate('manager-dashboard');
      } else {
        this.store.setRole('merchant');
      }
    } catch {
      this.error.set('Username atau password salah.');
    } finally {
      this.loading.set(false);
    }
  }
}

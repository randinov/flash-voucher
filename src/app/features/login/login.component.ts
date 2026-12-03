import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { AuthPort } from '../auth/application/auth.port';

interface DemoUser { label: string; email: string; role: 'customer' | 'merchant' }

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

  readonly email = signal<string>('');
  readonly password = signal<string>('');
  readonly loading = signal<boolean>(false);
  readonly error = signal<string>('');

  readonly demoUsers: DemoUser[] = [
    { label: 'Rani', email: 'rani.w@example.com', role: 'customer' },
    { label: 'Dewi', email: 'dewi@pizzapalazzo.example', role: 'merchant' },
    { label: 'Hendra', email: 'hendra@pizzapalazzo.example', role: 'merchant' },
    { label: 'Admin', email: 'admin@flashvoucherhunter.example', role: 'merchant' },
  ];

  async submit(roleOverride?: 'customer' | 'merchant'): Promise<void> {
    if (!this.email().trim() || !this.password().trim()) {
      this.error.set('Email dan password wajib diisi.');
      return;
    }
    this.error.set('');
    this.loading.set(true);
    try {
      const session = await this.auth.login(this.email(), this.password());
      this.loading.set(false);
      const role = session.user.role === 'customer' ? 'customer' : 'merchant';
      this.store.setRole(role);
      this.store.navigate(role === 'customer' ? 'home' : 'merchant-redeem');
    } catch {
      this.loading.set(false);
      this.error.set('Email atau password salah.');
    }
  }

  quickLogin(u: DemoUser): void {
    this.email.set(u.email);
    this.password.set('password123');
    void this.submit(u.role);
  }

  private roleFromEmail(email: string): 'customer' | 'merchant' {
    const e = email.toLowerCase();
    if (e.startsWith('rani') || e.startsWith('sari')) return 'customer';
    return 'merchant';
  }
}
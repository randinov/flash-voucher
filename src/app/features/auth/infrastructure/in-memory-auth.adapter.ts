import { Injectable } from '@angular/core';
import { AuthPort } from '../application/auth.port';
import { AuthSession, AuthUser } from '../domain/auth.types';

const SEED: Record<string, { password: string; user: AuthUser }> = {
  'rani.w@example.com': { password: 'password123', user: { id: 'U-2001', name: 'Rani Wulandari', email: 'rani.w@example.com', role: 'customer', merchantId: null, outletId: null } },
  'dewi@pizzapalazzo.example': { password: 'password123', user: { id: 'U-3001', name: 'Dewi Wahyuni', email: 'dewi@pizzapalazzo.example', role: 'merchant_cashier', merchantId: 'M-01', outletId: 'O-01' } },
  'hendra@pizzapalazzo.example': { password: 'password123', user: { id: 'U-3002', name: 'Hendra Gunawan', email: 'hendra@pizzapalazzo.example', role: 'merchant_manager', merchantId: 'M-01', outletId: null } },
  'admin@flashvoucherhunter.example': { password: 'password123', user: { id: 'U-9001', name: 'Platform Admin', email: 'admin@flashvoucherhunter.example', role: 'platform_admin', merchantId: null, outletId: null } },
};

@Injectable({ providedIn: 'root' })
export class InMemoryAuthAdapter extends AuthPort {
  async login(email: string, password: string): Promise<AuthSession> {
    const rec = SEED[email.trim().toLowerCase()];
    if (!rec || rec.password !== password) throw new Error('UNAUTHORIZED');
    return {
      accessToken: 'demo-token-' + rec.user.id,
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
      user: rec.user,
    };
  }
}
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { AuthPort } from '../application/auth.port';
import { AuthSession } from '../domain/auth.types';
import { toAuthSession } from './auth-session.mapper';

@Injectable({ providedIn: 'root' })
export class ApiAuthAdapter extends AuthPort {
  login(identifier: string, password: string): Promise<AuthSession> {
    return this.post({ identifier, password });
  }

  demoLogin(demoCode: string): Promise<AuthSession> {
    return this.post({ demo_code: demoCode });
  }

  private async post(body: Record<string, string>): Promise<AuthSession> {
    const res = await fetch(`${environment.apiBaseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error('UNAUTHORIZED');
    return toAuthSession(await res.json());
  }
}

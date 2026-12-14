import { Injectable } from '@angular/core';
import { apiFetch } from '../../../shared/api-client';
import { AuthPort } from '../application/auth.port';
import { AuthSession } from '../domain/auth.types';
import { toAuthSession, type LoginResponseDto } from './auth-session.mapper';

@Injectable({ providedIn: 'root' })
export class ApiAuthAdapter extends AuthPort {
  login(username: string, password: string): Promise<AuthSession> {
    return this.post({ username, password });
  }

  demoLogin(demoCode: string): Promise<AuthSession> {
    return this.post({ demo_code: demoCode });
  }

  private async post(body: Record<string, string>): Promise<AuthSession> {
    const payload = await apiFetch({ path: '/auth/login', method: 'POST', body });
    return toAuthSession(payload as LoginResponseDto);
  }
}

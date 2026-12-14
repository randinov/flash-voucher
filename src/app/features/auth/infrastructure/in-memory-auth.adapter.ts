import { Injectable } from '@angular/core';
import { AuthPort } from '../application/auth.port';
import { AuthSession, AuthUser } from '../domain/auth.types';
import { authenticate } from '../domain/auth-seed';

function session(user: AuthUser): AuthSession {
  return {
    accessToken: 'demo-token-' + user.code,
    expiresAt: Math.floor(Date.now() / 1000) + 3600,
    user,
  };
}

@Injectable({ providedIn: 'root' })
export class InMemoryAuthAdapter extends AuthPort {
  async login(identifier: string, password: string): Promise<AuthSession> {
    const user = authenticate(identifier, password);
    if (!user) throw new Error('UNAUTHORIZED');
    return session(user);
  }

  async demoLogin(demoCode: string): Promise<AuthSession> {
    const user = authenticate(demoCode);
    if (!user) throw new Error('UNAUTHORIZED');
    return session(user);
  }
}

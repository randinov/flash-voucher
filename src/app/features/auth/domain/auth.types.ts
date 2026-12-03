export type UserRole = 'customer' | 'merchant_cashier' | 'merchant_manager' | 'platform_admin' | 'merchant';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  merchantId: string | null;
  outletId: string | null;
}

export interface AuthSession {
  accessToken: string;
  expiresAt: number; // epoch seconds
  user: AuthUser;
}
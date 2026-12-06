export type UserRole =
  | 'CUSTOMER'
  | 'MERCHANT_CASHIER'
  | 'MERCHANT_MANAGER'
  | 'PLATFORM_OPERATOR';

export interface AuthUser {
  id: string;
  code: string;
  username: string;
  name: string;
  role: UserRole;
  merchantId: string | null;
  outletName: string | null;
}

export interface AuthSession {
  accessToken: string;
  expiresAt: number; // epoch seconds
  user: AuthUser;
}

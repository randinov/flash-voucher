import type { AuthUser } from './auth.types';

const DEMO_PASSWORD = 'demo123';
const MERCHANT_ID = '550e8400-e29b-41d4-a716-446655440101';

const USERS: AuthUser[] = [
  { id: '550e8400-e29b-41d4-a716-446655440001', code: 'U-2001', username: 'customer1', name: 'Rani Wulandari', role: 'CUSTOMER', merchantId: null, outletName: null },
  { id: '550e8400-e29b-41d4-a716-446655440011', code: 'U-3001', username: 'cashier1', name: 'Dewi Wahyuni', role: 'MERCHANT_CASHIER', merchantId: MERCHANT_ID, outletName: 'Senayan City' },
  { id: '550e8400-e29b-41d4-a716-446655440021', code: 'U-3002', username: 'manager1', name: 'Hendra Gunawan', role: 'MERCHANT_MANAGER', merchantId: MERCHANT_ID, outletName: 'Senayan City' },
  { id: '550e8400-e29b-41d4-a716-446655440031', code: 'U-9001', username: 'admin1', name: 'Platform Admin', role: 'PLATFORM_OPERATOR', merchantId: null, outletName: null },
];

/** 1-click personas shown on the login screen. */
export const DEMO_PERSONAS = [
  { code: 'U-2001', label: 'Customer U-2001' },
  { code: 'U-3001', label: 'Cashier U-3001' },
  { code: 'U-3002', label: 'Manager U-3002' },
  { code: 'U-9001', label: 'Admin U-9001' },
] as const;

/** Resolve a user by username (with password) or demo code (password omitted). */
export function authenticate(identifier: string, password?: string): AuthUser | null {
  const key = identifier.trim().toLowerCase();
  const user = USERS.find((u) => u.username === key || u.code.toLowerCase() === key);
  if (!user) return null;
  if (password !== undefined && password !== DEMO_PASSWORD) return null;
  return user;
}

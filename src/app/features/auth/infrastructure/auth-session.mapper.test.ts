import { test } from 'node:test';
import assert from 'node:assert';
import { toAuthSession } from './auth-session.mapper.ts';

test('maps contract login payload to AuthSession', () => {
  const session = toAuthSession({
    access_token: 'jwt-abc',
    expires_at: 1796108400,
    user: {
      id: '550e8400-e29b-41d4-a716-446655440011',
      code: 'U-3001',
      username: 'cashier1',
      name: 'Dewi Wahyuni',
      role: 'MERCHANT_CASHIER',
      merchant_id: '550e8400-e29b-41d4-a716-446655440101',
      outlet_name: 'Senayan City',
    },
  });

  assert.equal(session.accessToken, 'jwt-abc');
  assert.equal(session.expiresAt, 1796108400);
  assert.deepEqual(session.user, {
    id: '550e8400-e29b-41d4-a716-446655440011',
    code: 'U-3001',
    username: 'cashier1',
    name: 'Dewi Wahyuni',
    role: 'MERCHANT_CASHIER',
    merchantId: '550e8400-e29b-41d4-a716-446655440101',
    outletName: 'Senayan City',
  });
});

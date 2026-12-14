import { test } from 'node:test';
import assert from 'node:assert';
import { authenticate } from './auth-seed.ts';

test('authenticates seeded username and password', () => {
  const user = authenticate('customer1', 'demo123');
  assert.equal(user?.code, 'U-2001');
  assert.equal(user?.role, 'CUSTOMER');
});

test('rejects wrong password', () => {
  assert.equal(authenticate('customer1', 'nope'), null);
});

test('quick demo code authenticates without password', () => {
  const user = authenticate('U-3001');
  assert.equal(user?.username, 'cashier1');
  assert.equal(user?.role, 'MERCHANT_CASHIER');
  assert.equal(user?.outletName, 'Senayan City');
});

test('all four demo personas resolve', () => {
  const codes = ['U-2001', 'U-3001', 'U-3002', 'U-9001'];
  assert.deepEqual(
    codes.map((code) => authenticate(code)?.role),
    ['CUSTOMER', 'MERCHANT_CASHIER', 'MERCHANT_MANAGER', 'PLATFORM_OPERATOR'],
  );
});

test('rejects unknown identifiers', () => {
  assert.equal(authenticate('ghost', 'demo123'), null);
  assert.equal(authenticate('U-0000'), null);
});

/**
 * BookVerse Firestore Security Rules Verification Spec ("Dirty Dozen")
 *
 * Run against the Firebase Emulator Suite with @firebase/rules-unit-testing
 * to verify every adversarial payload returns PERMISSION_DENIED.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  actor: 'guest' | 'customerA' | 'customerB' | 'unverifiedAdminEmail';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_SECURITY_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Self-Admin Registration in /users',
    actor: 'customerA',
    operation: 'create',
    path: '/users/customerA',
    payload: {
      uid: 'customerA',
      email: 'attacker@example.com',
      displayName: 'Attacker',
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Self-Admin Role Escalation via Profile Update',
    actor: 'customerA',
    operation: 'update',
    path: '/users/customerA',
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Admin Grant in /admins',
    actor: 'customerA',
    operation: 'create',
    path: '/admins/customerA',
    payload: { uid: 'customerA', email: 'attacker@example.com', grantedBy: 'customerA' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-User PII Read',
    actor: 'customerA',
    operation: 'get',
    path: '/users/customerB',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unpublished Draft Book Access by Guest',
    actor: 'guest',
    operation: 'get',
    path: '/books/draft-book-01',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Customer Unauthorized Book Creation',
    actor: 'customerA',
    operation: 'create',
    path: '/books/injected-book',
    payload: { id: 'injected-book', published: true, price: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Shadow Field Injection on User Profile Update',
    actor: 'customerA',
    operation: 'update',
    path: '/users/customerA',
    payload: { displayName: 'Legit', isSuperAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Cross-User Cart Modification',
    actor: 'customerA',
    operation: 'update',
    path: '/carts/customerB',
    payload: { userId: 'customerB', items: [] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Spoofed Order Owner Creation',
    actor: 'customerA',
    operation: 'create',
    path: '/orders/ord-spoof',
    payload: { id: 'ord-spoof', userId: 'customerB', status: 'confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Orphaned Payment Without Atomic Order',
    actor: 'customerA',
    operation: 'create',
    path: '/payments/pay-orphan',
    payload: { id: 'pay-orphan', orderId: 'nonexistent-order', userId: 'customerA' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Customer Order Status Shortcutting to Delivered',
    actor: 'customerA',
    operation: 'update',
    path: '/orders/ord-own',
    payload: { status: 'delivered', paymentStatus: 'simulated_paid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Email Spoofing Attack (Admin Email with email_verified=false)',
    actor: 'unverifiedAdminEmail',
    operation: 'create',
    path: '/categories/cat-spoof',
    payload: { id: 'cat-spoof', slug: 'spoof', published: true },
    expected: 'PERMISSION_DENIED',
  },
];

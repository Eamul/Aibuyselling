/**
 * Security Rules Test Suite for AI BuySelling ("Dirty Dozen" Payloads)
 * Verifies identity integrity, atomic batch writes, PII isolation, and schema boundaries.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_PAYLOADS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Status Forge on Create',
    collection: 'orders/ORD-TEST01',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { orderCode: 'ORD-TEST01', status: 'delivered', totalBdt: 300 },
  },
  {
    id: 2,
    name: 'Shadow Field Injection',
    collection: 'orders/ORD-TEST02',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { orderCode: 'ORD-TEST02', status: 'pending', isVerified: true },
  },
  {
    id: 3,
    name: 'Non-Atomic Orphan Order (Missing orderTracking)',
    collection: 'orders/ORD-TEST03',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { orderCode: 'ORD-TEST03', status: 'pending', totalBdt: 280 },
  },
  {
    id: 4,
    name: 'UID Spoofing on Order Create',
    collection: 'orders/ORD-TEST04',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { orderCode: 'ORD-TEST04', userId: 'victim_uid', status: 'pending' },
  },
  {
    id: 5,
    name: 'Client Timestamp Forgery',
    collection: 'orders/ORD-TEST05',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { orderCode: 'ORD-TEST05', createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 6,
    name: 'Negative or Zero TotalBdt',
    collection: 'orders/ORD-TEST06',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { orderCode: 'ORD-TEST06', totalBdt: -500, status: 'pending' },
  },
  {
    id: 7,
    name: 'PII Enumeration on Orders List',
    collection: 'orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payload: { actor: 'anonymous' },
  },
  {
    id: 8,
    name: 'OrderTracking Collection Scraping',
    collection: 'orderTracking',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payload: { actor: 'anonymous' },
  },
  {
    id: 9,
    name: 'ID Poisoning with Invalid Path ID',
    collection: 'orders/invalid_id_with_very_long_junk_123456',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { orderCode: 'invalid' },
  },
  {
    id: 10,
    name: 'Unverified Admin Email Spoof',
    collection: 'products/chatgpt-plus',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { email: 'mdeamulmiah@gmail.com', email_verified: false },
  },
  {
    id: 11,
    name: 'Privilege Escalation via Admins Collection',
    collection: 'admins/attacker_uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { email: 'attacker@example.com' },
  },
  {
    id: 12,
    name: 'Customer Self-Approval Update',
    collection: 'orders/ORD-TEST01',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'delivered', deliveryNote: 'self-approved' },
  },
];

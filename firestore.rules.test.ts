/**
 * Security Rule Verification Specification (Dirty Dozen Test Matrix)
 * Verifies that all 12 adversarial payloads are rejected by firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  actor: { uid: string; email: string; email_verified: boolean };
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  blockingRuleClause: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Role Escalation on Registration',
    actor: { uid: 'user_a', email: 'client@example.com', email_verified: true },
    operation: 'create',
    path: '/users/user_a',
    payload: {
      uid: 'user_a',
      email: 'client@example.com',
      displayName: 'Client A',
      phoneNumber: '+919876543210',
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'incoming().role == "client" || isAdmin()',
  },
  {
    id: 2,
    name: 'Role Escalation on Profile Update',
    actor: { uid: 'user_a', email: 'client@example.com', email_verified: true },
    operation: 'update',
    path: '/users/user_a',
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'affectedKeys().hasOnly(["displayName", "phoneNumber", "updatedAt"])',
  },
  {
    id: 3,
    name: 'Cross-User PII Read',
    actor: { uid: 'user_b', email: 'other@example.com', email_verified: true },
    operation: 'get',
    path: '/users/user_a',
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'isOwner(userId) || isAdmin()',
  },
  {
    id: 4,
    name: 'Unscoped Order Collection Scrape',
    actor: { uid: 'user_b', email: 'other@example.com', email_verified: true },
    operation: 'list',
    path: '/orders',
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'resource.data.userId == request.auth.uid || isAdmin()',
  },
  {
    id: 5,
    name: 'Order Without Saved Phone Number',
    actor: { uid: 'user_no_phone', email: 'nophone@example.com', email_verified: true },
    operation: 'create',
    path: '/orders/ord_1001',
    payload: {
      id: 'ord_1001',
      userId: 'user_no_phone',
      userPhone: '+919876543210',
      status: 'PENDING_PAYMENT',
    },
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'userProfile.phoneNumber.size() >= 8 && incoming().userPhone == userProfile.phoneNumber',
  },
  {
    id: 6,
    name: 'Order Identity Spoofing',
    actor: { uid: 'user_a', email: 'client@example.com', email_verified: true },
    operation: 'create',
    path: '/orders/ord_1002',
    payload: {
      id: 'ord_1002',
      userId: 'user_b',
      userEmail: 'victim@example.com',
      status: 'PENDING_PAYMENT',
    },
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'incoming().userId == request.auth.uid && incoming().userEmail == request.auth.token.email',
  },
  {
    id: 7,
    name: 'State Shortcutting on Create',
    actor: { uid: 'user_a', email: 'client@example.com', email_verified: true },
    operation: 'create',
    path: '/orders/ord_1003',
    payload: {
      id: 'ord_1003',
      userId: 'user_a',
      status: 'CONFIRMED',
      paymentVerified: true,
    },
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'incoming().status == "PENDING_PAYMENT" && incoming().paymentVerified == false',
  },
  {
    id: 8,
    name: 'Shadow Field Injection',
    actor: { uid: 'user_a', email: 'client@example.com', email_verified: true },
    operation: 'create',
    path: '/orders/ord_1004',
    payload: {
      id: 'ord_1004',
      userId: 'user_a',
      status: 'PENDING_PAYMENT',
      isVipBypass: true,
    },
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'data.keys().hasOnly([...exact 15 allowed keys...])',
  },
  {
    id: 9,
    name: 'Client Self-Confirmation Update',
    actor: { uid: 'user_a', email: 'client@example.com', email_verified: true },
    operation: 'update',
    path: '/orders/ord_existing',
    payload: {
      status: 'CONFIRMED',
      paymentVerified: true,
      adminNotes: 'Self approved',
    },
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'affectedKeys().hasOnly(["upiReference", "status", "updatedAt"]) && incoming().status == "PAYMENT_IN_PROCESS"',
  },
  {
    id: 10,
    name: 'Terminal State Mutation by Client',
    actor: { uid: 'user_a', email: 'client@example.com', email_verified: true },
    operation: 'update',
    path: '/orders/ord_confirmed',
    payload: {
      upiReference: 'UTR999999999',
      status: 'PAYMENT_IN_PROCESS',
    },
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'existing().status == "PENDING_PAYMENT"',
  },
  {
    id: 11,
    name: 'Timestamp Backdating / Forgery',
    actor: { uid: 'user_a', email: 'client@example.com', email_verified: true },
    operation: 'create',
    path: '/orders/ord_1005',
    payload: {
      id: 'ord_1005',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 12,
    name: 'Unverified Admin Email Spoofing & ID Poisoning',
    actor: { uid: 'attacker', email: 'mdmustafeezahmad@gmail.com', email_verified: false },
    operation: 'list',
    path: '/orders',
    expected: 'PERMISSION_DENIED',
    blockingRuleClause: 'isVerifiedAuth() requires request.auth.token.email_verified == true',
  },
];

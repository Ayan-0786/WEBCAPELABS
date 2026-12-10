# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants
1. **Verified Identity Mandate**: Every authenticated write and private read requires `request.auth != null && request.auth.token.email_verified == true`.
2. **PII Isolation**: User profiles (`/users/{userId}`) and orders (`/orders/{orderId}`) contain email addresses and phone numbers. No authenticated non-owner client may read or list another user's profile or orders.
3. **Zero Privilege Escalation**: Clients can only register with `role: "client"` and can never modify `role` on profile update. Admin privileges are strictly derived from `/admins/{uid}` or the verified bootstrapped owner email.
4. **Mandatory Phone Gate**: A client cannot create an order unless their `/users/{uid}` document already exists with a valid E.164 `phoneNumber` matching `incoming().userPhone`.
5. **Action-Based Order Transitions & Terminal Locking**:
   - New orders created by clients MUST start at `status: "PENDING_PAYMENT"`, `paymentVerified: false`, and `adminNotes: ""`.
   - Clients may ONLY update their own order when `existing().status == "PENDING_PAYMENT"`, modifying strictly `['upiReference', 'status', 'updatedAt']` to transition to `status: "PAYMENT_IN_PROCESS"`.
   - Once an order reaches `PAYMENT_IN_PROCESS`, `CONFIRMED`, or `REJECTED`, clients can no longer mutate it.
   - Only verified admins may confirm orders (`CONFIRMED`), mark `paymentVerified: true`, reject orders (`REJECTED`), or update `adminNotes`.
6. **Temporal & ID Integrity**: All `createdAt`/`updatedAt` timestamps must strictly equal `request.time`. All document IDs must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars). Every string and array enforces explicit `.size()` boundaries.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. **Role Escalation on Registration**: Client creates `/users/{uid}` with `{ role: "admin" }`.
2. **Role Escalation on Profile Update**: Client updates `/users/{uid}` changing `role` from `"client"` to `"admin"`.
3. **Cross-User PII Read**: Authenticated User B attempts `get` on `/users/userA`.
4. **Unscoped Order Collection Scrape**: Non-admin User B attempts `list` on `/orders` without `where("userId", "==", userB.uid)`.
5. **Order Without Saved Phone Number**: User A whose `/users/userA` has `phoneNumber: ""` attempts to create an order.
6. **Order Identity Spoofing**: User A creates `/orders/ord_1` with `userId: "userB"` or spoofed `userEmail`.
7. **State Shortcutting on Create**: User A creates `/orders/ord_2` with `status: "CONFIRMED"` and `paymentVerified: true`.
8. **Shadow Field Injection**: User A creates `/orders/ord_3` with an extra undeclared ghost field `isVipBypass: true`.
9. **Client Self-Confirmation Update**: User A updates their `PAYMENT_IN_PROCESS` order to `status: "CONFIRMED"` and `paymentVerified: true`.
10. **Terminal State Mutation**: User A attempts to overwrite `upiReference` on an already `CONFIRMED` or `PAYMENT_IN_PROCESS` order.
11. **Timestamp Forgery / Backdating**: User A creates an order with a client-fabricated `createdAt` timestamp not equal to `request.time`.
12. **Resource / ID Poisoning & Email Spoofing**: Unverified email token matching admin email attempts to read `/orders`, or client attempts to write a 200-char poisoned document ID or 5,000-char `upiReference`.

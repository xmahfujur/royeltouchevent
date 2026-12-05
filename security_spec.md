# Security Specification — Royal Touch Event Firestore Rules

## 1. Data Invariants
1. **Default Deny**: All unmatched paths are explicitly denied (`allow read, write: if false`).
2. **Role Isolation**: Newly created `/users/{userId}` documents must strictly have `role == 'client'`. Clients can never modify `role`, `uid`, `email`, or `createdAt`.
3. **Bootstrapped Admin Verification**: Bootstrapped admin email (`usmahfujur@gmail.com`) strictly requires `request.auth.token.email_verified == true`.
4. **Booking Price Integrity**: On client booking creation, `totalAmount` MUST equal `get(/databases/$(database)/documents/packages/$(incoming().packageId)).data.price`, `status` MUST be `'Pending'`, and `userId` MUST equal `request.auth.uid`.
5. **Booking State Locking**: Clients can only cancel their own `'Pending'` booking (`status: 'Pending' -> 'Cancelled'`). Terminal states (`Completed`, `Cancelled`, `Rejected`) are locked for clients; only admins may override or transition bookings across workflow states.
6. **Guest Ownership**: Guests may only be created, read, updated, or deleted for bookings owned by `request.auth.uid` (verified via `get()` on `/bookings/{bookingId}` during create) or by admins.
7. **Payment Verification Isolation**: Clients can only submit demo payments with `status == 'Pending Verification'` for their own existing booking, with `amount > 0` and `amount <= booking.totalAmount`. Clients can never update or delete payment records or mark them `'Verified'`.
8. **Reservation Protection**: Deterministic `/reservations/{reservationId}` documents may only be created, updated, or deleted by admins (during transactional booking approvals/cancellations). Signed-in users may `get` a single deterministic reservation doc to check availability without listing or exposing PII.
9. **PII Isolation**: `/users`, `/bookings`, `/guests`, `/payments`, `/notifications` strictly restrict `get` and `list` to the owning `userId` or `isAdmin()`. `/vendors`, `/workOrders`, `/expenses`, `/contactMessages` restrict reads exclusively to `isAdmin()`.
10. **Temporal Integrity**: `createdAt == request.time` on create and `updatedAt == request.time` on update for timestamped collections.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Privilege Escalation on Register**: Client creates `/users/{uid}` with `{ role: 'admin', ... }`.
2. **Self-Promotion on Profile Update**: Client updates `/users/{uid}` changing `role` from `'client'` to `'admin'`.
3. **Price Tampering on Booking**: Client creates `/bookings/{id}` referencing Gold Package (55000 BDT) with `totalAmount: 100`.
4. **Auto-Confirming Own Booking**: Client creates `/bookings/{id}` with `status: 'Confirmed'`.
5. **Client Status Hijack**: Client updates their `'Pending'` booking to `status: 'Confirmed'`.
6. **Shadow Field Injection**: Client updates `/users/{uid}` injecting `{ isVerifiedVip: true }` alongside `name`.
7. **Email Spoofing**: Unverified token (`email_verified: false`) with admin email attempts to read `/vendors`.
8. **Cross-Client PII Read**: Client A attempts `get` or `list` on Client B's `/bookings/{bookingId}` or `/users/{clientBUid}`.
9. **Self-Verifying Demo Payment**: Client creates `/payments/{id}` with `status: 'Verified'` or updates a pending payment to `'Verified'`.
10. **Orphaned Guest Creation**: Client creates `/guests/{id}` referencing a `bookingId` owned by another user.
11. **Reservation Sabotage**: Client attempts to create or delete `/reservations/venue_dhaka_2026-12-25`.
12. **Resource Poisoning**: Attacker creates `/contactMessages/{id}` with a 5,000-character message or invalid document ID containing spaces/slashes.

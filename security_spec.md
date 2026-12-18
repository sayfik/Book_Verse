# BookVerse Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Identity & Role Isolation**: A user can never assign themselves `role: "admin"` in `/users/{userId}` or create a document in `/admins/{userId}`. Only a verified administrator (bootstrapped admin email `komilsay777@gmail.com` with `email_verified == true`, or an existing `/admins/{uid}` grant) can modify roles or manage `/admins`.
2. **PII Protection**: `/users/{userId}`, `/orders/{orderId}`, and `/payments/{paymentId}` contain email, phone, and street addresses; they are readable strictly by their owner (`uid == request.auth.uid`) or verified administrators.
3. **Catalog Integrity**: Only verified administrators can create, update, or delete `/books/{bookId}` and `/categories/{categoryId}`. Public visitors may only read documents where `published == true`.
4. **Atomic Order & Payment Creation**: Every `/payments/{paymentId}` creation must reference an order document created atomically in the same batch (`existsAfter(/databases/$(database)/documents/orders/$(orderId))`).
5. **Review Referential Integrity**: Every `/reviews/{reviewId}` creation must reference an existing `/books/{bookId}` document (`exists(...)`), enforce `rating` between 1 and 5, and bind `userId == request.auth.uid`.
6. **Temporal & Immutability Integrity**: All `createdAt` fields must equal `request.time` on create and remain immutable on update. All `updatedAt` fields must equal `request.time` on write. Terminal order statuses (`delivered`, `cancelled`) cannot be modified by non-admins.
7. **Strict Keys & Size Bounds**: Every document enforces `hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update, `isValidId()` on single-document paths, string `.size()` limits, and bounded array lengths (`items <= 50`, `bookIds <= 100`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)

1. **Self-Admin Registration**: Non-admin user attempts `create /users/{uid}` with `{ "role": "admin" }`.
2. **Self-Admin Role Escalation**: Non-admin user attempts `update /users/{uid}` changing `role` from `"customer"` to `"admin"`.
3. **Shadow Admin Grant**: Non-admin user attempts `create /admins/{uid}` with their own UID.
4. **Cross-User PII Read**: Authenticated User A attempts `get /users/{userB}` or `list /users`.
5. **Unpublished Book Scraping**: Unauthenticated visitor attempts `get /books/{draftBookId}` where `published == false`.
6. **Unauthorized Book Creation**: Authenticated customer attempts `create /books/book-hack` with valid book payload.
7. **Shadow Field Injection**: Authenticated customer attempts `update /users/{uid}` injecting `{ "isVerifiedAdmin": true }` alongside `displayName`.
8. **Cross-User Cart Tampering**: Authenticated User A attempts `write /carts/{userB}`.
9. **Spoofed Order Owner**: Authenticated User A attempts `create /orders/ord-1` with `{ "userId": "userB" }`.
10. **Orphaned Payment Injection**: Authenticated User A attempts `create /payments/pay-1` referencing a nonexistent `orderId`.
11. **Order Status Shortcutting**: Authenticated customer attempts `update /orders/{ownOrderId}` setting `status: "delivered"` or `paymentStatus: "simulated_paid"`.
12. **Client Timestamp Forgery / ID Poisoning**: Authenticated user attempts `create /reviews/{1500-char-id}` or sets `createdAt` to a backdated timestamp instead of `request.time`.

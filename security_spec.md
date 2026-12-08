# AI BuySelling Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Product Catalog**: Only verified store administrators (`isAdmin()`) may create, update, or delete `/products/{productId}`. Public visitors have read-only access.
2. **Store Settings**: Only verified store administrators may modify `/storeSettings/public`. No secrets or API keys may be stored here.
3. **Order Integrity & Anti-Forgery**:
   - Any newly created `/orders/{orderId}` MUST start with `status == "pending"` and `deliveryNote == ""`.
   - `orderId` MUST equal `orderCode` and match `^ORD-[A-Z0-9]{6,12}$`.
   - Creation of `/orders/{orderId}` MUST atomically write `/orderTracking/{orderId}` in the same Firestore `writeBatch` (`existsAfter(...)` check in both rules).
   - `createdAt` and `updatedAt` MUST match `request.time`.
   - `whatsappNumber` and `senderNumber` MUST match Bangladesh mobile format `^(\+?88)?01[3-9][0-9]{8}$`.
4. **PII Isolation**:
   - `/orders/{orderId}` contains customer `whatsappNumber`, `senderNumber`, and `trxId`. Public `get` and `list` are strictly denied. Only `isAdmin()` or the authenticated owner (`resource.data.userId == request.auth.uid`) may read or list.
   - `/orderTracking/{orderId}` contains NO full phone number, NO `trxId`, and NO account credentials. Single-document `get` is permitted only with a valid `orderId` (`ORD-...`); `list` queries are restricted to `isAdmin()`.
5. **Terminal State & Admin Escapes**: Once an order reaches `delivered` or `cancelled`, non-admins cannot mutate it; only `isAdmin()` may update order statuses or public status notes.

## 2. The "Dirty Dozen" Attack Payloads
1. **Status Forge on Create**: Creating `/orders/ORD-ABC123` with `status: "delivered"`. -> Expected: `PERMISSION_DENIED`.
2. **Shadow Field Injection**: Creating `/orders/ORD-ABC123` with an extra field `isVerified: true`. -> Expected: `PERMISSION_DENIED`.
3. **Non-Atomic Orphan Order**: Creating `/orders/ORD-ABC123` without creating `/orderTracking/ORD-ABC123` in the same batch. -> Expected: `PERMISSION_DENIED`.
4. **UID Spoofing on Order Create**: Signed-in User A submits `/orders/ORD-ABC123` with `userId: "user_B"`. -> Expected: `PERMISSION_DENIED`.
5. **Client Timestamp Forgery**: Submitting `createdAt` set to a past date instead of `serverTimestamp()`. -> Expected: `PERMISSION_DENIED`.
6. **Negative or Zero Total**: Submitting `totalBdt: 0` or `totalBdt: -500`. -> Expected: `PERMISSION_DENIED`.
7. **PII Enumeration (`orders` list)**: Anonymous or non-admin user attempts `getDocs(collection(db, "orders"))` without matching `userId`. -> Expected: `PERMISSION_DENIED`.
8. **Order Tracking Enumeration (`orderTracking` list)**: Anonymous user attempts `getDocs(collection(db, "orderTracking"))`. -> Expected: `PERMISSION_DENIED`.
9. **ID Poisoning**: Reading or creating `/orders/` with a 500-character invalid ID containing `/$`. -> Expected: `PERMISSION_DENIED`.
10. **Unverified Admin Email Spoof**: User with unverified email claim (`email_verified: false`) attempts to update `/products/chatgpt-plus`. -> Expected: `PERMISSION_DENIED`.
11. **Privilege Escalation**: Non-admin user attempts to write `/admins/{uid}`. -> Expected: `PERMISSION_DENIED`.
12. **Customer Self-Approval**: Customer attempts `updateDoc` on their own `/orders/ORD-ABC123` to change `status` to `"delivered"`. -> Expected: `PERMISSION_DENIED`.

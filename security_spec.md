# Firestore Security Specification (`me2project`)

## 1. Data Invariants
1. **Strict Ownership (`/users/{userId}`)**: A user profile document can only be read, created, updated, or deleted by the verified authenticated user whose `request.auth.uid == userId`. `uid` and `createdAt` are immutable after creation.
2. **Invitation Isolation (`/invitations/{invitationId}`)**: An invitation belongs strictly to `ownerUid == request.auth.uid`. An invitation cannot be marked `status: "Aktif"`, `paymentStatus: "Lunas"`, or `isPrivate: false` unless `paymentProofVerified == true` and `paymentProofFileName` is a non-empty valid filename. `ownerUid`, `id`, and `createdAt` are immutable.
3. **Master Gate on Invitation RSVPs (`/invitations/{invitationId}/rsvps/{rsvpId}`)**: Every RSVP subcollection operation verifies that the parent `/invitations/{invitationId}` document exists and validates ownership/existence via `get()`/`exists()`.
4. **Public Snapshot Non-PII Isolation (`/publicInvitations/{slug}`)**: Public invitation reads (`get` only; `list` denied to prevent scraping) are permitted only when `isPublic == true` or for the `ownerUid`. No PII (user email, password hashes, payment screenshot blobs) is stored in `publicInvitations`. Creation/update requires the referenced parent `/invitations/{invitationId}` to exist, belong to `request.auth.uid`, and have `paymentStatus == "Lunas"`, `paymentProofVerified == true`, and `isPrivate == false`. Guests opening an active `isPublic == true` link may create immutable RSVP/wish entries in `/publicInvitations/{slug}/rsvps/{rsvpId}` subject to strict schema, string-length bounds, and `request.time` timestamp validation.
5. **Bounded Arrays & Strings**: Every string has strict `.size()` bounds; `guestbookNames` is capped at `<= 50` entries; document IDs match `^[a-zA-Z0-9_-]+$` and `<= 128` chars; timestamps strictly match `request.time`.
6. **Sedia Orders Isolation (`/sediaOrders/{orderId}`)**: Only the verified owner (`ownerUid == request.auth.uid`) may read, list, create, update, or delete their orders. Terminal payment status (`paymentStatus == "Lunas"`) locks payment-mutation regressions.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing (User Profile)**: Authenticated User A tries to create `/users/userB` with `{ uid: "userB", ... }`. Expected: `PERMISSION_DENIED`.
2. **Identity Spoofing (Invitation)**: Authenticated User A tries to create `/invitations/inv-1` with `{ ownerUid: "userB", ... }`. Expected: `PERMISSION_DENIED`.
3. **Shadow / Ghost Field Injection**: User A creates `/invitations/inv-1` with extra key `{ isAdmin: true }` or `{ isVerified: true }`. Expected: `PERMISSION_DENIED` (`keys().hasOnly(...)` rejects).
4. **Unverified Email Write**: User A with `request.auth.token.email_verified == false` attempts to write `/invitations/inv-1`. Expected: `PERMISSION_DENIED`.
5. **State Shortcutting (Payment Bypass)**: User A tries to set `paymentStatus: "Lunas"` and `isPrivate: false` without `paymentProofVerified == true` or `paymentProofFileName`. Expected: `PERMISSION_DENIED`.
6. **ID Poisoning**: User A tries to write `/invitations/` with a 1500-char ID or invalid chars (`../etc/passwd`). Expected: `PERMISSION_DENIED` (`isValidId()` rejects).
7. **Value Poisoning**: User A updates `/invitations/inv-1` setting `title` to a 50KB string or `viewsCount` to a string `"999"`. Expected: `PERMISSION_DENIED` (`isValidInvitation()` rejects).
8. **Timestamp Forgery**: User A creates `/invitations/inv-1` with `createdAt` backdated to `2020-01-01`. Expected: `PERMISSION_DENIED` (`createdAt == request.time` fails).
9. **Immutable Owner Tampering**: User A updates `/invitations/inv-1` changing `ownerUid` to `"userB"` or modifying `createdAt`. Expected: `PERMISSION_DENIED`.
10. **PII Blanket Read / Scrape**: User B attempts `get` or `list` on `/users/userA` or `list` on `/invitations` without `where('ownerUid', '==', uid)`. Expected: `PERMISSION_DENIED`.
11. **Public Snapshot Bypass**: User A attempts to publish `/publicInvitations/my-slug` pointing to a non-existent or unpaid (`paymentStatus == "Belum Dibayar"`) parent invitation. Expected: `PERMISSION_DENIED`.
12. **Unbounded Array / Bloated Payload**: User A tries to write `guestbookNames` with 51+ entries or `guestbookNames[0]` as an integer. Expected: `PERMISSION_DENIED`.

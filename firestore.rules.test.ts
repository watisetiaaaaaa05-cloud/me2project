/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Reference specification for @firebase/rules-unit-testing against firestore.rules.
 *
 * All 12 adversarial payloads below MUST evaluate to PERMISSION_DENIED:
 * 1. User A writing /users/userB (Identity Spoofing) -> DENIED
 * 2. User A writing /invitations/inv-1 with ownerUid='userB' (Owner Spoofing) -> DENIED
 * 3. User A writing /invitations/inv-1 with ghost field { role: 'admin' } (Shadow Field) -> DENIED
 * 4. Unverified email user writing /invitations/inv-1 (Email Spoofing Gate) -> DENIED
 * 5. User A marking paymentStatus='Lunas' with paymentProofVerified=false (State Shortcutting) -> DENIED
 * 6. User A writing /invitations/invalid..id! (ID Poisoning) -> DENIED
 * 7. User A updating title > 160 chars or viewsCount='bad' (Value Poisoning) -> DENIED
 * 8. User A setting createdAt != request.time (Timestamp Forgery) -> DENIED
 * 9. User A updating immutable ownerUid or createdAt (Immortal Field Tampering) -> DENIED
 * 10. User B reading /users/userA or listing /invitations unfiltered (PII & Query Trust) -> DENIED
 * 11. User A publishing /publicInvitations/slug for unpaid parent invitation (Master Gate) -> DENIED
 * 12. User A writing guestbookNames.size() > 50 (Array Guard) -> DENIED
 */

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Identity Spoofing on /users/{userId}', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Owner Spoofing on /invitations/{invitationId}', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Shadow/Ghost Field Injection', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Unverified Email Write Rejection', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Payment Proof Bypass (State Shortcutting)', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Document ID Poisoning', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Update Value Poisoning', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Client Timestamp Forgery', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Immortal Field Mutation', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'PII Blanket Read & Unscoped List', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Unpaid Public Snapshot Publish', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Unbounded Array Injection', expected: 'PERMISSION_DENIED' },
] as const;

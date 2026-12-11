# Security Specification — Raftar Firestore Rules

## 1. Data Invariants
- Every user profile (`/users/{userId}`) and all nested subcollections (`savedPlaces`, `rides`, `claims`) are strictly private PII/financial records accessible ONLY by `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
- Document IDs (`userId`, `placeId`, `rideId`, `claimId`) must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` characters.
- Ride records and claims are immutable once created (`status` is terminal `'completed'` or `'cancelled'`, and `createdAt` must equal `request.time`).
- All numeric fields (`walletBalance`, `coins`, `totalFare`, `distanceKm`, `durationMin`, `rating`) are bounded to prevent negative or absurd values.
- All string fields enforce explicit `.size()` ceilings matching `firebase-blueprint.json`.

## 2. Adversarial Test Vectors ("Dirty Dozen")
1. Unauthenticated read on `/users/u1` -> PERMISSION_DENIED.
2. Authenticated user `u2` reading `/users/u1/rides/r1` -> PERMISSION_DENIED.
3. Unverified email (`email_verified: false`) writing `/users/u1` -> PERMISSION_DENIED.
4. Spoofed `uid` field in `/users/u1` (`uid: "u2"`) -> PERMISSION_DENIED.
5. Shadow field injection (`isAdmin: true`) on `/users/u1` create -> PERMISSION_DENIED.
6. Client-forged `createdAt` timestamp on `/users/u1/rides/r1` -> PERMISSION_DENIED.
7. Oversized `placeId` (>128 chars) or invalid characters (`../evil`) -> PERMISSION_DENIED.
8. Negative `walletBalance` (`-500`) update on `/users/u1` -> PERMISSION_DENIED.
9. Overlong `description` (>600 chars) on `/users/u1/claims/c1` -> PERMISSION_DENIED.
10. Mutating `totalFare` or `status` on an existing `/users/u1/rides/r1` -> PERMISSION_DENIED.
11. Listing `/users` collection across multiple users -> PERMISSION_DENIED.
12. Deleting `/users/u1/rides/r1` (audit trail preservation) -> PERMISSION_DENIED.

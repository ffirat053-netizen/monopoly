# Security Specification — Monopoly Karadeniz Multiplayer

## 1. Data Invariants
1. Every room document resides at `/rooms/{roomCode}` where `roomCode` matches `^[A-Z0-9]{4}$`.
2. `hostUid` must equal `request.auth.uid` on creation and is immutable forever.
3. `createdAt` must equal `request.time` on creation and is immutable; `updatedAt` must equal `request.time` on every update.
4. `memberUids` is strictly bounded (`1 <= size <= 4`) and always contains `hostUid` on creation.
5. No PII (email, phone, address) is stored inside room documents.
6. Collection listing (`allow list`) is completely disabled to prevent room scraping.
7. Only signed-in users with `email_verified == true` may read or mutate rooms.
8. Non-members cannot mutate an active (`playing`) or completed (`finished`) room.
9. Shadow/extra fields are rejected via `hasAll` / `hasOnly` on create and `affectedKeys().hasOnly(...)` on every update action branch.
10. Finished rooms are terminal for gameplay moves; only `hostUid` can trigger an explicit rematch reset.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Unauthenticated read/write** to `/rooms/K7M2` -> `PERMISSION_DENIED`.
2. **Unverified email token** creating `/rooms/K7M2` -> `PERMISSION_DENIED`.
3. **Invalid roomCode** (`/rooms/k7m2` or `/rooms/TOOLONG`) -> `PERMISSION_DENIED`.
4. **Spoofed hostUid** (`hostUid != request.auth.uid`) on create -> `PERMISSION_DENIED`.
5. **Shadow field injection** (`isAdmin: true`) on create -> `PERMISSION_DENIED`.
6. **Client-forged createdAt timestamp** on create -> `PERMISSION_DENIED`.
7. **List query** on `/rooms` collection -> `PERMISSION_DENIED`.
8. **Non-member updating active game** (`status == 'playing'`) -> `PERMISSION_DENIED`.
9. **Joining a full room** (`memberUids.size() == 4`) -> `PERMISSION_DENIED`.
10. **Changing immutable hostUid/roomCode** on update -> `PERMISSION_DENIED`.
11. **Value poisoning** (`dice: [99, -1]` or `currentPlayerIndex: 9`) -> `PERMISSION_DENIED`.
12. **Non-host resetting finished room** -> `PERMISSION_DENIED`.

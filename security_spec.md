# Security Specification: Jaga Sehat

## 1. Data Invariants
- `User`: `uid` must match `request.auth.uid`. `weight` and `height` must be positive. `displayName` must be string.
- `Activity`: `userId` must match `request.auth.uid`. `type` must be meal, drink, or exercise. `images` max 3.
- `Interaction`: `userId` must match `request.auth.uid`. Must reference a valid `activityId`.

## 2. The Dirty Dozen (Test Payloads)
1. Creating a user profile with a different UID.
2. Updating someone else's activity.
3. Uploading more than 3 images to an activity.
4. Setting a negative calorie count.
5. Creating a "like" for a non-existent activity.
6. Spoofing `userId` in a comment.
7. Modifying `createdAt` during an update.
8. Updating `likesCount` arbitrarily without a corresponding interaction.
9. Deleting another user's profile.
10. Listing all users without restriction (PII leak).
11. Injecting 1MB junk data into a document ID.
12. Updating an activity's `userId` (identity spoofing).

## 3. Implementation Strategy
- Use `isValidId` for all document lookups.
- Centralize validation logic in helper functions.
- Enforce strict size limits and field presence.
- Prevent PII leaks by restricting global user reads.

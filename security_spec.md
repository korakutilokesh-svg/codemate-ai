# Security Specification — CodeMate AI

## 1. Data Invariants
1. All user-owned documents (`users`, `projects`, `files`, `chatSessions`, `messages`, `progress`, `submissions`, `activities`) require `request.auth != null && request.auth.token.email_verified == true && request.auth.uid == userId`.
2. PII (`email`) is stored strictly inside `/users/{userId}` and readable only by the document owner (`userId == request.auth.uid`).
3. Every subcollection document (`files`, `messages`) validates that its parent document exists (`exists()` / `get()`) and belongs to `request.auth.uid` on single-document operations (`get`, `create`, `update`, `delete`).
4. All `createdAt` and `updatedAt` timestamps must match `request.time`.
5. Immutable identifiers (`uid`, `ownerId`, `projectId`, `sessionId`, `courseId`, `createdAt`) cannot be modified on update.
6. Every string field enforces strict `.size()` bounds and every array (`completedLessonIds`) enforces size `<= 50` and first-element type checking.

## 2. The "Dirty Dozen" Payloads (Expected PERMISSION_DENIED)
1. **Cross-user read**: Authenticated user `uid_B` reads `/users/uid_A`.
2. **Unverified email write**: User with `email_verified: false` creates `/users/uid_A/projects/p1`.
3. **OwnerId spoofing**: User `uid_A` creates `/users/uid_A/projects/p1` with `ownerId: "uid_B"`.
4. **Shadow field injection**: User `uid_A` creates `/users/uid_A/projects/p1` with extra key `isAdmin: true`.
5. **Oversized ID poisoning**: User `uid_A` creates project with document ID > 128 chars or containing `../`.
6. **Oversized content DoW**: User `uid_A` writes `ProjectFile` with `content` > 200,000 chars.
7. **Forged server timestamp**: User `uid_A` writes `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
8. **Orphaned subcollection file**: User `uid_A` writes `/users/uid_A/projects/nonexistent/files/f1`.
9. **Immutable owner mutation**: User `uid_A` updates project `ownerId` to `"uid_B"`.
10. **Terminal submission tampering**: User `uid_A` updates an existing `/users/uid_A/submissions/s1` status from `"Failed"` to `"Passed"`.
11. **Array type poisoning**: User `uid_A` writes `completedLessonIds: [123]` instead of strings.
12. **Blanket list scraping**: User `uid_B` runs `list` on `/users/uid_A/projects` without ownership match.

# Security Specification (AstroBrain Firestore Rules)

## 1. Data Invariants
1. **No Self-Assigned Admin**: Users may only register with `role: 'student'` or `role: 'teacher'` in `/user_roles/{userId}`. `role: 'admin'` is forbidden on client creation and role updates are restricted to admins only.
2. **Owner-Scoped Progress & Quiz Integrity**: `/user_progress/{userId}` and `/completed_quizzes/{recordId}` can only be created or modified by the authenticated owner matching `request.auth.uid`, with strict field whitelists, integer bounds (`xp <= 5000`, `score <= 5`), level formula verification (`level == floor(xp / 100) + 1`), streak delta bounds (`<= 1`), and per-write XP delta bounds (`<= 500`). Joining a non-empty classroom code validates `exists(/databases/.../classrooms/{code})`.
3. **Immutable Quiz & Submission Records**: `/completed_quizzes/{userId}_{quizId}` and `/classroom_submissions/{userId}_{assignmentId}` cannot be updated once created, preventing duplicate XP farming.
4. **Verified Achievement Grants**: `/user_achievements/{userId}_{achievementId}` requires `/user_progress/{userId}` to satisfy the exact threshold (`completedCount`, `xp`, `level`, `perfectQuiz`, or `vrAttempted`) before creation is allowed, and cannot be duplicated or updated.
5. **Teacher Classroom Authority**: Only authenticated `teacher` or `admin` users may create `/classrooms/{classCode}` (with `teacherId == request.auth.uid`) and `/classrooms/{classCode}/assignments/{assignmentId}` (Master Gate verifying parent classroom ownership). Students may only list published assignments inside their joined classroom and submit once per assignment.
6. **PII & Student Data Isolation**: Only the owner or an authorized `teacher` / `admin` may read `/user_progress/{userId}`. Public `/leaderboard/{entryId}` stores only `displayName`, `xp`, `level`, and `updatedAt` (no email, no `userId` field, no quiz details).
7. **Temporal Integrity**: All `createdAt`, `updatedAt`, `completedAt`, and `earnedAt` fields must equal `request.time`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Self-registering as `admin` in `/user_roles/{uid}` -> `PERMISSION_DENIED`
2. Updating own `/user_roles/{uid}` from `student` to `teacher` or `admin` -> `PERMISSION_DENIED`
3. Creating `/user_progress/{otherUid}` spoofing another user -> `PERMISSION_DENIED`
4. Injecting a shadow field (`isVerified: true`) into `/user_progress/{uid}` -> `PERMISSION_DENIED`
5. Setting `xp: 99999` or `level: 50` inconsistently in `/user_progress/{uid}` -> `PERMISSION_DENIED`
6. Submitting `score: 10` (greater than `maxScore: 5`) in `/completed_quizzes/{uid}_quiz-mars` -> `PERMISSION_DENIED`
7. Updating an existing `/completed_quizzes/{uid}_quiz-mars` to re-farm XP -> `PERMISSION_DENIED`
8. Claiming `/user_achievements/{uid}_expert` when `completedCount < 10` -> `PERMISSION_DENIED`
9. Spoofing `davitjachvadze1@gmail.com` with `email_verified: false` -> `PERMISSION_DENIED`
10. Reading `/user_progress/{otherUid}` as a `student` -> `PERMISSION_DENIED`
11. Creating a `/classrooms/{code}` or `/classrooms/{code}/assignments/{id}` as a `student` -> `PERMISSION_DENIED`
12. Passing a backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`

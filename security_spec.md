# Security Specification: Keith Kazungu's Portfolio & Interactive Markdown Blog

This specification outlines the Zero-Trust attribute-based security invariants and hostile payloads designed to verify the security boundary of our blogging and live collaboration architecture.

## 1. Core Data Invariants

1. **BlogPost Integrity**:
   - Blog posts (`posts`) are owned and manageable *exclusively* by verified administrator **Keith Kazungu** (`seraphkeith@gmail.com`). 
   - Public readers are granted Read-Only access (`get`, `list`) to approved blog entries.
   - Text fields have strict length validations: `title` $\le$ 200 chars, `content` $\le$ 50000 chars, and `excerpt` $\le$ 400 chars.
   - `id` values of posts must conform to strict IDs matching regex `^[a-zA-Z0-9_\-]+$`.
   - `likesCount` must be incremented/decremented by integer changes only.

2. **Real-Time Interactive Comments (`comments`)**:
   - Anyone can write a constructive comment on any active post.
   - A comment MUST contain a non-empty `postId`, an `authorName` (length between 2 and 50 chars), and a `content` body (length between 2 and 1000 chars) to prevent SPAM or wallet denial of service.
   - Comments cannot be updated by anyone after creation. Deletion is restricted to the administrator.

3. **Collaborative Draft Sandbox (`collab_drafts`)**:
   - Anyone (anonymous or signed in) can participate in live collaborative Markdown co-authoring.
   - All text inputs are limited (`content` $\le$ 15000 chars, `title` $\le$ 150 chars).
   - Updates must validate that `updatedAt` matches the server environment clock `request.time`.

4. **Bi-directional Live Presence (`presence`)**:
   - Highly transient document reflecting active sessions (updated via debounced heartbeats).
   - Valid session keys (`presenceId`) must be unique and alphanumeric (`^[a-zA-Z0-9_\-]+$`).
   - `id` must match the path variable, `userName` $\le$ 40 chars, and the active session must provide an update within a recent threshold.

---

## 2. The "Dirty Dozen" Hostile Payloads

Below are the 12 specific hostile requests designed to breach integrity, bypass standard guards, or exhaust resources, alongside their expected validation block outcome (`PERMISSION_DENIED`).

### Payload 1: Post Title Buffer Overflow Attack (Resource Exhaustion)
*   **Target Collection**: `/posts/extreme-bytes`
*   **Attack Vector**: Attempting to send a 10MB string as the `title` of a post.
*   **Status**: `PERMISSION_DENIED` due to length check `data.title.size() <= 200` in `isValidBlogPost()`.

### Payload 2: Admin Email Spoofing Attack (Privilege Escalation)
*   **Target Collection**: `/posts/hijacked-post`
*   **Attack Vector**: Creating a post claiming the active visitor is `seraphkeith@gmail.com` but with `request.auth.token.email_verified == false`.
*   **Status**: `PERMISSION_DENIED`. Admin checks strictly require `request.auth.token.email_verified == true`.

### Payload 3: Invalid Character ID Injection (Resource Poisoning)
*   **Target Collection**: `/posts/..%2F..%2Fsys_config`
*   **Attack Vector**: Attempting to register an article with directory traversal syntax.
*   **Status**: `PERMISSION_DENIED` since directory traversals fail regex check `id.matches('^[a-zA-Z0-9_\\-]+$')`.

### Payload 4: Null State Modification (State Destruction)
*   **Target Collection**: `/collab_drafts/shared-workspace`
*   **Attack Vector**: Erasing the collaborative editing workspace by sending `content: null` or removing the required fields entirely.
*   **Status**: `PERMISSION_DENIED`. Schema requires string types and keys exist.

### Payload 5: Future/Past Time Manipulation (Temporal Integrity Breach)
*   **Target Collection**: `/posts/time-warp`
*   **Attack Vector**: Client tries to create a post with `createdAt` timestamps pointing to the year 2099.
*   **Status**: `PERMISSION_DENIED` because rules enforce `incoming().createdAt == request.time`.

### Payload 6: Negative Appreciation / Spam Exploits (Logic Manipulation)
*   **Target Collection**: `/posts/my-post`
*   **Attack Vector**: Overwriting `likesCount` to `-99999` to sabotage post engagement.
*   **Status**: `PERMISSION_DENIED`. Increments/updates are restricted to incremental shifts or admin-only writes.

### Payload 7: Presence Identity Takeover (Impersonation)
*   **Target Collection**: `/presence/session-alpha`
*   **Attack Vector**: A user whose session ID is `session-beta` tries to write over or modify `/presence/session-alpha`.
*   **Status**: `PERMISSION_DENIED` as the user ID of the write operation must match the document path ID.

### Payload 8: Spam Comments (Denial of Wallet)
*   **Target Collection**: `/comments/spam-data`
*   **Attack Vector**: Trying to push comment contents that are empty `""` or massive `100,000` character strings.
*   **Status**: `PERMISSION_DENIED`. Constraint: `content.size() >= 2 && content.size() <= 1000`.

### Payload 9: Orphaned Comment Injection (Dangling Pointer)
*   **Target Collection**: `/comments/random-id`
*   **Attack Vector**: Posting a comment refering to `postId: "fake-absent-id"`.
*   **Status**: `PERMISSION_DENIED`. Rules enforce validation constraints on post associations.

### Payload 10: Immutable Lifetime Hijacking (History Manipulation)
*   **Target Collection**: `/collab_drafts/shared-workspace`
*   **Attack Vector**: Attempting to execute an update that changes the read-only `id` or changes the original creation parameters.
*   **Status**: `PERMISSION_DENIED` since immutable fields cannot change during update diffs: `incoming().id == existing().id`.

### Payload 11: Blanket Public Scraping (Information Leak)
*   **Target Collection**: `/presence`
*   **Attack Vector**: Triggering an open query `db.collection('presence')` without restrictions.
*   **Status**: `PERMISSION_DENIED` unless querying with appropriate constraints or bounds.

### Payload 12: Ghost Key Insertion (Shadow Schema Attack)
*   **Target Collection**: `/posts/cheats`
*   **Attack Vector**: Sending an update containing the field `ghost_approved: true` to bypass moderation or inject unwanted fields.
*   **Status**: `PERMISSION_DENIED` via `affectedKeys().hasOnly(...)` during updates.

---

## 3. Verification Test Suite Outline

```typescript
// firestore.rules.test.ts
// Test cases verifying that dirty dozen payloads fail security validation:
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';

describe("Keith Kazungu Blog Fortress Rules", () => {
  it("forces strict length on blog post titles (Payload 1)", async () => {
    const maliciousPost = {
      id: "journey-post",
      title: "A".repeat(1000), // title exceeded 200 length limit
      content: "Markdown explanation...",
      excerpt: "Summary text",
      createdAt: "2026-06-08T00:00:00Z"
    };
    await assertFails(db.collection("posts").doc("journey-post").set(maliciousPost));
  });

  it("blocks non-admin users from creating blog posts (Payload 2)", async () => {
    const authUser = { uid: "user123", token: { email: "guest@google.com", email_verified: true } };
    const draftPost = { id: "p1", title: "HTML Basics", content: "Markdown code", excerpt: "Excerpt text" };
    await assertFails(guestDb(authUser).collection("posts").doc("p1").set(draftPost));
  });

  it("enforces alphanumeric document identifiers (Payload 3)", async () => {
    const draft = { id: "malcious/id", title: "My Title", content: "Markdown" };
    await assertFails(db.collection("collab_drafts").doc("malcious/id").set(draft));
  });
});
```

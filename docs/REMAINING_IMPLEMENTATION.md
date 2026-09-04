# ApplyWise Remaining Screens and Full-Stack Integration Plan

**Audit date:** 21 August 2026  
**Scope:** Current code in `D:\ApplyWise`, compared with the paid-launch vertical slice and post-launch roadmap.  
**Purpose:** Define what is still required on every screen, which backend features and endpoints are missing, and exactly how the frontend should integrate them.

## Status legend

- **Implemented:** Present in the repository and connected to an API or production adapter.
- **Partial:** The screen exists, but some actions use demo data, browser-only state, or incomplete persistence.
- **Missing:** No usable frontend or backend implementation exists.
- **External:** Code can be prepared, but completion depends on provider accounts, credentials, review, or legal input.

## Current product baseline

The repository already contains the full visual launch journey:

1. authentication and password recovery;
2. onboarding and resume upload;
3. career-fact verification;
4. job input and compatibility analysis;
5. evidence-linked tailoring review;
6. application-kit generation;
7. PDF export and resume library;
8. application board and application detail;
9. settings, billing adapters, legal pages, analytics consent, and account deletion.

The primary remaining work is not adding more static screens. It is making the existing screens reload-safe, ownership-safe, quota-safe, editable, and fully backed by persisted records.

## P0 launch blockers

These issues must be completed before enabling production payments.

| Blocker | Current risk | Required correction |
|---|---|---|
| Billing and usage tables are client-writable | The initial migration gives generic owner CRUD access to `subscriptions`, `usage_ledger`, and `ai_runs`. An authenticated browser client could modify its plan or usage records through the Supabase Data API. | Add a follow-up migration that removes client insert/update/delete grants and policies for provider-controlled and ledger tables. Keep subscription reads owner-scoped. Allow mutations only through server/service operations and narrowly defined database functions. |
| Refund accounting is incorrect | `reserve_usage` calculates usage with `sum(abs(units))`; a `-1` reservation followed by a `+1` refund counts as two used units. | Compute net consumption as `-sum(units)`, clamp at zero, and add database tests for reserve, failure, refund, retry, and concurrent reservation. |
| Kit generation trusts client change text | `POST /api/kits` accepts `proposed` text from the browser and only checks whether supplied fact IDs exist. A fabricated statement can be paired with a real fact ID and then reach the kit and PDF. | Persist server-issued tailoring proposals. The client submits proposal IDs and decisions, not authoritative claim text. Revalidate any user-edited proposal against verified facts before saving or generation. |
| Job workflow is not reload-safe | Analysis, tailoring, kit generation, and application logging depend on `sessionStorage` and several `/jobs/demo/...` links. Refreshing, sharing, or reopening a URL can lose the correct job context or trigger a new charged generation. | Add job, analysis, tailoring, and kit read endpoints. Use the dynamic route `id` everywhere. Persist proposal decisions and fetch existing results before starting a new AI run. |
| Initial migration is being used as a moving schema | There is one initial SQL migration. Further schema corrections must not be made by silently editing a migration that may already have been applied. | Create additive follow-up migrations using the installed Supabase CLI workflow, verify migration history, and test first in a disposable project. |
| Production isolation is not proven | `supabase/tests/rls.sql` only lists RLS/grants. It does not assert that user A cannot read or mutate user B's rows and files. | Add two-user SQL/API tests for every user-owned table, server route, RPC, and Storage operation. Run Supabase Security and Performance Advisors. |

## Screen-by-screen implementation backlog

### 1. Authentication and account entry — Partial

**Existing screens:** `/login`, `/reset-password`, `/update-password`, `/auth/callback`

**Backend remaining**

- Verify signup, email confirmation, recovery, update-password, and global sign-out against a real Supabase staging project.
- Add a server-side sign-out action or `POST /api/auth/signout` that clears the Supabase session and redirects to `/login`.
- Preserve and validate the `next` destination through login and callback instead of always returning to the dashboard.
- Add optional Google authentication only after provider credentials and redirect URLs are configured.
- Decide whether password update should revoke other sessions, and implement the selected behavior.

**Frontend integration**

- Replace the static header user with the authenticated profile name and initials.
- Turn the header chevron into an accessible menu with Profile, Settings, Billing, and Sign out.
- Show specific states for unverified email, expired recovery link, rate limiting, and offline failure.
- Return users to their original protected route after successful authentication.

**Done when:** a new staging user can sign up, confirm email, sign in, recover a password, sign out globally, and cannot revisit protected content with a stale session.

### 2. Application shell and navigation — Partial

**Existing component:** `src/components/app-shell.tsx`

**Backend remaining**

- Provide one shell bootstrap response containing the authenticated profile, current plan, entitlement state, and remaining allowances.
- Recommended endpoint: `GET /api/me`.

**Frontend integration**

- Remove hardcoded `Muhammad`, `MK`, `Free plan`, and `1 analysis remaining` values.
- Show the current route in desktop and mobile navigation.
- Add mobile access to Resumes and Settings without hiding them behind an unreachable route.
- Display grace-period, expired, and quota-exhausted states without blocking access to existing documents.

**Done when:** the shell reflects the signed-in account and webhook-controlled entitlement on every page and at every responsive breakpoint.

### 3. Onboarding and resume import — Partial

**Existing screen:** `/onboarding`  
**Existing endpoint:** `POST /api/documents`

**Backend remaining**

- Add `GET/PATCH /api/profile` for target roles, contact information, LinkedIn URL, and onboarding progress.
- Create a master `resumes` record and initial immutable `resume_versions` record after a successful source resume import.
- Add duplicate-upload behavior that returns the existing document instead of leaving an orphaned Storage object when the unique hash constraint rejects the database insert.
- Record parse error category and a safe user-facing retry state.
- Add a retry endpoint for failed parses: `POST /api/documents/{id}/parse`.
- Implement the approved visually complex/scanned PDF fallback; password-protected and corrupt documents must fail without entering AI generation.
- Add quota and spend protection to AI-assisted extraction, or explicitly define extraction as a separately capped free operation.
- Add document listing and deletion endpoints with dependency-aware behavior.

**Frontend integration**

- Persist the Goals step instead of treating it as a visual-only form.
- Implement real drag-and-drop behavior, file replacement, upload progress, cancel, retry, and duplicate-file messaging.
- Poll parse state when extraction exceeds a normal request duration.
- Resume onboarding at the last completed step after refresh.
- Route directly to pending facts belonging to the uploaded document.

**Done when:** onboarding survives refresh, creates a master resume, handles text, scanned, corrupt, duplicate, and oversized files correctly, and never makes failed documents public.

### 4. Career profile and experience verification — Partial

**Existing screen:** `/profile`  
**Existing endpoint:** `GET/PATCH /api/career-facts`

**Backend remaining**

- Extend the fact API to support create, content edit, source update, and delete operations.
- Keep verification decisions append-only or record an audit event containing previous state, new state, source, and timestamp.
- Add explicit manual-source support so user-entered experience is distinguishable from resume-extracted evidence.
- Return source document metadata with each fact.
- Add `GET/PATCH /api/profile` for name, headline, phone, URLs, and target roles.
- Add a deterministic profile-completeness calculation shared by dashboard and profile screens.

**Frontend integration**

- Add Edit, Add fact, Undo, Delete, and Filter controls.
- Require confirmation when an edit changes an already verified fact; the edited fact should return to pending unless the user re-verifies it.
- Group facts by employment, education, project, skill, certification, and achievement.
- Show unsupported job requirements as targeted experience-verification questions, with “I don't know / leave as gap” as a valid response.
- Mark onboarding complete only after the required facts have been reviewed.

**Done when:** users can correct extraction mistakes without database access, every generated fact has a traceable source, and edited claims cannot remain silently verified.

### 5. Dashboard — Partial

**Existing screen:** `/dashboard`  
**Existing integrations:** `/api/applications`, `/api/career-facts`

**Backend remaining**

- Add `GET /api/dashboard` or compose `GET /api/me`, recent applications, recent jobs, and usage summary server-side.
- Return exact allowance, consumed, reserved, refunded, and remaining values for each billable operation.
- Add recent analysis and incomplete-workflow queries.

**Frontend integration**

- Replace fallback demo cards with explicit skeleton, empty, error, and retry states.
- Show “continue tailoring” or “review generated kit” from persisted job state.
- Make usage and plan data dynamic.
- Capture consented, content-free product events for onboarding, analysis, tailoring, kit, download, copy, and application log completion.

**Done when:** the dashboard contains no identity, plan, usage, or activity values that are hardcoded or derived only from local browser state.

### 6. Job input — Mostly implemented

**Existing screen:** `/jobs/new`  
**Existing endpoint:** `POST /api/analyze`

**Backend remaining**

- Add request idempotency so double submission cannot create duplicate jobs or debit twice.
- Normalize whitespace and compute a stable job-description hash before generation.
- Query `job_analyses.cache_key` before reserving quota and reuse a valid cached analysis for the same verified resume version and normalized job description.
- Include the selected master resume version in the cache key; a list of fact IDs alone does not detect edited fact content.
- Add server-enforced input limits, timeout categories, retry policy, and provider error mapping.
- Save optional source URL as metadata only; do not scrape it in the launch version.

**Frontend integration**

- Remove demo-default job content in production.
- Load actual verified-fact count.
- Disable repeat submission while a request is pending and include an idempotency key.
- On success, route to `/jobs/{jobId}/analysis` using the server response.
- Preserve the form after a recoverable failure.

**Done when:** one click creates at most one billed analysis, cached results do not consume quota, and the URL always contains the real job ID.

### 7. Job analysis — Partial

**Existing screen:** `/jobs/[id]/analysis`

**Backend remaining**

- Add `GET /api/jobs/{id}` and `GET /api/jobs/{id}/analysis`.
- Add `PATCH /api/jobs/{id}` for metadata and saved/archived state if “Save job” remains a distinct action.
- Return evidence fact summaries or secure fact references for covered requirements.
- Store normalized must-have, preferred, responsibility, keyword, seniority, location, and constraint groups in a versioned schema.
- Decide how re-analysis works and require an explicit action plus quota confirmation.

**Frontend integration**

- Remove the `sessionStorage` source of truth and load by the route parameter.
- Replace `/jobs/demo/tailor` with `/jobs/{id}/tailor`.
- Wire Save job or remove it because the current analyze operation already persists the job.
- Make evidence links open the exact supporting career fact.
- Add not-found, deleted-job, failed-analysis, retry, and stale-analysis states.

**Done when:** a copied analysis URL opens the correct persisted result on another device for the same authenticated user and returns 404 for any other user.

### 8. Resume tailoring workspace — Partial and truth-critical

**Existing screen:** `/jobs/[id]/tailor`  
**Existing endpoint:** `POST /api/tailor`

**Backend remaining**

- Send the selected structured master resume version into the tailoring model. The current endpoint sends job description and facts but not the actual resume content being edited.
- Add persisted `tailoring_sessions` and `tailoring_changes` records, or an equivalent versioned JSON record with server-issued IDs and a content hash.
- Add `GET /api/jobs/{id}/tailoring` to load an existing session.
- Change generation to `POST /api/jobs/{id}/tailoring`; start a new run only when no valid session exists or the user explicitly regenerates.
- Add `PATCH /api/jobs/{id}/tailoring/changes/{changeId}` for accept, reject, and edited proposal state.
- Re-run Truth Guard when a user edits proposed text. Store validation result and supporting fact IDs server-side.
- Define whether tailoring consumes a separate allowance or is included in kit generation, then enforce that decision consistently.
- Record model, prompt, source resume version, job hash, fact-set hash, and validation version.

**Frontend integration**

- Use the route job ID, not the last analysis in `sessionStorage`.
- Add editable proposals with Save, Undo, Accept, and Reject.
- Persist each decision immediately and restore it after refresh.
- Show source excerpts for each cited fact.
- Keep “Create application kit” disabled until every change has a persisted decision and every accepted/edited change passes server validation.

**Done when:** no browser-supplied claim can reach a generated document without server-side validation against a specific verified fact set and resume version.

### 9. Application kit — Partial and currently regeneration-prone

**Existing screen:** `/jobs/[id]/kit`  
**Existing endpoint:** `POST /api/kits`

**Backend remaining**

- Add `GET /api/jobs/{id}/kit`; loading the page must not call a billable POST automatically.
- Change kit generation to accept persisted tailoring session/change IDs rather than raw proposed text.
- Return `202 Accepted` with an `ai_run` ID for long-running generation and add `GET /api/ai-runs/{id}` for polling.
- Add `PATCH /api/jobs/{id}/kit` for user edits to cover letter, recruiter email, and LinkedIn message.
- Add explicit per-artifact regeneration: `POST /api/jobs/{id}/kit/regenerate` with `artifact`, `tone`, and `length`.
- Preserve immutable generated versions while allowing a new revision; never overwrite the accepted resume version in place.
- Link generated artifacts to documents if they are exportable files.
- Ensure every outreach assertion, name, salary, location, visa, and contact claim is validated or intentionally omitted.

**Frontend integration**

- Fetch the existing kit first; display a Generate button only when no kit exists.
- Save cover-letter edits instead of keeping them only in component state.
- Make recruiter email and LinkedIn message editable.
- Add tone/length controls and show whether regeneration consumes allowance.
- Use the returned `resumeVersionId` in `/api/resume.pdf?version=...`.
- Use the route job ID when logging an application; remove `sessionStorage` from `LogApplicationButton`.
- Add generation progress, safe retry, quota, provider outage, and abandoned-run recovery states.

**Done when:** refreshing a kit never charges again, all edits persist, the PDF matches the selected immutable version, and application logging uses the correct job without browser-only context.

### 10. Resume library — Partial

**Existing screen:** `/resumes`  
**Existing endpoints:** `GET/PATCH/DELETE /api/resumes`, `GET /api/resume.pdf`

**Backend remaining**

- Move item operations to resource routes: `GET/PATCH/DELETE /api/resumes/{id}`.
- Add `GET /api/resumes/{id}/versions` and `GET /api/resume-versions/{id}`.
- Make import create and identify one master resume with an initial version.
- Define deletion constraints: prevent deleting a version used by an application, or detach it with explicit user confirmation while preserving required historical content.
- Delete orphaned generated files safely and asynchronously.
- Add version-specific PDF filename, metadata, and ownership tests.

**Frontend integration**

- Wire Rename to the existing PATCH operation.
- Add a real delete confirmation and describe affected applications/kits.
- Replace the Edit link to `/jobs/demo/tailor` with a resume detail/editor route.
- Add version history, job association, created date, and active-version selection.
- Show an empty master-resume call to action when onboarding has not produced one.

**Done when:** every card action works, historical application documents remain stable, and deletion cannot silently break an application record.

### 11. Structured Resume Studio — Missing

**Recommended launch scope:** one ATS-oriented template with structured section editing; no arbitrary WYSIWYG canvas.

**Backend required**

- `GET /api/resume-versions/{id}` returns structured content and immutable metadata.
- `POST /api/resumes/{id}/versions` creates a new version from validated structured edits.
- `POST /api/resume-versions/{id}/preview` is optional if the client preview cannot match server PDF layout.
- Continue using `GET /api/resume.pdf?version={id}` for deterministic export.
- Validate lengths, section types, URLs, dates, and fact references server-side.

**Frontend required**

- Add `/resumes/[id]` with section forms for summary, experience, education, skills, projects, achievements, certifications, and contact details.
- Show a desktop preview and a mobile form-first view.
- Add unsaved-change protection, Save as new version, restore version, reorder within safe constraints, and PDF preview/download.
- Clearly distinguish free text from evidence-linked claims and revalidate claim edits.

**Done when:** editing creates a new version, old versions remain unchanged, and server PDF output matches the selected version.

### 12. Application board — Partial

**Existing screen:** `/applications`  
**Existing endpoints:** `GET/PATCH /api/applications`, `POST /api/applications/create`

**Backend remaining**

- Consolidate create into `POST /api/applications`; retire `/api/applications/create` after frontend migration.
- Add query parameters for status, search, source, date, and cursor pagination when record count grows.
- Add `DELETE /api/applications/{id}` with an explicit historical-data policy.
- Add a manual application create path that can create a job and application without an AI analysis.
- Validate status transitions and set `applied_at` when first moved to Applied.
- Make event creation part of the same database transaction as status changes.

**Frontend integration**

- Wire Filters and include Rejected and Archived views.
- Support drag-and-drop only as an enhancement; keep the accessible status select.
- Add a manual “Add application” dialog instead of routing every addition through analysis.
- Add optimistic concurrency or updated-at checking so two tabs cannot silently overwrite status.
- Provide undo after a move and meaningful empty/search states.

**Done when:** manual and generated applications can be created, moved, filtered, archived, restored, and deleted without losing event history unexpectedly.

### 13. Application detail — Partial

**Existing screen:** `/applications/[id]`  
**Existing endpoints:** `GET /api/applications/{id}`, `PATCH /api/applications`

**Backend remaining**

- Move updates to `PATCH /api/applications/{id}` and add DELETE there.
- Join the active application kit, resume/version, and exportable artifacts in the detail response.
- Add `POST /api/applications/{id}/events` for manual interview, follow-up, recruiter-contact, and note events.
- Add `POST/GET/PATCH/DELETE /api/applications/{id}/reminders` plus a reminders table.
- Add an iCalendar export endpoint before implementing external calendar write access.
- Return events in deterministic chronological order.

**Frontend integration**

- Wire “Move to applied” to the status endpoint.
- Wire each kit card to the correct PDF download, edit route, or copy action.
- Implement reminder creation, edit, completion, and deletion.
- Show application source, dates, job description, active resume version, and status history.
- Add delete/archive controls and confirmation.

**Done when:** every visible button performs a persisted action and each linked document is the version attached to that application.

### 14. Settings, privacy, and billing — Partial

**Existing screen:** `/settings`  
**Existing endpoints:** `GET/PATCH /api/preferences`, `GET/DELETE /api/account`, `GET /api/billing/checkout`, `GET /api/billing/portal`, `POST /api/billing/webhook`

**Backend remaining**

- Add `GET /api/me/subscription` returning plan, status, grace state, renews/ends dates, portal availability, and entitlements.
- Add `GET /api/me/usage` with per-operation limits and net consumption.
- Keep subscription mutations provider-only; remove browser write permissions in SQL.
- Add `GET/PATCH /api/consents` so analytics and marketing choices can be changed after the banner is dismissed.
- Implement transactional email templates and delivery for required auth/product notices before claiming notifications are active.
- Make account export asynchronous or streamed if user data can exceed normal response size.
- Paginate Storage deletion beyond 1,000 objects and verify global session invalidation behavior.
- Record deletion completion/failure without retaining deleted sensitive content.

**Frontend integration**

- Show the real plan and status.
- Route active subscribers to the portal and free users to checkout; do not label one checkout link “manage”.
- Show monthly allowances, remaining usage, renewal/cancellation dates, and grace-period language.
- Add editable analytics consent and explain which events are collected.
- Disable notification settings that have no configured delivery backend.
- Add sign-out and surface account-deletion progress/failure clearly.

**Done when:** webhook state controls the UI, direct database edits cannot grant Pro, consent can be withdrawn, and account deletion is proven against a staging account with many files.

### 15. Pricing and checkout — Partial / External

**Existing screen:** `/pricing`

**Backend remaining**

- Support explicit monthly and annual variant selection only after each variant is configured and verified.
- Keep checkout disabled or converted to paid-beta interest while `LEMONSQUEEZY_STORE_APPROVED` is false.
- Test signed webhooks for purchase, renewal, past due, grace expiry, cancellation, refund, duplicate delivery, provider retry, and out-of-order delivery.
- Add reconciliation tooling that compares local subscriptions with the provider.

**Frontend integration**

- Fetch plan availability rather than implying checkout is live.
- Display provider currency conversion and tax caveats at the decision point.
- Show success as “processing” until webhook-controlled entitlement appears; never grant access from the redirect query alone.
- Provide a clean fallback when the store is pending or the provider is unavailable.

**External dependencies:** Lemon Squeezy merchant approval, product variants, webhook secret, verified business information, and live purchase/refund testing.

### 16. Legal, support, and public pages — Partial / External

**Existing screens:** `/`, `/pricing`, `/legal/terms`, `/legal/privacy`, `/legal/refunds`

**Backend remaining**

- Add support intake or a clearly monitored support email.
- Version legal documents and store required acceptance in `consents`.
- Add acceptable-use and AI-disclaimer content if kept separate from Terms.
- Ensure sitemap/robots behavior changes appropriately between preview, beta, and public production deployments.

**Frontend integration**

- Display effective dates and legal versions.
- Link Terms, Privacy, Refund, support, and AI limitations from signup, checkout, and the product footer.
- Add a paid-beta/waitlist state when payment activation is unavailable.

**External dependencies:** Pakistani legal, tax, privacy, refund, and business-identity review.

## Endpoint backlog and frontend consumers

The paths below are the recommended normalized API surface. Existing endpoints can be migrated incrementally, but the frontend should finish on this structure.

| Priority | Method and path | Purpose and key contract | Frontend consumer |
|---|---|---|---|
| P0 | `GET /api/me` | Authenticated profile summary, initials, onboarding state, plan status, and entitlement summary. No sensitive provider identifiers. | App shell, dashboard |
| P0 | `GET/PATCH /api/profile` | Read/update contact fields, target roles, URLs, and onboarding state using a strict schema. | Onboarding, profile, Resume Studio |
| P0 | `POST /api/auth/signout` | Revoke/clear session and return a safe redirect result. | Header account menu |
| P0 | `GET /api/me/usage` | Allowance, net used, reserved, refunded, remaining, reset date by operation. | Shell, dashboard, settings, generation dialogs |
| P0 | `GET /api/me/subscription` | Plan, normalized status, grace state, dates, checkout/portal eligibility. | Settings, pricing, shell |
| P0 | `GET /api/jobs/{id}` | Owner-scoped job metadata and workflow-state summary. | Analysis, tailor, kit, application detail |
| P0 | `GET /api/jobs/{id}/analysis` | Persisted analysis, score breakdown, requirements, cautions, evidence references, schema version. | Analysis screen |
| P0 | `GET/POST /api/jobs/{id}/tailoring` | GET existing session; POST explicitly creates/regenerates from a specific resume version. | Tailoring screen |
| P0 | `PATCH /api/jobs/{id}/tailoring/changes/{changeId}` | Persist accept/reject/edit; edited text is server revalidated. | Tailoring change controls |
| P0 | `GET/POST /api/jobs/{id}/kit` | GET existing kit; POST explicitly generates from persisted accepted change IDs with an idempotency key. | Kit screen |
| P0 | `PATCH /api/jobs/{id}/kit` | Save user edits with revision control. | Kit editors |
| P0 | `GET /api/ai-runs/{id}` | Poll state, safe error category, and retry eligibility; never return raw prompts. | Upload, analysis, tailoring, kit progress |
| P0 | `GET /api/resume-versions/{id}` | Owner-scoped structured version, fact links, accepted changes, template, immutable metadata. | Resume Studio, PDF preview, application detail |
| P0 | `POST /api/applications` | Create manual or job-linked application idempotently. | Kit log action, board add dialog |
| P0 | `PATCH/DELETE /api/applications/{id}` | Status/notes/source/date update with transition validation; archive/delete policy. | Board and detail |
| P1 | `GET /api/jobs` | Paginated job history and workflow state. | Dashboard, future jobs list |
| P1 | `PATCH/DELETE /api/jobs/{id}` | Edit metadata, archive, or delete after dependency checks. | Analysis/history screens |
| P1 | `POST /api/jobs/{id}/kit/regenerate` | Regenerate one artifact with tone/length controls and explicit quota behavior. | Kit screen |
| P1 | `GET/PATCH/DELETE /api/resumes/{id}` | Resource-specific resume actions. | Resume library and Studio |
| P1 | `GET /api/resumes/{id}/versions` | Version history ordered newest-first. | Resume Studio/library |
| P1 | `POST /api/resumes/{id}/versions` | Save validated structured edits as a new immutable version. | Resume Studio |
| P1 | `GET/DELETE /api/documents/{id}` | Document metadata and dependency-aware deletion; download uses a short-lived signed response or server stream. | Onboarding/profile/document library |
| P1 | `POST /api/documents/{id}/parse` | Retry an eligible failed parse without duplicate upload. | Onboarding/document error state |
| P1 | `POST /api/applications/{id}/events` | Add typed manual activity. | Application detail |
| P1 | `GET/POST/PATCH/DELETE /api/applications/{id}/reminders` | Reminder lifecycle with validated timezone-aware timestamps. | Application detail/dashboard |
| P1 | `GET/PATCH /api/consents` | Read/change analytics and marketing choices and record legal-version acceptance. | Consent banner/settings/signup |
| P2 | `GET /api/dashboard` | Optimized aggregate response for activity, counts, incomplete work, and usage. | Dashboard |
| P2 | `GET /api/applications/export.csv` | Export tracker records without resume text. | Application filters/settings |
| P2 | `GET /api/applications/{id}/calendar.ics` | Download a follow-up/interview calendar event. | Application detail |

## Existing endpoint corrections

| Existing endpoint | Required correction |
|---|---|
| `POST /api/documents` | Make upload/database creation cleanup-safe; create master resume/version; support retryable parsing and capped AI use. |
| `POST /api/analyze` | Add idempotency, correct cache lookup before quota reservation, resume-version/content hashing, and background run recovery. |
| `POST /api/tailor` | Use route job ID and selected resume version; persist server-issued proposals and decisions; add quota policy. |
| `POST /api/kits` | Do not accept authoritative proposal text from the client; do not regenerate on page load; validate edits and return persisted revision/version IDs. |
| `GET /api/resume.pdf` | Require an explicit allowed resume version for production downloads, use version-specific filenames, and test one/two-page output. |
| `GET/PATCH /api/applications` | Retain collection GET, but move item updates to `/api/applications/{id}` and make event insertion transactional. |
| `POST /api/applications/create` | Replace with standard `POST /api/applications`. |
| `GET /api/applications/{id}` | Include linked job ID, kit, resume version, source, dates, and ordered events. |
| `GET/PATCH/DELETE /api/resumes` | Keep collection GET; move PATCH/DELETE to resource routes and enforce dependency-aware deletion. |
| `PATCH /api/career-facts` | Support safe content editing and require re-verification; record audit history. |
| `GET /api/billing/checkout` | Accept a server-validated plan code, not arbitrary provider IDs; preserve approval gating. |
| `GET /api/billing/portal` | Use only for users with a provider subscription and expose portal eligibility through subscription state. |
| `POST /api/billing/webhook` | Add integration tests, reconciliation, retry alerting, and provider-event retention policy. |
| `GET /api/health` | Split public liveness from authenticated/internal readiness; do not expose configuration detail publicly in production. |
| `GET/DELETE /api/account` | Paginate Storage cleanup, test more than 1,000 objects, and add deletion progress/recovery semantics. |

## Required database migrations

Create additive migrations; do not rewrite an already-applied initial migration.

### Migration A — security and quota correction (P0)

- Revoke insert/update/delete on `subscriptions` from `authenticated`; retain owner-scoped select only.
- Revoke direct insert/update/delete on `usage_ledger` and `ai_runs`; permit server/database functions to create state transitions.
- Review whether users require direct Data API writes to `documents`, `resumes`, `resume_versions`, `job_analyses`, and `application_kits`. Prefer server routes for invariant-heavy records.
- Replace refund accounting with net units.
- Add a per-user/per-operation lock or another concurrency-safe reservation strategy.
- Validate allowed operation names inside the reservation function.
- Add provider-only policies/grants for billing records and tests proving users cannot self-upgrade.

### Migration B — persisted tailoring and revisions (P0)

- Add `tailoring_sessions`: user, job, source resume version, fact-set hash, state, model, prompt version, validation version, timestamps.
- Add `tailoring_changes`: session, section, original, proposed, rationale, fact IDs, decision, validation result, edit revision, timestamps.
- Add uniqueness/idempotency constraints that prevent duplicate active sessions for the same inputs.
- Add revision/version fields to editable application-kit text if updates must be audited.

### Migration C — onboarding and document lifecycle (P1)

- Add target locations/preferences and granular onboarding step/completed timestamp if needed.
- Add parse error code, extraction method, parsed-at, and retry count to documents.
- Add fact audit events or a fact-versions table.
- Add indexes for document state, fact verification state, and recent user activity.

### Migration D — application workflow (P1)

- Add `application_reminders` with owner, application, due timestamp, timezone, completion state, and indexes.
- Add optimistic concurrency/version fields where multi-tab edits matter.
- Add status-transition and applied-date transaction support.

### Migration E — operations and retention (P1/P2)

- Add operational tables or fields for provider reconciliation, retention state, deletion jobs, and notification deliveries.
- Define retention and cleanup for failed uploads, abandoned AI runs, orphaned Storage objects, webhook payload hashes, and generated artifacts.

## Cross-cutting backend work

### AI safety and reliability

- Use separate configured model tiers for extraction/classification and final synthesis.
- Add global daily spend ceilings and per-capability emergency switches.
- Apply quota reservation/refund to every costly operation, not only analysis and kit.
- Store input/output token counts and provider request IDs without storing sensitive prompts in logs.
- Add resumable `ai_runs` polling and classify timeout, rate limit, schema failure, safety rejection, provider outage, and internal failure.
- Build a prompt regression corpus covering prompt injection in resumes/jobs, invented metrics, unsupported tenure, names, salary, visa/work authorization, and discriminatory job text.
- Cache only against a complete input fingerprint: prompt version, model, structured resume-version hash, verified fact content hash, and normalized job hash.

### Authorization and privacy

- Require authenticated ownership on every resource read and mutation, including nested job/resume/application relationships.
- Do not use user-editable auth metadata for authorization.
- Keep secret/service keys server-only and scan the built client bundle.
- Test private Storage select, insert, update/upsert, and delete across two users.
- Use server streaming or short-lived signed access for document downloads; originals must never have public URLs.
- Ensure error, analytics, and monitoring payloads never include resume text, job descriptions, generated copy, contact details, cookies, or authorization headers.

### Observability and analytics

- Verify Sentry client, server, and edge initialization in a deployed preview with PII filtering.
- Add alerts for generation failure rate, quota refund failure, webhook retry/error, deletion failure, and daily spend.
- Add explicit PostHog events only after consent; autocapture and session recording should remain disabled.
- Allow consent withdrawal in Settings and stop capture immediately.
- Update the README because it currently understates the new Sentry/PostHog setup and overstates quota atomicity.

### Email and notifications

- Resend is installed, but no product notification workflow is complete.
- Verify sending domain and support/reply-to addresses.
- Add versioned transactional templates, delivery records, retry limits, and unsubscribe handling where legally required.
- Start with essential account/product notices; weekly digests remain disabled until aggregation, consent, and unsubscribe behavior are implemented.

### Deployment and operations

- Configure a disposable Supabase staging project and apply every migration through verified migration history.
- Run Security and Performance Advisors and address findings.
- Configure Vercel production/preview environment separation, domain, DNS, auth redirects, cron/cleanup strategy, and backups.
- Re-run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` after the observability integration; the latest combined verification was interrupted.
- Perform a private smoke release and one real end-to-end application before promotion.
- Keep payments disabled if any P0 truthfulness, isolation, quota, billing, deletion, or private-file test fails.

## Required automated and staging tests

### Unit and schema tests

- Net quota accounting, refund idempotency, per-plan entitlements, grace expiry, and concurrent reservations.
- Status transitions and `applied_at` behavior.
- Tailoring decision integrity and user-edited claim validation.
- Malformed structured AI output and missing/incorrect fact references.
- Cache-key changes when any source fact, resume version, model, or prompt version changes.

### Integration tests

- Two users attempt select/insert/update/delete across every user-owned table.
- A browser user attempts to modify `subscriptions`, `usage_ledger`, `ai_runs`, and another user's resources.
- Private file upload, read, replacement, delete, duplicate upload, failed database insert, and orphan cleanup.
- Signup, confirmation, reset, update password, sign-out, session revocation, export, and deletion.
- AI timeout after reservation produces exactly one refund.
- Duplicate or abandoned browser requests do not double debit or generate duplicate records.
- Purchase, redirect failure, webhook retry, duplicate, cancellation, refund, grace, expiry, and out-of-order delivery.

### End-to-end screen tests

- Complete signup-to-application flow on desktop and mobile.
- Refresh and directly open every dynamic job/application/resume URL.
- Resume editing produces a new version and leaves the prior PDF unchanged.
- Kit edits persist and a refresh does not regenerate or debit.
- Application documents always match the attached resume version.
- Keyboard navigation, focus management, errors, reduced motion, contrast, and screen-reader labels.

## Deferred screens and features

These are real roadmap items, but should not displace the P0/P1 work above.

| Phase | Screen or capability | Required backend | Frontend scope |
|---|---|---|---|
| Phase 2 | Achievement Miner | Question sessions, draft facts, verification, provenance, reusable fact selection | Role-specific guided questions and fact review |
| Phase 2 | Three template library | Template registry/versioning and PDF visual-regression corpus | Validated template selection and preview |
| Phase 2 | DOCX export | Deterministic DOCX renderer, export jobs, artifact storage | Download option and format status |
| Phase 2 | Application analytics | Aggregate queries with minimum-data thresholds | Counts, conversion stages, filters, CSV export; no fabricated insights |
| Phase 2 | Job URL import | Allowlisted sources, contract/terms review, parser monitoring | URL input with fallback to paste |
| Phase 3 | Interview-prep dashboard | Question sets, saved answers, rubric versions | Text practice and evidence-linked coaching |
| Phase 3 | Turn-based audio mock interview | Consent, audio storage, transcription, retention, deletion, cost control | Recorder, transcript review, microphone fallback |
| Phase 3 | Interview report | Evidence-linked rubric scoring and report versions | Practice report with non-prediction disclaimer |
| Phase 4 | Workflow analytics and reminders | Funnel aggregates, scheduled reminder delivery, ICS exports | Charts, source performance, follow-up controls |
| Phase 4 | Support/admin operations | Role-safe admin APIs, audit log, refunds, abuse review, failed-run tools | Internal support console |
| Phase 5 | Full Resume Studio | Pagination engine, template versions, document diff, visual regression | Undo/redo, reorder, template switching, print fidelity |
| Phase 5 | Constrained template designer | Token constraints, validation, template publishing/versioning | Safe token editor; no arbitrary canvas positioning |

## Recommended implementation sequence

### Sprint 0 — security repair and staging foundation

1. Create the security/quota follow-up migration.
2. Remove client mutation access to billing and ledgers.
3. Correct quota math and concurrency.
4. Add real two-user RLS/Storage tests.
5. Configure and migrate a disposable staging project.

**Exit:** users cannot self-upgrade, alter usage, or cross account boundaries; failed operations refund correctly.

### Sprint 1 — persisted job workflow

1. Add `GET /api/me`, profile, usage, and subscription endpoints.
2. Add job and analysis read endpoints.
3. Persist tailoring sessions and server-issued changes.
4. Add kit GET/PATCH and explicit generation.
5. Remove `sessionStorage` and demo IDs from the entire workflow.

**Exit:** analysis → tailoring → kit survives refresh and direct navigation without duplicate AI charges.

### Sprint 2 — documents and applications

1. Create master resume/version during import.
2. Finish profile editing and fact audit behavior.
3. Complete resume library actions and build structured Resume Studio.
4. Normalize application APIs, manual creation, detail documents, events, and reminders.
5. Make all visible buttons functional.

**Exit:** every launch screen is backed by persisted owner-scoped data and immutable document versions.

### Sprint 3 — billing, observability, and launch gate

1. Configure Sentry, PostHog consent events, Resend, and operational alerts.
2. Test the entire Lemon Squeezy lifecycle in test mode and then live mode after approval.
3. Complete accessibility, mobile, adversarial AI, malformed upload, and provider outage testing.
4. Complete legal review and production environment setup.
5. Deploy private smoke release, run a real golden path, then decide free-beta versus paid launch.

**Exit:** every public-launch blocker in the original roadmap has objective evidence of passing.

## Definition of full working launch solution

ApplyWise is launch-ready only when all of the following are true:

- no route in the core workflow depends on demo IDs or `sessionStorage` for authoritative state;
- every visible control performs a real persisted action or is intentionally removed;
- subscription and usage records cannot be changed by an authenticated browser client;
- failed AI calls consume zero net credits and concurrent calls cannot exceed entitlement;
- no accepted claim reaches a kit or PDF unless it is validated server-side against the exact verified fact set;
- source and generated documents remain private and owner-scoped;
- master and job-specific resume versions are immutable and application attachments remain stable;
- webhook state, never the success redirect, controls entitlements;
- refresh, retry, timeout, duplicate submission, and provider outage behavior are tested;
- account export, subscription cancellation, global sign-out, file deletion, and account deletion are proven in staging;
- monitoring and alerts can identify critical failures without manually inspecting production;
- desktop and mobile golden paths, accessibility checks, RLS tests, and billing tests pass;
- the full repository passes lint, typecheck, unit/integration tests, and production build;
- legal, support, refund, domain, provider, and business prerequisites are complete.

## Inputs still required from the founder

- Supabase staging and production projects, redirect URLs, backup/retention choices, and access for migration/advisor verification.
- OpenAI project key, approved model choice, daily budget ceiling, and acceptable per-user cost limits.
- Lemon Squeezy approved store, store/product/variant IDs, webhook secret, support/refund process, and live-test authority.
- Production domain/DNS, Resend verified domain, sender/support addresses, Sentry project, and PostHog project.
- Legal business identity, tax treatment, Terms/Privacy/Refund review, data-retention decisions, and escalation contact.
- Final decision on whether launch begins as a free beta or enables payment immediately after every gate passes.

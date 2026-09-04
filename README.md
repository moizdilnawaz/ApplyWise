# ApplyWise

ApplyWise is a Pakistan-first, evidence-grounded job application copilot. It turns verified career facts and a job description into an explainable compatibility analysis, reviewable resume changes, an application kit, and a manually controlled application record.

The repository ships in safe demo mode by default. Demo mode is a fully navigable product preview with synthetic data; it never pretends to persist uploads, charge cards, or invoke AI. Production adapters activate only when their environment variables are configured.

## Implemented vertical slice

- Responsive marketing site, pricing, authentication UI, metadata, sitemap, robots rules, and legal beta drafts.
- Dashboard, career-fact verification, job input, explainable weighted analysis, evidence-linked tailoring, application kit, deterministic PDF export, resume library, and application board.
- Truth Guard validation requiring every proposed change to reference verified, usable facts.
- Local Ollama structured outputs with configurable model selection, untrusted-input boundaries, timeouts, and deterministic Truth Guard validation.
- Supabase SSR clients, validated claims, private Storage design, complete schema migration, explicit Data API grants, per-user RLS policies, atomic usage reservation/refund functions, export, and account deletion endpoints.
- Lemon Squeezy hosted checkout adapter and signed, idempotent webhook ingestion. Checkout remains gated until store approval.
- Health endpoint, security headers, Vitest unit coverage, and CI-ready lint/typecheck/build scripts.

## Local start

Requirements: Node.js 22 or newer and pnpm.

```bash
cp .env.example .env.local
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000`. With `NEXT_PUBLIC_DEMO_MODE=true`, no external account is required.

## Production configuration

1. Create a Supabase project and run `supabase/migrations/202608210001_initial_schema.sql` in a disposable environment first, then production. Run the project’s Security and Performance Advisors after applying it.
2. Set the Supabase URL, publishable key, and server-only secret key. Never expose the secret key with a `NEXT_PUBLIC_` prefix.
3. Configure Supabase Auth redirect URLs for `/auth/callback`, email confirmation, password recovery, and the production origin. For Google login, create a Web OAuth client in Google Cloud, set its authorized redirect URI to `<NEXT_PUBLIC_SUPABASE_URL>/auth/v1/callback`, then enable Google under Supabase **Authentication → Providers** with that client ID and secret. Add `http://localhost:3001/auth/callback` and the production callback URL to Supabase's redirect allow list.
4. Install Ollama, pull the configured `OLLAMA_MODEL`, and keep `OLLAMA_BASE_URL` private. A deployment cannot reach Ollama on a developer laptop; host the application and Ollama on the same private server/network for production.
5. Apply for a Lemon Squeezy store, create monthly/annual variants, configure the webhook endpoint `/api/billing/webhook`, and set its signing secret. Keep `LEMONSQUEEZY_STORE_APPROVED=false` until real checkout and refund tests pass.
6. Configure a verified transactional-email domain and monitoring providers before switching demo mode off.
7. Set `NEXT_PUBLIC_DEMO_MODE=false`, run all launch gates below, and deploy to Vercel.

## API boundaries

- `POST /api/documents`: authenticated PDF/DOCX upload, private storage, deterministic extraction, structured AI fact extraction, pending verification.
- `POST /api/analyze`: job normalization and evidence comparison. Demo mode returns synthetic data.
- `GET /api/resume.pdf`: deterministic sample PDF export. Production must select the authenticated resume version before commercial launch.
- `GET|DELETE /api/account`: authenticated export or confirmed deletion; deletion removes storage objects, revokes refresh sessions, and removes the auth user.
- `GET /api/billing/checkout`: approval-gated checkout creation.
- `POST /api/billing/webhook`: HMAC verification and server-only entitlement mutation.
- `GET /api/health`: non-sensitive readiness state.

## Verification

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Database verification requires a configured disposable Supabase project. Apply the migration, run `supabase/tests/rls.sql`, test with two real users, and verify that neither database rows nor Storage objects cross account boundaries.

## Required launch gates

- Replace demo PDF content with the authenticated accepted resume version.
- Exercise real upload, extraction, quota reserve/refund, billing purchase/renewal/cancellation/refund, global logout, export, and deletion against staging accounts.
- Run Supabase Security and Performance Advisors and resolve all relevant findings.
- Configure Sentry/PostHog with PII filtering; the code currently exposes configuration points but intentionally does not initialize unconfigured vendors.
- Have the Terms, Privacy Policy, refund language, and Pakistan tax/business treatment reviewed professionally.
- Complete accessibility, mobile, malformed-file, prompt-injection, provider-outage, duplicate-webhook, and out-of-order-webhook tests.
- Keep paid launch disabled if any data-isolation, unsupported-claim, deletion, billing-entitlement, or spend-control test fails.

## Deliberately deferred

Automatic applications or outreach, LinkedIn import/automation, arbitrary job-site scraping, live voice interviews, analytics based on insufficient data, unrestricted WYSIWYG templates, and claims of guaranteed ATS compatibility are not part of this launch slice.

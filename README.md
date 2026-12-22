# ai-saas-starter (AetherKit)

A reusable, production-grade **AI SaaS Starter Template** built with **Next.js App Router, TypeScript, Tailwind CSS v4, Vercel AI SDK, Supabase, and Stripe**.

Designed to take a new AI SaaS from clone to live paying customers in days—with zero cold-start demo bloat and zero missing billing/security links.

## What Comes Pre-Wired Out of the Box

1. **Single-File Brand & Product Config (`src/config/site.ts`)**:
   - Brand identity, domain, support email, pricing SKUs (`monthly`, `yearly`, `lifetime`, `credits_500`), daily quotas, and AI workflow presets in one file.
   - Rebrand the entire repository with one command: `pnpm bootstrap -- --name YourApp --domain https://yourapp.com --email support@yourapp.com`.
2. **Multi-Provider Streaming AI + Atomic Credit Ledger**:
   - Powered by **Vercel AI SDK** (`@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google`) with automatic provider resolution.
   - **Zero-Key Demo Streaming Mode**: works immediately after `pnpm install` with zero API keys configured.
   - Guest IP-hashed daily trial quota (`2/day`), signed-in atomic credit reservation, append-only PostgreSQL `credit_ledger` (`supabase/schema.sql`), automatic credit refund on upstream failure, and input guardrails (0 credits deducted on rejected prompts).
3. **Complete 5-Piece Stripe Billing Loop**:
   - `POST /api/checkout`: enforces `401` auth, records `pending` orders, and supports fixed `STRIPE_PRICE_*` env vars with automatic dynamic `price_data` fallback.
   - `POST /api/webhooks/stripe`: signature-verified, idempotent fulfillment across all 5 lifecycle events (`checkout.session.completed`, `invoice.payment_succeeded`, `invoice.payment_failed`, `customer.subscription.updated`, `customer.subscription.deleted`) with strict `.neq("plan", "lifetime")` buyer protection.
   - `POST /api/billing/portal`: self-serve Stripe Customer Billing Portal.
   - `POST /api/account/delete` & `GET /api/account/export`: cancels all active/trialing/past_due Stripe subscriptions before deleting user rows, plus 1-click JSON export.
4. **High-Craft UX, Bilingual i18n & Technical SEO**:
   - Zero-FOUC Light/Dark theme (`THEME_INIT_SCRIPT` in `<head>`).
   - Synchronized English + Chinese (`en` / `zh`) dictionaries verified by automated parity tests.
   - Lazy-loaded Modal-First Auth (Google + GitHub + Email Magic Link + `/login` fallback) and `⌘K` Command Palette.
   - Mobile-verified (`390px`), legal pages (`/privacy`, `/terms`, `/refund`), branded `not-found.tsx`, dynamic `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, and Resend newsletter capture (`/api/newsletter`).

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Start immediately in zero-config Demo Mode
pnpm dev

# 3. Rebrand for your own AI SaaS
pnpm bootstrap -- \
  --name AcmeAI \
  --slug acme-ai \
  --domain https://acmeai.dev \
  --email support@acmeai.dev

# 4. Run full 4-gate verification (audit + typecheck + tests + build)
pnpm verify
```

## Production Setup

1. Copy `.env.example` to `.env.local` and fill in your **Supabase**, **Stripe**, **LLM provider**, and **Resend** keys.
2. Execute `supabase/schema.sql` in the Supabase SQL Editor to create tables, RLS policies, and atomic credit RPCs.
3. Point a Stripe Webhook endpoint to `https://yourdomain.com/api/webhooks/stripe` and ensure a default Stripe Billing Portal configuration is active.
4. Deploy to Vercel and inspect `/api/health` to confirm live integration readiness.

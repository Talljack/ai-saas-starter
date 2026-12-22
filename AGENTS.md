# AGENTS.md — AI SaaS Starter Engineering Contract

This repository is a reusable, single-file config-driven AI SaaS starter template built with **Next.js 15 App Router + TypeScript + Tailwind CSS v4 + Vercel AI SDK + Supabase + Stripe / Creem**.

## Architecture Map

- `src/config/site.ts` — Single source of truth for brand identity, icon, theme, i18n, auth providers, billing provider (`stripe | creem`), monitoring, 12 feature flags, SKUs, AI presets, and changelog.
- `supabase/migrations/20250101000000_init.sql` & `supabase/schema.sql` — Canonical SQL schema (must stay 1:1 synced; verified by `pnpm verify`). Includes column-locked `profiles` UPDATE RLS, `service_role`-only credit RPCs, Realtime publication, Storage bucket `uploads` RLS, `api_keys`, `orders`, `credit_ledger`, `ai_generations`, and `newsletter_subscribers`.
- `src/lib/ai/` — Multi-provider Vercel AI SDK resolver (`provider.ts`), input guardrails (`guardrails.ts`), and optional multi-step Agent Search (`agent-search.ts`).
- `src/lib/credits/ledger.ts` & `src/lib/rate-limit.ts` — Atomic credit ledger, Postgres daily quota enforcement, async stream-error refund hooks, and sliding-window rate limiter.
- `src/lib/billing/` — Unified Stripe (`stripe.ts`) & Creem MoR (`creem.ts`) checkout, idempotent webhook fulfillment, renewal credits, and cancel-on-delete protection.
- `src/lib/email/` — Responsive monochrome HTML transactional email templates (`templates.ts`) + Resend sender (`send.ts`).
- `src/lib/blog/posts.ts` & `content/blog/` — File-based SSG Markdown blog with clickable TOC anchors, `Article` JSON-LD, and automatic `sitemap.ts` + `/llms.txt` inclusion.
- `src/app/llms.txt/route.ts` & `src/app/llms-full.txt/route.ts` — Dynamic GEO / AI Search endpoints.

## Mandatory Red-Line Rules

1. **Zero Bloat**: Never add fake marketplaces, placeholder tabs, or unrelated demo pages.
2. **Database Security**: Never relax column-level `profiles` UPDATE grants or `REVOKE ALL` on `consume_credits` / `grant_credits` RPCs.
3. **Billing Integrity**: Always verify `payment_status === "paid"`, use atomic conditional `orders` updates, refill renewal credits idempotently, guard Lifetime buyers with `.neq("plan", "lifetime")`, and cancel active Stripe subscriptions before deleting accounts.
4. **UI & Accessibility**: Honor `siteConfig` feature flags, maintain WCAG AA contrast in both Dark and Light modes, keep `en.ts` & `zh.ts` 100% key-synchronized, and enforce zero horizontal overflow at `390px` mobile.
5. **Verify Before Done**: Run `pnpm verify` before committing or opening a PR.

# ai-saas-starter (AetherKit)

A reusable, production-grade **AI SaaS Starter Template** built with **Next.js 15 App Router, TypeScript, Tailwind CSS v4, Vercel AI SDK, Supabase, Stripe & Creem**.

Engineered in a **Vercel / Cursor / Resend monochrome black aesthetic** (with 1-click Light Mode toggle), single-file configuration, hardened Postgres RLS/RPC security, and zero-config Demo Mode.

---

## What Comes Pre-Wired Out of the Box

1. **Single-File Config-Driven Architecture (`src/config/site.ts`)**:
   - Control brand identity, custom logo/icon (`letter` or `image` + auto-generated `src/app/icon.tsx` favicon), default theme, bilingual i18n (`en` / `zh`), auth providers (`google`, `github`, `emailMagicLink`, `emailPassword`), payment provider (`stripe` / `creem`), analytics/monitoring, pricing SKUs, AI presets, changelog, and 12 feature flags in one file.
   - Rebrand the entire codebase in 1 command: `pnpm bootstrap -- --name AcmeAI --domain https://acmeai.dev --email support@acmeai.dev`.
2. **Multi-Provider AI Studio + Optional Agent Search + Floating Agent Chat**:
   - **AI Studio (`/app`)**: Streaming OpenAI / Anthropic / Google Gemini via Vercel AI SDK, XSS-safe Markdown + code copy, `AbortController` stop, `.md` export, cloud history (`/api/generations`), and zero-key Demo Streaming fallback.
   - **Optional Agent Search (`/search` + Hero mode switcher)**: Multi-step NDJSON reasoning trace, Tavily live web retrieval (with Demo fallback), clickable source cards, inline citations `[1][2]`, and follow-up threads.
   - **Global Floating Agent Chat**: Bottom-right multi-turn drawer with optional web search toggle, sliding context window, and `402` inline upgrade paywalls.
   - **Hardened Credit Ledger & Guardrails**: Postgres `FOR UPDATE` atomic RPC enforcing daily quotas (`10/day` Free, `100/day` Pro/Lifetime) + async stream-error automatic credit refunds + input guardrails.
3. **Complete Dual-Provider Billing Loop (Stripe + Creem MoR)**:
   - Unified `POST /api/checkout` supporting **Stripe** (dynamic `price_data` fallback + promo codes) and **Creem** (MoR with automatic global VAT).
   - Idempotent conditional-update webhooks (`/api/webhooks/stripe` & `/api/webhooks/creem`) with `payment_status === "paid"` verification, recurring cycle renewal credit refills, `.neq("plan", "lifetime")` Lifetime protection, Customer Billing Portal (`pnpm stripe:portal`), and safe account deletion (cancels active Stripe subscriptions first).
4. **Complete Supabase Full-Stack Suite (`supabase/`)**:
   - Versioned migration (`supabase/migrations/20250101000000_init.sql` synced 1:1 with `supabase/schema.sql`), `config.toml`, `seed.sql`, and CLI scripts (`pnpm db:start / db:reset / db:push`).
   - Hardened column-level `profiles` UPDATE RLS + trigger + `REVOKE PUBLIC` on `SECURITY DEFINER` credit RPCs.
   - Realtime credit balance sync, owner-isolated Storage uploads (`/api/storage/upload`), scoped SHA-256 Personal API Keys (`/api/keys` + metered `/api/v1/generate`), and fail-closed Admin Console (`/admin`).
5. **SEO, GEO (`llms.txt`), Blog & Transactional Emails**:
   - File-based SSG Markdown Blog (`/blog`, `/blog/[slug]`, `content/blog/*.md`) with clickable TOC anchors and `Article` JSON-LD.
   - Native AI Search / GEO endpoints: **`/llms.txt`** and **`/llms-full.txt`**.
   - Dynamic `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, `canonical`, `SoftwareApplication` JSON-LD, `noindex` on private routes (`/dashboard`, `/admin`, `/login`), and HSTS security headers.
   - Monochrome HTML transactional email templates via Resend (Welcome, Payment Receipt, Low Credits) + consent-gated Plausible/GA analytics + Error Boundary + structured logger.

---

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Boot immediately in zero-config Demo Mode (no keys needed)
pnpm dev

# 3. Rebrand for your new AI SaaS
pnpm bootstrap -- \
  --name AcmeAI \
  --slug acme-ai \
  --domain https://acmeai.dev \
  --email support@acmeai.dev

# 4. Run full 4-gate verification (security audit + typecheck + 12 tests + production build)
pnpm verify
```

## Production Launch Checklist

1. Copy `.env.example` to `.env.local` and configure **Supabase**, **Stripe** (or **Creem**), at least one **LLM provider** (`OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `GOOGLE_GENERATIVE_AI_API_KEY`), and optionally `TAVILY_API_KEY` + `RESEND_API_KEY`.
2. Run `supabase/migrations/20250101000000_init.sql` in Supabase SQL Editor (or `pnpm db:push`).
3. Configure your live webhook (`/api/webhooks/stripe` or `/api/webhooks/creem`) and run `pnpm stripe:portal` to verify an active default Billing Portal configuration.
4. Run `pnpm verify` and deploy to Vercel.

<div align="center">

# ai-saas-starter

**Ship a paid AI SaaS in days instead of weeks — Next.js 16, AI SDK 7, Supabase RLS, Stripe + Creem, and AI-native agent skills in one config-driven repo.**

**English** | [简体中文](./README_zh.md)

[![CI](https://github.com/Talljack/ai-saas-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/Talljack/ai-saas-starter/actions/workflows/ci.yml)
[![Next.js 16.5](https://img.shields.io/badge/Next.js-16.5-000000?style=flat&logo=next.js)](https://nextjs.org)
[![AI SDK 7](https://img.shields.io/badge/Vercel_AI_SDK-7.1-111111?style=flat)](https://sdk.vercel.ai)
[![pnpm](https://img.shields.io/badge/pnpm-9+-f69220?style=flat&logo=pnpm&logoColor=white)](https://pnpm.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-222222?style=flat)](./LICENSE)

[1-Minute Quick Start](#-1-minute-quick-start) · [What's Included](#-whats-included) · [Customization Checklist](#-customization-checklist) · [Agent Skills](#-ai-native-engineering)

</div>

<p align="center">
  <img src="./public/images/hero-prism.jpg" alt="ai-saas-starter monochrome obsidian visual" width="100%" />
</p>

> [!TIP]
> **Zero-Key Demo Mode**: Clone and run `pnpm install && pnpm dev` without configuring Supabase, Stripe, or any LLM API key. Streaming AI Studio, Agent Search, Floating Chat, and Billing flows all preview locally out of the box.

## What's Included

| Module                       | What You Get Out of the Box                                                                                                                                                                                                                                                                                                    |
| :--------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Single-File Config**       | [`src/config/site.ts`](./src/config/site.ts) controls brand identity, logo/icon (`src/app/icon.tsx`), theme, `en`/`zh` i18n, auth providers, payment provider (`stripe` \| `creem`), analytics, SKUs, AI presets, changelog, and 12 feature flags.                                                                             |
| **AI Studio, Search & Chat** | Multi-provider streaming via **Vercel AI SDK 7** (OpenAI, Anthropic, Google Gemini), optional multi-step **Agent Search** (`/search` + Tavily), global **Floating Agent Chat**, XSS-safe Markdown + code copy, and cloud history (`/api/generations`).                                                                         |
| **Atomic Credit Ledger**     | Postgres `FOR UPDATE` RPC enforcing daily quotas (`10/day` Free, `100/day` Pro/Lifetime), input guardrails, sliding-window rate limits, and automatic credit refunds on stream failure.                                                                                                                                        |
| **Dual Billing Loop**        | Unified `POST /api/checkout` supporting **Stripe** (with dynamic `price_data` fallback & promo codes) and **Creem MoR** (global VAT), idempotent webhooks, renewal credit refills, `.neq("plan", "lifetime")` protection, Billing Portal (`pnpm stripe:portal`), and cancel-on-delete.                                         |
| **Supabase Full-Stack**      | Versioned SQL migration ([`supabase/migrations/`](./supabase/migrations/20250101000000_init.sql)) synced 1:1 with `supabase/schema.sql`, column-locked `profiles` RLS, `service_role`-only credit RPCs, Realtime credit sync, owner-isolated Storage uploads, SHA-256 API keys (`/api/v1/generate`), and fail-closed `/admin`. |
| **SEO, GEO & Email**         | File-based SSG Markdown Blog (`/blog`, `content/blog/*.md`), dynamic `/llms.txt` & `/llms-full.txt`, `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, `Article`/`SoftwareApplication` JSON-LD, monochrome Resend HTML email templates, and consent-gated optional analytics (GA4 / Plausible / Umami / Clarity).              |

## Architecture

```mermaid
flowchart LR
  U["Browser / CLI"] --> P["Next.js 16 Proxy & Routes"]
  P --> G["Guardrails + Rate Limit"]
  G --> DB["Supabase Postgres (RLS + Credit RPC)"]
  G --> AI["Vercel AI SDK 7 (OpenAI / Claude / Gemini)"]
  P --> PAY["Stripe / Creem Webhooks"]
  PAY --> DB
  PAY --> MAIL["Resend Transactional Email"]
```

## 1-Minute Quick Start

Requires **Node.js `>= 22`** and **`pnpm >= 9`** (`preinstall` blocks `npm` and `yarn`).

### Option A — Scaffold a New Project via CLI (`create-ai-saas`)

```bash
git clone https://github.com/Talljack/ai-saas-starter.git
cd ai-saas-starter
pnpm install

# Interactive wizard
pnpm scaffold

# Or non-interactive 1-liner
pnpm scaffold -- ../acme-ai \
  --name AcmeAI \
  --domain https://acmeai.dev \
  --email support@acmeai.dev \
  --billing stripe \
  --disable agentSearch,storageUploads \
  --yes
```

### Option B — Run Directly in This Repo

```bash
pnpm install
pnpm dev            # Boots on http://localhost:3000 in Demo Mode
pnpm env:check      # Inspect LIVE vs DEMO status for all integrations
pnpm verify         # 5 gates: security audit + strict Biome + TS + 14 tests + Next 16 build
pnpm test:smoke     # Live HTTP route & API contract smoke test (while dev server runs)
```

## Project Structure

```text
ai-saas-starter/
├── .agents/skills/          # 4 project-local AI skills (UI, architecture, impl, clone-and-launch)
├── .github/workflows/       # 4-job GitHub Actions CI + Dependabot + PR template
├── content/blog/            # File-based SSG Markdown blog posts
├── scripts/                 # create-saas.mjs CLI, bootstrap.mjs, verify.mjs, check-env.mjs, smoke-test.mjs
├── src/
│   ├── app/                 # Next.js 16 App Router pages, API routes, /llms.txt, /opengraph-image
│   ├── components/          # Monochrome UI components, LiveWorkbench, AgentSearch, Pricing, Dashboard
│   ├── config/site.ts       # Single source of truth for brand, SKUs, presets, and 12 feature flags
│   ├── lib/                 # AI SDK 7, env.ts (Zod 4), credits ledger, Stripe/Creem, email, i18n, analytics
│   └── proxy.ts             # Next.js 16 request proxy for Supabase SSR session cookies
├── supabase/                # Versioned migrations, synced schema.sql, seed.sql, config.toml
├── tests/core.test.ts       # 14 native Node tests (i18n parity, ledger, webhooks, CLI, guardrails)
├── AGENTS.md                # AI coding agent engineering contract (symlinked as CLAUDE.md)
└── biome.json               # Strict 0-warning Biome 2 lint & formatter config
```

## Customization Checklist

To turn this starter into your own product:

1. **Rebrand**: Run `pnpm scaffold` (new folder) or `pnpm bootstrap -- --name AcmeAI --domain https://acmeai.dev` (in-place). All `localStorage` and cookie keys automatically inherit `siteConfig.brand.slug`.
2. **Prune & Configure**: Edit [`src/config/site.ts`](./src/config/site.ts) — turn off unused `features`, pick `billing.provider` (`stripe` or `creem`), and replace `presets` + `skus`.
3. **Update Copy**: Edit [`src/lib/i18n/en.ts`](./src/lib/i18n/en.ts) and [`src/lib/i18n/zh.ts`](./src/lib/i18n/zh.ts) (100% key parity is enforced by `pnpm test`).
4. **Connect Services**: Copy `.env.example` to `.env.local`, fill in Supabase / LLM / Stripe or Creem keys, run `pnpm env:check`, and apply [`supabase/migrations/20250101000000_init.sql`](./supabase/migrations/20250101000000_init.sql).
5. **Verify & Deploy**: Run `pnpm verify` (0 errors, 0 warnings) and deploy to Vercel.

<details>
<summary>Environment Variables & 5-Gate Verification Details</summary>

Copy [`.env.example`](./.env.example) to `.env.local` and configure only what you need:

- **Supabase**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **AI Providers** (any one): `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or `GOOGLE_GENERATIVE_AI_API_KEY`
- **Billing**: `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` (or `CREEM_API_KEY` + `CREEM_WEBHOOK_SECRET`)
- **Optional**: `TAVILY_API_KEY` (web search), `RESEND_API_KEY` (emails), `CRON_SECRET` + `ADMIN_EMAILS`, and `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` / `NEXT_PUBLIC_UMAMI_WEBSITE_ID` / `NEXT_PUBLIC_CLARITY_PROJECT_ID`

Running `pnpm verify` enforces 5 automated gates:

1. Static security & anti-pattern audit (`scripts/verify.mjs` — blocks `transition-all`, verifies webhook guards & SQL schema parity)
2. Strict Biome 2 lint & format (`biome check --error-on-warnings .`)
3. TypeScript strict typecheck (`tsc --noEmit`)
4. 14 native Node unit tests (`pnpm test`)
5. Next.js 16 Turbopack production build (`next build`)

</details>

## AI-Native Engineering

This repository ships with [`AGENTS.md`](./AGENTS.md) (symlinked as [`CLAUDE.md`](./CLAUDE.md)) and 4 local skills under `.agents/skills/` so Claude Code, Codex, Cursor, and Antigravity follow your exact architecture and 0-warning standard:

- [`saas-clone-and-launch`](./.agents/skills/saas-clone-and-launch/SKILL.md) — 6-step playbook to adapt this template into a new niche AI SaaS
- [`saas-ui-design`](./.agents/skills/saas-ui-design/SKILL.md) — Monochrome obsidian/light design tokens, WCAG AA & 390px mobile rules
- [`saas-architecture-design`](./.agents/skills/saas-architecture-design/SKILL.md) — Zero-bloat scoping, Supabase RLS red-lines & billing safety
- [`saas-feature-implementation`](./.agents/skills/saas-feature-implementation/SKILL.md) — Next.js 16 / AI SDK 7 / Zod 4 route blueprint & verification loop

## Contributing & License

Contributions and issues are welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md) for coding standards and Conventional Commits rules.

Released under the [MIT License](./LICENSE).

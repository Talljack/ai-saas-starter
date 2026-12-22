# AGENTS.md — AI SaaS Starter Engineering Contract

This repository is a reusable, config-driven AI SaaS starter template built with **Next.js App Router + TypeScript + Tailwind CSS v4 + Vercel AI SDK + Supabase + Stripe**.

## Architecture Map
- `src/config/site.ts` — Single source of truth for brand identity, navigation, pricing SKUs, AI models/presets, and quota caps.
- `src/lib/i18n/` — Bilingual (`en` + `zh`) dictionaries & SSR-aware `I18nProvider`. Keep `en.ts` and `zh.ts` 100% key-synchronized (`pnpm test` verifies parity).
- `src/lib/theme/` — Zero-FOUC Light/Dark theme (`ThemeProvider` + inline `<head>` script).
- `src/lib/ai/` — Multi-provider Vercel AI SDK resolver (`openai`, `anthropic`, `google`), prompt presets, input guardrails, and zero-key Demo Streaming fallback.
- `src/lib/credits/` — Atomic credit ledger & guest/free/pro rate limiter (`consume`, `refund`, `grant`).
- `src/lib/billing/` — Complete 5-piece Stripe billing loop (`/api/checkout`, `/api/webhooks/stripe`, `/api/billing/portal`, `/api/account/delete`, `/api/account/export`).

## Mandatory Red-Line Rules
1. **Zero Bloat**: Never add fake marketplaces, placeholder tabs, or unrelated demo pages. Every route must serve the core AI SaaS loop.
2. **Server-Side Enforcement**: Never trust client-supplied prices, credit balances, or plan flags. Always enforce auth (`401`), quotas, and Stripe signatures server-side.
3. **Lifetime Buyer Protection**: In Stripe webhook downgrade handlers, always guard with `.neq("plan", "lifetime")`.
4. **Account Deletion Safety**: Always cancel active/trialing/past_due Stripe subscriptions before deleting a user account.
5. **UI & Accessibility**: Every surface must pass WCAG AA contrast in both Light and Dark modes, support `zh`/`en` with `whitespace-nowrap shrink-0` on nav/tab labels, and have zero horizontal overflow at `390px` mobile.
6. **Verify Before Done**: Run `pnpm verify` (`typecheck` + unit tests + `next build` + anti-pattern audit) before committing or opening a PR.

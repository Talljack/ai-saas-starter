"use client";

import { Check } from "lucide-react";
import React, { useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

type TabId = "ai" | "billing" | "security" | "growth";

const CODE_SNIPPETS: Record<TabId, { filename: string; code: string }> = {
  ai: {
    filename: "src/app/api/ai/generate/route.ts",
    code: `const debit = await consumeUserCredits(userId, preset.creditCost, "ai_" + preset.id);
if (!debit.ok) return NextResponse.json({ error: debit.error }, { status: 402 });

try {
  const result = streamText({ model: resolved.model, system: preset.systemPrompt, prompt });
  return result.toTextStreamResponse({ headers });
} catch {
  await refundUserCredits(userId, preset.creditCost, "refund_" + preset.id);
  return NextResponse.json({ error: "Credits refunded." }, { status: 502 });
}`,
  },
  billing: {
    filename: "src/app/api/webhooks/stripe/route.ts",
    code: `case "customer.subscription.deleted": {
  await admin
    .from("profiles")
    .update({ plan: "free", subscription_status: "canceled" })
    .eq("stripe_customer_id", customerId)
    .neq("plan", "lifetime"); // Lifetime buyers are never downgraded
  break;
}`,
  },
  security: {
    filename: "src/app/api/account/delete/route.ts",
    code: `// Cancel all active, trialing, or past_due Stripe subscriptions first
if (profile?.stripe_customer_id) {
  await cancelAllCustomerSubscriptions(profile.stripe_customer_id);
}
await admin.from("profiles").delete().eq("id", user.id);
await admin.auth.admin.deleteUser(user.id);`,
  },
  growth: {
    filename: "src/config/site.ts",
    code: `export const siteConfig = {
  brand: { name: "AetherKit", domain: "https://aetherkit.dev" },
  quotas: { guestDailyLimit: 2, freeDailyLimit: 10, proDailyLimit: 100 },
  skus: {
    monthly: { priceCents: 900, creditsGranted: 1000 },
    yearly:  { priceCents: 5900, creditsGranted: 15000 },
    lifetime:{ priceCents: 9900, creditsGranted: 50000 },
  },
};`,
  },
};

export function ArchitectureTabs() {
  const { dict } = useI18n();
  const [active, setActive] = useState<TabId>("ai");

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "ai", label: dict.architecture.tabs.ai },
    { id: "billing", label: dict.architecture.tabs.billing },
    { id: "security", label: dict.architecture.tabs.security },
    { id: "growth", label: dict.architecture.tabs.growth },
  ];

  const panel = dict.architecture.panels[active];
  const snippet = CODE_SNIPPETS[active];

  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="max-w-2xl space-y-3">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          {dict.architecture.heading}
        </h2>
        <p className="text-base leading-relaxed text-[var(--text-secondary)]">
          {dict.architecture.subtitle}
        </p>
      </div>

      <div className="mt-8">
        <div
          role="tablist"
          aria-label="Architecture modules"
          className="inline-flex w-full sm:w-auto overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1"
        >
          {tabs.map((tab) => {
            const selected = tab.id === active;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(tab.id)}
                className={cn(
                  "rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-[background-color,color] duration-150",
                  selected
                    ? "bg-[var(--cta-bg)] text-[var(--cta-text)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-5">
          <h3 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {panel.title}
          </h3>
          <p className="text-base leading-relaxed text-[var(--text-secondary)]">
            {panel.body}
          </p>
          <ul className="space-y-3 pt-1">
            {panel.points.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-base text-[var(--text-primary)]"
              >
                <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:col-span-7">
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 font-mono text-xs text-[var(--text-secondary)]">
            {snippet.filename}
          </div>
          <pre className="overflow-x-auto p-5 font-mono text-sm leading-relaxed text-[var(--text-primary)]">
            <code>{snippet.code}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}

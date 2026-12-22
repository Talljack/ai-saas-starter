"use client";

import { Check, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { siteConfig, type SkuId } from "@/config/site";
import { openAuthModal } from "@/lib/auth/events";
import { useI18n } from "@/lib/i18n/provider";
import { cn, formatUsd } from "@/lib/utils";

export function PricingSection() {
  const router = useRouter();
  const { dict } = useI18n();
  const [interval, setInterval] = useState<"monthly" | "yearly">("yearly");
  const [loadingSku, setLoadingSku] = useState<SkuId | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const proSku = interval === "yearly" ? siteConfig.skus.yearly : siteConfig.skus.monthly;
  const lifetimeSku = siteConfig.skus.lifetime;
  const topupSku = siteConfig.skus.credits_500;

  const handleCheckout = async (skuId: SkuId) => {
    setLoadingSku(skuId);
    setFeedback(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku: skuId }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        if (data.demoMode) {
          setFeedback(dict.pricing.demoCheckoutNotice);
        } else {
          openAuthModal(dict.auth.authRequiredNotice);
        }
        return;
      }

      if (!res.ok) {
        setFeedback(data.error || dict.pricing.checkoutError);
        return;
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch {
      setFeedback(dict.pricing.checkoutError);
    } finally {
      setLoadingSku(null);
    }
  };

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl space-y-3">
          <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {dict.pricing.heading}
          </h2>
          <p className="text-base leading-relaxed text-[var(--text-secondary)]">
            {dict.pricing.subtitle}
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Billing interval"
          className="inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 shrink-0"
        >
          <button
            type="button"
            role="radio"
            aria-checked={interval === "monthly"}
            onClick={() => setInterval("monthly")}
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150",
              interval === "monthly"
                ? "bg-[var(--cta-bg)] text-[var(--cta-text)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            {dict.pricing.billingMonthly}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={interval === "yearly"}
            onClick={() => setInterval("yearly")}
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150",
              interval === "yearly"
                ? "bg-[var(--cta-bg)] text-[var(--cta-text)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            {dict.pricing.billingYearly}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          {feedback}
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Free Tier */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7">
          <div className="space-y-5">
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-[var(--text-primary)]">
                {dict.pricing.plans.free.name}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {dict.pricing.plans.free.description}
              </p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold tracking-tight tabular-nums text-[var(--text-primary)]">
                {dict.pricing.plans.free.price}
              </span>
            </div>
            <ul className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
              {dict.pricing.plans.free.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => router.push("/app")}
            className="mt-8 h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150"
          >
            {dict.pricing.plans.free.cta}
          </button>
        </div>

        {/* Pro Tier (Elevated Recommended with Rotating Border Beam) */}
        <div className="border-beam-wrap shadow-2xl">
          <div className="flex h-full flex-col justify-between rounded-[0.95rem] bg-[var(--bg-surface)] p-7">
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[var(--text-primary)]">
                  {dict.pricing.plans.pro.name}
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {dict.pricing.plans.pro.description}
                </p>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold tracking-tight tabular-nums text-[var(--text-primary)]">
                  {formatUsd(proSku.priceCents)}
                </span>
                <span className="text-sm text-[var(--text-secondary)]">
                  {interval === "yearly" ? dict.pricing.perYear : dict.pricing.perMonth}
                </span>
              </div>
              <ul className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
                {dict.pricing.plans.pro.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              disabled={loadingSku !== null}
              onClick={() => handleCheckout(proSku.id)}
              className="mt-8 h-11 w-full rounded-xl bg-[var(--cta-bg)] text-sm font-semibold text-[var(--cta-text)] hover:bg-[var(--cta-hover)] disabled:opacity-50 transition-colors duration-150"
            >
              {loadingSku === proSku.id ? "..." : dict.pricing.plans.pro.cta}
            </button>
          </div>
        </div>

        {/* Lifetime Tier */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7">
          <div className="space-y-5">
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-[var(--text-primary)]">
                {dict.pricing.plans.lifetime.name}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {dict.pricing.plans.lifetime.description}
              </p>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold tracking-tight tabular-nums text-[var(--text-primary)]">
                {formatUsd(lifetimeSku.priceCents)}
              </span>
              <span className="text-sm text-[var(--text-secondary)]">
                {dict.pricing.oneTime}
              </span>
            </div>
            <ul className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
              {dict.pricing.plans.lifetime.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            disabled={loadingSku !== null}
            onClick={() => handleCheckout(lifetimeSku.id)}
            className="mt-8 h-11 w-full rounded-xl bg-[var(--text-primary)] text-sm font-semibold text-[var(--bg-canvas)] hover:opacity-90 disabled:opacity-50 transition-opacity duration-150"
          >
            {loadingSku === lifetimeSku.id
              ? "..."
              : dict.pricing.plans.lifetime.cta}
          </button>
        </div>
      </div>

      {/* One-time Credit Pack Strip */}
      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            {dict.pricing.topup.title}
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            {dict.pricing.topup.subtitle}
          </p>
        </div>
        <button
          type="button"
          disabled={loadingSku !== null}
          onClick={() => handleCheckout(topupSku.id)}
          className="h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0 transition-colors duration-150"
        >
          {loadingSku === topupSku.id ? "..." : dict.pricing.topup.cta}
        </button>
      </div>

      {/* Feature Comparison Matrix */}
      <div className="mt-10 overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <th className="px-5 py-3.5 font-semibold text-[var(--text-primary)]">
                Capability
              </th>
              <th className="px-4 py-3.5 text-center font-medium">Starter</th>
              <th className="px-4 py-3.5 text-center font-semibold text-[var(--text-primary)]">
                Pro
              </th>
              <th className="px-4 py-3.5 text-center font-medium">Lifetime</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {[
              ["AI Workflow Studio (Markdown + Abort)", "10/day", "100/day", "100/day"],
              ["Optional Agent Search (/search)", "Trial", "Included", "Included"],
              ["Personal API Keys (/api/v1/generate)", "1 key", "Unlimited", "Unlimited"],
              ["Supabase Storage Uploads (RLS)", "50 MB", "5 GB", "10 GB"],
              ["Realtime Credit Sync & Billing Portal", "Included", "Included", "Included"],
              ["Lifetime Downgrade Protection", "—", "—", "Permanent"],
            ].map(([label, free, pro, life]) => (
              <tr key={label}>
                <td className="px-5 py-3 text-[var(--text-primary)]">{label}</td>
                <td className="px-4 py-3 text-center text-[var(--text-secondary)]">{free}</td>
                <td className="px-4 py-3 text-center font-medium text-[var(--text-primary)]">
                  {pro}
                </td>
                <td className="px-4 py-3 text-center text-emerald-600 dark:text-emerald-400 font-medium">
                  {life}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Trust Strip */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          {dict.pricing.trust.guarantee}
        </span>
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          {dict.pricing.trust.stripe}
        </span>
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          {dict.pricing.trust.export}
        </span>
      </div>
    </section>
  );
}

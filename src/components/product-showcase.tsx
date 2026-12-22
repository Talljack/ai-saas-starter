"use client";

import { Activity, BarChart3, CheckCircle2, CreditCard, Database } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

type ScreenTab = "analytics" | "supabase" | "stripe";

const REVENUE_BARS = [24, 38, 45, 52, 64, 58, 76, 84, 92, 88, 106, 128];

export function ProductShowcase() {
  const { locale } = useI18n();
  const isZh = locale === "zh";
  const [tab, setTab] = useState<ScreenTab>("analytics");

  const tabs: Array<{ id: ScreenTab; label: string; icon: React.ElementType }> = [
    {
      id: "analytics",
      label: isZh ? "营收与配额看板" : "Revenue & Credits",
      icon: BarChart3,
    },
    {
      id: "supabase",
      label: isZh ? "Supabase 实时事件" : "Supabase Realtime",
      icon: Database,
    },
    {
      id: "stripe",
      label: isZh ? "Stripe 履约流水" : "Stripe Fulfillment",
      icon: CreditCard,
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {isZh
              ? "每一个后台界面，拉下来就能直接用"
              : "Inspect the built-in dashboards before you clone"}
          </h2>
          <p className="text-base leading-relaxed text-[var(--text-secondary)]">
            {isZh
              ? "从用户控制台、积分账本到 Admin 营收管理后台，拒绝空壳占位图，全链路真实可交互。"
              : "Preview the interactive revenue analytics, Supabase Realtime event log, and Stripe webhook pipeline shipped out of the box."}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Product screens"
          className="inline-flex overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 shrink-0"
        >
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150",
                  active
                    ? "bg-[var(--cta-bg)] text-[var(--cta-text)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Browser-Framed Interactive Stage */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Browser Chrome */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
          </div>
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
            {siteConfig.brand.domain.replace(/^https?:\/\//, "")}
            {tab === "analytics"
              ? "/admin · Sample Preview"
              : tab === "supabase"
                ? "/dashboard · Realtime Preview"
                : "/api/webhooks/stripe · Flow"}
          </div>
          <Link
            href="/dashboard"
            className="text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
          >
            {isZh ? "打开控制台 →" : "Open Dashboard →"}
          </Link>
        </div>

        {/* Screen Content */}
        <div className="p-5 sm:p-8">
          {tab === "analytics" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="grid grid-cols-2 gap-4 lg:col-span-5">
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <p className="text-xs text-[var(--text-secondary)]">
                    {isZh ? "月经常性收入 (MRR)" : "Monthly Recurring"}
                  </p>
                  <p className="mt-2 text-2xl font-extrabold tabular-nums text-emerald-500">
                    $12,480
                  </p>
                  <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
                    +28.4% MoM
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <p className="text-xs text-[var(--text-secondary)]">
                    {isZh ? "活跃 API 密钥" : "Active API Keys"}
                  </p>
                  <p className="mt-2 text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                    342
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    SHA-256 Verified
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <p className="text-xs text-[var(--text-secondary)]">
                    {isZh ? "AI 成功率" : "AI Success Rate"}
                  </p>
                  <p className="mt-2 text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                    99.94%
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {isZh ? "失败自动退积分" : "Auto-refund on error"}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <p className="text-xs text-[var(--text-secondary)]">
                    {isZh ? "终身会员保护" : "Lifetime Guard"}
                  </p>
                  <p className="mt-2 text-2xl font-extrabold tabular-nums text-[var(--accent)]">
                    100%
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    .neq(&apos;plan&apos;, &apos;lifetime&apos;)
                  </p>
                </div>
              </div>

              {/* Interactive Revenue & Credit Velocity Bar Chart */}
              <div className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      {isZh ? "12 周营收与积分消耗趋势" : "12-Week Revenue & Credit Velocity"}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {isZh ? "自动聚合 orders + credit_ledger" : "Aggregated from orders + credit_ledger"}
                    </p>
                  </div>
                  <Activity className="h-4 w-4 text-[var(--text-secondary)]" />
                </div>

                <div className="mt-6 flex h-44 items-end gap-2 sm:gap-3">
                  {REVENUE_BARS.map((val, idx) => (
                    <div key={idx} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                      <div
                        style={{ height: `${Math.round((val / 135) * 140)}px` }}
                        className={cn(
                          "w-full rounded-t-sm transition-opacity duration-150 group-hover:opacity-100",
                          idx === REVENUE_BARS.length - 1
                            ? "bg-emerald-500 opacity-95"
                            : "bg-[var(--text-primary)]/25 dark:bg-white/25 group-hover:bg-[var(--text-primary)]/60"
                        )}
                      />
                      <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                        W{idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "supabase" && (
            <div className="space-y-3 font-mono text-xs sm:text-sm">
              {[
                {
                  event: "AUTH.SIGN_IN",
                  detail: "github_oauth -> handle_new_user() -> +50 signup_bonus credits",
                  time: "12ms",
                  color: "text-emerald-500",
                },
                {
                  event: "RPC.CONSUME_CREDITS",
                  detail: "atomic debit -2 credits (ai_sql_architect) | balance: 48",
                  time: "9ms",
                  color: "text-cyan-500",
                },
                {
                  event: "REALTIME.BROADCAST",
                  detail: "channel('profile-live-sync') -> navbar balance updated without reload",
                  time: "4ms",
                  color: "text-blue-400",
                },
                {
                  event: "STORAGE.UPLOAD",
                  detail: "bucket('uploads')/{user_id}/spec.pdf | RLS folder check passed",
                  time: "31ms",
                  color: "text-indigo-400",
                },
              ].map((row) => (
                <div
                  key={row.event}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={cn("font-bold", row.color)}>{row.event}</span>
                    <span className="text-[var(--text-primary)]">{row.detail}</span>
                  </div>
                  <span className="text-xs text-[var(--text-secondary)] shrink-0">
                    {row.time}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === "stripe" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
              {[
                { step: "1. Checkout", desc: "401 auth + dynamic price_data fallback" },
                { step: "2. Signature", desc: "constructEvent() raw body HMAC check" },
                { step: "3. Idempotency", desc: "Skip if orders.status === 'paid'" },
                { step: "4. Fulfillment", desc: "Upgrade plan + atomic grant_credits()" },
                { step: "5. Lifecycle", desc: "Portal + cancel subs before delete" },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2"
                >
                  <div className="flex items-center gap-1.5 text-emerald-500">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {item.step}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

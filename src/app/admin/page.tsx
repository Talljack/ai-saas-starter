"use client";

import { Gift, ShieldCheck } from "lucide-react";
import React, { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/lib/i18n/provider";
import { formatDateTime, formatUsd } from "@/lib/utils";

interface AdminOverviewData {
  mode: string;
  adminEmail: string;
  stats: {
    totalUsers: number;
    paidUsers: number;
    totalRevenueCents: number;
    totalGenerations: number;
  };
  recentUsers: Array<{
    id: string;
    email: string;
    plan: string;
    creditBalance: number;
    createdAt: string;
  }>;
  recentOrders: Array<{
    id: string;
    sku: string;
    amountCents: number;
    status: string;
    createdAt: string;
  }>;
}

export default function AdminPage() {
  const { locale } = useI18n();
  const isZh = locale === "zh";
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [grantMsg, setGrantMsg] = useState<string | null>(null);

  const loadOverview = async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.status === 403) {
      setError(
        isZh
          ? "无管理员权限：请在 .env.local 中将你的邮箱加入 ADMIN_EMAILS 或将 profiles.role 设为 admin。"
          : "Forbidden: add your email to ADMIN_EMAILS or set profiles.role = 'admin'."
      );
      return;
    }
    if (res.ok) {
      setData(await res.json());
    }
  };

  useEffect(() => {
    void loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGrantCredits = async (userId: string) => {
    setGrantMsg(null);
    const res = await fetch("/api/admin/overview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, amount: 100, reason: "admin_bonus" }),
    });
    if (res.ok) {
      const json = await res.json();
      setGrantMsg(
        isZh
          ? `已赠送 100 积分（新余额：${json.newBalance}）`
          : `Granted 100 credits (new balance: ${json.newBalance})`
      );
      void loadOverview();
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[var(--accent)]" />
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {isZh ? "管理后台 (Admin Console)" : "Admin Console"}
            </h1>
          </div>
          <p className="text-base text-[var(--text-secondary)]">
            {isZh
              ? "查看全站用户、营收订单、AI 调用量，并支持一键发放补偿积分。"
              : "Monitor users, paid orders, AI throughput, and grant bonus credits."}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {grantMsg && (
        <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          {grantMsg}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <p className="text-sm text-[var(--text-secondary)]">
                {isZh ? "总用户数" : "Total users"}
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {data.stats.totalUsers}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <p className="text-sm text-[var(--text-secondary)]">
                {isZh ? "付费用户" : "Paid users"}
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {data.stats.paidUsers}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <p className="text-sm text-[var(--text-secondary)]">
                {isZh ? "累计营收" : "Total revenue"}
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatUsd(data.stats.totalRevenueCents)}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <p className="text-sm text-[var(--text-secondary)]">
                {isZh ? "AI 调用次数" : "AI generations"}
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {data.stats.totalGenerations}
              </p>
            </div>
          </div>

          {/* Active Config & Feature Flags Matrix */}
          <section className="mt-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {isZh ? "当前全局配置项 (src/config/site.ts)" : "Active SaaS Config (src/config/site.ts)"}
              </h2>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                billing: {siteConfig.billing.provider} · theme: {siteConfig.theme.defaultMode} · i18n: {siteConfig.i18n.locales.join("/")}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(siteConfig.features).map(([flag, enabled]) => (
                <span
                  key={flag}
                  className={
                    enabled
                      ? "rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-600 dark:text-emerald-400"
                      : "rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-xs text-[var(--text-secondary)] line-through"
                  }
                >
                  {flag}: {enabled ? "on" : "off"}
                </span>
              ))}
            </div>
          </section>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <div className="border-b border-[var(--border-hairline)] px-5 py-4 font-bold text-[var(--text-primary)]">
                {isZh ? "最近用户" : "Recent users"}
              </div>
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Email</th>
                    <th className="px-4 py-2.5 font-medium">Plan</th>
                    <th className="px-4 py-2.5 text-right font-medium">Credits</th>
                    <th className="px-4 py-2.5 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {data.recentUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 text-[var(--text-primary)]">{u.email}</td>
                      <td className="px-4 py-3 capitalize text-[var(--text-secondary)]">
                        {u.plan}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[var(--text-primary)]">
                        {u.creditBalance}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleGrantCredits(u.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)] hover:opacity-85 whitespace-nowrap"
                        >
                          <Gift className="h-3.5 w-3.5" />
                          <span>+100</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <div className="border-b border-[var(--border-hairline)] px-5 py-4 font-bold text-[var(--text-primary)]">
                {isZh ? "最近订单" : "Recent orders"}
              </div>
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">SKU</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 text-right font-medium">Amount</th>
                    <th className="px-4 py-2.5 text-right font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {data.recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-4 py-3 font-mono text-xs text-[var(--text-primary)]">
                        {o.sku}
                      </td>
                      <td className="px-4 py-3 capitalize text-emerald-600 dark:text-emerald-400">
                        {o.status}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[var(--text-primary)]">
                        {formatUsd(o.amountCents)}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        {formatDateTime(o.createdAt, locale)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

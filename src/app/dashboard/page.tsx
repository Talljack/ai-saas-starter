"use client";

import { Download, ExternalLink, LogOut, Trash2 } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { openAuthModal } from "@/lib/auth/events";
import { useAuth } from "@/lib/auth/provider";
import type { LedgerEntry } from "@/lib/credits/ledger";
import { useI18n } from "@/lib/i18n/provider";
import { formatDateTime } from "@/lib/utils";

export default function DashboardPage() {
  const { dict, locale } = useI18n();
  const { user, supabaseEnabled, signOut } = useAuth();
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [plan, setPlan] = useState<string>("free");
  const [mode, setMode] = useState<string>("demo");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchLedger() {
      try {
        const res = await fetch("/api/credits", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        setLedger(data.ledger ?? []);
        setBalance(data.balance ?? 0);
        setPlan(data.plan ?? "free");
        setMode(data.mode ?? "demo");
      } catch {
        // ignore
      }
    }
    fetchLedger();
    return () => {
      active = false;
    };
  }, [user]);

  const handleOpenPortal = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        openAuthModal(dict.auth.authRequiredNotice);
        return;
      }
      if (!res.ok) {
        setStatusMessage(data.error || "Unable to open Billing Portal.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAccount = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/account/delete", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusMessage(data.error || "Unable to delete account in Demo Mode.");
        setConfirmDelete(false);
        return;
      }
      await signOut();
      window.location.href = "/";
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {dict.dashboard.title}
          </h1>
          <p className="text-base text-[var(--text-secondary)]">
            {dict.dashboard.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user ? (
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
            >
              <LogOut className="h-4 w-4" />
              <span>{dict.auth.signOut}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="inline-flex h-10 items-center rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
            >
              {dict.nav.signIn}
            </button>
          )}
        </div>
      </div>

      {!supabaseEnabled && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          {dict.dashboard.demoBanner}
        </div>
      )}

      {statusMessage && (
        <div className="mb-6 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)]">
          {statusMessage}
        </div>
      )}

      {/* Account Overview Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <p className="text-sm text-[var(--text-secondary)]">
            {dict.dashboard.planCardTitle}
          </p>
          <p className="mt-2 text-2xl font-bold capitalize text-[var(--text-primary)]">
            {user?.plan ?? plan}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <p className="text-sm text-[var(--text-secondary)]">
            {dict.dashboard.creditsCardTitle}
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {balance.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <p className="text-sm text-[var(--text-secondary)]">
            {dict.dashboard.modeCardTitle}
          </p>
          <p className="mt-2 text-2xl font-bold capitalize text-[var(--text-primary)]">
            {mode}
          </p>
        </div>
      </div>

      {/* Billing & Privacy Controls */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={handleOpenPortal}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50 whitespace-nowrap shrink-0 transition-colors duration-150"
        >
          <ExternalLink className="h-4 w-4" />
          <span>{dict.dashboard.manageBilling}</span>
        </button>

        <Link
          href="/pricing"
          className="inline-flex h-10 items-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0 transition-colors duration-150"
        >
          {dict.dashboard.upgradePlan}
        </Link>

        <a
          href="/api/account/export"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0 transition-colors duration-150"
        >
          <Download className="h-4 w-4" />
          <span>{dict.dashboard.exportData}</span>
        </a>

        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 px-4 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-500/10 whitespace-nowrap shrink-0 transition-colors duration-150"
        >
          <Trash2 className="h-4 w-4" />
          <span>{dict.dashboard.deleteAccount}</span>
        </button>
      </div>

      {/* Credit Ledger Table */}
      <section className="mt-10">
        <h2 className="pb-4 text-lg font-bold text-[var(--text-primary)]">
          {dict.dashboard.ledgerTitle}
        </h2>

        <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <th className="px-4 py-3 font-medium">{dict.dashboard.colDate}</th>
                <th className="px-4 py-3 font-medium">{dict.dashboard.colReason}</th>
                <th className="px-4 py-3 text-right font-medium">
                  {dict.dashboard.colDelta}
                </th>
                <th className="px-4 py-3 text-right font-medium">
                  {dict.dashboard.colBalance}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {ledger.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-[var(--text-secondary)]"
                  >
                    {dict.dashboard.ledgerEmpty}
                  </td>
                </tr>
              ) : (
                ledger.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                      {formatDateTime(row.createdAt, locale)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-primary)]">
                      {row.reason}
                    </td>
                    <td
                      className={
                        row.delta >= 0
                          ? "px-4 py-3 text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-400"
                          : "px-4 py-3 text-right font-semibold tabular-nums text-[var(--text-primary)]"
                      }
                    >
                      {row.delta >= 0 ? `+${row.delta}` : row.delta}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[var(--text-primary)]">
                      {row.balanceAfter}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Account Deletion Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <h3
              id="delete-dialog-title"
              className="text-lg font-bold text-[var(--text-primary)]"
            >
              {dict.dashboard.deleteConfirmTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {dict.dashboard.deleteConfirmBody}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="h-10 rounded-xl border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                {dict.dashboard.cancel}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleDeleteAccount}
                className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {dict.dashboard.deleteConfirmAction}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

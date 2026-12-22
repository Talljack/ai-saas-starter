"use client";

import {
  Check,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  LogOut,
  Plus,
  Shield,
  Trash2,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { openAuthModal } from "@/lib/auth/events";
import { useAuth } from "@/lib/auth/provider";
import type { LedgerEntry } from "@/lib/credits/ledger";
import { useI18n } from "@/lib/i18n/provider";
import type { ApiKeySummary } from "@/lib/supabase/api-keys";
import { formatDateTime } from "@/lib/utils";

interface UploadedFileItem {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const checkoutSuccess = searchParams.get("checkout") === "success";
  const checkoutSku = searchParams.get("sku");
  const { dict, locale } = useI18n();
  const { user, supabaseEnabled, signOut } = useAuth();
  const isZh = locale === "zh";
  const isAdmin = !supabaseEnabled || user?.role === "admin";

  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [plan, setPlan] = useState<string>("free");
  const [subStatus, setSubStatus] = useState<string>("inactive");
  const [subId, setSubId] = useState<string | null>(null);
  const [mode, setMode] = useState<string>("demo");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  // Scoped API Keys state
  const [apiKeys, setApiKeys] = useState<ApiKeySummary[]>([]);
  const [newKeyName, setNewKeyName] = useState("");
  const [freshPlaintextKey, setFreshPlaintextKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  // Supabase Storage Uploads state
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      try {
        const [creditsRes, keysRes, filesRes] = await Promise.all([
          fetch("/api/credits", { cache: "no-store" }),
          siteConfig.features.apiKeys
            ? fetch("/api/keys", { cache: "no-store" })
            : Promise.resolve(null),
          siteConfig.features.storageUploads
            ? fetch("/api/storage/upload", { cache: "no-store" })
            : Promise.resolve(null),
        ]);

        if (!active) return;

        if (creditsRes.ok) {
          const data = await creditsRes.json();
          setLedger(data.ledger ?? []);
          setBalance(data.balance ?? 0);
          setPlan(data.plan ?? "free");
          setSubStatus(data.subscription?.status ?? "inactive");
          setSubId(data.subscription?.stripeSubscriptionId ?? null);
          setMode(data.mode ?? "demo");
        }
        if (keysRes && keysRes.ok) {
          const kdata = await keysRes.json();
          setApiKeys(kdata.keys ?? []);
        }
        if (filesRes && filesRes.ok) {
          const fdata = await filesRes.json();
          setFiles(fdata.files ?? []);
        }
      } catch {
        // ignore transient errors
      }
    }
    loadAll();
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

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    setStatusMessage(null);
    const res = await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newKeyName.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatusMessage(data.error || "Failed to create API key.");
      return;
    }
    setApiKeys((prev) => [data.key, ...prev]);
    setFreshPlaintextKey(data.plaintext);
    setNewKeyName("");
  };

  const handleRevokeKey = async (id: string) => {
    const res = await fetch("/api/keys", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setApiKeys((prev) => prev.filter((k) => k.id !== id));
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setUploading(true);
    setStatusMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", selected);
      const res = await fetch("/api/storage/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusMessage(data.error || "Upload failed.");
        return;
      }
      if (data.file) {
        setFiles((prev) => [data.file, ...prev]);
      }
    } finally {
      setUploading(false);
      e.target.value = "";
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
          {siteConfig.features.adminConsole && isAdmin && (
            <Link
              href="/admin"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
            >
              <Shield className="h-4 w-4 text-[var(--accent)]" />
              <span>{isZh ? "管理后台" : "Admin"}</span>
            </Link>
          )}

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
              className="inline-flex h-10 items-center rounded-xl bg-[var(--cta-bg)] px-4 text-sm font-semibold text-[var(--cta-text)] hover:bg-[var(--cta-hover)] whitespace-nowrap shrink-0"
            >
              {dict.nav.signIn}
            </button>
          )}
        </div>
      </div>

      {checkoutSuccess && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          <span>
            {isZh
              ? `支付成功${checkoutSku ? ` (${checkoutSku})` : ""}！积分与权益已自动入账。`
              : `Payment confirmed${checkoutSku ? ` (${checkoutSku})` : ""}. Your plan and credits are now active.`}
          </span>
          <Link
            href="/app"
            className="font-semibold underline whitespace-nowrap"
          >
            {isZh ? "立即开始使用 →" : "Open AI Studio →"}
          </Link>
        </div>
      )}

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
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-[var(--text-secondary)]">
              {dict.dashboard.planCardTitle}
            </p>
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] capitalize text-emerald-600 dark:text-emerald-400">
              {subStatus}
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold capitalize text-[var(--text-primary)]">
            {user?.plan ?? plan}
          </p>
          {subId && (
            <p className="mt-1 font-mono text-xs text-[var(--text-secondary)] truncate">
              {subId}
            </p>
          )}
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
        {siteConfig.billing.enabled && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={handleOpenPortal}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--cta-bg)] px-4 text-sm font-semibold text-[var(--cta-text)] hover:bg-[var(--cta-hover)] disabled:opacity-50 whitespace-nowrap shrink-0 transition-colors duration-150"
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
          </>
        )}

        <a
          href="/api/account/export"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0 transition-colors duration-150"
        >
          <Download className="h-4 w-4" />
          <span>{dict.dashboard.exportData}</span>
        </a>

        {user && (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 px-4 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-500/10 whitespace-nowrap shrink-0 transition-colors duration-150"
          >
            <Trash2 className="h-4 w-4" />
            <span>{dict.dashboard.deleteAccount}</span>
          </button>
        )}
      </div>

      {/* Supabase API Keys + Storage Uploads Grid */}
      {(siteConfig.features.apiKeys || siteConfig.features.storageUploads) && (
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Scoped API Keys */}
          {siteConfig.features.apiKeys && (
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <KeyRound className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-lg font-bold">
              {isZh ? "个人 API 密钥 (/api/v1/generate)" : "Personal API Keys (/api/v1/generate)"}
            </h2>
          </div>

          <form onSubmit={handleCreateKey} className="mt-4 flex gap-2">
            <input
              type="text"
              required
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder={isZh ? "密钥备注（如 Production CLI）" : "Key label (e.g. Production CLI)"}
              className="h-10 flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--cta-bg)] px-3.5 text-sm font-semibold text-[var(--cta-text)] hover:bg-[var(--cta-hover)] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>{isZh ? "生成" : "Create"}</span>
            </button>
          </form>

          {freshPlaintextKey && (
            <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs">
              <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                {isZh ? "仅展示一次，请立即复制保存：" : "Shown once. Copy and store securely:"}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <code className="overflow-x-auto font-mono text-[var(--text-primary)]">
                  {freshPlaintextKey}
                </code>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(freshPlaintextKey);
                    setCopiedKey(true);
                    setTimeout(() => setCopiedKey(false), 1600);
                  }}
                  aria-label="Copy API key"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-[var(--bg-subtle)]"
                >
                  {copiedKey ? (
                    <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="mt-4 divide-y divide-[var(--border-hairline)]">
            {apiKeys.length === 0 ? (
              <p className="py-4 text-sm text-[var(--text-secondary)]">
                {isZh ? "暂无已签发的 API 密钥。" : "No active API keys yet."}
              </p>
            ) : (
              apiKeys.map((k) => (
                <div
                  key={k.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--text-primary)] truncate">
                      {k.name}
                    </p>
                    <p className="font-mono text-xs text-[var(--text-secondary)]">
                      {k.keyPrefix}••••
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRevokeKey(k.id)}
                    aria-label="Revoke key"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

          )}

          {/* Supabase Storage File Vault */}
          {siteConfig.features.storageUploads && (
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              <Upload className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="text-lg font-bold">
                {isZh ? "Supabase Storage 文件库" : "Supabase Storage Uploads"}
              </h2>
            </div>

            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "..." : isZh ? "上传文件" : "Upload"}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.md"
                onChange={handleUploadFile}
                className="sr-only"
              />
            </label>
          </div>

          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {isZh
              ? "自动按用户目录隔离写入 uploads 存储桶（支持 PNG/JPG/WebP/PDF/TXT/MD，单文件 ≤ 5MB）。"
              : "Owner-isolated folder uploads to Supabase Storage bucket 'uploads' (max 5 MB)."}
          </p>

          <div className="mt-4 divide-y divide-[var(--border-hairline)]">
            {files.length === 0 ? (
              <p className="py-4 text-sm text-[var(--text-secondary)]">
                {isZh ? "暂未上传文件。" : "No files uploaded yet."}
              </p>
            ) : (
              files.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--text-primary)] truncate">
                      {f.fileName}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {Math.max(1, Math.round(f.sizeBytes / 1024))} KB ·{" "}
                      {formatDateTime(f.createdAt, locale)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
            </section>
          )}
        </div>
      )}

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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs"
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

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <DashboardContent />
    </Suspense>
  );
}

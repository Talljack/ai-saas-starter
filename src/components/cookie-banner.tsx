"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/lib/i18n/provider";

export const COOKIE_CONSENT_KEY = "aetherkit_cookie_consent";
export const COOKIE_CONSENT_EVENT = "aetherkit:cookie-consent";

export default function CookieBanner() {
  const { locale } = useI18n();
  const isZh = locale === "zh";
  const [visible, setVisible] = useState(false);

  const hasOptionalAnalytics = Boolean(
    siteConfig.monitoring.plausibleDomain?.trim() ||
      siteConfig.monitoring.gaMeasurementId?.trim()
  );

  useEffect(() => {
    // Auto-hide when disabled or when no optional tracking scripts are configured
    if (!siteConfig.features.cookieConsent || !hasOptionalAnalytics) return;
    try {
      const saved = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      // ignore
    }
  }, [hasOptionalAnalytics]);

  if (!visible) return null;

  const choose = (choice: "accepted" | "essential") => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, choice);
      window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: choice }));
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-20 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-auto z-30 max-w-sm rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-2xl"
    >
      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
        {isZh
          ? "我们使用必要的 Cookie 维持登录，并在你同意后启用匿名访问统计。"
          : "We use essential cookies for auth and enable anonymous analytics only with your consent."}{" "}
        <Link href="/privacy" className="underline text-[var(--text-primary)]">
          {isZh ? "隐私政策" : "Privacy"}
        </Link>
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="h-8 rounded-lg bg-[var(--cta-bg)] px-3 text-xs font-semibold text-[var(--cta-text)] hover:bg-[var(--cta-hover)]"
        >
          {isZh ? "全部接受" : "Accept"}
        </button>
        <button
          type="button"
          onClick={() => choose("essential")}
          className="h-8 rounded-lg border border-[var(--border-strong)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
        >
          {isZh ? "仅必要项" : "Essential only"}
        </button>
      </div>
    </div>
  );
}

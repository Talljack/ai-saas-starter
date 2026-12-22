"use client";

import { ArrowRight, Check, Copy } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { ArchitectureTabs } from "@/components/architecture-tabs";
import { FaqSection } from "@/components/faq-section";
import { LiveWorkbench } from "@/components/live-workbench";
import { NewsletterSection } from "@/components/newsletter-section";
import { PricingSection } from "@/components/pricing-section";
import { useI18n } from "@/lib/i18n/provider";

const BOOTSTRAP_CMD =
  "pnpm bootstrap -- --name AcmeAI --domain https://acmeai.dev --email support@acmeai.dev";

export function HomeClient() {
  const { dict } = useI18n();
  const [copiedCli, setCopiedCli] = useState(false);

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(BOOTSTRAP_CMD);
      setCopiedCli(true);
      setTimeout(() => setCopiedCli(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div>
      {/* Hero: Centered Monumental Headline + Wide Interactive AI Workbench */}
      <section className="hero-backdrop pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-[clamp(2.35rem,5.4vw,4.5rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[var(--text-primary)]">
              {dict.hero.headline}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {dict.hero.subtitle}
            </p>
            <div className="mt-8 flex justify-center">
              <Link
                href="/app"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 text-base font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors duration-150"
              >
                <span>{dict.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-12 sm:mt-14">
            <LiveWorkbench compact />
          </div>
        </div>
      </section>

      {/* Interactive Architecture Stage */}
      <div className="border-t border-[var(--border-hairline)]">
        <ArchitectureTabs />
      </div>

      {/* 3-Step Activation Workflow */}
      <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {dict.workflow.heading}
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="space-y-2 border-t border-[var(--border-strong)] pt-5">
              <h3 className="text-lg font-bold text-[var(--text-primary)]">
                {dict.workflow.step1Title}
              </h3>
              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                {dict.workflow.step1Body}
              </p>
            </div>
            <div className="space-y-2 border-t border-[var(--border-strong)] pt-5">
              <h3 className="text-lg font-bold text-[var(--text-primary)]">
                {dict.workflow.step2Title}
              </h3>
              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                {dict.workflow.step2Body}
              </p>
            </div>
            <div className="space-y-2 border-t border-[var(--border-strong)] pt-5">
              <h3 className="text-lg font-bold text-[var(--text-primary)]">
                {dict.workflow.step3Title}
              </h3>
              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                {dict.workflow.step3Body}
              </p>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3">
            <code className="overflow-x-auto font-mono text-sm text-[var(--text-primary)] whitespace-nowrap">
              {BOOTSTRAP_CMD}
            </code>
            <button
              type="button"
              onClick={handleCopyCli}
              aria-label={dict.workflow.copyCli}
              title={dict.workflow.copyCli}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors duration-150"
            >
              {copiedCli ? (
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <PricingSection />

      {/* FAQ */}
      <div className="border-t border-[var(--border-hairline)]">
        <FaqSection />
      </div>

      {/* Owned Audience Capture */}
      <NewsletterSection />
    </div>
  );
}

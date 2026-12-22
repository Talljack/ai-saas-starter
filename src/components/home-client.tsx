"use client";

import { ArrowRight, Check, Copy, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { AgentSearchPanel } from "@/components/agent-search-panel";
import { AnimatedBeamPipeline } from "@/components/animated-beam-pipeline";
import { BentoShowcase } from "@/components/bento-showcase";
import { FaqSection } from "@/components/faq-section";
import { LiveWorkbench } from "@/components/live-workbench";
import { NewsletterSection } from "@/components/newsletter-section";
import { PricingSection } from "@/components/pricing-section";
import { ProductShowcase } from "@/components/product-showcase";
import { RoiCalculator } from "@/components/roi-calculator";
import { StackMarquee } from "@/components/stack-marquee";
import { TestimonialsMarquee } from "@/components/testimonials-marquee";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

const BOOTSTRAP_CMD =
  "pnpm bootstrap -- --name AcmeAI --domain https://acmeai.dev --email support@acmeai.dev";

export function HomeClient() {
  const { dict, locale } = useI18n();
  const isZh = locale === "zh";
  const [heroMode, setHeroMode] = useState<"studio" | "search">("studio");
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
      {/* Atmospheric Monochrome Obsidian Hero + Mode-Switchable Workbench (AI Studio | Agent Search) */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden opacity-15 dark:opacity-50"
          style={{
            maskImage:
              "radial-gradient(ellipse 72% 68% at 50% 24%, #000 18%, transparent 78%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 72% 68% at 50% 24%, #000 18%, transparent 78%)",
          }}
        >
          <img
            src="/images/hero-prism.jpg"
            alt=""
            className="h-full w-full object-cover object-center scale-105"
          />
        </div>

        <div
          aria-hidden="true"
          className="hero-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="chrome-spotlight pointer-events-none absolute inset-x-0 top-0 h-[520px]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-[clamp(2.45rem,5.6vw,4.75rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)]">
              {isZh ? (
                <>
                  第一天上线，支付、积分与{" "}
                  <span className="headline-gradient">流式 AI</span> 就已就绪。
                </>
              ) : (
                <>
                  Ship your AI SaaS with{" "}
                  <span className="headline-gradient">
                    billing, credits, and streaming
                  </span>{" "}
                  ready on day one.
                </>
              )}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {dict.hero.subtitle}
            </p>
            <div className="mt-8 flex justify-center">
              <Link
                href="/app"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-6 text-base font-semibold text-[var(--cta-text)] hover:bg-[var(--cta-hover)] transition-colors duration-150"
              >
                <span>{dict.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Optional Mode Switcher: AI Workflow Studio | Agent Search */}
          {siteConfig.features.agentSearch && (
            <div className="mt-10 flex justify-center">
              <div
                role="tablist"
                aria-label="Hero interactive mode"
                className="inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={heroMode === "studio"}
                  onClick={() => setHeroMode("studio")}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150",
                    heroMode === "studio"
                      ? "bg-[var(--cta-bg)] text-[var(--cta-text)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{isZh ? "AI 工作流工作台" : "AI Workflow Studio"}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={heroMode === "search"}
                  onClick={() => setHeroMode("search")}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150",
                    heroMode === "search"
                      ? "bg-[var(--cta-bg)] text-[var(--cta-text)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <Search className="h-4 w-4" />
                  <span>{isZh ? "Agent 联网搜索（可选）" : "Agent Search (Optional)"}</span>
                </button>
              </div>
            </div>
          )}

          <div className="mt-5 border-beam-wrap workbench-glow">
            {heroMode === "search" && siteConfig.features.agentSearch ? (
              <AgentSearchPanel />
            ) : (
              <LiveWorkbench compact />
            )}
          </div>
        </div>
      </section>

      {/* Infinite Tech Stack Marquee */}
      <StackMarquee />

      {/* Magic UI Animated Beam Orchestration Pipeline */}
      <AnimatedBeamPipeline />

      {/* Interactive Browser-Framed Product Screen Showcase */}
      <div className="border-t border-[var(--border-hairline)]">
        <ProductShowcase />
      </div>

      {/* Interactive Spotlight Bento Grid */}
      <div className="border-t border-[var(--border-hairline)]">
        <BentoShowcase />
      </div>

      {/* Interactive Revenue & Token Margin Calculator */}
      {siteConfig.features.roiCalculator && (
        <div className="border-t border-[var(--border-hairline)]">
          <RoiCalculator />
        </div>
      )}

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

      {/* Pricing (with Rotating Border Beam + Comparison Matrix) */}
      {siteConfig.billing.enabled && <PricingSection />}

      {/* 2-Row Opposite-Direction Founder Testimonials Marquee */}
      {siteConfig.features.testimonials && (
        <div className="border-t border-[var(--border-hairline)]">
          <TestimonialsMarquee />
        </div>
      )}

      {/* FAQ */}
      <div className="border-t border-[var(--border-hairline)]">
        <FaqSection />
      </div>

      {/* Owned Audience Capture */}
      {siteConfig.features.newsletter && <NewsletterSection />}
    </div>
  );
}

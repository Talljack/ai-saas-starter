"use client";

import { ArrowRight, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { AgentSearchPanel } from "@/components/agent-search-panel";
import { AnimatedBeamPipeline } from "@/components/animated-beam-pipeline";
import { BentoShowcase } from "@/components/bento-showcase";
import { FaqSection } from "@/components/faq-section";
import { LiveWorkbench } from "@/components/live-workbench";
import { NewsletterSection } from "@/components/newsletter-section";
import { PricingSection } from "@/components/pricing-section";
import { StackMarquee } from "@/components/stack-marquee";
import { TestimonialsMarquee } from "@/components/testimonials-marquee";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

export function HomeClient() {
  const { dict, locale } = useI18n();
  const isZh = locale === "zh";
  const [heroMode, setHeroMode] = useState<"studio" | "search">("studio");

  return (
    <div>
      {/* 1. Atmospheric Monochrome Hero + Mode-Switchable Workbench */}
      <section className="relative overflow-hidden pt-10 pb-14 sm:pt-16 sm:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden opacity-15 dark:opacity-50"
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
          className="chrome-spotlight pointer-events-none absolute inset-x-0 top-0 h-[480px]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-[clamp(2.35rem,5.4vw,4.5rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[var(--text-primary)]">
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
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {dict.hero.subtitle}
            </p>
            <div className="mt-7 flex justify-center">
              <Link
                href="/app"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-6 text-sm font-semibold text-[var(--cta-text)] hover:bg-[var(--cta-hover)] transition-colors duration-150"
              >
                <span>{dict.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {siteConfig.features.agentSearch && (
            <div className="mt-8 flex justify-center">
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
                    "inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150",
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
                    "inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150",
                    heroMode === "search"
                      ? "bg-[var(--cta-bg)] text-[var(--cta-text)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <Search className="h-4 w-4" />
                  <span>{isZh ? "Agent 联网搜索" : "Agent Search"}</span>
                </button>
              </div>
            </div>
          )}

          <div className="mt-4 border-beam-wrap workbench-glow">
            {heroMode === "search" && siteConfig.features.agentSearch ? (
              <AgentSearchPanel />
            ) : (
              <LiveWorkbench compact />
            )}
          </div>
        </div>
      </section>

      {/* 2. Tech Stack Marquee */}
      <StackMarquee />

      {/* 3. Kinetic Architecture Beam Pipeline */}
      <AnimatedBeamPipeline />

      {/* 4. Interactive Spotlight Bento Grid */}
      <div className="border-t border-[var(--border-hairline)]">
        <BentoShowcase />
      </div>

      {/* 5. Pricing Cards (full comparison matrix & ROI calculator live on /pricing) */}
      {siteConfig.billing.enabled && (
        <div className="border-t border-[var(--border-hairline)]">
          <PricingSection />
        </div>
      )}

      {/* 6. 2-Row Opposite-Direction Founder Testimonials Marquee */}
      {siteConfig.features.testimonials && (
        <div className="border-t border-[var(--border-hairline)]">
          <TestimonialsMarquee />
        </div>
      )}

      {/* Compact FAQ + Newsletter */}
      <div className="border-t border-[var(--border-hairline)]">
        <FaqSection />
      </div>
      {siteConfig.features.newsletter && <NewsletterSection />}
    </div>
  );
}

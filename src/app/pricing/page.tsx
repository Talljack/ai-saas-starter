import type { Metadata } from "next";
import React from "react";
import { FaqSection } from "@/components/faq-section";
import { PricingSection } from "@/components/pricing-section";

export const metadata: Metadata = {
  title: "Pricing",
};

export default function PricingPage() {
  return (
    <div>
      <PricingSection />
      <div className="border-t border-[var(--border-hairline)]">
        <FaqSection />
      </div>
    </div>
  );
}

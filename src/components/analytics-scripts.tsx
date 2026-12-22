import Script from "next/script";
import React from "react";
import { siteConfig } from "@/config/site";

/**
 * Config-driven analytics loader. Renders zero scripts when env vars are unset.
 */
export function AnalyticsScripts() {
  const plausible = siteConfig.monitoring.plausibleDomain?.trim();
  const gaId = siteConfig.monitoring.gaMeasurementId?.trim();

  if (!plausible && !gaId) return null;

  return (
    <>
      {plausible && (
        <Script
          defer
          data-domain={plausible}
          src="https://plausible.io/js/script.js"
          strategy="afterInteractive"
        />
      )}
      {gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
          </Script>
        </>
      )}
    </>
  );
}

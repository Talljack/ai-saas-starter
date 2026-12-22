"use client";

import Script from "next/script";
import React, { useEffect, useState } from "react";
import { COOKIE_CONSENT_EVENT, COOKIE_CONSENT_KEY } from "@/components/cookie-banner";
import { siteConfig } from "@/config/site";

/**
 * Consent-gated, config-driven analytics loader.
 * Renders zero scripts unless env vars are configured AND consent is granted (or cookieConsent is disabled).
 */
export function AnalyticsScripts() {
  const plausible = siteConfig.monitoring.plausibleDomain?.trim();
  const gaId = siteConfig.monitoring.gaMeasurementId?.trim();
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    if (!plausible && !gaId) return;
    if (!siteConfig.features.cookieConsent) {
      setConsented(true);
      return;
    }

    const sync = () => {
      try {
        setConsented(localStorage.getItem(COOKIE_CONSENT_KEY) === "accepted");
      } catch {
        setConsented(false);
      }
    };

    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, [plausible, gaId]);

  if ((!plausible && !gaId) || !consented) return null;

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

"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_STORAGE_KEY,
  isConsentChoice,
} from "@/lib/consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const configuredId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID?.trim();
const candidateId = configuredId ?? "G-F68S6KL9HY";
const gaId =
  candidateId && /^G-[A-Z0-9]+$/i.test(candidateId) ? candidateId : null;

function isPublicPage(pathname: string) {
  return (
    pathname === "/" ||
    pathname.startsWith("/features/") ||
    ["/privacy", "/terms", "/impressum"].includes(pathname)
  );
}

export default function GoogleAnalytics() {
  const pathname = usePathname();
  const [consented, setConsented] = useState(false);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const publicPage = isPublicPage(pathname);

  useEffect(() => {
    let active = true;
    const readChoice = () => {
      if (!active) return;
      try {
        setConsented(
          window.localStorage.getItem(CONSENT_STORAGE_KEY) === "all",
        );
      } catch (error) {
        console.warn("Could not read the analytics consent choice.", error);
        setConsented(false);
      }
    };
    const onChoice = (event: Event) => {
      if (event instanceof CustomEvent && isConsentChoice(event.detail)) {
        setConsented(event.detail === "all");
      }
    };

    queueMicrotask(readChoice);
    window.addEventListener(CONSENT_CHANGE_EVENT, onChoice);
    return () => {
      active = false;
      window.removeEventListener(CONSENT_CHANGE_EVENT, onChoice);
    };
  }, []);

  useEffect(() => {
    if (!gaId) return;
    const enabled = consented && publicPage;
    window.gtag?.("consent", "update", {
      analytics_storage: enabled ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  }, [consented, publicPage]);

  useEffect(() => {
    if (!gaId || !consented || !ready || !publicPage || !window.gtag) return;
    window.gtag("event", "page_view", {
      page_path: pathname,
      page_title: document.title,
      page_location: `${window.location.origin}${pathname}`,
    });
  }, [consented, pathname, publicPage, ready]);

  useEffect(() => {
    if (candidateId && !gaId) {
      console.error(
        "NEXT_PUBLIC_GOOGLE_ANALYTICS_ID must be a valid G- measurement ID.",
      );
    }
  }, []);

  if (!gaId || (!loaded && (!consented || !publicPage))) return null;

  return (
    <Script
      id="google-analytics"
      strategy="afterInteractive"
      onReady={() => {
        setLoaded(true);
        setReady(true);
      }}
    >
      {`
        window.dataLayer = window.dataLayer || [];
        function gtag(){window.dataLayer.push(arguments);}
        window.gtag = gtag;
        gtag('consent', 'default', {
          analytics_storage: 'granted',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied'
        });
        gtag('js', new Date());
        gtag('config', '${gaId}', {
          send_page_view: false,
          anonymize_ip: true,
          allow_google_signals: false,
          allow_ad_personalization_signals: false
        });
        var analyticsScript = document.createElement('script');
        analyticsScript.async = true;
        analyticsScript.src = 'https://www.googletagmanager.com/gtag/js?id=${gaId}';
        document.head.appendChild(analyticsScript);
      `}
    </Script>
  );
}

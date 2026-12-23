"use client";

import { useEffect } from "react";
import siteConfig from "@/lib/site-config.json";

type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};
type Clarity = ((...args: unknown[]) => void) & { q?: IArguments[] };
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: Clarity;
};

export default function ProductionAnalytics() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = (siteConfig as { analyticsTags?: AnalyticsTags }).analyticsTags;
    if (!tags) return;
    const w: AnalyticsWindow = window;

    function append(src: string, attributes: Record<string, string> = {}, bootstrap?: () => void) {
      const url = new URL(src).href;
      if (Array.from(document.scripts).some((script) => script.src === url &&
        Object.entries(attributes).every(([key, value]) => script.getAttribute(key) === value))) return;
      bootstrap?.();
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      for (const [key, value] of Object.entries(attributes)) script.setAttribute(key, value);
      document.head.appendChild(script);
    }

    const { ga4, clarity, gtm, cloudflare, plausible } = tags;
    if (ga4) append(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`, {}, () => {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer!.push(arguments); };
      w.gtag("js", new Date());
      w.gtag("config", ga4);
    });
    if (clarity) append(`https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`, {}, () => {
      w.clarity = w.clarity || function () { (w.clarity!.q = w.clarity!.q || []).push(arguments); };
    });
    if (gtm) append(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`, {}, () => {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    });
    if (cloudflare) append("https://static.cloudflareinsights.com/beacon.min.js", {
      "data-cf-beacon": JSON.stringify({ token: cloudflare }),
    });
    if (plausible?.src && plausible.domain) {
      try {
        if (new URL(plausible.src).protocol === "https:") append(plausible.src, { "data-domain": plausible.domain });
      } catch { /* Ignore malformed configuration. */ }
    }
  }, []);
  return null;
}

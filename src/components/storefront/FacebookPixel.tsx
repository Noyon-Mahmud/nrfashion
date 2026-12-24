"use client";

import React, { useEffect } from "react";
import Script from "next/script";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

export function trackFbEvent(
  eventName: "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase",
  params?: Record<string, unknown>
) {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    try {
      window.fbq("track", eventName, params || {});
    } catch {}
  }
}

export function FacebookPixel({ pixelId }: { pixelId?: string }) {
  const cleanId = (pixelId || "").replace(/\D/g, "");

  useEffect(() => {
    if (cleanId && typeof window !== "undefined" && typeof window.fbq === "function") {
      window.fbq("init", cleanId);
      window.fbq("track", "PageView");
    }
  }, [cleanId]);

  if (!cleanId) return null;

  return (
    <>
      <Script id="facebook-pixel-init" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${cleanId}');
          fbq('track', 'PageView');
        `}
      </Script>
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${cleanId}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}

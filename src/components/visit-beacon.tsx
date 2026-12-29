"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Tells the site about each page view so it can appear in the ten-day visitor log. Sets no cookies. */
export function VisitBeacon() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/login")) return;
    const body = JSON.stringify({ path: pathname, referrer: document.referrer });
    fetch("/api/visit", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
  }, [pathname]);
  return null;
}

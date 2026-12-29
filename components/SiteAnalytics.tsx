"use client";

import { Analytics } from "@vercel/analytics/next";

const PRIVATE = /^\/(life|admin)(\/|$)/;

export function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) =>
        PRIVATE.test(new URL(event.url).pathname) ? null : event
      }
    />
  );
}

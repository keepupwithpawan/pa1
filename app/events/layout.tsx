import type { Metadata, Viewport } from "next";
import { MotionRoot } from "@/components/events/shared/motion";
import { SmoothScroll } from "@/components/events/shared/smooth-scroll";
import { site } from "@/data/events/site";
import "./events.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  authors: [{ name: site.owner, url: site.portfolio }],
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

/** Everything under /events. Its styles are scoped to .theme so the portfolio never sees them. */
export default function EventsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <noscript><style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style></noscript>
      <a href="#main" className="skip">Skip to content</a>
      <SmoothScroll />
      <MotionRoot>{children}</MotionRoot>
    </>
  );
}

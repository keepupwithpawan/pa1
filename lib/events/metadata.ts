import type { Metadata } from "next";
import type { Meta } from "@/data/events/types";

/** Share images come from the opengraph-image.jpg file beside each page. */
export function pageMeta(meta: Meta, path: string): Metadata {
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: { canonical: path },
    openGraph: { title: meta.title, description: meta.description, url: path, type: "website", locale: "en_IN" },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description },
  };
}

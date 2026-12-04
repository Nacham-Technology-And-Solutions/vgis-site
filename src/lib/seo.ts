import type { Metadata } from "next";
import { SITE_URL, company } from "@/content/site";

/**
 * Next.js replaces (does not merge) nested metadata objects, so every page that sets
 * openGraph/twitter must spread these defaults or it loses the share image, site name and card.
 */
export const ogDefaults = {
  siteName: "VGIS®",
  locale: "en_NG",
  images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "VGIS®: Bridging the gap between imagination and reality" }],
};
export const twitterDefaults = {
  card: "summary_large_image" as const,
  site: "@3dvgis",
  creator: "@3dvgis",
  images: ["/opengraph-image"],
};

type PageMeta = {
  title: string;
  description: string;
  path: string;
  /** Use the page title verbatim (no " | VGIS" suffix). */
  absoluteTitle?: boolean;
  ogType?: "website" | "article";
  /** Page-specific share image (e.g. a project's own render). Falls back to the generated brand card. */
  image?: { url: string; width: number; height: number; alt: string };
};

/** Google shows roughly 155–160 characters; anything longer is cut mid-sentence. */
export const META_DESCRIPTION_MAX = 160;

/**
 * Joins sentences into a meta description without ever cutting one in half: parts are added
 * in order while the total stays within the limit. If even the first part is too long it is
 * shortened at a word boundary and ends with an ellipsis.
 */
export function fitDescription(parts: (string | undefined | false)[], max = META_DESCRIPTION_MAX): string {
  const clean = parts.filter((p): p is string => !!p).map((p) => p.trim().replace(/\s+/g, " "));
  let out = "";
  for (const p of clean) {
    const next = out ? `${out} ${p}` : p;
    // A later part that does not fit whole may still fit as its first clause ("A living room with sofas.").
    const clause = p.split(/,\s/)[0].replace(/[.!?]?$/, ".");
    if (next.length <= max) out = next;
    else if (!out) out = p.slice(0, max - 1).replace(/[\s,;:.–-]+\S*$/, "") + "…";
    else if (clause !== p && clause.length >= 25 && `${out} ${clause}`.length <= max) out = `${out} ${clause}`;
  }
  return out;
}

/** Builds consistent per-page metadata: canonical, Open Graph and Twitter. */
export function pageMetadata({ title, description, path, absoluteTitle, ogType = "website", image }: PageMeta): Metadata {
  if (description.length > META_DESCRIPTION_MAX)
    throw new Error(`Meta description for ${path} is ${description.length} characters (max ${META_DESCRIPTION_MAX}): "${description}"`);
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  const fullTitle = absoluteTitle ? title : `${title} | ${company.shortName}®`;
  const images = image ? [image] : ogDefaults.images;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { ...ogDefaults, images, title: fullTitle, description, url, type: ogType },
    twitter: { ...twitterDefaults, images: images.map((i) => i.url), title: fullTitle, description },
  };
}

export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

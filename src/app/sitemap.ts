import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";
import { services, serviceHref } from "@/content/services";
import { projects } from "@/content/projects";
import { insights } from "@/content/insights";
import { lastModified } from "@/content/lastmod.generated";

/**
 * Each page's real last-edit date, generated from git by `npm run lastmod` (scripts/lastmod.mjs).
 * The fallback only applies to a page added since the dates were last generated.
 */
const FALLBACK = "2026-11-13";
const modified = (path: string) => new Date(lastModified[path || "/"] ?? FALLBACK);

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({
    url: `${SITE_URL}${path}`,
    lastModified: modified(path),
    changeFrequency,
    priority,
  });
  return [
    page("", 1, "weekly"),
    page("/services", 0.9),
    ...services.map((s) => page(serviceHref(s), s.discipline === "3d" ? 0.9 : 0.8)),
    page("/work", 0.8, "weekly"),
    ...projects.map((p) => page(`/work/${p.slug}`, 0.6)),
    page("/process", 0.6),
    page("/insights", 0.7, "weekly"),
    ...insights.map((p) => {
      const edited = modified(`/insights/${p.slug}`);
      const published = new Date(p.date);
      return { ...page(`/insights/${p.slug}`, 0.6), lastModified: edited > published ? edited : published };
    }),
    page("/about", 0.7),
    page("/faq", 0.7),
    page("/contact", 0.8, "yearly"),
    page("/privacy", 0.2, "yearly"),
    // /offers/* are ad landing pages: noindex and deliberately not listed.
  ];
}

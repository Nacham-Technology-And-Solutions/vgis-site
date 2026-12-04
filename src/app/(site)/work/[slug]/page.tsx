import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProject, projects, type Project } from "@/content/projects";
import { JsonLd } from "@/components/JsonLd";
import { ProjectStudyView } from "@/components/CaseStudy";
import { getCaseStudy } from "@/content/case-studies";
import { graph, projectSchema, projectVideoSchemas, webPageSchema } from "@/lib/schema";
import { absoluteUrl, fitDescription, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/** Lower-cases the first letter unless the first word is an acronym or proper noun such as "3D" or "VGIS". */
const lcFirst = (s: string) => (/^[A-Z](?:[a-z]|\s)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const firstSentence = (s: string) => s.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? s;

/** Whole-sentence meta description, never cut mid-word (Cedarwood used to end "A VGIS 3d visu"). */
function projectDescription(p: Project): string {
  const cs = getCaseStudy(p.slug);
  if (cs) return fitDescription([cs.headline, firstSentence(cs.brief), `A case study by VGIS®, Abuja.`]);
  const where = [p.location, p.year].filter(Boolean).join(", ");
  const name = `${p.name}${where ? ` (${where})` : ""}`;
  const client = p.client && p.client.name !== p.name ? `For ${p.client.name}.` : undefined;
  const lead = p.images[0]?.alt;
  // Manifest projects only have a scope line ("Concept and 3D visualisation."): name it, credit VGIS, then
  // describe the lead render so the description says what the page actually shows.
  if (p.summary === p.scope)
    return fitDescription([`${name}: ${lcFirst(p.scope.replace(/\.$/, ""))} by VGIS®, Abuja.`, client, lead]);
  const named = `${name}: ${lcFirst(p.summary)}`;
  return fitDescription([named.length <= 160 ? named : p.summary, client, `${p.category} by VGIS®, Abuja.`]);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return pageMetadata({
    title: `${p.name}${p.year ? ` (${p.year})` : ""}: ${getCaseStudy(p.slug) ? "case study" : p.category}`,
    description: projectDescription(p),
    path: `/work/${p.slug}`,
    // Every project has its own 1200×630 share card: its lead render (or brand logo) with its name (src/app/share/work).
    image: { url: absoluteUrl(`/share/work/${p.slug}`), width: 1200, height: 630, alt: `${p.name}: ${p.category.toLowerCase()} by VGIS®` },
  });
}

export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const path = `/work/${p.slug}`;
  const cs = getCaseStudy(p.slug);
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema({ path, name: `${p.name}: case study`, description: cs?.headline ?? projectDescription(p) }),
          projectSchema(p),
          ...projectVideoSchemas(p),
        )}
      />
      <ProjectStudyView p={p} />
    </>
  );
}

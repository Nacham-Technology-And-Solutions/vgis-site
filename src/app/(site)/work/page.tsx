import Link from "next/link";
import { projects, signatureProjects } from "@/content/projects";
import { portfolio } from "@/content/portfolio";
import { brandForProject } from "@/content/brands";
import { company } from "@/content/site";
import { CtaBand, PageHero, ProjectCard, SectionHead } from "@/components/blocks";
import { PortfolioGrid } from "@/components/portfolio";
import { JsonLd } from "@/components/JsonLd";
import { graph, projectSchema, webPageSchema, youtubeVideoSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const description =
  "VGIS signature projects, including St Helen Hotel, White Avenue Real Estate, Spicy Kingdom and Kavacha Garden, plus 3D, XR, campaign and branding work.";

export const metadata = pageMetadata({ title: "Work: 3D Visualisation, XR, Campaigns & Branding", description, path: "/work" });

export default function WorkPage() {
  const signature = signatureProjects();
  /** Projects without images yet (listed as text so they stay discoverable). */
  const textOnly = projects.filter((p) => !p.images.length && !p.signature && !brandForProject(p.slug));
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema({ path: "/work", name: "VGIS work", description, type: "CollectionPage" }),
          ...projects.map(projectSchema),
          // Every film in the portfolio grid (walkthroughs and AI video productions), with its real YouTube date.
          ...portfolio.flatMap((i) => (i.video?.youtubeId ? [youtubeVideoSchema(i.video.youtubeId, { description: `${i.title}, by VGIS®.` })] : [])),
        )}
      />
      <PageHero
        eyebrow="Work"
        title="Work that shows every side of VGIS."
        lede="Design and 3D visualisation, XR, adverts and motion, AI-assisted content and brand systems."
        crumbs={[{ name: "Work", path: "/work" }]}
      />

      <section id="signature" className="wrap scroll-mt-24 py-16 sm:py-20">
        <SectionHead num="01" eyebrow="Work" title="Signature projects" />
        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {signature.map((p) => <ProjectCard key={p.slug} p={p} />)}
        </div>
      </section>

      <section className="wrap border-t border-line py-16 sm:py-20">
        <SectionHead num="02" eyebrow="Portfolio" title="Browse by discipline" />
        <div className="mt-10"><PortfolioGrid items={portfolio} /></div>
      </section>

      {textOnly.length > 0 && (
        <section className="wrap border-t border-line py-16">
          <p className="eyebrow">Also from VGIS</p>
          <ul className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {textOnly.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`} className="font-display text-2xl hover:link-underline">{p.name}</Link>
                <p className="text-sm text-muted">{p.scope}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap pb-20">
        <p className="text-muted">
          More of our portfolio is on{" "}
          {company.behanceGalleries.map((b, i) => (
            <span key={b.url}>
              <a href={b.url} target="_blank" rel="noopener noreferrer" className="link-underline">Behance ({b.label.toLowerCase()})</a>
              {i < company.behanceGalleries.length - 1 ? ", " : ""}
            </span>
          ))}{" "}
          and{" "}
          <a href={company.social.youtube} target="_blank" rel="noopener noreferrer" className="link-underline">YouTube</a>.
        </p>
      </section>
      <CtaBand />
    </>
  );
}

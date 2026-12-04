import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProject, projects, relatedProjects, type Project } from "@/content/projects";
import { getService, serviceHref } from "@/content/services";
import { CtaBand, PageHero, ProjectCard, ProjectVisual, SectionHead } from "@/components/blocks";
import { JsonLd } from "@/components/JsonLd";
import { CaseStudyView } from "@/components/CaseStudy";
import { getCaseStudy } from "@/content/case-studies";
import { brandForProject } from "@/content/brands";
import { BrandBoards } from "@/components/BrandBoards";
import { Zoomable } from "@/components/Lightbox";
import { graph, projectSchema, webPageSchema } from "@/lib/schema";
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
  const lead = p.images[0];
  // Brand projects without images get a generated card: their logo on their own colour (src/app/share/work).
  const logo = !lead ? brandForProject(p.slug)?.logo : undefined;
  return pageMetadata({
    title: `${p.name}${p.year ? ` (${p.year})` : ""}: ${getCaseStudy(p.slug) ? "case study" : p.category}`,
    description: projectDescription(p),
    path: `/work/${p.slug}`,
    ...(lead
      ? { image: { url: absoluteUrl(lead.src), width: lead.width, height: lead.height, alt: lead.alt } }
      : logo?.src.endsWith(".png")
        ? { image: { url: absoluteUrl(`/share/work/${p.slug}`), width: 1200, height: 630, alt: `${p.name}: brand identity by VGIS®` } }
        : {}),
  });
}

export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const path = `/work/${p.slug}`;
  const svc = p.services.map(getService).filter((s) => s !== undefined);
  // Related work: same discipline, and only projects with something to show.
  const more = relatedProjects(p, (x) => x.images.length > 0 || !!brandForProject(x.slug));

  const cs = getCaseStudy(p.slug);
  if (cs)
    return (
      <>
        <JsonLd data={graph(webPageSchema({ path, name: `${p.name}: case study`, description: cs.headline }), projectSchema(p))} />
        <CaseStudyView p={p} cs={cs} />
      </>
    );

  const brand = brandForProject(p.slug);
  if (brand) {
    // 2D work shares one presentation everywhere: the brand board, then the rest of the brand files.
    const onBoard = new Set([brand.logo.src, ...(brand.mockups ?? []).map((m) => m.src), ...(brand.applications ?? []).map((m) => m.src)]);
    const files = p.images.filter((i) => !onBoard.has(i.src) && !(brand.mockups ?? []).some((m) => m.src === i.src));
    return (
      <>
        <JsonLd data={graph(webPageSchema({ path, name: p.name, description: p.summary }), projectSchema(p))} />
        <PageHero
          eyebrow={`${p.category}${p.year ? ` · ${p.year}` : ""}`}
          title={brand.name}
          lede={brand.summary}
          crumbs={[{ name: "Work", path: "/work" }, { name: brand.name, path }]}
        />
        <section className="wrap py-16 sm:py-20">
          <BrandBoards brands={[brand]} linkProject={false} />
        </section>
        {files.length > 0 && (
          <section className="border-t border-line">
            <div className="wrap py-16 sm:py-20">
              <SectionHead eyebrow="Brand files" title="Logos and colour" />
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {files.map((img) => (
                  <figure key={img.src} className="flex aspect-[4/3] items-center justify-center border border-line bg-panel p-8">
                    <Zoomable src={img.src} alt={img.alt} width={img.width} height={img.height} className="flex h-full items-center justify-center">
                      <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="max-h-full w-auto object-contain" />
                    </Zoomable>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}
        {more.length > 0 && (
          <section className="border-t border-line">
            <div className="wrap py-16 sm:py-20">
              <SectionHead eyebrow="More work" title="More brand identities" />
              <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {more.map((x) => <ProjectCard key={x.slug} p={x} />)}
              </div>
              <p className="mt-10 text-sm"><Link href="/services/brand-identity" className="font-semibold link-underline">See every brand identity →</Link></p>
            </div>
          </section>
        )}
        <CtaBand />
      </>
    );
  }

  return (
    <>
      <JsonLd data={graph(webPageSchema({ path, name: p.name, description: p.summary }), projectSchema(p))} />
      <PageHero
        eyebrow={`${p.category}${p.year ? ` · ${p.year}` : ""}`}
        title={p.name}
        lede={p.summary}
        crumbs={[{ name: "Work", path: "/work" }, { name: p.name, path }]}
      />

      <section className="wrap grid gap-12 py-20 lg:grid-cols-[2fr_1fr]">
        <div>
          {p.images.length === 0 ? (
            <ProjectVisual p={p} priority sizes="(min-width: 1024px) 66vw, 100vw" />
          ) : (
            <>
              {/* Lead image, native aspect ratio (logos and posters are never cropped) */}
              <figure className={p.discipline === "2d" ? "bg-panel" : "bg-ink"}>
                <Zoomable src={p.images[0].src} alt={p.images[0].alt} width={p.images[0].width} height={p.images[0].height}>
                  <Image src={p.images[0].src} alt={p.images[0].alt} width={p.images[0].width} height={p.images[0].height} priority sizes="(min-width: 1024px) 66vw, 100vw" className="h-auto w-full" />
                </Zoomable>
              </figure>
              {p.images.length > 1 && (
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  {p.images.slice(1).map((img) => (
                    <figure key={img.src} className={p.discipline === "2d" ? "bg-panel" : "bg-ink"}>
                      <Zoomable src={img.src} alt={img.alt} width={img.width} height={img.height}>
                        <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="h-auto w-full" />
                      </Zoomable>
                    </figure>
                  ))}
                </div>
              )}
            </>
          )}
          {(p.videos ?? []).map((v) => (
            <div key={v.mp4} className="mt-10">
              <p className="eyebrow">{v.title}</p>
              <div className={`mt-3 overflow-hidden bg-ink ${v.landscape ? "aspect-video w-full" : "mx-auto aspect-[9/16] w-full max-w-[360px]"}`}>
                <video src={v.mp4} poster={v.poster} controls playsInline preload="none" className="h-full w-full object-cover" />
              </div>
              {v.date && <p className="mt-2 text-sm text-muted">Recorded {v.date}</p>}
              {v.href && (
                <p className="mt-3 text-center text-sm">
                  <Link href={v.href} className="link-underline">See Skyframe XR by VGIS →</Link>
                </p>
              )}
            </div>
          ))}
          {(p.youtubeIds ?? []).map((id) => (
            <div key={id} className="mt-10">
              <p className="eyebrow">Walkthrough film</p>
              <div className="relative mt-3 aspect-video bg-ink">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
                  title={`${p.name}: walkthrough film`}
                  loading="lazy"
                  allow="fullscreen; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            </div>
          ))}
        </div>
        <dl className="h-fit divide-y divide-line border-y border-line text-sm">
          <div className="py-4"><dt className="eyebrow">Project</dt><dd className="mt-1 text-base font-medium">{p.name}</dd></div>
          {p.year && <div className="py-4"><dt className="eyebrow">Year</dt><dd className="mt-1 text-base">{p.year}</dd></div>}
          {p.location && <div className="py-4"><dt className="eyebrow">Location</dt><dd className="mt-1 text-base">{p.location}</dd></div>}
          {p.client && (
            <div className="py-4">
              <dt className="eyebrow">Client</dt>
              <dd className="mt-1 text-base">
                {p.client.url ? <a href={p.client.url} target="_blank" rel="noopener noreferrer" className="link-underline">{p.client.name}</a> : p.client.name}
                {p.client.contact && <span className="block text-sm text-muted">Contact: {p.client.contact}</span>}
              </dd>
            </div>
          )}
          {p.credit && p.credit !== p.client?.name && (
            <div className="py-4"><dt className="eyebrow">In collaboration with</dt><dd className="mt-1 text-base">{p.credit}</dd></div>
          )}
          {p.aka && <div className="py-4"><dt className="eyebrow">Also known as</dt><dd className="mt-1 text-base">{p.aka.join(", ")}</dd></div>}
          <div className="py-4"><dt className="eyebrow">Service category</dt><dd className="mt-1 text-base">{p.category}</dd></div>
          <div className="py-4"><dt className="eyebrow">Scope of work</dt><dd className="mt-1 text-base">{p.scope}</dd></div>
          <div className="py-4">
            <dt className="eyebrow">Services</dt>
            <dd className="mt-1 space-y-1">
              {svc.map((s) => (
                <Link key={s.slug} href={serviceHref(s)} className="block text-base link-underline">{s.name}</Link>
              ))}
            </dd>
          </div>
        </dl>
      </section>

      {more.length > 0 && (
        <section className="border-t border-line">
          <div className="wrap py-20">
            <SectionHead eyebrow="More work" title={`More ${p.category.toLowerCase()}`} />
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((x) => <ProjectCard key={x.slug} p={x} />)}
            </div>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}

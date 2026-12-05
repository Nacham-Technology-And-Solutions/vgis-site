import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { getCaseStudy, caseStudies, type CaseStudy } from "@/content/case-studies";
import { getProject, relatedProjects, type Project } from "@/content/projects";
import { getService, serviceHref } from "@/content/services";
import { brandForProject } from "@/content/brands";
import { filmDate, filmThumb, getFilm } from "@/content/films";
import { testimonialsFor } from "@/content/testimonials";
import { CtaBand, PageHero, ProjectCard, ProjectVisual, SectionHead } from "./blocks";
import { BrandBoards } from "./BrandBoards";
import { YouTubeFilm } from "./Film";
import { ClientQuote } from "./Testimonials";
import { Zoomable } from "./Lightbox";
import { withUtm } from "@/lib/utm";

type Img = Project["images"][number];

/** Resolve a manifest file name to one of the project's images. Fails the build if it is missing or ambiguous. */
function pick(p: Project, file: string): Img {
  const hits = p.images.filter((i) => i.src.endsWith(`/${file}`));
  if (hits.length !== 1) throw new Error(`Case study "${p.slug}": image "${file}" matched ${hits.length} files`);
  return hits[0];
}

function Shot({ img, sizes, priority, panel }: { img: Img; sizes: string; priority?: boolean; panel?: boolean }) {
  return (
    <figure className={panel ? "bg-panel" : "bg-ink"}>
      <Zoomable src={img.src} alt={img.alt} width={img.width} height={img.height}>
        <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes={sizes} priority={priority} className="h-auto w-full" />
      </Zoomable>
    </figure>
  );
}

function Shots({ imgs, panel }: { imgs: Img[]; panel?: boolean }) {
  if (imgs.length === 1) return <Shot img={imgs[0]} panel={panel} sizes="(min-width: 1200px) 1136px, 100vw" />;
  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${imgs.length >= 3 ? "lg:grid-cols-3" : ""}`}>
      {imgs.map((i) => <Shot key={i.src} img={i} panel={panel} sizes="(min-width: 1024px) 50vw, 100vw" />)}
    </div>
  );
}

/* ---------- The study: one shape for every project page, built only from facts we hold ---------- */

/** What a stage of the scope means, for the Approach list. Definitions of the stage, not claims about the project. */
const STAGE: [RegExp, string][] = [
  [/^concept/i, "The idea, layout and character, agreed before detailed design."],
  [/^(space )?design$/i, "The spaces, forms and materials worked out in detail."],
  [/^working drawings/i, "Drawings for building, prepared from the agreed design."],
  [/^interior visuali[sz]ation/i, "Rendered views of the interiors: finishes, furniture and light."],
  [/^(signage )?permit visuali[sz]ation/i, "Views prepared for the permit application."],
  [/^renovation/i, "The existing space redesigned and shown as renovated."],
  [/^(3d )?visuali[sz]ation$|^rendering$/i, "Photorealistic views rendered from the design."],
  [/walkthrough film|tour film/i, "A camera path through the design, rendered as a film."],
];
const stageNote = (step: string) => STAGE.find(([re]) => re.test(step))?.[1];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "Space design, 3D visualisation and permit visualisation." -> ["Space design", "3D visualisation", "Permit visualisation"] */
const scopeSteps = (scope: string) =>
  scope
    .replace(/\.$/, "")
    .split(/,\s*(?:and\s+)?|\s+and\s+/)
    .map((x) => cap(x.trim()))
    .filter(Boolean);

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

type Study = {
  /** Hero line under the name. */
  lede: string;
  brief: string;
  steps: string[];
  deliverables: string[];
  cs?: CaseStudy;
};

/** The written case study where one exists (case-studies.ts); otherwise the same sections, built from the project's own data. */
function studyFor(p: Project): Study {
  const cs = getCaseStudy(p.slug);
  if (cs) return { lede: cs.headline, brief: cs.brief, steps: cs.scope, deliverables: cs.deliverables, cs };
  const brand = brandForProject(p.slug);
  const where = p.location ? `, ${p.location}` : "";
  const brief = `${p.scope.replace(/\.$/, "")} for ${p.name}${where}.`;
  const lede = brand?.summary ?? (p.summary !== p.scope ? p.summary : (p.images[0]?.alt ?? p.summary));

  const deliverables: string[] = [];
  if (brand) {
    deliverables.push("Brand board: logo, colour palette and typefaces");
    const apps = (brand.mockups?.length ?? 0) + (brand.applications?.length ?? 0);
    if (apps) deliverables.push(`${plural(apps, "brand application")} shown in use`);
  } else if (p.images.length) {
    deliverables.push(p.discipline === "3d" ? plural(p.images.length, "rendered view") : plural(p.images.length, "design file"));
  }
  const films = p.youtubeIds?.length ?? 0;
  if (films) deliverables.push(films === 1 ? "A film, published on YouTube" : `${films} films, published on YouTube`);
  for (const v of p.videos ?? []) deliverables.push(v.title);
  return { lede, brief, steps: scopeSteps(p.scope), deliverables };
}

/**
 * Every project page, in one template: brief, approach, deliverables, result, the client's words (only when a real,
 * approved quote exists) and what to see next. Written case studies (case-studies.ts) add their own stages.
 */
export function ProjectStudyView({ p }: { p: Project }) {
  const { lede, brief, steps, deliverables, cs } = studyFor(p);
  const brand = brandForProject(p.slug);
  const isBrand = !!brand && !cs;
  const lead = isBrand ? undefined : p.images[0];
  const panel = p.discipline === "2d";
  const processImgs = (cs?.process ?? []).map((s) => ({ ...s, imgs: s.images.map((f) => pick(p, f)) }));
  const parts = (cs?.parts ?? []).map((part) => ({ ...part, imgs: part.images.map((f) => pick(p, f)) }));
  const onBoard = new Set(brand ? [brand.logo.src, ...(brand.mockups ?? []).map((m) => m.src), ...(brand.applications ?? []).map((m) => m.src)] : []);
  const shown = new Set([lead?.src, ...processImgs.flatMap((s) => s.imgs.map((i) => i.src)), ...parts.flatMap((x) => x.imgs.map((i) => i.src))]);
  const gallery = p.images.filter((i) => !shown.has(i.src) && !(isBrand && onBoard.has(i.src)));
  const films = (p.youtubeIds ?? []).map(getFilm);
  const videos = p.videos ?? [];
  const svc = p.services.map(getService).filter((s) => s !== undefined);
  const quotes = testimonialsFor(p.slug);

  // Next: the next case study for a written one; otherwise more work in the same discipline.
  const i = cs ? caseStudies.findIndex((c) => c.slug === cs.slug) : -1;
  const nextCs = cs ? caseStudies[(i + 1) % caseStudies.length] : undefined;
  const next = nextCs ? getProject(nextCs.slug) : undefined;
  const more = cs ? [] : relatedProjects(p, (x) => x.images.length > 0 || !!brandForProject(x.slug));

  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  const facts: [string, ReactNode][] = [];
  if (p.client)
    facts.push([
      "Client",
      <>
        {p.client.url ? <a href={withUtm(p.client.url, p.slug)} target="_blank" rel="noopener" className="link-underline">{p.client.name}</a> : p.client.name}
        {p.client.contact && <span className="block text-sm text-ink-muted">Contact: {p.client.contact}</span>}
      </>,
    ]);
  if (p.location) facts.push(["Location", p.location]);
  if (p.year) facts.push(["Year", p.year]);
  if (p.credit && p.credit !== p.client?.name) facts.push(["In collaboration with", p.credit]);
  if (p.aka) facts.push(["Also known as", p.aka.join(", ")]);
  if (facts.length < 4) facts.push(["Discipline", p.category]);

  const hasResult = isBrand || films.length > 0 || videos.length > 0 || gallery.length > 0 || (!lead && !isBrand);

  return (
    <>
      <PageHero
        eyebrow={`Case study · ${p.category}`}
        title={isBrand ? brand.name : p.name}
        lede={lede}
        crumbs={[{ name: "Work", path: "/work" }, { name: p.name, path: `/work/${p.slug}` }]}
      >
        <dl className="grid w-full gap-x-10 gap-y-5 border-t border-ink-line pt-6 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="eyebrow">{k}</dt>
              <dd className="mt-1 text-base text-paper">{v}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      {lead && <section className="wrap pt-10"><Shot img={lead} priority panel={panel} sizes="(min-width: 1200px) 1136px, 100vw" /></section>}

      {/* Brief and approach */}
      <section className="wrap grid gap-12 py-16 sm:py-20 lg:grid-cols-[3fr_2fr]">
        <div>
          <SectionHead num={num()} eyebrow="The brief" title="What we were asked to do" />
          <p className="mt-6 max-w-2xl text-lg">{brief}</p>
        </div>
        <div>
          <SectionHead num={num()} eyebrow="Approach" title="How we worked" />
          <ol className="mt-6 divide-y divide-line border-y border-line">
            {steps.map((s, k) => {
              const note = !cs ? stageNote(s) : undefined;
              return (
                <li key={s} className="flex items-baseline gap-4 py-3">
                  <span className="font-display text-xl text-orange-ink">{String(k + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="font-medium">{s}</span>
                    {note && <span className="block text-sm text-muted">{note}</span>}
                  </span>
                </li>
              );
            })}
          </ol>
          {svc.length > 0 && (
            <p className="mt-4 text-sm text-muted">
              Services:{" "}
              {svc.map((s, k) => (
                <span key={s.slug}>
                  <Link href={serviceHref(s)} className="link-underline">{s.name}</Link>
                  {k < svc.length - 1 ? ", " : ""}
                </span>
              ))}
            </p>
          )}
        </div>
      </section>

      {processImgs.length > 0 && (
        <section className="border-t border-line">
          <div className="wrap py-16 sm:py-20">
            <SectionHead num={num()} eyebrow="Approach, stage by stage" title="How the project came together" />
            <ol className="mt-12 space-y-16">
              {processImgs.map((s, k) => (
                <li key={s.title} className="grid gap-6 lg:grid-cols-[1fr_3fr]">
                  <div>
                    <span className="font-display text-4xl text-orange-ink">{String(k + 1).padStart(2, "0")}</span>
                    <h3 className="mt-2 text-3xl">{s.title}</h3>
                    <p className="mt-3 text-muted">{s.body}</p>
                  </div>
                  <Shots imgs={s.imgs} />
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {parts.length > 0 && (
        <section className="border-t border-line">
          <div className="wrap py-16 sm:py-20">
            <SectionHead num={num()} eyebrow="The developments" title="Project by project" />
            <div className="mt-12 space-y-16">
              {parts.map((part) => (
                <div key={part.name}>
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h3 className="text-4xl">{part.name}</h3>
                    {part.slug && <Link href={`/work/${part.slug}`} className="text-sm font-semibold link-underline">See all {part.name} views →</Link>}
                  </div>
                  <p className="mt-3 max-w-2xl text-muted">{part.body}</p>
                  <div className="mt-6"><Shots imgs={part.imgs} /></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {deliverables.length > 0 && (
        <section className="band">
          <div className="wrap grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1fr]">
            <SectionHead num={num()} eyebrow="Deliverables" title="What was delivered" />
            <ul className="divide-y divide-ink-line border-y border-ink-line">
              {deliverables.map((d) => <li key={d} className="py-4 text-lg">{d}</li>)}
            </ul>
          </div>
        </section>
      )}

      {hasResult && (
        <section className="wrap py-16 sm:py-20">
          <SectionHead num={num()} eyebrow="Result" title={isBrand ? "The identity" : "The finished work"} />
          <div className="mt-10 space-y-12">
            {isBrand && <BrandBoards brands={[brand]} linkProject={false} />}
            {!lead && !isBrand && <ProjectVisual p={p} sizes="(min-width: 1024px) 66vw, 100vw" />}
            {(films.length > 0 || videos.length > 0) && (
              <div className="grid items-start gap-10 lg:grid-cols-2">
                {films.map((f) => (
                  <YouTubeFilm key={f.id} id={f.id} title={f.title} poster={filmThumb(f)} published={filmDate(f.uploadDate)} />
                ))}
                {videos.map((v) => (
                  <figure key={v.mp4}>
                    <div className={`overflow-hidden bg-ink ${v.landscape ? "aspect-video w-full" : "mx-auto aspect-[9/16] w-full max-w-[360px]"}`}>
                      <video src={v.mp4} poster={v.poster} controls playsInline preload="none" className="h-full w-full object-cover" />
                    </div>
                    <figcaption className="mt-2 flex flex-wrap justify-between gap-x-4 text-sm text-muted">
                      <span>{v.title}</span>
                      {v.date && <span>Recorded {v.date}</span>}
                    </figcaption>
                    {v.href && (
                      <p className="mt-3 text-sm"><Link href={v.href} className="link-underline">See Skyframe XR by VGIS →</Link></p>
                    )}
                  </figure>
                ))}
              </div>
            )}
            {gallery.length > 0 &&
              (isBrand ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.map((img) => (
                    <figure key={img.src} className="flex aspect-[4/3] items-center justify-center border border-line bg-panel p-8">
                      <Zoomable src={img.src} alt={img.alt} width={img.width} height={img.height} className="flex h-full items-center justify-center">
                        <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="max-h-full w-auto object-contain" />
                      </Zoomable>
                    </figure>
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {gallery.map((img) => <Shot key={img.src} img={img} panel={panel} sizes="(min-width: 640px) 50vw, 100vw" />)}
                </div>
              ))}
          </div>
        </section>
      )}

      <ClientQuote items={quotes} num={quotes.length ? num() : undefined} />

      {next && next.slug !== p.slug && nextCs && (
        <section className="border-t border-line">
          <Link href={`/work/${next.slug}`} className="group wrap grid items-center gap-8 py-16 sm:py-20 md:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="eyebrow">Next case study</p>
              <h2 className="mt-3 text-5xl sm:text-6xl group-hover:link-underline">{next.name}</h2>
              <p className="mt-3 text-muted">{nextCs.headline}</p>
            </div>
            <ProjectVisual p={next} decorative />
          </Link>
        </section>
      )}

      {more.length > 0 && (
        <section className="border-t border-line">
          <div className="wrap py-16 sm:py-20">
            <SectionHead eyebrow="More work" title={isBrand ? "More brand identities" : `More ${/^[A-Z][a-z]/.test(p.category) ? p.category[0].toLowerCase() + p.category.slice(1) : p.category}`} />
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((x) => <ProjectCard key={x.slug} p={x} />)}
            </div>
            {isBrand && <p className="mt-10 text-sm"><Link href="/services/brand-identity" className="font-semibold link-underline">See every brand identity →</Link></p>}
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import { company } from "@/content/site";
import { disciplineOrder, disciplines, servicesBy, serviceHref } from "@/content/services";
import { signatureProjects } from "@/content/projects";
import { companyFaqs } from "@/content/faqs";
import { featuredWork } from "@/content/portfolio";
import { AnswerBox, CtaBand, DesignedProjectFigure, FaqList, ProjectCard, SectionHead } from "@/components/blocks";
import { FeaturedGrid } from "@/components/portfolio";
import { Hero } from "@/components/Hero";
import { Testimonials } from "@/components/Testimonials";
import { testimonials } from "@/content/testimonials";
import { JsonLd } from "@/components/JsonLd";
import { faqSchema, graph, serviceListSchema, webPageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

/** Kept at or under 160 characters (checked at build time in seo.ts). */
const description =
  "VGIS is a 3D architectural visualisation and branding studio in Abuja: photorealistic renders, walkthrough films, AR/VR and brand identity for developers.";

export const metadata: Metadata = pageMetadata({
  title: "VGIS® | 3D Architectural Visualisation & Branding Studio, Abuja",
  absoluteTitle: true,
  description,
  path: "/",
});


const homeFaqs = companyFaqs.slice(0, 6);

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema({ path: "/", name: "VGIS® | 3D Architectural Visualisation & Branding Studio", description }),
          serviceListSchema(),
          faqSchema(homeFaqs),
        )}
      />

      <Hero />

      {/* Who we serve */}
      <section className="border-b border-line">
        <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-3 py-6 text-sm">
          <span className="eyebrow">Built for</span>
          {company.audiences.map((a) => <span key={a} className="font-medium">{a}</span>)}
        </div>
      </section>

      {/* Work first: show, then tell */}
      <section className="wrap py-16 sm:py-24">
        <SectionHead num="01" eyebrow="Portfolio" title="See it before it's built" intro="Architecture, interiors, products, XR, campaigns and brand systems." />
        <div className="mt-10"><FeaturedGrid items={featuredWork()} /></div>
      </section>

      {/* Drawing → model → render */}
      <section className="band">
        <div className="wrap grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <p className="eyebrow">Concept to render, one team</p>
            <h2 className="mt-3 text-5xl sm:text-7xl">We design it, draw it and visualise it.</h2>
            <dl className="mt-6 max-w-md">
              <div className="border-l-2 border-orange pl-4">
                <dt className="text-xs uppercase tracking-[0.14em] text-ink-muted">Idea → plans → 3D visualisation</dt>
                <dd className="font-display text-4xl">{company.turnaround.total}, all together</dd>
              </div>
            </dl>
            <p className="mt-4 max-w-md text-sm text-ink-muted">
              Concept, design and architectural, mechanical and electrical working drawings, then photorealistic 3D. Typical
              turnaround; confirmed when we agree the scope.
            </p>
            <Link href="/process" className="mt-6 hidden font-semibold link-underline sm:inline-block">How we work →</Link>
          </div>
          <DesignedProjectFigure />
        </div>
      </section>

      {/* Services, compact: three groups */}
      <section className="wrap py-16 sm:py-24">
        <SectionHead num="02" eyebrow="Services" title="One studio, from model to market" intro="3D visualisation at the core, supported by branding and campaigns." />
        <div className="mt-10 grid gap-px border border-line bg-line md:grid-cols-3">
          {disciplineOrder.map((d, i) => (
            <div key={d} className="bg-paper p-6 sm:p-8">
              <span className="font-display text-4xl text-orange-ink">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-4xl">{disciplines[d].name}</h3>
              <p className="mt-2 text-sm text-muted">{disciplines[d].intro}</p>
              <ul className="mt-6 space-y-2">
                {servicesBy(d).map((s) => (
                  <li key={s.slug}>
                    <Link href={serviceHref(s)} className="font-medium hover:link-underline">{s.name} →</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Answer-first definition (AEO) */}
      <section className="wrap pb-16 sm:pb-24">
        <AnswerBox question="What is VGIS?" as="h2">{company.definition}</AnswerBox>
        <dl className="mt-6 grid gap-px border border-line bg-line text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-paper p-5"><dt className="eyebrow">Company</dt><dd className="mt-1 text-base font-medium">{company.legalName}</dd></div>
          <div className="bg-paper p-5"><dt className="eyebrow">Registration</dt><dd className="mt-1 text-base font-medium">RC {company.rcNumber}</dd></div>
          <div className="bg-paper p-5"><dt className="eyebrow">Offices</dt><dd className="mt-1 text-base font-medium">Abuja and Bida</dd></div>
          <div className="bg-paper p-5"><dt className="eyebrow">Clients</dt><dd className="mt-1 text-base font-medium">{company.serving}</dd></div>
          <div className="bg-paper p-5 sm:col-span-2 lg:col-span-4"><dt className="eyebrow">Experience</dt><dd className="mt-1 text-base font-medium">{company.experience}</dd></div>
        </dl>
      </section>

      {/* Signature work */}
      <section className="border-t border-line">
        <div className="wrap py-16 sm:py-24">
          <SectionHead num="03" eyebrow="Work" title="Signature projects" />
          <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {signatureProjects().map((p) => <ProjectCard key={p.slug} p={p} />)}
          </div>
          <Link href="/work#signature" className="mt-12 inline-block font-semibold link-underline">All signature projects →</Link>
        </div>
      </section>

      {/* What clients say: real, approved quotes only (testimonials.ts). Hidden while there are none. */}
      <Testimonials num="04" />

      {/* FAQ: 3 on mobile, 6 on desktop */}
      <section className="border-t border-line">
        <div className="wrap py-16 sm:py-24">
          <SectionHead num={testimonials.length ? "05" : "04"} eyebrow="Questions" title="Frequently asked" />
          <div className="mt-10 md:ml-[120px]">
            <FaqList faqs={homeFaqs} mobileLimit={3} />
            <Link href="/faq" className="mt-8 inline-block font-semibold link-underline">All questions →</Link>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}

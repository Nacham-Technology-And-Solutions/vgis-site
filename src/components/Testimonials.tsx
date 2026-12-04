import Link from "next/link";
import { testimonials, type Testimonial } from "@/content/testimonials";
import { getProject } from "@/content/projects";
import { SectionHead } from "./blocks";

/** Server-rendered, so the quotes are in the HTML that search engines and answer engines read. */
function Quote({ t, large }: { t: Testimonial; large?: boolean }) {
  const p = t.project ? getProject(t.project) : undefined;
  const who = [t.role, t.organisation].filter(Boolean).join(", ");
  return (
    <figure className="flex h-full flex-col border-t-2 border-orange pt-6">
      <blockquote className={large ? "font-display text-4xl leading-tight sm:text-5xl" : "text-xl leading-snug"}>
        <p>&ldquo;{t.quote}&rdquo;</p>
      </blockquote>
      <figcaption className="mt-6 text-sm">
        <span className="font-semibold">{t.name}</span>
        {who && <span className="block text-muted">{who}</span>}
        {p && !large && (
          <Link href={`/work/${p.slug}`} className="mt-2 inline-block link-underline">{p.name}</Link>
        )}
      </figcaption>
    </figure>
  );
}

/** "What clients say" (home page). Renders nothing until there is at least one real, approved quote. */
export function Testimonials({ num }: { num?: string }) {
  if (testimonials.length === 0) return null;
  return (
    <section className="border-t border-line">
      <div className="wrap py-16 sm:py-24">
        <SectionHead num={num} eyebrow="Clients" title="What clients say" />
        <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => <Quote key={`${t.name}-${t.quote.slice(0, 24)}`} t={t} />)}
        </div>
      </div>
    </section>
  );
}

/** The client's quote on a project page. Renders nothing when the project has no real quote. */
export function ClientQuote({ items, num }: { items: Testimonial[]; num?: string }) {
  if (items.length === 0) return null;
  return (
    <section className="border-t border-line">
      <div className="wrap py-16 sm:py-20">
        <SectionHead num={num} eyebrow="The client" title={items.length > 1 ? "In the clients' words" : "In the client's words"} />
        <div className="mt-10 grid gap-10">
          {items.map((t) => <Quote key={`${t.name}-${t.quote.slice(0, 24)}`} t={t} large />)}
        </div>
      </div>
    </section>
  );
}

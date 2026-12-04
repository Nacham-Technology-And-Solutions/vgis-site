/**
 * Client testimonials: REAL QUOTES ONLY (owner, 4 Dec 2026, Agent OS #353/#355).
 *
 * The "What clients say" section (home page) and the client quote on a project page are built and server-rendered,
 * but they stay hidden while this list has nothing for them: the site shows nothing rather than placeholder text.
 * Add a quote only when the client has given it and the owner has approved publishing it, word for word.
 * Never write, paraphrase or "tidy" a quote, and never invent a name or a role.
 *
 * No Review / AggregateRating markup: Google ignores reviews a business publishes about itself, so the quotes are
 * shown, not marked up.
 */
export type Testimonial = {
  /** The client's own words, exactly as given. */
  quote: string;
  /** The person quoted. */
  name: string;
  role?: string;
  organisation?: string;
  /** Project slug (src/content/projects.ts) the quote is about: it then also appears on that project page. */
  project?: string;
  /** Where and when the client gave it, and who approved publishing it, e.g. "WhatsApp to Precious, 12 Dec 2026; approved #360". */
  source: string;
};

export const testimonials: Testimonial[] = [];

for (const t of testimonials)
  if (!t.quote.trim() || !t.name.trim() || !t.source.trim()) throw new Error(`Testimonial needs a quote, a name and a source: ${JSON.stringify(t)}`);

export const testimonialsFor = (projectSlug: string) => testimonials.filter((t) => t.project === projectSlug);

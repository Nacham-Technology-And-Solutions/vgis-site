import { SITE_URL, company, sameAs } from "@/content/site";
import { leadership } from "@/content/team";
import { serviceHref, services, type Faq, type Service } from "@/content/services";
import type { Project } from "@/content/projects";
import { filmEmbedUrl, filmThumb, filmWatchUrl, getFilm } from "@/content/films";

/** Stable @id values let every page reference the same entities (entity consistency for search/AI). */
export const ids = {
  org: `${SITE_URL}/#organization`,
  website: `${SITE_URL}/#website`,
  office: (id: string) => `${SITE_URL}/#office-${id}`,
  person: (id: string) => `${SITE_URL}/about#${id}`,
};

const postal = (o: (typeof company.offices)[number]) => ({
  "@type": "PostalAddress",
  streetAddress: o.streetAddress,
  addressLocality: o.addressLocality,
  addressRegion: o.addressRegion,
  addressCountry: o.addressCountry,
});

export function organizationSchema() {
  const [hq] = company.offices;
  return {
    "@type": "Organization",
    "@id": ids.org,
    name: company.shortName,
    legalName: company.legalName,
    alternateName,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/vgis-logo.png`, width: 490, height: 640 },
    image: `${SITE_URL}/opengraph-image`,
    description: company.definition,
    slogan: company.tagline,
    email: company.emails.primary,
    telephone: company.phones[0].e164,
    address: postal(hq),
    identifier: { "@type": "PropertyValue", propertyID: "CAC RC Number", value: company.rcNumber },
    areaServed: company.areaServed.map((name) => ({ "@type": "Country", name })),
    knowsAbout: [
      "3D architectural visualisation",
      "Photorealistic rendering",
      "3D product visualisation",
      "Cinematic walkthrough animation",
      "Virtual reality",
      "Augmented reality",
      "Brand identity design",
      "Graphic design",
      "Motion graphics",
    ],
    contactPoint: company.phones.map((p) => ({
      "@type": "ContactPoint",
      telephone: p.e164,
      email: company.emails.primary,
      contactType: "sales",
      areaServed: ["NG", "CA", "US", "LC"],
      availableLanguage: ["English"],
    })),
    employee: leadership.map((p) => ({ "@id": ids.person(p.id) })),
    department: company.offices.map((o) => ({ "@id": ids.office(o.id) })),
    sameAs,
  };
}

/** Names the company is also known by (Organization and both offices). */
const alternateName = ["Visual Graphics Illustration Services", "VG3DS", "Visual Graphics 3D Services", "3D VGIS"];

/**
 * Each office as a local business (ProfessionalService is a schema.org LocalBusiness type), for local search such as
 * "3D visualisation Abuja". Offices are Abuja and Bida only; Lagos is served, not an office.
 */
export function officeSchemas() {
  return company.offices.map((o) => ({
    "@type": "ProfessionalService",
    "@id": ids.office(o.id),
    name: `${company.shortName}®, ${o.name}`,
    legalName: company.legalName,
    alternateName,
    description: `${company.legalName}: ${company.natureOfBusiness.toLowerCase()}. ${o.name}, ${o.addressLocality}. ${company.serving}.`,
    parentOrganization: { "@id": ids.org },
    sameAs,
    url: SITE_URL,
    image: `${SITE_URL}/brand/vgis-logo.png`,
    telephone: company.phones[0].e164,
    email: company.emails.primary,
    address: postal(o),
    areaServed: company.areaServed.map((name) => ({ "@type": "Country", name })),
    priceRange: "₦₦₦",
  }));
}

export function personSchemas() {
  return leadership.map((p) => ({
    "@type": "Person",
    "@id": ids.person(p.id),
    name: p.name,
    jobTitle: p.role,
    description: p.bio,
    ...(p.photo ? { image: `${SITE_URL}${p.photo}` } : {}),
    worksFor: { "@id": ids.org },
  }));
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": ids.website,
    url: SITE_URL,
    name: `${company.shortName}®`,
    alternateName: company.legalName,
    publisher: { "@id": ids.org },
    inLanguage: "en",
  };
}

export function serviceSchema(s: Service) {
  return {
    "@type": "Service",
    "@id": `${SITE_URL}${serviceHref(s)}#service`,
    name: s.name,
    serviceType: s.name,
    description: s.answer,
    url: `${SITE_URL}${serviceHref(s)}`,
    provider: { "@id": ids.org },
    areaServed: company.areaServed.map((name) => ({ "@type": "Country", name })),
    audience: s.forWho.map((a) => ({ "@type": "BusinessAudience", audienceType: a })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${s.name} deliverables`,
      itemListElement: s.deliverables.map((d) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: d },
      })),
    },
  };
}

/** Every service as its own Service node (the /services hub), linked from the list by @id. */
export const allServiceSchemas = () => services.map(serviceSchema);

export function serviceListSchema() {
  return {
    "@type": "ItemList",
    name: "VGIS services",
    itemListElement: services.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}${serviceHref(s)}`,
      name: s.name,
      item: { "@id": `${SITE_URL}${serviceHref(s)}#service` },
    })),
  };
}

type ProjectVideo = NonNullable<Project["videos"]>[number];
const filmId = (p: Project, key: string) => `${SITE_URL}/work/${p.slug}#film-${key.replace(/[^A-Za-z0-9_-]/g, "")}`;
const videoKey = (v: ProjectVideo) => v.mp4.split("/").pop()!.replace(/\.mp4$/, "");

/** A YouTube film as a VideoObject, with its real title, upload date, length and thumbnail (films.ts). */
export function youtubeVideoSchema(id: string, opts: { "@id"?: string; description: string; about?: object }) {
  const f = getFilm(id);
  return {
    "@type": "VideoObject",
    ...(opts["@id"] ? { "@id": opts["@id"] } : {}),
    name: f.title,
    description: opts.description,
    thumbnailUrl: filmThumb(f),
    uploadDate: f.uploadDate,
    duration: f.duration,
    embedUrl: filmEmbedUrl(id),
    url: filmWatchUrl(id),
    publisher: { "@id": ids.org },
    ...(opts.about ? { about: opts.about } : {}),
  };
}

/** A self-hosted video (MP4 on 3dvgis.com) as a VideoObject. */
export function selfHostedVideoSchema(v: ProjectVideo, opts: { "@id"?: string; description: string; about?: object }) {
  return {
    "@type": "VideoObject",
    ...(opts["@id"] ? { "@id": opts["@id"] } : {}),
    name: v.title,
    description: opts.description,
    thumbnailUrl: `${SITE_URL}${v.poster}`,
    uploadDate: v.uploadDate,
    duration: v.duration,
    contentUrl: `${SITE_URL}${v.mp4}`,
    publisher: { "@id": ids.org },
    ...(opts.about ? { about: opts.about } : {}),
  };
}

/** Every film on a project page: its YouTube films, then its self-hosted videos. */
export function projectVideoSchemas(p: Project) {
  const about = { "@id": `${SITE_URL}/work/${p.slug}#work` };
  return [
    ...(p.youtubeIds ?? []).map((id) => youtubeVideoSchema(id, { "@id": filmId(p, id), description: `${getFilm(id).title}: ${p.name}, ${p.category.toLowerCase()} by VGIS®.`, about })),
    ...(p.videos ?? []).map((v) => selfHostedVideoSchema(v, { "@id": filmId(p, videoKey(v)), description: `${v.title}: ${p.name}, by VGIS®.`, about })),
  ];
}

export function projectSchema(p: Project) {
  const videos = [...(p.youtubeIds ?? []).map((id) => filmId(p, id)), ...(p.videos ?? []).map((v) => filmId(p, videoKey(v)))];
  return {
    "@type": "CreativeWork",
    "@id": `${SITE_URL}/work/${p.slug}#work`,
    name: p.name,
    description: p.summary,
    genre: p.category,
    ...(p.year ? { dateCreated: String(p.year) } : {}),
    ...(p.aka ? { alternateName: p.aka } : {}),
    ...(p.location ? { locationCreated: { "@type": "Place", name: p.location } } : {}),
    ...(p.client ? { funder: { "@type": "Organization", name: p.client.name, ...(p.client.url ? { url: p.client.url } : {}) } } : {}),
    url: `${SITE_URL}/work/${p.slug}`,
    creator: { "@id": ids.org },
    ...(p.images[0] ? { image: `${SITE_URL}${p.images[0].src}` } : {}),
    ...(videos.length ? { video: videos.map((id) => ({ "@id": id })) } : {}),
  };
}

/** FAQPage, only for a page that shows these questions and answers. Returns nothing for an empty list. */
export function faqSchema(faqs: Faq[]) {
  if (!faqs.length) return undefined;
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path === "/" ? "" : it.path}`,
    })),
  };
}

export function webPageSchema(opts: { path: string; name: string; description: string; type?: string }) {
  return {
    "@type": opts.type ?? "WebPage",
    "@id": `${SITE_URL}${opts.path}#webpage`,
    url: `${SITE_URL}${opts.path}`,
    name: opts.name,
    description: opts.description,
    isPartOf: { "@id": ids.website },
    about: { "@id": ids.org },
    inLanguage: "en",
  };
}

/** Wraps nodes into one @graph document. */
export const graph = (...nodes: (object | undefined)[]) => ({ "@context": "https://schema.org", "@graph": nodes.filter((n) => n !== undefined) });

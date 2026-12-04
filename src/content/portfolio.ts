import { projects } from "./projects";
import { skyframe } from "./skyframe";
import { brandCases, brandForProject, brandHref } from "./brands";

/**
 * PORTFOLIO: the single file for all visual work on the site.
 *
 * Real VGIS work only. The stock/generated samples (and their "Sample" badges) were removed on
 * 4 Dec 2026 (owner-approved audit fixes); the files in public/samples/ are no longer referenced.
 *
 * Brand guardrails (owner, 13 Nov 2026):
 * - AI-assisted pieces: `aiAssisted: true`, category "ai" (AI video productions sit under Ads & Motion,
 *   owner via HP-Claude, 14 Nov 2026). Always labelled
 *   "AI-assisted, art-directed and finished by VGIS". Never in the hero or the signature 3D projects,
 *   and never presented as 3D renders or built projects.
 */

export type PortfolioCategory = "3d" | "xr" | "motion" | "ai" | "2d";

export const categories: { id: PortfolioCategory; label: string }[] = [
  { id: "3d", label: "3D" },
  { id: "xr", label: "XR" },
  { id: "motion", label: "Ads & Motion" },
  { id: "ai", label: "AI-assisted" },
  { id: "2d", label: "2D Branding" },
];

export const AI_LABEL = "AI-assisted, art-directed and finished by VGIS";

export type PortfolioItem = {
  id: string;
  title: string;
  category: PortfolioCategory;
  image: { src: string; width: number; height: number; alt: string };
  /** Video items: the image is the poster. Add a muted preview MP4, a playable MP4, and/or a YouTube/Vimeo ID. */
  video?: { previewMp4?: string; mp4?: string; youtubeId?: string; vimeoId?: string; vertical?: boolean };
  /** Link the tile to a project page. */
  href?: string;
  aiAssisted?: boolean;
  /** Related service slug, for "see the service" links. */
  service?: string;
  /** Show in the home page grid. */
  featured?: boolean;
  /** Logo tiles: show the image whole (never cropped) on this brand colour. */
  ground?: string;
};

/* ---------------- Real work, derived from projects (owner's manifest) ---------------- */

const realProjects = projects.filter((p) => p.images.length);

const projectTiles: PortfolioItem[] = realProjects
  .filter((p) => !brandForProject(p.slug))
  .map((p) => ({
    id: `p-${p.slug}`,
    title: p.name,
    category: p.discipline === "2d" ? "2d" : "3d",
    image: { ...p.images[0] },
    service: p.services[0],
    href: `/work/${p.slug}`,
  }));

/** Every brand identity, shown the same way: its logo on its own colour, linking to its project or board. */
const brandTiles: PortfolioItem[] = brandCases.map((b) => ({
  id: b.project ? `p-${b.project}` : `b-${b.slug}`,
  title: b.name,
  category: "2d",
  image: { ...b.logo },
  ground: b.ground,
  service: "brand-identity",
  href: brandHref(b),
}));

const videoTiles: PortfolioItem[] = realProjects
  .filter((p) => p.slug !== "white-avenue-real-estate")
  .flatMap((p) =>
    (p.youtubeIds ?? []).map((id, i) => ({
      id: `v-${p.slug}-${i}`,
      title: `${p.name}: walkthrough film`,
      category: "motion" as const,
      image: { ...p.images[0] },
      video: { youtubeId: id },
      service: "cinematic-walkthroughs",
    })),
  );

/** AI video productions on the VGIS YouTube channel (owner via HP-Claude, 14 Nov 2026). Shorts are 9:16. */
const aiVideos: [id: string, title: string, alt: string, vertical?: true][] = [
  ["5D5I3You7a0", "Zawumi", "Two children smiling on a hillside above a lakeside town"],
  ["soBzGNqjSRU", "Can You Behold Him", "A crowned king and queen talking in an ornate palace hall"],
  ["7_fJj3rUV9s", "GlazeWorkings Ad 1", "A woman choosing goods at a market stall", true],
  ["2J5jJ0o0BQU", "GlazeWorkings Ad 2", "A woman smiling at a WhatsApp message on her phone", true],
  ["0vSlMFgsLxo", "GlazeWorkings Ad 3", "A fabricator measuring aluminium window frames on a workbench", true],
  ["HBgwS2Cz6Ws", "GlazeWorkings Ad 4", "A worried man taking a phone call", true],
  ["Fl9rCyM4uOQ", "GlazeWorkings Ad 5", "Two installers in hard hats with glass panels on a building site", true],
  ["Ijm3zSkqBi4", "GlazeWorkings Ad 6", "A craftsman reading a message on his phone", true],
  ["p4pdvVt29II", "GlazeWorkings Ad 7", "Two engineers in hard hats reviewing a notebook in a factory", true],
];
const aiVideoTiles: PortfolioItem[] = aiVideos.map(([id, title, alt, vertical]) => ({
  id: `ai-video-${id}`,
  title,
  category: "motion",
  image: { src: `/work/ai-video/${id}.jpg`, width: vertical ? 720 : 1280, height: vertical ? 1280 : 720, alt },
  video: { youtubeId: id, vertical },
  aiAssisted: true,
  service: "ai-assisted-content",
}));

// Held with the video (owner, #117). The cover artwork is never used: it carries third-party branding.
const xrTiles: PortfolioItem[] =
  skyframe.media.video?.mp4 && skyframe.media.mark
    ? [
        {
          id: "skyframe-walkthrough",
          title: "Skyframe XR walkthrough",
          category: "xr",
          image: { src: "/skyframe/walkthrough-poster.jpg", width: 720, height: 1280, alt: "A client wearing a VR headset in a meeting room while colleagues watch the virtual walkthrough on a wall screen" },
          video: { mp4: skyframe.media.video.mp4 },
          service: "skyframe-xr",
        },
      ]
    : [];

// Grouped by discipline so each kind of work reads together: 3D, then 2D (brands first), then films and XR.
const real = [
  ...projectTiles.filter((t) => t.category === "3d"),
  ...brandTiles,
  ...projectTiles.filter((t) => t.category === "2d"),
  ...videoTiles,
  ...aiVideoTiles,
  ...xrTiles,
];

/** Everything shown on /work: real VGIS work only. Samples are never published (owner, 4 Dec 2026). */
export const portfolio: PortfolioItem[] = real;

/** Any published (real) item by id. */
export const anyPortfolioItem = (id: string) => portfolio.find((p) => p.id === id);

/** Home hero: the first published signature project with a render (Down Town Castries while it is visible), else the sample. */
const heroProject = ["down-town-castries", "st-helen-hotel", "white-avenue-real-estate"]
  .map((slug) => projects.find((p) => p.slug === slug))
  .find((p) => p?.images[0]);
if (!heroProject) throw new Error("Home hero needs a signature project with a render");
export const hero = { image: heroProject.images[0], reelMp4: undefined as string | undefined, source: `VGIS: ${heroProject.name}` };

export const portfolioFor = (c: PortfolioCategory) => portfolio.filter((p) => p.category === c);

/** Home grid: signature projects first, then a mix of recent 3D and 2D; never AI-assisted. Max 8. */
export const featuredWork = () => {
  const sig = projectTiles.filter((t) => projects.find((p) => `p-${p.slug}` === t.id)?.signature);
  const rest3d = projectTiles.filter((t) => t.category === "3d" && !sig.includes(t));
  const rest2d = [...brandTiles, ...projectTiles.filter((t) => t.category === "2d")];
  return [...sig, ...rest2d.slice(0, 2), ...rest3d].slice(0, 8);
};

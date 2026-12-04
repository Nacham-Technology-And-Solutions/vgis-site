import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { projects } from "@/content/projects";
import { brandForProject } from "@/content/brands";

/**
 * Share (Open Graph) card for 2D brand projects that have no project images of their own:
 * the brand's logo on its own colour, with the project name. Every project page gets its own share image.
 * Static: one PNG per brand project at build time.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const brandProjects = () => projects.filter((p) => !p.images.length && brandForProject(p.slug)?.logo.src.endsWith(".png"));
export function generateStaticParams() {
  return brandProjects().map((p) => ({ slug: p.slug }));
}

async function bebas() {
  const css = await (await fetch("https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap")).text();
  const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  return url ? (await fetch(url)).arrayBuffer() : undefined;
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = brandProjects().find((x) => x.slug === slug);
  const b = p && brandForProject(p.slug);
  if (!p || !b) return new Response("Not found", { status: 404 });
  const [font, logo] = await Promise.all([bebas().catch(() => undefined), readFile(join(process.cwd(), "public", b.logo.src))]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  const w = Math.min(560, Math.round((300 * b.logo.width) / b.logo.height));
  const h = Math.round((w * b.logo.height) / b.logo.width);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", fontFamily: "Bebas" }}>
        <div style={{ width: 720, display: "flex", alignItems: "center", justifyContent: "center", background: b.ground }}>
          <img src={logoSrc} width={w} height={h} alt="" />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#000", color: "#fff", padding: 56 }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, color: "#FF6600" }}>BRAND IDENTITY</div>
          <div style={{ display: "flex", fontSize: 76, lineHeight: 0.95 }}>{p.name}</div>
          <div style={{ display: "flex", fontSize: 28, color: "#B5B5B5", letterSpacing: 2 }}>BY VGIS® · ABUJA</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, ...(font ? { fonts: [{ name: "Bebas", data: font, style: "normal" as const, weight: 400 as const }] } : {}) },
  );
}

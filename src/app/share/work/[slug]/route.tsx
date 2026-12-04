import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { projects } from "@/content/projects";
import { brandForProject } from "@/content/brands";

/**
 * Share (Open Graph) card for every project page, 1200×630: the project's lead render (brand projects: the logo on the
 * brand's own colour) beside its name, discipline and the VGIS credit. Each project page shares its own card.
 * Static: one PNG per project at build time.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

/** Brand projects use their logo (PNG); everything else its lead image. A project with neither gets no card. */
const logoFor = (slug: string) => {
  const b = brandForProject(slug);
  return b?.logo.src.endsWith(".png") ? b : undefined;
};
const carded = () => projects.filter((p) => logoFor(p.slug) || /\.(jpe?g|png)$/i.test(p.images[0]?.src ?? ""));
export function generateStaticParams() {
  return carded().map((p) => ({ slug: p.slug }));
}

const dataUri = (buf: Buffer, src: string) => `data:image/${/\.png$/i.test(src) ? "png" : "jpeg"};base64,${buf.toString("base64")}`;

function Panel({ label, name }: { label: string; name: string }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#000", color: "#fff", padding: 56 }}>
      <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, color: "#FF6600" }}>{label.toUpperCase()}</div>
      <div style={{ display: "flex", fontSize: name.length > 22 ? 62 : 76, lineHeight: 0.95 }}>{name}</div>
      <div style={{ display: "flex", fontSize: 28, color: "#B5B5B5", letterSpacing: 2 }}>BY VGIS® · ABUJA</div>
    </div>
  );
}

async function bebas() {
  const css = await (await fetch("https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap")).text();
  const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  return url ? (await fetch(url)).arrayBuffer() : undefined;
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = carded().find((x) => x.slug === slug);
  if (!p) return new Response("Not found", { status: 404 });
  const b = logoFor(p.slug);
  const src = b ? b.logo.src : p.images[0].src;
  const [font, file] = await Promise.all([bebas().catch(() => undefined), readFile(join(process.cwd(), "public", src))]);
  const img = dataUri(file, src);
  let left;
  if (b) {
    const w = Math.min(560, Math.round((300 * b.logo.width) / b.logo.height));
    const h = Math.round((w * b.logo.height) / b.logo.width);
    left = (
      <div style={{ width: 720, display: "flex", alignItems: "center", justifyContent: "center", background: b.ground }}>
        <img src={img} width={w} height={h} alt="" />
      </div>
    );
  } else {
    left = (
      <div style={{ width: 780, display: "flex", background: "#000" }}>
        <img src={img} width={780} height={630} alt="" style={{ objectFit: "cover" }} />
      </div>
    );
  }
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", fontFamily: "Bebas" }}>
        {left}
        <Panel label={b ? "Brand identity" : "Case study"} name={p.name} />
      </div>
    ),
    { width: 1200, height: 630, ...(font ? { fonts: [{ name: "Bebas", data: font, style: "normal" as const, weight: 400 as const }] } : {}) },
  );
}

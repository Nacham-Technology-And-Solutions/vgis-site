/**
 * Outbound links to a client's or product's own website carry UTM tags, so their analytics show the visit came from
 * 3dvgis.com and which project page sent it. Only for links a visitor clicks: JSON-LD and other structured data keep
 * the clean URL.
 *   utm_source=3dvgis.com · utm_medium=referral · utm_campaign=portfolio · utm_content=<project slug>
 */
export function withUtm(url: string, content?: string): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return url;
  }
  if (u.hostname === "3dvgis.com" || u.hostname.endsWith(".3dvgis.com")) return url;
  const tags: Record<string, string | undefined> = {
    utm_source: "3dvgis.com",
    utm_medium: "referral",
    utm_campaign: "portfolio",
    utm_content: content,
  };
  for (const [k, v] of Object.entries(tags)) if (v && !u.searchParams.has(k)) u.searchParams.set(k, v);
  return u.toString();
}

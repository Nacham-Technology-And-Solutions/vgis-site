/**
 * Films on the VGIS YouTube channel (@3DVGIS) that the site embeds, with their real YouTube data:
 * title (main part, emoji removed), upload date and length as YouTube publishes them (read from each public watch page, 4 Dec 2026).
 * Used for the VideoObject markup and the "Published" line under each film. Add a film here when you embed it:
 * the build fails if an embedded YouTube ID has no record, so no film goes out without its real date.
 */
export type Film = {
  id: string;
  title: string;
  /** ISO 8601, as YouTube reports it. */
  uploadDate: string;
  /** ISO 8601 duration. */
  duration: string;
  /** YouTube thumbnail size to use: maxresdefault unless the video has none. */
  thumb?: "hqdefault";
};

export const films: Film[] = [
  { id: "-koyJNnva7c", title: "Victoria Mansion", uploadDate: "2025-07-21T00:00:00-07:00", duration: "PT1M3S" },
  { id: "0r-qt-4VQ-c", title: "3D Coco Jerk Restaurant Visual Representation", uploadDate: "2025-07-08T06:07:47-07:00", duration: "PT36S" },
  { id: "2UTWugC8Ua0", title: "Down Town Castries", uploadDate: "2026-11-13T13:04:15-08:00", duration: "PT2M33S" },
  { id: "4R3iCfezymk", title: "Windi Interior", uploadDate: "2025-07-25T00:00:04-07:00", duration: "PT40S" },
  { id: "7gzZxbAmEDo", title: "Spicy Kingdom: Modern Restaurant 3D Visualization", uploadDate: "2025-06-30T11:14:13-07:00", duration: "PT2M4S" },
  { id: "AUlDXZ77hNU", title: "Royalty Assisted Living Infrastructure Design", uploadDate: "2025-06-23T10:13:46-07:00", duration: "PT1M46S" },
  { id: "JDwPdqwSRZY", title: "Michael Nwosu", uploadDate: "2026-11-14T01:10:16-08:00", duration: "PT55S" },
  { id: "JntxnlI-05Q", title: "L-Shaped House Design", uploadDate: "2025-07-20T02:07:59-07:00", duration: "PT20S" },
  { id: "Rz3Wcjm2esc", title: "Lucian Afri Complex", uploadDate: "2025-07-04T11:22:41-07:00", duration: "PT1M6S" },
  { id: "S8_k2hXenG0", title: "St Helen Hotel", uploadDate: "2026-11-14T01:08:50-08:00", duration: "PT1M43S" },
  { id: "TEF01EG6-S4", title: "HEBRON CITY: FUTURE-READY URBAN MASTERPIECE", uploadDate: "2025-07-15T16:37:21-07:00", duration: "PT1M0S", thumb: "hqdefault" },
  { id: "ZdPqh6-2LIc", title: "Lewis Street, Down Town Castries", uploadDate: "2026-11-13T13:05:43-08:00", duration: "PT1M0S" },
  { id: "awoQ71d9FA4", title: "3D Kavacha Garden Walkthrough", uploadDate: "2025-07-11T02:23:08-07:00", duration: "PT1M31S" },
  { id: "bIE4Q3VNdTI", title: "3D Visualization of Cederwood Estate: Virtual Property Tour", uploadDate: "2025-06-17T05:43:46-07:00", duration: "PT6M10S" },
  { id: "ubezyzQSEzM", title: "Akaboukwu Residence", uploadDate: "2026-11-14T01:09:34-08:00", duration: "PT44S" },
  { id: "ycldrBMGe7U", title: "3D Restaurant Renovation", uploadDate: "2025-06-20T08:52:08-07:00", duration: "PT30S" },
  { id: "5D5I3You7a0", title: "Zawumi", uploadDate: "2026-11-14T01:56:25-08:00", duration: "PT1M55S" },
  { id: "soBzGNqjSRU", title: "Can You Behold Him", uploadDate: "2026-11-14T01:57:32-08:00", duration: "PT2M17S" },
  { id: "7_fJj3rUV9s", title: "GlazeWorkings Ad 1", uploadDate: "2026-11-14T02:16:57-08:00", duration: "PT1M31S" },
  { id: "2J5jJ0o0BQU", title: "GlazeWorkings Ad 2", uploadDate: "2026-11-14T02:25:00-08:00", duration: "PT1M17S" },
  { id: "0vSlMFgsLxo", title: "GlazeWorkings Ad 3", uploadDate: "2026-11-14T02:32:00-08:00", duration: "PT1M27S" },
  { id: "HBgwS2Cz6Ws", title: "GlazeWorkings Ad 4", uploadDate: "2026-11-14T02:43:00-08:00", duration: "PT1M8S" },
  { id: "Fl9rCyM4uOQ", title: "GlazeWorkings Ad 5", uploadDate: "2026-11-14T02:55:02-08:00", duration: "PT1M6S" },
  { id: "Ijm3zSkqBi4", title: "GlazeWorkings Ad 6", uploadDate: "2026-11-14T03:00:00-08:00", duration: "PT1M1S" },
  { id: "p4pdvVt29II", title: "GlazeWorkings Ad 7", uploadDate: "2026-11-14T03:14:04-08:00", duration: "PT1M12S" },
];

const byId = new Map(films.map((f) => [f.id, f]));

export function getFilm(id: string): Film {
  const f = byId.get(id);
  if (!f) throw new Error(`YouTube film ${id} has no record in films.ts (title, upload date, length)`);
  return f;
}

export const filmThumb = (f: Film) => `https://i.ytimg.com/vi/${f.id}/${f.thumb ?? "maxresdefault"}.jpg`;
export const filmWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const filmEmbedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}`;

/** "21 July 2025" */
export const filmDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });

import { masechta, published, shiur } from "@/lib/catalog";
import { dafRange } from "@/lib/daf";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return published().filter((s) => s.chapters.length).map((s) => ({ masechta: s.masechta, number: String(s.number) }));
}

/** Podcasting 2.0 chapters (JSON Chapters 1.2.0), for podcast:chapters. Each chapter links to its moment on the site. */
export async function GET(_: Request, { params }: { params: Promise<{ masechta: string; number: string }> }) {
  const p = await params;
  const s = shiur(p.masechta, Number(p.number)), m = masechta(p.masechta);
  if (!s || !m) return new Response("Not found", { status: 404 });
  const page = `${SITE.url}/${s.masechta}/${s.number}`;
  const body = {
    version: "1.2.0",
    title: `Ein Yaakov ${m.name} ${dafRange(s)}: ${s.title}`,
    podcastName: SITE.name,
    author: SITE.rav,
    chapters: [...s.chapters].sort((a, b) => a.start - b.start).map((c) => ({ startTime: c.start, title: c.title, url: `${page}#t=${c.start}` })),
  };
  return new Response(JSON.stringify(body, null, 1), { headers: { "Content-Type": "application/json+chapters; charset=utf-8" } });
}

import { published, shiur } from "@/lib/catalog";
import { tidy } from "@/lib/transcript";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return published().filter((s) => s.transcript_public !== false && s.transcript.length)
    .map((s) => ({ masechta: s.masechta, number: String(s.number) }));
}

const ts = (sec: number) => {
  const ms = Math.round(sec * 1000);
  return [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60]
    .map((n) => String(n).padStart(2, "0")).join(":") + "." + String(ms % 1000).padStart(3, "0");
};

/** The automatic transcript as WebVTT, one cue per paragraph, for podcast:transcript. */
export async function GET(_: Request, { params }: { params: Promise<{ masechta: string; number: string }> }) {
  const p = await params;
  const s = shiur(p.masechta, Number(p.number));
  if (!s || s.transcript_public === false) return new Response("Not found", { status: 404 });
  const paras = [...s.transcript].sort((a, b) => a.start - b.start);
  const cues = paras.map((q, i) => {
    const end = Math.max(q.start + 1, paras[i + 1]?.start ?? s.audio.duration_sec);
    return `${ts(q.start)} --> ${ts(end)}\n${tidy(q.text).replace(/-->/g, "->")}`;
  });
  return new Response(`WEBVTT\n\n${cues.join("\n\n")}\n`, { headers: { "Content-Type": "text/vtt; charset=utf-8" } });
}

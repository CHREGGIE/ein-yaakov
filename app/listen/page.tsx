import type { Metadata } from "next";
import Link from "next/link";
import { lite, newest } from "@/lib/catalog";
import { dafRange } from "@/lib/daf";
import { SITE } from "@/lib/site";
import { APPS } from "@/components/Listen";
import { PlayButton } from "@/components/Player";

export const metadata: Metadata = {
  title: "Listen",
  description: `Where to listen to ${SITE.name}: Spotify, Apple Podcasts, 24Six, YouTube and every podcast app, or right here on the site.`,
  alternates: { canonical: "/listen" },
};

/** One link for flyers, WhatsApp and signatures: every place to hear the shiur. */
export default function ListenPage() {
  const first = newest()[0];
  const latest = first ? lite(first) : null;
  const apps = [{ key: "spotify", label: "Spotify" } as const, ...APPS].filter((a) => SITE.listen[a.key]);
  return (
    <section className="prose listen-page">
      <span className="eyebrow">Listen</span>
      <h1 className="title">{SITE.name}</h1>
      <p>A new shiur every week, given {SITE.when} at {SITE.shul}. Follow it in your podcast app and each new shiur arrives on its own.</p>
      <div className="listen-list">
        {apps.map((a) => <a key={a.key} className="btn" href={SITE.listen[a.key]} target="_blank" rel="noopener">{a.label}</a>)}
        <a className="btn ghost" href="/feed.xml">Any other app: RSS feed</a>
      </div>
      <p className="muted-s">In any other podcast app, search for &ldquo;Ein Yaakov Fogelman&rdquo;, or add the feed <code>{SITE.url}/feed.xml</code>.</p>
      {latest && (
        <div className="week listen-latest">
          <span className="eyebrow">Or listen right here</span>
          <div className="week-ep">
            <PlayButton s={latest} variant="big" />
            <Link href={latest.href}><span className="ep-meta num">{latest.masechtaName} {dafRange(latest)}</span><span className="week-title">{latest.title}</span></Link>
          </div>
          <p><Link href="/">Browse the whole library</Link></p>
        </div>
      )}
    </section>
  );
}

import Link from "next/link";
import { inOrder, lite, masechtos, newest, shiur } from "@/lib/catalog";
import { dafRange, fmtDate, mins } from "@/lib/daf";
import { SITE } from "@/lib/site";
import { Cover } from "@/components/Cover";
import { Library } from "@/components/Library";
import { PlayButton } from "@/components/Player";
import { Listen } from "@/components/Listen";
import { RavPhoto } from "@/components/RavPhoto";
import { SideBlocks } from "@/components/Side";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const all = inOrder().map(lite);
  const first = newest()[0];
  if (!first) return (
    <section className="prose"><h1 className="title">{SITE.name}</h1><p>The first shiurim are being prepared and will appear here soon.</p></section>
  );
  const latest = lite(first);
  const ms = masechtos();
  const hours = Math.round(all.reduce((a, s) => a + s.audio.duration_sec, 0) / 3600);
  return (
    <div className="layout home">
      <div className="side-top">
        <Cover />
        <div className="rav"><RavPhoto /><div className="by"><h1 className="show-name">{SITE.short}<span className="sm-only"> with {SITE.rav}</span></h1><span className="lg-only">Given by<b>{SITE.rav}</b></span><span className="sched">Tuesdays 8pm · Itchkes Shtiebel</span></div></div>
        <Listen />
      </div>
      <div className="side-more"><SideBlocks /></div>
      <section className="main-col">
        <p className="lede"><b>{SITE.name}</b>, a weekly shiur on the aggados of the Gemara. Follow along each week, or learn at your own pace from the library.</p>
        <div className="week">
          <div className="week-top"><span className="eyebrow">Latest shiur</span>
            <span className="now">Now learning <b>{latest.masechtaName}</b><span className="he" lang="he">{latest.masechtaHe}</span></span></div>
          <div className="week-ep">
            <PlayButton s={latest} variant="big" />
            <Link href={latest.href}>
              <span className="ep-meta num"><span>{latest.masechtaName} {dafRange(latest)}</span>{latest.given_on && <span className="dot">{fmtDate(latest.given_on)}</span>}<span className="dot">{mins(latest.audio.duration_sec)}</span></span>
              <span className="week-title">{latest.title}</span>
            </Link>
          </div>
          <p>{latest.summary}</p>
          <div className="week-sub"><span>A new shiur every week in your podcast app</span>
            <Listen onAccent compact /></div>
        </div>
        <NewHere first={all[0]} latest={latest} />
        <div className="lib-head">
          <div><span className="eyebrow">The library</span><h2 className="h2">Every shiur, by masechta</h2>
            <p>Start any masechta from the beginning, jump to a daf, or search for a topic.</p></div>
          <div className="stats num">
            <div className="stat"><small>Shiurim</small><b>{all.length}</b></div>
            <div className="stat"><small>Masechtos</small><b>{ms.length}</b></div>
            <div className="stat"><small>Hours</small><b>{hours}</b></div>
          </div>
        </div>
        <Library masechtos={ms} shiurim={all} />
      </section>
    </div>
  );
}

/** "New to Ein Yaakov?": three ways in for someone who has never heard the shiur. */
function NewHere({ first, latest }: { first?: ReturnType<typeof lite>; latest: ReturnType<typeof lite> }) {
  const f = SITE.featuredStory;
  const fs = shiur(f.masechta, f.number);
  const ch = fs?.chapters.find((c) => c.title === f.chapter);
  const season = inOrder().find((s) => s.in_feed);
  const start = season ? lite(season) : first;
  return (
    <section className="new-here" aria-labelledby="new-h">
      <h2 id="new-h" className="h2">New to Ein Yaakov?</h2>
      <div className="new-cards">
        {start && <Link className="new-card" href={start.href}><small>Start from the beginning</small><b>{start.masechtaName}, shiur 1</b><span>{start.title}</span></Link>}
        <Link className="new-card" href={latest.href}><small>Join this week&apos;s learning</small><b>{latest.masechtaName} {dafRange(latest)}</b><span>{latest.title}</span></Link>
        {fs && ch && <Link className="new-card" href={`/${fs.masechta}/${fs.number}#t=${ch.start}`}><small>Hear a story from the Gemara</small><b>{f.blurb}</b><span>Starts {Math.floor(ch.start / 60)}:{String(ch.start % 60).padStart(2, "0")} into {fs.masechta[0].toUpperCase() + fs.masechta.slice(1)} shiur {fs.number}</span></Link>}
      </div>
    </section>
  );
}

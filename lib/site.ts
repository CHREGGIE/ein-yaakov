export const SITE = {
  name: "Ein Yaakov with Rabbi Chaim Fogelman",
  short: "Ein Yaakov",
  rav: "Rabbi Chaim Fogelman",
  shul: "the Itchkes Shtiebel",
  when: "Tuesday nights at 8pm",
  description:
    "A weekly shiur on the aggados of the Gemara as collected in the Ein Yaakov, masechta by masechta, with Rabbi Chaim Fogelman.",
  /** The show description podcast apps display. Plain text; keep under 4,000 characters. */
  podcastDescription:
    "Discover the stories, wisdom and timeless lessons of the Gemara with Rabbi Chaim Fogelman. " +
    "In this weekly English shiur, Rabbi Fogelman learns the Ein Yaakov, the classic collection of the aggados of the Talmud, and brings the teachings of Chazal to life through stories, insights and lessons for everyday living. " +
    "He reads the Gemara inside with Rashi, the Maharsha and the commentaries printed alongside it, masechta by masechta, starting with Kesuvos. " +
    "Join the weekly learning, given Tuesday nights at the Itchkes Shtiebel, or explore the growing library of shiurim, each with a summary, sources, chapters and a transcript, at einyaakovshiur.com.",
  /** podcast:guid: UUIDv5 of "www.einyaakovshiur.com/feed.xml" (Podcasting 2.0 namespace). Never change it. */
  podcastGuid: "71d03337-7594-5f4f-842a-03d5ebce0e48",
  // SITE_URL wins; otherwise use the production domain Vercel exposes to every build.
  url: (process.env.SITE_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  audioBase: (process.env.AUDIO_BASE_URL || "").replace(/\/$/, ""),
  /** Route enclosure URLs through op3.dev for open download stats (op3.dev/show/<podcastGuid>). OP3=0 turns it off. */
  op3: process.env.OP3 !== "0",
  ownerName: process.env.PODCAST_OWNER_NAME || "",
  ownerEmail: process.env.PODCAST_OWNER_EMAIL || "",
  /** "New to Ein Yaakov?" on the home page: one Gemara story to start with (a chapter of a published shiur). */
  featuredStory: { masechta: "kesuvos", number: 11, chapter: "\"Show me my place\"", blurb: "Rabbi Yehoshua ben Levi and the Angel of Death" },
  /** Show pages in the podcast apps, in the order they're shown. Each link appears once it's set. */
  listen: {
    spotify: process.env.SPOTIFY_URL || "https://open.spotify.com/show/06NyPmLt9e35F8Yc402QlW",
    apple: process.env.APPLE_PODCASTS_URL || "https://podcasts.apple.com/us/podcast/ein-yaakov-with-rabbi-fogelman/id6830361751",
    sixfour: process.env.SIXFOUR_URL || "",
    youtube: process.env.YOUTUBE_URL || "",
    amazon: "https://music.amazon.com/podcasts/8377bbda-5e83-4a04-b099-99c8e978fd0c/ein-yaakov-with-rabbi-fogelman",
    iheart: "https://www.iheart.com/podcast/269-ein-yaakov-with-rabbi-foge-349137341/",
  },
};

export const SEDARIM: Record<string, [string, string]> = {
  zeraim: ["Zeraim", "זרעים"], moed: ["Moed", "מועד"], nashim: ["Nashim", "נשים"],
  nezikin: ["Nezikin", "נזיקין"], kodashim: ["Kodashim", "קדשים"], taharos: ["Taharos", "טהרות"],
};

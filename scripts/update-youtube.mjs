// Refreshes js/youtube-videos.js from the channel's public YouTube feed.
// Run by .github/workflows/update-youtube.yml once a day, or by hand:
//   node scripts/update-youtube.mjs
// No API key and no dependencies: the feed is public and lists the 15 newest uploads.

import { writeFile } from "node:fs/promises";

const CHANNEL_ID = "UCFUpGc246iC45c550RppUaA"; // youtube.com/@vastubynitesh
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const OUTPUT = new URL("../js/youtube-videos.js", import.meta.url);

const decode = (text) => text
  .replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'")
  .replace(/&amp;/g, "&");

const res = await fetch(FEED_URL, { headers: { "User-Agent": "Mozilla/5.0 (video list refresh)" } });
if (!res.ok) throw new Error(`YouTube feed request failed: ${res.status}`);
const xml = await res.text();

const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, entry]) => {
  const pick = (re) => (entry.match(re) || [])[1] || "";
  const id = pick(/<yt:videoId>([^<]+)<\/yt:videoId>/);
  const url = pick(/<link rel="alternate" href="([^"]+)"/);
  return {
    id,
    title: decode(pick(/<title>([^<]*)<\/title>/)).trim(),
    published: pick(/<published>([^<]+)<\/published>/).slice(0, 10),
    isShort: url.includes("/shorts/")
  };
}).filter(v => /^[\w-]{11}$/.test(v.id) && v.title);

// Never overwrite a good list with an empty one if YouTube returns something unexpected
if (videos.length === 0) throw new Error("No videos found in the feed; keeping the existing list.");

const file = `/**
 * Latest YouTube uploads for the home page video section.
 * GENERATED FILE - do not edit by hand. Refreshed by scripts/update-youtube.mjs.
 */
const YOUTUBE_VIDEOS = ${JSON.stringify(videos, null, 2)};
`;

await writeFile(OUTPUT, file, "utf8");
console.log(`Wrote ${videos.length} videos to js/youtube-videos.js`);

/* ==========================================================
   드림유스 유튜브 최신 영상 — 홈 '이번 주 말씀'이 자동으로 바뀌게
   1) 유튜브 RSS로 최신 영상(쇼츠 제외)의 제목·설명을 읽고
   2) RSS가 안 되면 채널 동영상 탭과 영상 페이지에서 읽어요.
   API 키가 필요 없고, 결과는 30분 동안 캐시해요.
   ========================================================== */

const DEFAULT_CHANNEL = "UCIvqMEbcqsIbx544v1_Pi-w"; // @dream_youth
const CACHE_SECONDS = 1800;
const UA = "Mozilla/5.0 (compatible; DreamyouthSite/1.0)";

const decodeXml = (s = "") =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");

const decodeJsonString = (s) => { try { return JSON.parse(`"${s}"`); } catch { return s; } };

// 설명에서 "- 제목: …", "- 본문: …"을 찾아 설교 제목·본문으로 써요
function sermon(description = "") {
  const pick = (label) => description.match(new RegExp(`${label}\\s*[:：]\\s*(.+)`))?.[1]?.trim() || "";
  const passage = pick("본문");
  let text = "";
  const at = passage ? description.indexOf(passage) : -1;
  if (at >= 0) text = description.slice(at + passage.length).replace(/^\s+/, "").split(/\n\s*\n|\n■/)[0].trim();
  return { title: pick("제목"), passage: passage.replace(/\s*\([^)]*\)\s*$/, ""), text: text.slice(0, 400) };
}

function video(id, title, description, published) {
  return {
    sermon: sermon(description || ""),
    id,
    title: (title || "").trim(),
    description: (description || "").trim().slice(0, 600),
    published: published || "",
    url: `https://www.youtube.com/watch?v=${id}`,
    thumb: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    thumbFallback: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

async function fromRss(channel) {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel}`, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`rss ${res.status}`);
  const xml = await res.text();
  for (const entry of xml.split("<entry>").slice(1)) {
    const link = entry.match(/<link rel="alternate" href="([^"]+)"/)?.[1] || "";
    if (link.includes("/shorts/")) continue; // 쇼츠는 건너뛰기
    const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    if (!id) continue;
    return video(
      id,
      decodeXml(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]),
      decodeXml(entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1]),
      entry.match(/<published>([^<]+)<\/published>/)?.[1]?.slice(0, 10),
    );
  }
  throw new Error("rss empty");
}

async function fromPages(channel) {
  const res = await fetch(`https://www.youtube.com/channel/${channel}/videos?hl=ko`, { headers: { "User-Agent": UA, "Accept-Language": "ko" } });
  if (!res.ok) throw new Error(`videos ${res.status}`);
  const html = await res.text();
  const at = html.indexOf('"lockupViewModel":{');
  const chunk = at >= 0 ? html.slice(at, at + 30000) : html;
  const id = chunk.match(/"contentId":"([\w-]{11})"/)?.[1] || html.match(/"videoId":"([\w-]{11})"/)?.[1];
  if (!id) throw new Error("no video");
  let title = decodeJsonString(chunk.match(/"lockupMetadataViewModel":\{"title":\{"content":"((?:[^"\\]|\\.)*)"/)?.[1] || "");
  let description = "";
  let published = "";
  try {
    const w = await fetch(`https://www.youtube.com/watch?v=${id}&hl=ko`, { headers: { "User-Agent": UA, "Accept-Language": "ko" } });
    const page = await w.text();
    description = decodeJsonString(page.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/)?.[1] || "");
    if (!title) title = decodeJsonString(page.match(/"title":"((?:[^"\\]|\\.)*)","lengthSeconds"/)?.[1] || "");
    published = page.match(/"publishDate":"(\d{4}-\d{2}-\d{2})/)?.[1] || "";
  } catch { /* 설명 없이도 괜찮아요 */ }
  return video(id, title, description, published);
}

export async function latestYoutube(env) {
  const channel = env.YT_CHANNEL_ID || DEFAULT_CHANNEL;
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new Request(`https://cache.dreamyouth.internal/yt-latest/${channel}`);
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return hit.json();
  }
  let data;
  try {
    data = await fromRss(channel);
  } catch {
    data = await fromPages(channel);
  }
  if (cache) {
    await cache.put(key, new Response(JSON.stringify(data), { headers: { "Cache-Control": `max-age=${CACHE_SECONDS}`, "Content-Type": "application/json" } }));
  }
  return data;
}

import { Router } from "express";

const router = Router();

type Tag = "Tournament" | "Transfers" | "Injuries";

interface NewsItem {
  id: string;
  title: string;
  summary: string[];
  content: string;
  source: string;
  timestamp: string;
  tags: Tag[];
  readingTime: string;
  imageColor: string;
  imageUrl: string | null;
  url: string | null;
  aiSummary: boolean;
}

interface CacheEntry {
  data: NewsItem[];
  fetchedAt: number;
}

let cache: CacheEntry | null = null;
const CACHE_TTL_MS = 5 * 60 * 1000;

const IMAGE_COLORS = [
  "#0f2a1a", "#2a0f0f", "#0f1a2a", "#1a0f2a",
  "#2a1f0f", "#0f2a2a", "#1f2a0f", "#2a0f1f",
];

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins} mins ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function detectTags(text: string): Tag[] {
  const lower = text.toLowerCase();
  const tags: Tag[] = [];
  if (/transfer|sign(ed|ing)?|deal|contract|fee|bid|move|arrival/.test(lower))
    tags.push("Transfers");
  if (/injur|injury|sidelined|doubt|scan|fitness|surgery|out for/.test(lower))
    tags.push("Injuries");
  if (tags.length === 0) tags.push("Tournament");
  return tags;
}

function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).length;
  const mins = Math.max(1, Math.round(words / 200));
  return `${mins} min read`;
}

function buildSummary(text: string): string[] {
  if (!text) return [];
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.trim().length > 15)
    .slice(0, 3);
  return sentences.length ? sentences : [text.slice(0, 140)];
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// ── NewsAPI.org ──────────────────────────────────────────────────────────────
async function fetchNewsApi(apiKey: string): Promise<NewsItem[]> {
  const q = encodeURIComponent(
    "FIFA World Cup 2026 OR football World Cup soccer"
  );
  const url = `https://newsapi.org/v2/everything?q=${q}&language=en&sortBy=publishedAt&pageSize=25&apiKey=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`NewsAPI ${res.status}`);
  const data = (await res.json()) as {
    articles: {
      title: string;
      description: string | null;
      content: string | null;
      source: { name: string };
      publishedAt: string;
      urlToImage: string | null;
      url: string;
    }[];
  };

  return (data.articles ?? [])
    .filter((a) => a.title && a.title !== "[Removed]")
    .map((a, i) => {
      const desc = a.description ?? "";
      const rawContent = (a.content ?? "").replace(/\[\+\d+ chars\]$/, "").trim();
      const content = rawContent.length > desc.length ? rawContent : desc;
      return {
        id: `na-${i}-${Date.now()}`,
        title: a.title,
        summary: buildSummary(desc),
        content: content || desc,
        source: a.source.name,
        timestamp: relativeTime(a.publishedAt),
        tags: detectTags(`${a.title} ${desc}`),
        readingTime: estimateReadTime(content || desc),
        imageColor: IMAGE_COLORS[i % IMAGE_COLORS.length],
        imageUrl: a.urlToImage,
        url: a.url,
        aiSummary: false,
      };
    });
}

// ── The Guardian ─────────────────────────────────────────────────────────────
async function fetchGuardian(): Promise<NewsItem[]> {
  const q = encodeURIComponent("FIFA World Cup 2026 football");
  const fields = "trailText,headline,thumbnail,body";
  const url = `https://content.guardianapis.com/search?q=${q}&section=football&api-key=test&show-fields=${fields}&page-size=20&order-by=newest`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Guardian ${res.status}`);
  const data = (await res.json()) as {
    response: {
      results: {
        id: string;
        webTitle: string;
        webUrl: string;
        webPublicationDate: string;
        fields?: {
          trailText?: string;
          headline?: string;
          thumbnail?: string;
          body?: string;
        };
      }[];
    };
  };

  return (data.response?.results ?? []).map((r, i) => {
    const title = r.fields?.headline ?? r.webTitle;
    const desc = stripHtml(r.fields?.trailText ?? "");
    const body = r.fields?.body ? stripHtml(r.fields.body) : desc;
    return {
      id: `gu-${i}-${Date.now()}`,
      title,
      summary: buildSummary(desc),
      content: body || desc,
      source: "The Guardian",
      timestamp: relativeTime(r.webPublicationDate),
      tags: detectTags(`${title} ${desc}`),
      readingTime: estimateReadTime(body || desc),
      imageColor: IMAGE_COLORS[(i + 4) % IMAGE_COLORS.length],
      imageUrl: r.fields?.thumbnail ?? null,
      url: r.webUrl,
      aiSummary: false,
    };
  });
}

// ── BBC Sport RSS ─────────────────────────────────────────────────────────────
function extractCdata(block: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\/${tag}>|<${tag}[^>]*>([\\s\\S]*?)<\/${tag}>`, "i");
  const m = block.match(re);
  return m ? stripHtml((m[1] ?? m[2] ?? "").trim()) : "";
}

function extractAttr(block: string, pattern: RegExp): string {
  const m = block.match(pattern);
  return m ? m[1] : "";
}

async function fetchBbcRss(): Promise<NewsItem[]> {
  const res = await fetch("https://feeds.bbci.co.uk/sport/football/rss.xml", {
    headers: { "User-Agent": "WorldCupCompanion/1.0" },
  });
  if (!res.ok) throw new Error(`BBC RSS ${res.status}`);
  const xml = await res.text();

  const items: string[] = [];
  const itemRe = /<item>([\s\S]*?)<\/item>/g;
  let m: RegExpExecArray | null;
  while ((m = itemRe.exec(xml)) !== null) items.push(m[1]);

  const footballKeywords = /world cup|fifa|football|soccer|premier league|champions league|transfer/i;

  return items
    .filter((item) => footballKeywords.test(extractCdata(item, "title")))
    .slice(0, 20)
    .map((item, i) => {
      const title = extractCdata(item, "title");
      const desc = extractCdata(item, "description");
      const pubDate = extractCdata(item, "pubDate");
      const link = extractCdata(item, "link") || extractAttr(item, /<link>([^<]+)<\/link>/i);
      const imageUrl =
        extractAttr(item, /media:thumbnail[^>]+url="([^"]+)"/) ||
        extractAttr(item, /enclosure[^>]+url="([^"]+)"/) ||
        null;

      const ts = pubDate ? relativeTime(new Date(pubDate).toISOString()) : "recently";
      return {
        id: `bbc-${i}-${Date.now()}`,
        title,
        summary: buildSummary(desc),
        content: desc,
        source: "BBC Sport",
        timestamp: ts,
        tags: detectTags(`${title} ${desc}`),
        readingTime: estimateReadTime(desc),
        imageColor: IMAGE_COLORS[(i + 2) % IMAGE_COLORS.length],
        imageUrl,
        url: link || null,
        aiSummary: false,
      };
    });
}

// ── Merge & dedupe ────────────────────────────────────────────────────────────
router.get("/news", async (req, res) => {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    res.json({ articles: cache.data, cached: true });
    return;
  }

  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey) {
    req.log.error("NEWS_API_KEY is not set");
    res.status(500).json({ error: "News service not configured" });
    return;
  }

  const [newsApiResult, guardianResult, bbcResult] = await Promise.allSettled([
    fetchNewsApi(apiKey),
    fetchGuardian(),
    fetchBbcRss(),
  ]);

  const newsApiItems = newsApiResult.status === "fulfilled" ? newsApiResult.value : [];
  const guardianItems = guardianResult.status === "fulfilled" ? guardianResult.value : [];
  const bbcItems = bbcResult.status === "fulfilled" ? bbcResult.value : [];

  if (newsApiResult.status === "rejected")
    req.log.error({ err: newsApiResult.reason }, "NewsAPI fetch failed");
  if (guardianResult.status === "rejected")
    req.log.error({ err: guardianResult.reason }, "Guardian fetch failed");
  if (bbcResult.status === "rejected")
    req.log.error({ err: bbcResult.reason }, "BBC RSS fetch failed");

  const seen = new Set<string>();
  const merged: NewsItem[] = [];

  for (const item of [...guardianItems, ...bbcItems, ...newsApiItems]) {
    const key = item.title.slice(0, 55).toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!seen.has(key) && item.title.length > 10) {
      seen.add(key);
      merged.push(item);
    }
  }

  cache = { data: merged, fetchedAt: Date.now() };
  res.json({ articles: merged, cached: false });
});

export default router;

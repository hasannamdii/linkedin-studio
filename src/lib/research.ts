export type PlatformId =
  | "all"
  | "linkedin"
  | "reddit"
  | "x"
  | "instagram"
  | "tiktok"
  | "youtube"
  | "google";

export interface ResearchSnippet {
  platformId: Exclude<PlatformId, "all">;
  platform: string;
  author?: string;
  title: string;
  content: string;
  url: string;
}

const SITE_FILTERS: Record<Exclude<PlatformId, "all" | "google">, string> = {
  linkedin: "site:linkedin.com/posts",
  reddit: "site:reddit.com",
  x: "(site:x.com OR site:twitter.com)",
  instagram: "site:instagram.com",
  tiktok: "site:tiktok.com",
  youtube: "site:youtube.com",
};

const PLATFORM_LABELS: Record<Exclude<PlatformId, "all">, string> = {
  linkedin: "LinkedIn",
  reddit: "Reddit",
  x: "X / Twitter",
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  google: "Google",
};

function extractAuthorFromUrl(
  url: string,
  pid: Exclude<PlatformId, "all">
): string {
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    if (pid === "x" && parts[0]) return `@${parts[0]}`;
    if (pid === "reddit" && parts[0] === "r" && parts[1])
      return `r/${parts[1]}`;
    if (pid === "tiktok" && parts[0])
      return parts[0].startsWith("@") ? parts[0] : `@${parts[0]}`;
    if (pid === "instagram" && parts[0] && !["p", "reel", "reels", "explore"].includes(parts[0]))
      return `@${parts[0]}`;
    if (pid === "linkedin" && parts[1]) {
      const clean = parts[1].split("_")[0].split("-").slice(0, 2).join(" ");
      return clean || "LinkedIn Member";
    }
    return u.hostname.replace(/^www\./, "");
  } catch {
    return PLATFORM_LABELS[pid];
  }
}

function detectPlatformFromUrl(
  url: string,
  fallback: Exclude<PlatformId, "all">
): Exclude<PlatformId, "all"> {
  const u = url.toLowerCase();
  if (u.includes("linkedin.com")) return "linkedin";
  if (u.includes("reddit.com")) return "reddit";
  if (u.includes("x.com") || u.includes("twitter.com")) return "x";
  if (u.includes("instagram.com")) return "instagram";
  if (u.includes("tiktok.com")) return "tiktok";
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "youtube";
  return fallback;
}

/**
 * 100% Free Forever: Reddit Public JSON Search (no API key required)
 */
async function searchRedditFree(topic: string): Promise<ResearchSnippet[]> {
  try {
    const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(
      topic
    )}&sort=relevance&limit=10`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "web:signalhunt:v1.0 (by /u/signalhunt_app)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(5500),
    });
    if (res.ok) {
      const data = await res.json();
      const children = data?.data?.children ?? [];
      const items = children
        .map(
          (c: {
            data?: {
              title?: string;
              selftext?: string;
              permalink?: string;
              subreddit_name_prefixed?: string;
            };
          }) => {
            const p = c.data;
            if (!p?.title || !p?.permalink) return null;
            return {
              platformId: "reddit" as const,
              platform: p.subreddit_name_prefixed ?? "Reddit",
              author: p.subreddit_name_prefixed ?? "r/all",
              title: p.title,
              content: (p.selftext || p.title).slice(0, 280),
              url: `https://www.reddit.com${p.permalink}`,
            };
          }
        )
        .filter(Boolean) as ResearchSnippet[];
      if (items.length > 0) return items;
    }
  } catch {
    // fall through to PullPush
  }

  try {
    const ppUrl = `https://api.pullpush.io/reddit/search/submission/?q=${encodeURIComponent(
      topic
    )}&size=8`;
    const ppRes = await fetch(ppUrl, { signal: AbortSignal.timeout(5500) });
    if (!ppRes.ok) return [];
    const ppData = await ppRes.json();
    return (ppData?.data ?? [])
      .map(
        (p: {
          title?: string;
          selftext?: string;
          permalink?: string;
          subreddit?: string;
        }) => {
          if (!p?.title || !p?.permalink) return null;
          const sub = p.subreddit ? `r/${p.subreddit}` : "Reddit";
          return {
            platformId: "reddit" as const,
            platform: sub,
            author: sub,
            title: p.title,
            content: (p.selftext || p.title).slice(0, 280),
            url: p.permalink.startsWith("http")
              ? p.permalink
              : `https://www.reddit.com${p.permalink}`,
          };
        }
      )
      .filter(Boolean) as ResearchSnippet[];
  } catch {
    return [];
  }
}

/**
 * Free Forever: YouTube Data API v3 (10,000 free quota/day) if key provided
 */
async function searchYouTubeFree(
  topic: string,
  youtubeApiKey?: string
): Promise<ResearchSnippet[]> {
  if (!youtubeApiKey?.trim()) return [];
  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=5&q=${encodeURIComponent(
      topic
    )}&key=${encodeURIComponent(youtubeApiKey.trim())}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5500) });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items ?? []).map(
      (item: {
        id?: { videoId?: string };
        snippet?: { title?: string; description?: string };
      }) => ({
        platformId: "youtube" as const,
        platform: "YouTube",
        title: item.snippet?.title ?? "",
        content: (item.snippet?.description ?? "").slice(0, 260),
        url: `https://youtube.com/watch?v=${item.id?.videoId ?? ""}`,
      })
    );
  } catch {
    return [];
  }
}

async function searchTavily(
  query: string,
  fallbackPlatform: Exclude<PlatformId, "all">,
  tavilyApiKey: string,
  maxResults = 6
): Promise<ResearchSnippet[]> {
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: tavilyApiKey.trim(),
        query,
        search_depth: "basic",
        max_results: maxResults,
        include_answer: false,
      }),
      signal: AbortSignal.timeout(8500),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results ?? []).map(
      (r: { title?: string; content?: string; url?: string }) => {
        const url = r.url ?? "";
        const pid = detectPlatformFromUrl(url, fallbackPlatform);
        return {
          platformId: pid,
          platform: PLATFORM_LABELS[pid],
          author: extractAuthorFromUrl(url, pid),
          title: r.title ?? "",
          content: (r.content ?? "").slice(0, 280),
          url,
        };
      }
    );
  } catch {
    return [];
  }
}

function decodeDuckDuckGoUrl(rawHref: string): string {
  try {
    const full = rawHref.startsWith("//") ? `https:${rawHref}` : rawHref;
    const u = new URL(full);
    const uddg = u.searchParams.get("uddg");
    if (uddg) return decodeURIComponent(uddg);
    return full;
  } catch {
    return rawHref;
  }
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#0183;|&#183;/g, "·")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

async function searchBingFree(
  query: string,
  fallbackPlatform: Exclude<PlatformId, "all">
): Promise<ResearchSnippet[]> {
  try {
    const res = await fetch(
      `https://www.bing.com/search?q=${encodeURIComponent(query)}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!res.ok) return [];
    const html = await res.text();
    const snippets: ResearchSnippet[] = [];
    const blocks = [...html.matchAll(/<li class="b_algo"[^>]*>([\s\S]*?)<\/li>/g)];
    for (const b of blocks) {
      if (snippets.length >= 8) break;
      const chunk = b[1];
      const h2 = chunk.match(
        /<h2[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/
      );
      if (!h2) continue;
      let url = h2[1].replace(/&amp;/g, "&");
      const uMatch = url.match(/[?&]u=a1([^&]+)/);
      if (uMatch) {
        try {
          url = Buffer.from(
            uMatch[1].replace(/-/g, "+").replace(/_/g, "/"),
            "base64"
          ).toString("utf8");
        } catch {
          // keep original url
        }
      }
      if (!url.startsWith("http")) continue;
      const p = chunk.match(/<p[^>]*>([\s\S]*?)<\/p>/);
      const clean = (s: string) =>
        decodeHtmlEntities(s.replace(/<[^>]+>/g, ""));
      const pid = detectPlatformFromUrl(url, fallbackPlatform === "google" ? "google" : "google");
      snippets.push({
        platformId: pid,
        platform: PLATFORM_LABELS[pid],
        author: extractAuthorFromUrl(url, pid),
        title: clean(h2[2]),
        content: clean(p?.[1] ?? "").slice(0, 280),
        url,
      });
    }
    return snippets;
  } catch {
    return [];
  }
}

async function searchDuckDuckGoFree(
  query: string,
  fallbackPlatform: Exclude<PlatformId, "all">
): Promise<ResearchSnippet[]> {
  try {
    const res = await fetch(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        signal: AbortSignal.timeout(5500),
      }
    );
    if (!res.ok) return [];
    const html = await res.text();
    const snippets: ResearchSnippet[] = [];
    const regex =
      /<a[^>]*class="result__a"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<a[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(html)) !== null && snippets.length < 8) {
      const clean = (s: string) => s.replace(/<[^>]+>/g, "").trim();
      const url = decodeDuckDuckGoUrl(m[1]);
      if (!url.startsWith("http")) continue;
      const pid = detectPlatformFromUrl(url, fallbackPlatform);
      snippets.push({
        platformId: pid,
        platform: PLATFORM_LABELS[pid],
        author: extractAuthorFromUrl(url, pid),
        title: clean(m[2]),
        content: clean(m[3]).slice(0, 280),
        url,
      });
    }
    return snippets;
  } catch {
    return [];
  }
}

/**
 * In "All" mode, pick 1 from each distinct platform first so cards are a rich mix
 * (e.g., 1 LinkedIn, 1 Reddit, 1 X, 1 YouTube, 1 Instagram/TikTok/Google).
 */
function pickDiverseTop8(snippets: ResearchSnippet[]): ResearchSnippet[] {
  const valid = snippets.filter((s) => s.url && s.title);
  const seenUrls = new Set<string>();
  const usedPlatforms = new Set<string>();
  const diverse: ResearchSnippet[] = [];

  for (const s of valid) {
    if (seenUrls.has(s.url)) continue;
    if (!usedPlatforms.has(s.platformId)) {
      usedPlatforms.add(s.platformId);
      seenUrls.add(s.url);
      diverse.push(s);
      if (diverse.length === 8) return diverse;
    }
  }

  for (const s of valid) {
    if (seenUrls.has(s.url)) continue;
    seenUrls.add(s.url);
    diverse.push(s);
    if (diverse.length === 8) break;
  }

  return diverse;
}

export async function runMultiPlatformResearch(params: {
  topic: string;
  enQuery?: string;
  faQuery?: string;
  platforms: PlatformId[];
  tavilyApiKey?: string;
  youtubeApiKey?: string;
}): Promise<{ snippets: ResearchSnippet[]; sourceCards: ResearchSnippet[] }> {
  const { topic, platforms, tavilyApiKey, youtubeApiKey } = params;
  const searchEn = (params.enQuery || topic).trim();
  const searchFa = (params.faQuery || topic).trim();
  const useAll = platforms.includes("all") || platforms.length === 0;
  const hasTavily = Boolean(tavilyApiKey?.trim());

  const tasks: Promise<ResearchSnippet[]>[] = [];

  if (useAll || platforms.includes("reddit")) {
    tasks.push(searchRedditFree(searchEn));
  }

  if ((useAll || platforms.includes("youtube")) && youtubeApiKey?.trim()) {
    tasks.push(searchYouTubeFree(searchEn, youtubeApiKey));
  }

  if (useAll) {
    const qLinkedInX = `(site:linkedin.com/posts OR site:x.com OR site:twitter.com) ${searchEn}`;
    const qSocial = `(site:instagram.com OR site:tiktok.com OR site:youtube.com) ${searchEn}`;
    const qGoogle = searchFa || searchEn;

    if (hasTavily) {
      tasks.push(searchTavily(`site:reddit.com ${searchEn}`, "reddit", tavilyApiKey!, 5));
      tasks.push(searchTavily(qLinkedInX, "x", tavilyApiKey!, 8));
      tasks.push(searchTavily(qSocial, "instagram", tavilyApiKey!, 8));
      tasks.push(searchTavily(qGoogle, "google", tavilyApiKey!, 6));
    } else {
      tasks.push(searchBingFree(qLinkedInX, "x"));
      tasks.push(searchBingFree(qSocial, "youtube"));
      tasks.push(searchBingFree(qGoogle, "google"));
      tasks.push(searchDuckDuckGoFree(qLinkedInX, "x"));
      tasks.push(searchDuckDuckGoFree(qGoogle, "google"));
    }
  } else {
    for (const p of platforms) {
      if (p === "all") continue;
      if (p === "youtube" && youtubeApiKey?.trim()) continue;
      const query = p === "google" ? searchFa : `${SITE_FILTERS[p]} ${searchEn}`;
      if (hasTavily) {
        tasks.push(searchTavily(query, p, tavilyApiKey!, 8));
      } else {
        tasks.push(searchBingFree(query, p));
        tasks.push(searchDuckDuckGoFree(query, p));
      }
    }
  }

  const settled = await Promise.allSettled(tasks);
  const combined: ResearchSnippet[] = [];
  for (const r of settled) {
    if (r.status === "fulfilled") {
      combined.push(...r.value);
    }
  }

  const valid = combined.filter((s) => s.url && s.title);
  const sourceCards = useAll
    ? pickDiverseTop8(valid)
    : valid.filter((s) => platforms.includes(s.platformId)).slice(0, 8);

  return {
    snippets: (sourceCards.length > 0 ? sourceCards : combined).slice(0, 18),
    sourceCards,
  };
}

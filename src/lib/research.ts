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
    )}&sort=relevance&limit=6`;
    const res = await fetch(url, {
      headers: { "User-Agent": "PainPointStudio/1.0" },
      signal: AbortSignal.timeout(5500),
    });
    if (!res.ok) return [];
    const data = await res.json();
    const children = data?.data?.children ?? [];
    return children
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
          if (!p?.title) return null;
          return {
            platformId: "reddit" as const,
            platform: p.subreddit_name_prefixed ?? "Reddit",
            title: p.title,
            content: (p.selftext || p.title).slice(0, 280),
            url: `https://reddit.com${p.permalink ?? ""}`,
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
    while ((m = regex.exec(html)) !== null && snippets.length < 6) {
      const clean = (s: string) => s.replace(/<[^>]+>/g, "").trim();
      const url = m[1];
      const pid = detectPlatformFromUrl(url, fallbackPlatform);
      snippets.push({
        platformId: pid,
        platform: PLATFORM_LABELS[pid],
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
function pickDiverseTop5(snippets: ResearchSnippet[]): ResearchSnippet[] {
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
      if (diverse.length === 5) return diverse;
    }
  }

  for (const s of valid) {
    if (seenUrls.has(s.url)) continue;
    seenUrls.add(s.url);
    diverse.push(s);
    if (diverse.length === 5) break;
  }

  return diverse;
}

export async function runMultiPlatformResearch(params: {
  topic: string;
  platforms: PlatformId[];
  tavilyApiKey?: string;
  youtubeApiKey?: string;
}): Promise<{ snippets: ResearchSnippet[]; sourceCards: ResearchSnippet[] }> {
  const { topic, platforms, tavilyApiKey, youtubeApiKey } = params;
  const useAll = platforms.includes("all") || platforms.length === 0;
  const hasTavily = Boolean(tavilyApiKey?.trim());

  const tasks: Promise<ResearchSnippet[]>[] = [];

  if (useAll || platforms.includes("reddit")) {
    tasks.push(searchRedditFree(topic));
  }

  if ((useAll || platforms.includes("youtube")) && youtubeApiKey?.trim()) {
    tasks.push(searchYouTubeFree(topic, youtubeApiKey));
  }

  if (useAll) {
    const qLinkedInX = `(site:linkedin.com/posts OR site:x.com OR site:twitter.com) ${topic}`;
    const qSocial = `(site:instagram.com OR site:tiktok.com OR site:youtube.com) ${topic}`;
    const qGoogle = `${topic}`;

    if (hasTavily) {
      tasks.push(searchTavily(qLinkedInX, "x", tavilyApiKey!, 6));
      tasks.push(searchTavily(qSocial, "instagram", tavilyApiKey!, 6));
      tasks.push(searchTavily(qGoogle, "google", tavilyApiKey!, 5));
    } else {
      tasks.push(searchDuckDuckGoFree(qLinkedInX, "x"));
      tasks.push(searchDuckDuckGoFree(qGoogle, "google"));
    }
  } else {
    for (const p of platforms) {
      if (p === "reddit" || p === "all") continue;
      if (p === "youtube" && youtubeApiKey?.trim()) continue;
      const query = p === "google" ? topic : `${SITE_FILTERS[p]} ${topic}`;
      tasks.push(
        hasTavily
          ? searchTavily(query, p, tavilyApiKey!, 6)
          : searchDuckDuckGoFree(query, p)
      );
    }
  }

  const settled = await Promise.allSettled(tasks);
  const combined: ResearchSnippet[] = [];
  for (const r of settled) {
    if (r.status === "fulfilled") {
      combined.push(...r.value);
    }
  }

  const sourceCards = useAll
    ? pickDiverseTop5(combined)
    : combined.filter((s) => s.url && s.title).slice(0, 5);

  return {
    snippets: combined.slice(0, 18),
    sourceCards,
  };
}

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
      signal: AbortSignal.timeout(6000),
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
            platform: `Reddit (${p.subreddit_name_prefixed ?? "r/all"})`,
            title: p.title,
            content: (p.selftext || p.title).slice(0, 400),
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
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items ?? []).map(
      (item: {
        id?: { videoId?: string };
        snippet?: { title?: string; description?: string };
      }) => ({
        platform: "YouTube",
        title: item.snippet?.title ?? "",
        content: item.snippet?.description ?? "",
        url: `https://youtube.com/watch?v=${item.id?.videoId ?? ""}`,
      })
    );
  } catch {
    return [];
  }
}

/**
 * Tavily Multi-Platform Search (if Tavily key provided)
 */
async function searchTavily(
  query: string,
  platformLabel: string,
  tavilyApiKey: string
): Promise<ResearchSnippet[]> {
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: tavilyApiKey.trim(),
        query,
        search_depth: "basic",
        max_results: 6,
        include_answer: false,
      }),
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results ?? []).map(
      (r: { title?: string; content?: string; url?: string }) => ({
        platform: platformLabel,
        title: r.title ?? "",
        content: (r.content ?? "").slice(0, 450),
        url: r.url ?? "",
      })
    );
  } catch {
    return [];
  }
}

/**
 * 100% Free Forever: DuckDuckGo HTML fallback when no Tavily key is set
 */
async function searchDuckDuckGoFree(
  query: string,
  platformLabel: string
): Promise<ResearchSnippet[]> {
  try {
    const res = await fetch(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!res.ok) return [];
    const html = await res.text();
    const snippets: ResearchSnippet[] = [];
    const regex =
      /<a[^>]*class="result__a"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<a[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(html)) !== null && snippets.length < 5) {
      const clean = (s: string) => s.replace(/<[^>]+>/g, "").trim();
      snippets.push({
        platform: platformLabel,
        title: clean(m[2]),
        content: clean(m[3]),
        url: m[1],
      });
    }
    return snippets;
  } catch {
    return [];
  }
}

export async function runMultiPlatformResearch(params: {
  topic: string;
  platforms: PlatformId[];
  tavilyApiKey?: string;
  youtubeApiKey?: string;
}): Promise<ResearchSnippet[]> {
  const { topic, platforms, tavilyApiKey, youtubeApiKey } = params;
  const useAll = platforms.includes("all") || platforms.length === 0;
  const hasTavily = Boolean(tavilyApiKey?.trim());

  const tasks: Promise<ResearchSnippet[]>[] = [];

  // Always include free Reddit if all or reddit selected
  if (useAll || platforms.includes("reddit")) {
    tasks.push(searchRedditFree(topic));
  }

  // YouTube Data API if key provided
  if ((useAll || platforms.includes("youtube")) && youtubeApiKey?.trim()) {
    tasks.push(searchYouTubeFree(topic, youtubeApiKey));
  }

  if (useAll) {
    const querySocialA = `(site:linkedin.com/posts OR site:x.com OR site:twitter.com) ${topic}`;
    const querySocialB = `(site:instagram.com OR site:tiktok.com OR site:youtube.com) ${topic}`;
    const queryGoogle = `${topic} مشکلات چالش ها سوالات`;

    if (hasTavily) {
      tasks.push(searchTavily(querySocialA, "LinkedIn / X", tavilyApiKey!));
      tasks.push(
        searchTavily(querySocialB, "Instagram / TikTok / YouTube", tavilyApiKey!)
      );
      tasks.push(searchTavily(queryGoogle, "Google Search", tavilyApiKey!));
    } else {
      tasks.push(searchDuckDuckGoFree(querySocialA, "LinkedIn / X"));
      tasks.push(searchDuckDuckGoFree(topic, "Web / Google"));
    }
  } else {
    for (const p of platforms) {
      if (p === "reddit" || p === "all") continue;
      if (p === "youtube" && youtubeApiKey?.trim()) continue;
      const query =
        p === "google" ? topic : `${SITE_FILTERS[p]} ${topic}`;
      const label = p.toUpperCase();
      tasks.push(
        hasTavily
          ? searchTavily(query, label, tavilyApiKey!)
          : searchDuckDuckGoFree(query, label)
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
  return combined.slice(0, 18);
}

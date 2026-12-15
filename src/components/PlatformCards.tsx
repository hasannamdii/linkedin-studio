"use client";

import { ExternalLink } from "lucide-react";
import type { ResearchSnippet } from "@/lib/research";

const PLATFORM_STYLE: Record<
  ResearchSnippet["platformId"],
  {
    bg: string;
    border: string;
    badgeBg: string;
    label: string;
  }
> = {
  linkedin: {
    bg: "linear-gradient(135deg, rgba(10,102,194,0.28), rgba(10,102,194,0.06))",
    border: "rgba(10,102,194,0.45)",
    badgeBg: "#0A66C2",
    label: "LinkedIn",
  },
  reddit: {
    bg: "linear-gradient(135deg, rgba(255,69,0,0.26), rgba(255,69,0,0.06))",
    border: "rgba(255,69,0,0.45)",
    badgeBg: "#FF4500",
    label: "Reddit",
  },
  x: {
    bg: "linear-gradient(135deg, rgba(255,255,255,0.14), rgba(24,24,27,0.6))",
    border: "rgba(255,255,255,0.28)",
    badgeBg: "#18181B",
    label: "X / Twitter",
  },
  instagram: {
    bg: "linear-gradient(135deg, rgba(221,42,123,0.28), rgba(245,133,41,0.10))",
    border: "rgba(221,42,123,0.48)",
    badgeBg: "linear-gradient(135deg, #F58529, #DD2A7B, #8134AF)",
    label: "Instagram",
  },
  tiktok: {
    bg: "linear-gradient(135deg, rgba(37,244,238,0.20), rgba(254,44,85,0.14))",
    border: "rgba(37,244,238,0.40)",
    badgeBg: "#010101",
    label: "TikTok",
  },
  youtube: {
    bg: "linear-gradient(135deg, rgba(255,0,0,0.26), rgba(255,0,0,0.06))",
    border: "rgba(255,0,0,0.45)",
    badgeBg: "#FF0000",
    label: "YouTube",
  },
  google: {
    bg: "linear-gradient(135deg, rgba(66,133,244,0.25), rgba(52,168,83,0.10))",
    border: "rgba(66,133,244,0.45)",
    badgeBg: "#4285F4",
    label: "Google",
  },
};

function PlatformLogo({ id }: { id: ResearchSnippet["platformId"] }) {
  switch (id) {
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case "reddit":
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.8 11.33c.02.16.03.33.03.5 0 2.54-2.96 4.6-6.6 4.6-3.65 0-6.61-2.06-6.61-4.6 0-.18.02-.35.04-.51-.57-.26-.96-.83-.96-1.49 0-.9.73-1.63 1.63-1.63.44 0 .84.18 1.13.46 1.11-.79 2.63-1.3 4.32-1.36l.82-3.83c.04-.19.22-.31.41-.27l2.73.58c.19-.41.6-.7 1.09-.7.66 0 1.2.54 1.2 1.2s-.54 1.2-1.2 1.2-1.18-.52-1.2-1.16l-2.4-.51-.73 3.43c1.66.07 3.16.58 4.25 1.36.29-.28.68-.45 1.12-.45.9 0 1.63.73 1.63 1.63 0 .66-.39 1.23-.96 1.49z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
        </svg>
      );
  }
}

export function PlatformCards({
  cards,
  lang,
}: {
  cards: ResearchSnippet[];
  lang: "fa" | "en";
}) {
  if (!cards || cards.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold text-white/60">
        {lang === "fa"
          ? "۵ پست و منبع واقعی پیداشده (برای باز کردن لینک اصلی کلیک کنید):"
          : "Top 5 real posts found (tap any card to open original link):"}
      </p>
      <div className="flex gap-2.5 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible">
        {cards.map((card, i) => {
          const st = PLATFORM_STYLE[card.platformId] ?? PLATFORM_STYLE.google;
          return (
            <a
              key={`${card.url}-${i}`}
              href={card.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-w-[230px] flex-col justify-between rounded-2xl p-3.5 text-start backdrop-blur-xl transition hover:scale-[1.01] active:scale-[0.98] sm:min-w-0"
              style={{
                background: st.bg,
                border: `1px solid ${st.border}`,
              }}
            >
              <div>
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold text-white shadow-sm"
                    style={{ background: st.badgeBg }}
                  >
                    <PlatformLogo id={card.platformId} />
                    <span>{card.platform || st.label}</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-white/50 transition group-hover:text-white" />
                </div>

                <h4 className="line-clamp-2 text-xs font-extrabold leading-5 text-white">
                  {card.title}
                </h4>
                {card.content && (
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-white/65">
                    {card.content}
                  </p>
                )}
              </div>

              <span className="mt-2.5 block truncate text-[10px] font-medium text-white/45" dir="ltr">
                {card.url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 38)}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

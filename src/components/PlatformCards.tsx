"use client";

import {
  MessageCircle,
  Repeat2,
  Heart,
  Bookmark,
  Share,
  BarChart2,
  ArrowBigUp,
  ArrowBigDown,
  ThumbsUp,
  ThumbsDown,
  Search,
  Send,
  MoreHorizontal,
  BadgeCheck,
  ExternalLink,
  Sun,
  Moon,
} from "lucide-react";
import type { ResearchSnippet } from "@/lib/research";

export type CardTheme = "dark" | "light";

export function PlatformLogo({ id }: { id: ResearchSnippet["platformId"] }) {
  switch (id) {
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case "reddit":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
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

/** 1. X / Twitter Post Card (Dark & Light) */
function XCard({ card, theme }: { card: ResearchSnippet; theme: CardTheme }) {
  const dark = theme === "dark";
  const handle = card.author?.startsWith("@") ? card.author : "@user";
  return (
    <article
      className={`flex h-full flex-col justify-between rounded-2xl border p-3.5 shadow-md transition ${
        dark
          ? "border-[#2f3336] bg-black text-[#e7e9ea]"
          : "border-[#eff3f4] bg-white text-[#0f1419]"
      }`}
    >
      <div>
        <header className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                dark ? "bg-[#16181c] text-[#e7e9ea]" : "bg-[#eff3f4] text-[#0f1419]"
              }`}
            >
              <PlatformLogo id="x" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="truncate text-[11px] font-bold">
                  {handle.replace("@", "")}
                </span>
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#1d9bf0]" />
              </div>
              <p
                className={`truncate text-[10px] ${
                  dark ? "text-[#71767b]" : "text-[#536471]"
                }`}
                dir="ltr"
              >
                {handle}
              </p>
            </div>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              dark
                ? "bg-[#eff3f4] text-[#0f1419]"
                : "bg-[#0f1419] text-white"
            }`}
          >
            Follow
          </span>
        </header>

        <p
          className={`line-clamp-3 text-[11px] leading-5 ${
            dark ? "text-[#e7e9ea]" : "text-[#0f1419]"
          }`}
        >
          {card.content || card.title}
        </p>
      </div>

      <div
        className={`mt-3 flex items-center justify-between border-t pt-2 ${
          dark
            ? "border-[#2f3336] text-[#71767b]"
            : "border-[#eff3f4] text-[#536471]"
        }`}
      >
        <MessageCircle className="h-3.5 w-3.5" />
        <Repeat2 className="h-3.5 w-3.5" />
        <Heart className="h-3.5 w-3.5 fill-[#f4212e] text-[#f4212e]" />
        <BarChart2 className="h-3.5 w-3.5" />
        <Bookmark className="h-3.5 w-3.5" />
        <Share className="h-3.5 w-3.5" />
      </div>
    </article>
  );
}

/** 2. Reddit Post Card (Dark & Light) */
function RedditCard({ card, theme }: { card: ResearchSnippet; theme: CardTheme }) {
  const dark = theme === "dark";
  const sub = card.author?.startsWith("r/") ? card.author : card.platform;
  return (
    <article
      className={`flex h-full flex-col justify-between rounded-2xl border p-3.5 shadow-md transition ${
        dark
          ? "border-[#242d30] bg-[#0b1416] text-[#f2f4f5] hover:bg-[#131f23]"
          : "border-[#e5ebee] bg-white text-[#0f1a1c] hover:bg-[#f9fbfc]"
      }`}
    >
      <div>
        <header className="mb-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ff4500] text-white">
              <PlatformLogo id="reddit" />
            </div>
            <span
              className={`truncate text-[11px] font-bold ${
                dark ? "text-[#eef1f3]" : "text-[#0f1a1c]"
              }`}
              dir="ltr"
            >
              {sub}
            </span>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white ${
              dark ? "bg-[#115bca]" : "bg-[#0045ac]"
            }`}
          >
            Join
          </span>
        </header>

        <h4
          className={`line-clamp-3 text-xs font-semibold leading-5 ${
            dark ? "text-[#eef1f3]" : "text-[#0f1a1c]"
          }`}
        >
          {card.title}
        </h4>
      </div>

      <div
        className={`mt-3 flex items-center justify-between border-t pt-2 ${
          dark
            ? "border-[#242d30] text-[#82959b]"
            : "border-[#e5ebee] text-[#576f76]"
        }`}
      >
        <div
          className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            dark
              ? "bg-[#222e32] text-[#eef1f3]"
              : "bg-[#eaedef] text-[#0f1a1c]"
          }`}
        >
          <ArrowBigUp className="h-3.5 w-3.5 text-[#ff4500]" />
          <span>Upvote</span>
          <ArrowBigDown className="h-3.5 w-3.5" />
        </div>
        <div className="flex items-center gap-1 text-[10px] font-bold">
          <MessageCircle className="h-3.5 w-3.5" />
          <span>Thread</span>
        </div>
      </div>
    </article>
  );
}

/** 3. YouTube Comment Thread Card (Dark & Light) */
function YouTubeCard({ card, theme }: { card: ResearchSnippet; theme: CardTheme }) {
  const dark = theme === "dark";
  const handle = card.author || "@youtube";
  return (
    <section
      className={`flex h-full flex-col justify-between rounded-2xl border p-3.5 shadow-md transition ${
        dark
          ? "border-[#272727] bg-[#0f0f0f] text-[#f1f1f1]"
          : "border-[#e5e5e5] bg-white text-[#0f0f0f]"
      }`}
    >
      <div>
        <header className="mb-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ff0000] text-white">
              <PlatformLogo id="youtube" />
            </div>
            <span
              className={`truncate text-[11px] font-bold ${
                dark ? "text-[#aaaaaa]" : "text-[#606060]"
              }`}
              dir="ltr"
            >
              {handle}
            </span>
          </div>
          <ExternalLink
            className={`h-3 w-3 shrink-0 ${
              dark ? "text-[#aaaaaa]" : "text-[#606060]"
            }`}
          />
        </header>

        <p
          className={`line-clamp-3 text-[11px] leading-5 ${
            dark ? "text-[#f1f1f1]" : "text-[#0f0f0f]"
          }`}
        >
          {card.title || card.content}
        </p>
      </div>

      <div
        className={`mt-3 flex items-center justify-between border-t pt-2 ${
          dark
            ? "border-[#272727] text-[#aaaaaa]"
            : "border-[#e5e5e5] text-[#606060]"
        }`}
      >
        <div className="flex items-center gap-3">
          <ThumbsUp className="h-3.5 w-3.5" />
          <ThumbsDown className="h-3.5 w-3.5" />
          <MessageCircle className="h-3.5 w-3.5" />
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
            dark ? "bg-[#272727] text-[#3ea6ff]" : "bg-[#f2f2f2] text-[#065fd4]"
          }`}
        >
          Watch
        </span>
      </div>
    </section>
  );
}

/** 4. Google Search Result Card (Dark & Light) */
function GoogleCard({ card, theme }: { card: ResearchSnippet; theme: CardTheme }) {
  const dark = theme === "dark";
  return (
    <article
      className={`flex h-full flex-col justify-between rounded-2xl border p-3.5 shadow-md transition ${
        dark
          ? "border-[#3c4043] bg-[#202124] text-[#dadce0]"
          : "border-[#dadce0] bg-white text-[#202124]"
      }`}
    >
      <div>
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-0.5 text-xs font-extrabold tracking-tight">
            <span className="text-[#4285F4]">G</span>
            <span className="text-[#EA4335]">o</span>
            <span className="text-[#FBBC05]">o</span>
            <span className="text-[#4285F4]">g</span>
            <span className="text-[#34A853]">l</span>
            <span className="text-[#EA4335]">e</span>
          </div>
          <ExternalLink
            className={`h-3 w-3 ${dark ? "text-[#9aa0a6]" : "text-[#4d5156]"}`}
          />
        </div>

        <div
          className={`mb-2 flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 ${
            dark
              ? "border-[#3c4043] bg-[#303134] text-[#8ab4f8]"
              : "border-[#dadce0] bg-[#f1f3f4] text-[#1a0dab]"
          }`}
        >
          <Search
            className={`h-3 w-3 shrink-0 ${
              dark ? "text-[#9aa0a6]" : "text-[#4d5156]"
            }`}
          />
          <span className="truncate text-[10px] font-bold">{card.title}</span>
        </div>

        <p
          className={`line-clamp-2 text-[10px] leading-4 ${
            dark ? "text-[#bdc1c6]" : "text-[#4d5156]"
          }`}
        >
          {card.content}
        </p>
      </div>

      <span
        className={`mt-2 block truncate text-[10px] font-semibold ${
          dark ? "text-[#8ab4f8]" : "text-[#1a0dab]"
        }`}
        dir="ltr"
      >
        {card.url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 34)}
      </span>
    </article>
  );
}

/** 5. LinkedIn Post Card (Dark & Light) */
function LinkedInCard({ card, theme }: { card: ResearchSnippet; theme: CardTheme }) {
  const dark = theme === "dark";
  return (
    <article
      className={`flex h-full flex-col justify-between rounded-2xl border p-3.5 shadow-md transition ${
        dark
          ? "border-[#38434f] bg-[#1b1f23] text-white/90"
          : "border-[#e0dfdc] bg-white text-black/90"
      }`}
    >
      <div>
        <header className="mb-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0a66c2] text-white">
              <PlatformLogo id="linkedin" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-extrabold">
                {card.author || "LinkedIn"}
              </p>
              <p
                className={`text-[9px] ${
                  dark ? "text-white/60" : "text-black/60"
                }`}
              >
                LinkedIn Post
              </p>
            </div>
          </div>
          <span
            className={`shrink-0 text-[10px] font-bold ${
              dark ? "text-[#70b5f9]" : "text-[#0a66c2]"
            }`}
          >
            + Follow
          </span>
        </header>

        <p
          className={`line-clamp-3 text-[11px] leading-5 ${
            dark ? "text-white/85" : "text-black/85"
          }`}
        >
          {card.content || card.title}
        </p>
      </div>

      <div
        className={`mt-3 flex items-center justify-between border-t pt-2 text-[10px] font-semibold ${
          dark
            ? "border-white/10 text-white/60"
            : "border-black/10 text-black/60"
        }`}
      >
        <span className="flex items-center gap-1">
          <ThumbsUp className="h-3 w-3" /> Like
        </span>
        <span className="flex items-center gap-1">
          <MessageCircle className="h-3 w-3" /> Comment
        </span>
        <span className="flex items-center gap-1">
          <Repeat2 className="h-3 w-3" /> Repost
        </span>
        <span className="flex items-center gap-1">
          <Send className="h-3 w-3" />
        </span>
      </div>
    </article>
  );
}

/** 6. Instagram Comment Card (Dark & Light) */
function InstagramCard({ card, theme }: { card: ResearchSnippet; theme: CardTheme }) {
  const dark = theme === "dark";
  const handle = card.author || "Instagram";
  return (
    <article
      className={`flex h-full flex-col justify-between rounded-2xl border p-3.5 shadow-md transition ${
        dark
          ? "border-[#262626] bg-black text-[#f5f5f5]"
          : "border-[#dbdbdb] bg-white text-black"
      }`}
    >
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full p-[2px] text-white"
              style={{
                background:
                  "linear-gradient(135deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)",
              }}
            >
              <div
                className={`flex h-full w-full items-center justify-center rounded-full ${
                  dark ? "bg-black text-[#f5f5f5]" : "bg-white text-[#dc2743]"
                }`}
              >
                <PlatformLogo id="instagram" />
              </div>
            </div>
            <span className="truncate text-[11px] font-extrabold" dir="ltr">
              {handle}
            </span>
          </div>
          <Heart className="h-3.5 w-3.5 shrink-0 fill-[#ff3040] text-[#ff3040]" />
        </div>

        <p
          className={`line-clamp-3 text-[11px] leading-5 ${
            dark ? "text-[#f5f5f5]" : "text-[#262626]"
          }`}
        >
          {card.content || card.title}
        </p>
      </div>

      <div
        className={`mt-3 flex items-center gap-3 text-[10px] font-semibold ${
          dark ? "text-[#a8a8a8]" : "text-[#737373]"
        }`}
      >
        <span>Reply</span>
        <span>See translation</span>
      </div>
    </article>
  );
}

/** 7. TikTok Comment Bubble Card (Dark & Light) */
function TikTokCard({ card, theme }: { card: ResearchSnippet; theme: CardTheme }) {
  const dark = theme === "dark";
  const handle = card.author || "@tiktok";
  return (
    <article
      className={`relative flex h-full flex-col justify-between rounded-2xl rounded-bl-sm border p-3.5 shadow-md transition ${
        dark
          ? "border-white/12 bg-[#121212] text-white/90"
          : "border-black/12 bg-white text-[#161823]"
      }`}
    >
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                dark ? "bg-[#252525] text-white" : "bg-[#161823] text-white"
              }`}
            >
              <PlatformLogo id="tiktok" />
            </div>
            <span
              className={`truncate text-[10px] font-bold ${
                dark ? "text-white/55" : "text-[#161823]/55"
              }`}
              dir="ltr"
            >
              Reply to {handle}
            </span>
          </div>
          <MoreHorizontal
            className={`h-3.5 w-3.5 shrink-0 ${
              dark ? "text-white/50" : "text-[#161823]/50"
            }`}
          />
        </div>

        <h4 className="line-clamp-3 text-xs font-extrabold leading-5">
          {card.title || card.content}
        </h4>
      </div>

      <div className="mt-2.5 flex items-center justify-between">
        <span
          className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
            dark
              ? "bg-[#252525] text-white/75"
              : "bg-[#f1f1f2] text-[#161823]/75"
          }`}
          dir="ltr"
        >
          tiktok.com
        </span>
        <Heart
          className={`h-3.5 w-3.5 ${
            dark
              ? "fill-[#ff4d6d] text-[#ff4d6d]"
              : "fill-[#fe2c55] text-[#fe2c55]"
          }`}
        />
      </div>
    </article>
  );
}

export function PlatformCards({
  cards,
  lang,
  theme = "dark",
  onToggleTheme,
}: {
  cards: ResearchSnippet[];
  lang: "fa" | "en";
  theme?: CardTheme;
  onToggleTheme?: () => void;
}) {
  if (!cards || cards.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold text-white/65">
          {lang === "fa"
            ? "پست‌ها و نظرات واقعی پیداشده (روی هر کارت بزنید تا لینک اصلی باز شود):"
            : "Real posts & comments found (tap any card to open the real link):"}
        </p>

        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-bold text-white/85 transition hover:bg-white/15 active:scale-95"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-300" />
                <span>{lang === "fa" ? "کارت‌های روشن" : "Light Cards"}</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-sky-300" />
                <span>{lang === "fa" ? "کارت‌های تیره" : "Dark Cards"}</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* 4x2 Horizontal Grid on desktop */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.slice(0, 8).map((card, i) => (
          <a
            key={`${card.url}-${i}`}
            href={card.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block transition duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            {card.platformId === "x" ? (
              <XCard card={card} theme={theme} />
            ) : card.platformId === "reddit" ? (
              <RedditCard card={card} theme={theme} />
            ) : card.platformId === "youtube" ? (
              <YouTubeCard card={card} theme={theme} />
            ) : card.platformId === "google" ? (
              <GoogleCard card={card} theme={theme} />
            ) : card.platformId === "linkedin" ? (
              <LinkedInCard card={card} theme={theme} />
            ) : card.platformId === "instagram" ? (
              <InstagramCard card={card} theme={theme} />
            ) : (
              <TikTokCard card={card} theme={theme} />
            )}
          </a>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Palette,
  History,
  Settings,
  ArrowUp,
  RotateCcw,
  Check,
  Copy,
  RefreshCw,
  Pencil,
  X,
  Globe,
  Loader2,
  BookmarkCheck,
  Trash2,
  Zap,
} from "lucide-react";
import { COPY, type Lang } from "@/lib/i18n";
import type { PlatformId, ResearchSnippet } from "@/lib/research";
import type { AiProvider } from "@/lib/agents";
import { PlatformCards } from "@/components/PlatformCards";

interface PainPoint {
  id: number;
  source?: string;
  title: string;
  why_it_hurts: string;
  angle: string;
}

interface ChatItem {
  id: string;
  role: "user" | "assistant";
  text: string;
  sourceCards?: ResearchSnippet[];
  painPoints?: PainPoint[];
  followUpQuestion?: string;
  draft?: string;
  askScenarioBtn?: boolean;
}

interface ApprovedPost {
  id: string;
  date: string;
  topic: string;
  painTitle: string;
  post: string;
  lang: Lang;
}

const ACCENT_PRESETS = [
  { name: "Violet", hex: "#7C3AED" },
  { name: "Magenta", hex: "#D946EF" },
  { name: "Solar", hex: "#EA580C" },
  { name: "Emerald", hex: "#10B981" },
  { name: "Electric", hex: "#3B82F6" },
  { name: "Crimson", hex: "#E11D48" },
];

const PLATFORMS: { id: PlatformId; fa: string; en: string }[] = [
  { id: "all", fa: "همه شبکه‌ها", en: "All Platforms" },
  { id: "linkedin", fa: "لینکدین", en: "LinkedIn" },
  { id: "reddit", fa: "ردیت", en: "Reddit" },
  { id: "x", fa: "توییتر / X", en: "X / Twitter" },
  { id: "instagram", fa: "اینستاگرام", en: "Instagram" },
  { id: "tiktok", fa: "تیک‌تاک", en: "TikTok" },
  { id: "youtube", fa: "یوتیوب", en: "YouTube" },
  { id: "google", fa: "گوگل", en: "Google" },
];

const DEFAULT_WEBHOOK =
  "https://hasan-namdii.app.n8n.cloud/webhook/linkedin-studio";

export function StudioApp() {
  const [lang, setLang] = useState<Lang>("fa");
  const [accent, setAccent] = useState<string>("#7C3AED");
  const [engine, setEngine] = useState<"direct" | "n8n">("direct");
  const [aiProvider, setAiProvider] = useState<AiProvider>("groq");
  const [webhookUrl, setWebhookUrl] = useState<string>(DEFAULT_WEBHOOK);
  const [aiApiKey, setAiApiKey] = useState<string>("");
  const [tavilyApiKey, setTavilyApiKey] = useState<string>("");
  const [youtubeApiKey, setYoutubeApiKey] = useState<string>("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>([
    "all",
  ]);

  const [input, setInput] = useState("");
  const [lastTopic, setLastTopic] = useState("");
  const [latestPains, setLatestPains] = useState<PainPoint[]>([]);
  const [selectedPain, setSelectedPain] = useState<PainPoint | null>(null);
  const [latestDraft, setLatestDraft] = useState("");
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [loadingMode, setLoadingMode] = useState<
    "idle" | "research" | "write" | "chat"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [feedbackInput, setFeedbackInput] = useState("");

  const [showPalette, setShowPalette] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [approvedPosts, setApprovedPosts] = useState<ApprovedPost[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);
  const t = COPY[lang];

  useEffect(() => {
    try {
      const savedAccent = localStorage.getItem("studio_accent");
      const savedLang = localStorage.getItem("studio_lang") as Lang | null;
      const savedWebhook = localStorage.getItem("studio_webhook");
      const savedEngine = localStorage.getItem("studio_engine");
      const savedProvider = localStorage.getItem("studio_provider") as AiProvider | null;
      const savedAiKey = localStorage.getItem("studio_ai_key") || localStorage.getItem("studio_gemini_key");
      const savedTavily = localStorage.getItem("studio_tavily_key");
      const savedYoutube = localStorage.getItem("studio_youtube_key");
      const savedHistory = localStorage.getItem("studio_history");

      if (savedAccent) setAccent(savedAccent);
      if (savedLang === "fa" || savedLang === "en") setLang(savedLang);
      if (savedWebhook) setWebhookUrl(savedWebhook);
      if (savedEngine === "direct" || savedEngine === "n8n")
        setEngine(savedEngine);
      if (savedProvider === "groq" || savedProvider === "openrouter" || savedProvider === "gemini")
        setAiProvider(savedProvider);
      if (savedAiKey) setAiApiKey(savedAiKey);
      if (savedTavily) setTavilyApiKey(savedTavily);
      if (savedYoutube) setYoutubeApiKey(savedYoutube);
      if (savedHistory) setApprovedPosts(JSON.parse(savedHistory));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.documentElement.style.setProperty("--accent", accent);
    try {
      localStorage.setItem("studio_lang", lang);
      localStorage.setItem("studio_accent", accent);
    } catch {
      // ignore
    }
  }, [lang, accent]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loadingMode]);

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const togglePlatform = (id: PlatformId) => {
    if (id === "all") {
      setSelectedPlatforms(["all"]);
      return;
    }
    const withoutAll = selectedPlatforms.filter((p) => p !== "all");
    const exists = withoutAll.includes(id);
    const next = exists
      ? withoutAll.filter((p) => p !== id)
      : [...withoutAll, id];
    setSelectedPlatforms(next.length === 0 ? ["all"] : next);
  };

  const callStudioApi = async (payload: Record<string, unknown>) => {
    setErrorMsg("");
    const res = await fetch("/api/studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        lang,
        engine,
        aiProvider,
        aiApiKey,
        webhookUrl,
        tavilyApiKey,
        youtubeApiKey,
        platforms: selectedPlatforms,
        approvedPosts: approvedPosts.slice(0, 15),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Request failed");
    }
    return data;
  };

  const runResearch = async (topicText: string) => {
    setLastTopic(topicText);
    setLoadingMode("research");
    try {
      const data = await callStudioApi({ action: "research", topic: topicText });
      const pains: PainPoint[] = Array.isArray(data.painPoints)
        ? data.painPoints
        : [];
      setLatestPains(pains);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(36),
          role: "assistant",
          text:
            data.introReply ||
            (lang === "fa"
              ? `برای «${topicText}» شبکه‌های اجتماعی رو گشتم و این ۳ دغدغه واقعی رو پیدا کردم:`
              : `I searched across platforms for "${topicText}" and found these 3 real pain points:`),
          sourceCards: Array.isArray(data.sourceCards) ? data.sourceCards : [],
          painPoints: pains,
          followUpQuestion:
            data.followUpQuestion ||
            (lang === "fa"
              ? "آقا برم سراغ نوشتن سناریو؟ کدوم یکی رو بریم؟"
              : "Should I go ahead and write the scenario & post? Which one?"),
        },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setLoadingMode("idle");
    }
  };

  const handleWriteDraft = async (pain: PainPoint) => {
    if (loadingMode !== "idle") return;
    setSelectedPain(pain);
    setIsEditing(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-u`,
        role: "user",
        text:
          lang === "fa"
            ? `برو سراغ سناریو و پست برای: ${pain.title}`
            : `Write scenario & post for: ${pain.title}`,
      },
    ]);
    setLoadingMode("write");

    try {
      const data = await callStudioApi({
        action: "draft",
        topic: lastTopic,
        selectedPain: pain,
      });
      const newDraft = data.draft || "";
      setLatestDraft(newDraft);
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          role: "assistant",
          text:
            lang === "fa"
              ? "اینم راهکار عملی، سناریو و پست آماده برای همین دغدغه:"
              : "Here is your practical solution, scenario, and ready post:",
          draft: newDraft,
        },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setLoadingMode("idle");
    }
  };

  const handleSendMessage = async (customText?: string) => {
    const q = (customText ?? input).trim();
    if (!q || loadingMode !== "idle") return;
    if (!customText) setInput("");

    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, role: "user", text: q },
    ]);

    // First message in a conversation -> run fast multi-platform research + companion intro
    if (messages.length === 0) {
      await runResearch(q);
      return;
    }

    // Check if user says "go ahead / write scenario"
    const wantsScenario =
      /(سناریو|پست|بنویس|آره|اره|بزن|برو سراغ|scenario|write|go ahead|yes)/i.test(
        q
      );
    if (wantsScenario && latestPains.length > 0 && !latestDraft) {
      await handleWriteDraft(latestPains[0]);
      return;
    }

    // Otherwise run conversational companion chat that answers naturally + asks "برم سراغ سناریو؟"
    setLoadingMode("chat");
    try {
      const data = await callStudioApi({
        action: "chat",
        message: q,
        history: messages.map((m) => ({ role: m.role, text: m.text })),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          role: "assistant",
          text: data.reply || "",
          askScenarioBtn: true,
        },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setLoadingMode("idle");
    }
  };

  const handleRewriteHooks = async (draftText: string) => {
    if (!draftText || loadingMode !== "idle") return;
    setLoadingMode("write");
    try {
      const data = await callStudioApi({
        action: "rewrite_hook",
        topic: lastTopic,
        currentDraft: draftText,
      });
      if (data.draft) {
        setLatestDraft(data.draft);
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-rw`,
            role: "assistant",
            text:
              lang === "fa"
                ? "قلاب‌های جدید و تیزتر آماده شد:"
                : "Here are sharper opening hooks:",
            draft: data.draft,
          },
        ]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setLoadingMode("idle");
    }
  };

  const handleApplyFeedback = async (e: React.FormEvent, draftText: string) => {
    e.preventDefault();
    if (!feedbackInput.trim() || !draftText || loadingMode !== "idle") return;
    const fb = feedbackInput.trim();
    setFeedbackInput("");
    setIsEditing(false);
    setLoadingMode("write");
    try {
      const data = await callStudioApi({
        action: "edit_feedback",
        topic: lastTopic,
        currentDraft: draftText,
        feedback: fb,
      });
      if (data.draft) {
        setLatestDraft(data.draft);
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-ed`,
            role: "assistant",
            text:
              lang === "fa"
                ? "تغییر مدنظرت روی متن اعمال شد:"
                : "Updated draft with your feedback:",
            draft: data.draft,
          },
        ]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setLoadingMode("idle");
    }
  };

  const handleApproveSave = (draftText: string) => {
    if (!draftText) return;
    const entry: ApprovedPost = {
      id: Date.now().toString(36),
      date: new Date().toISOString().slice(0, 10),
      topic: lastTopic,
      painTitle: selectedPain?.title || lastTopic,
      post: draftText,
      lang,
    };
    const next = [entry, ...approvedPosts].slice(0, 30);
    setApprovedPosts(next);
    try {
      localStorage.setItem("studio_history", JSON.stringify(next));
    } catch {
      // ignore
    }
    showToastMsg(t.approvedToast);
  };

  const handleCopy = async (textToCopy: string, id: string) => {
    await navigator.clipboard.writeText(textToCopy);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem("studio_webhook", webhookUrl.trim());
      localStorage.setItem("studio_engine", engine);
      localStorage.setItem("studio_provider", aiProvider);
      localStorage.setItem("studio_ai_key", aiApiKey.trim());
      localStorage.setItem("studio_tavily_key", tavilyApiKey.trim());
      localStorage.setItem("studio_youtube_key", youtubeApiKey.trim());
    } catch {
      // ignore
    }
    setShowSettings(false);
    showToastMsg(t.savedToast);
  };

  const resetAll = () => {
    setMessages([]);
    setLatestPains([]);
    setLatestDraft("");
    setSelectedPain(null);
    setLastTopic("");
    setErrorMsg("");
    setIsEditing(false);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#050507] text-white">
      {/* Dynamic iOS Ambient Aura */}
      <div
        className="pointer-events-none fixed inset-x-0 -top-40 z-0 mx-auto h-[440px] max-w-3xl rounded-full opacity-35 blur-[120px] transition-colors duration-700"
        style={{ backgroundColor: accent }}
      />

      {/* iOS Top Glass Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#050507]/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5">
          <button
            type="button"
            onClick={resetAll}
            className="flex items-center gap-2.5 text-start transition active:scale-95"
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl shadow-lg transition-colors duration-500"
              style={{
                background: `linear-gradient(135deg, ${accent}, #09090b)`,
                boxShadow: `0 8px 24px -6px ${accent}80`,
              }}
            >
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                {t.brand}
              </h1>
              <p className="text-[11px] font-medium text-white/50">
                {t.subtitle}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={resetAll}
                className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-bold text-white/80 hover:bg-white/10"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="hidden sm:inline">{t.newSearch}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setLang(lang === "fa" ? "en" : "fa")}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-white/90 backdrop-blur-md transition hover:bg-white/10 active:scale-95"
            >
              <Globe className="h-3.5 w-3.5" style={{ color: accent }} />
              <span>{lang === "fa" ? "EN" : "FA"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPalette(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] transition hover:bg-white/10 active:scale-95"
              aria-label={t.paletteTitle}
            >
              <Palette className="h-4 w-4" style={{ color: accent }} />
            </button>

            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] transition hover:bg-white/10 active:scale-95"
              aria-label={t.historyTitle}
            >
              <History className="h-4 w-4 text-white/80" />
              {approvedPosts.length > 0 && (
                <span
                  className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-extrabold text-white"
                  style={{ backgroundColor: accent }}
                >
                  {approvedPosts.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] transition hover:bg-white/10 active:scale-95"
              aria-label={t.settingsTitle}
            >
              <Settings className="h-4 w-4 text-white/80" />
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white shadow-2xl backdrop-blur-2xl">
          {toast}
        </div>
      )}

      <main className="relative z-10 mx-auto max-w-3xl px-4 pb-36 pt-5">
        {/* Multi-Platform Filter Pills */}
        <div className="mb-5 flex items-center gap-1.5 overflow-x-auto pb-1">
          {PLATFORMS.map((p) => {
            const active = selectedPlatforms.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePlatform(p.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
                  active
                    ? "text-white shadow-md"
                    : "border border-white/10 bg-white/[0.04] text-white/60 hover:bg-white/10 hover:text-white"
                }`}
                style={active ? { backgroundColor: accent } : undefined}
              >
                {lang === "fa" ? p.fa : p.en}
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <div className="mb-5 rounded-[24px] border border-red-500/30 bg-red-500/10 p-4 text-xs leading-6 text-red-200 backdrop-blur-xl">
            {errorMsg}
          </div>
        )}

        {/* Hero Screen when no messages yet */}
        {messages.length === 0 && loadingMode === "idle" && (
          <section className="flex flex-col items-center py-8 text-center">
            <div
              className="orb-animate mb-6 h-28 w-28 rounded-full transition-all duration-700"
              style={{
                background: `radial-gradient(circle at 32% 28%, #ffffffb0 0%, ${accent} 52%, #050507 100%)`,
                boxShadow: `0 0 80px 12px ${accent}55`,
              }}
            />

            <h2 className="max-w-lg text-2xl font-extrabold leading-snug tracking-tight text-white sm:text-3xl">
              {t.heroTitle}
            </h2>
            <p className="mt-3 max-w-md text-xs leading-6 text-white/60 sm:text-sm">
              {t.heroDesc}
            </p>

            <div className="mt-7 grid w-full gap-2.5 sm:grid-cols-3">
              {t.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSendMessage(s)}
                  className="group flex flex-col justify-between rounded-[24px] border border-white/[0.09] bg-white/[0.04] p-4 text-start backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.07] active:scale-[0.98]"
                >
                  <Sparkles
                    className="mb-3 h-4 w-4 transition-transform group-hover:scale-110"
                    style={{ color: accent }}
                  />
                  <span className="text-xs font-semibold leading-5 text-white/85">
                    {s}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Conversational iOS Chat Stream */}
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === "user" ? "items-start" : "items-stretch"
              }`}
            >
              {msg.role === "user" ? (
                <div
                  className="max-w-[85%] rounded-[24px] px-4 py-3 text-xs font-semibold leading-6 text-white shadow-lg sm:text-sm"
                  style={{
                    background: `linear-gradient(135deg, ${accent}, #1e1b4b)`,
                  }}
                >
                  {msg.text}
                </div>
              ) : (
                <div className="space-y-3 rounded-[28px] border border-white/[0.09] bg-white/[0.04] p-4 backdrop-blur-2xl sm:p-5">
                  <div className="flex items-start gap-2.5">
                    <div
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: accent }}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                    <p className="whitespace-pre-line text-xs leading-6 text-white/90 sm:text-sm">
                      {msg.text}
                    </p>
                  </div>

                  {/* 5 Branded Platform Digital Cards */}
                  {msg.sourceCards && msg.sourceCards.length > 0 && (
                    <PlatformCards cards={msg.sourceCards} lang={lang} />
                  )}

                  {/* Pain Points inside chat */}
                  {msg.painPoints && msg.painPoints.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      {msg.painPoints.map((p, idx) => (
                        <div
                          key={p.id || idx}
                          className="rounded-2xl border border-white/10 bg-black/40 p-4"
                        >
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-white sm:text-sm">
                              {idx + 1}. {p.title}
                            </span>
                            {p.source && (
                              <span className="rounded-full border border-white/15 bg-white/[0.07] px-2.5 py-0.5 text-[10px] font-bold text-white/75">
                                {p.source}
                              </span>
                            )}
                          </div>
                          <p className="mb-1.5 text-xs leading-6 text-white/75">
                            <strong className="text-white/95">
                              {t.whyHurts}{" "}
                            </strong>
                            {p.why_it_hurts}
                          </p>
                          <p className="mb-3 text-xs leading-6 text-white/75">
                            <strong className="text-white/95">{t.angle} </strong>
                            {p.angle}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleWriteDraft(p)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-extrabold text-white transition hover:brightness-110 active:scale-[0.98]"
                            style={{ backgroundColor: accent }}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>{t.writePost}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.followUpQuestion && (
                    <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-bold text-white/90">
                      💬 {msg.followUpQuestion}
                    </p>
                  )}

                  {msg.askScenarioBtn && latestPains.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleWriteDraft(latestPains[0])}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
                      style={{ backgroundColor: accent }}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {lang === "fa"
                          ? "بله، الان سناریو و پستش رو بنویس"
                          : "Yes, write the scenario & post now"}
                      </span>
                    </button>
                  )}

                  {/* LinkedIn Draft Card inside chat */}
                  {msg.draft && (
                    <div className="mt-2 rounded-2xl border border-white/10 bg-black/50 p-4">
                      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                        <span className="text-xs font-bold text-white/80">
                          {t.profileName}
                        </span>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] text-white/65">
                          {t.previewLabel}
                        </span>
                      </div>
                      <div className="whitespace-pre-line text-xs leading-7 text-white/90 sm:text-sm">
                        {msg.draft}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                        <button
                          type="button"
                          onClick={() => handleApproveSave(msg.draft!)}
                          className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
                          style={{ backgroundColor: accent }}
                        >
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          <span>{t.approveSave}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopy(msg.draft!, msg.id)}
                          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-xs font-bold text-white hover:bg-white/15"
                        >
                          {copiedId === msg.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {copiedId === msg.id ? t.copied : t.copyPost}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRewriteHooks(msg.draft!)}
                          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-xs font-bold text-white hover:bg-white/15"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>{t.rewriteHook}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setIsEditing((v) => !v)}
                          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-xs font-bold text-white hover:bg-white/15"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{t.editFeedback}</span>
                        </button>
                      </div>

                      {isEditing && (
                        <form
                          onSubmit={(e) => handleApplyFeedback(e, msg.draft!)}
                          className="mt-3 flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 sm:flex-row"
                        >
                          <input
                            type="text"
                            value={feedbackInput}
                            onChange={(e) => setFeedbackInput(e.target.value)}
                            placeholder={t.feedbackPlaceholder}
                            className="flex-1 bg-transparent px-2 py-1 text-xs text-white placeholder-white/40 outline-none"
                          />
                          <button
                            type="submit"
                            className="rounded-full px-4 py-1.5 text-xs font-bold text-white"
                            style={{ backgroundColor: accent }}
                          >
                            {t.applyEdit}
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {loadingMode !== "idle" && (
            <div className="flex items-center gap-3 rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-3.5 backdrop-blur-xl">
              <Loader2
                className="h-4 w-4 animate-spin"
                style={{ color: accent }}
              />
              <span className="text-xs font-bold text-white/85">
                {loadingMode === "research"
                  ? t.researching
                  : loadingMode === "write"
                  ? t.writing
                  : lang === "fa"
                  ? "در حال پاسخ‌گویی..."
                  : "Thinking..."}
              </span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </main>

      {/* Floating iOS Bottom Input Dock */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#050507] via-[#050507]/90 to-transparent pb-5 pt-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="mx-4 flex max-w-2xl items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] p-1.5 pl-2 pr-4 shadow-2xl backdrop-blur-2xl sm:mx-auto"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              messages.length === 0
                ? t.inputPlaceholder
                : lang === "fa"
                ? "نظرت رو بگو یا بپرس (مثلاً: آره برو سراغ سناریو)..."
                : "Reply or ask anything (e.g., yes write the scenario)..."
            }
            className="flex-1 bg-transparent py-2.5 text-xs text-white placeholder-white/45 outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim() || loadingMode !== "idle"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition hover:brightness-110 active:scale-90 disabled:opacity-40"
            style={{ backgroundColor: accent }}
            aria-label="Send"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        </form>
      </div>

      {/* Color Palette iOS Sheet */}
      {showPalette && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-sm rounded-[32px] border border-white/15 bg-[#101014] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">
                {t.paletteTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowPalette(false)}
                className="rounded-full bg-white/10 p-1.5 text-white/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-5 grid grid-cols-3 gap-2.5">
              {ACCENT_PRESETS.map((p) => (
                <button
                  key={p.hex}
                  type="button"
                  onClick={() => setAccent(p.hex)}
                  className={`flex items-center gap-2 rounded-2xl border p-2.5 text-xs font-bold transition ${
                    accent.toUpperCase() === p.hex.toUpperCase()
                      ? "border-white bg-white/10"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full"
                    style={{ backgroundColor: p.hex }}
                  />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-bold text-white/90">
              <span>{t.customColor}</span>
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="h-7 w-10 cursor-pointer rounded border-0 bg-transparent"
              />
            </label>
          </div>
        </div>
      )}

      {/* History iOS Sheet */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center">
          <div className="flex max-h-[82vh] w-full max-w-lg flex-col rounded-[32px] border border-white/15 bg-[#101014] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">
                {t.historyTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="rounded-full bg-white/10 p-1.5 text-white/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto">
              {approvedPosts.length === 0 ? (
                <p className="py-10 text-center text-xs text-white/50">
                  {t.noHistory}
                </p>
              ) : (
                approvedPosts.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">
                        {item.painTitle}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopy(item.post, item.id)}
                          className="rounded-lg bg-white/10 p-1.5 text-white/80 hover:text-white"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = approvedPosts.filter(
                              (x) => x.id !== item.id
                            );
                            setApprovedPosts(next);
                            localStorage.setItem(
                              "studio_history",
                              JSON.stringify(next)
                            );
                          }}
                          className="rounded-lg bg-white/10 p-1.5 text-white/60 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="line-clamp-3 whitespace-pre-line text-xs leading-5 text-white/65">
                      {item.post}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Engine & API Settings iOS Sheet */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleSaveSettings}
            className="max-h-[88vh] w-full max-w-md space-y-4 overflow-y-auto rounded-[32px] border border-white/15 bg-[#101014] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">
                {lang === "fa"
                  ? "تنظیمات موتور و کلیدهای رایگان"
                  : "Engine & Free API Settings"}
              </h3>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="rounded-full bg-white/10 p-1.5 text-white/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-white/80">
                {lang === "fa" ? "موتور پردازش" : "Processing Engine"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEngine("direct")}
                  className={`flex items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-xs font-bold transition ${
                    engine === "direct"
                      ? "border-white text-white"
                      : "border-white/10 bg-white/[0.04] text-white/60"
                  }`}
                  style={
                    engine === "direct" ? { backgroundColor: accent } : undefined
                  }
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>{lang === "fa" ? "مستقیم (سریع)" : "Direct (Fast)"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEngine("n8n")}
                  className={`rounded-2xl border py-2.5 text-xs font-bold transition ${
                    engine === "n8n"
                      ? "border-white text-white"
                      : "border-white/10 bg-white/[0.04] text-white/60"
                  }`}
                  style={
                    engine === "n8n" ? { backgroundColor: accent } : undefined
                  }
                >
                  n8n Webhook
                </button>
              </div>
            </div>

            {engine === "direct" ? (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-white/80">
                    {lang === "fa"
                      ? "ارائه‌دهنده هوش مصنوعی رایگان"
                      : "Free AI Provider"}
                  </label>
                  <select
                    value={aiProvider}
                    onChange={(e) =>
                      setAiProvider(e.target.value as AiProvider)
                    }
                    className="w-full rounded-2xl border border-white/15 bg-black/70 px-3.5 py-2.5 text-xs text-white outline-none focus:border-white/40"
                  >
                    <option value="groq">
                      Groq (پیشنهادی: ۱۴,۴۰۰/روز رایگان • زیر ۱ ثانیه)
                    </option>
                    <option value="openrouter">
                      OpenRouter (:free مدل‌های رایگان)
                    </option>
                    <option value="gemini">Google Gemini</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-white/80">
                    {aiProvider === "groq"
                      ? "Groq API Key (console.groq.com) *"
                      : aiProvider === "openrouter"
                      ? "OpenRouter API Key *"
                      : "Google Gemini API Key *"}
                  </label>
                  <input
                    type="password"
                    dir="ltr"
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    placeholder={
                      aiProvider === "groq"
                        ? "gsk_..."
                        : aiProvider === "openrouter"
                        ? "sk-or-..."
                        : "AIza..."
                    }
                    className="w-full rounded-2xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-white outline-none focus:border-white/40"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-white/80">
                    Tavily API Key ({lang === "fa" ? "اختیاری" : "Optional"})
                  </label>
                  <input
                    type="password"
                    dir="ltr"
                    value={tavilyApiKey}
                    onChange={(e) => setTavilyApiKey(e.target.value)}
                    placeholder="tvly-... (or uses DuckDuckGo + Reddit free)"
                    className="w-full rounded-2xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-white outline-none focus:border-white/40"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-white/80">
                    YouTube Data API v3 Key ({lang === "fa" ? "اختیاری" : "Optional"})
                  </label>
                  <input
                    type="password"
                    dir="ltr"
                    value={youtubeApiKey}
                    onChange={(e) => setYoutubeApiKey(e.target.value)}
                    placeholder="AIza... (10,000 free/day)"
                    className="w-full rounded-2xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-white outline-none focus:border-white/40"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-white/80">
                  {t.webhookLabel}
                </label>
                <input
                  type="url"
                  required
                  dir="ltr"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full rounded-2xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-white outline-none focus:border-white/40"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-full py-3 text-xs font-extrabold text-white transition hover:brightness-110"
              style={{ backgroundColor: accent }}
            >
              {t.saveSettings}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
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
} from "lucide-react";
import { COPY, type Lang } from "@/lib/i18n";

interface PainPoint {
  id: number;
  title: string;
  why_it_hurts: string;
  angle: string;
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

const DEFAULT_WEBHOOK =
  "https://hasan-namdii.app.n8n.cloud/webhook/linkedin-studio";

export function StudioApp() {
  const [lang, setLang] = useState<Lang>("fa");
  const [accent, setAccent] = useState<string>("#7C3AED");
  const [webhookUrl, setWebhookUrl] = useState<string>(DEFAULT_WEBHOOK);

  const [topic, setTopic] = useState("");
  const [lastTopic, setLastTopic] = useState("");
  const [painPoints, setPainPoints] = useState<PainPoint[]>([]);
  const [selectedPain, setSelectedPain] = useState<PainPoint | null>(null);
  const [draft, setDraft] = useState("");
  const [loadingMode, setLoadingMode] = useState<
    "idle" | "research" | "write"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // Feedback edit mode
  const [isEditing, setIsEditing] = useState(false);
  const [feedbackInput, setFeedbackInput] = useState("");

  // Sheets & modals
  const [showPalette, setShowPalette] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [approvedPosts, setApprovedPosts] = useState<ApprovedPost[]>([]);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState("");

  const t = COPY[lang];

  // Hydrate saved preferences from localStorage
  useEffect(() => {
    try {
      const savedAccent = localStorage.getItem("studio_accent");
      const savedLang = localStorage.getItem("studio_lang") as Lang | null;
      const savedWebhook = localStorage.getItem("studio_webhook");
      const savedHistory = localStorage.getItem("studio_history");
      if (savedAccent) setAccent(savedAccent);
      if (savedLang === "fa" || savedLang === "en") setLang(savedLang);
      if (savedWebhook) setWebhookUrl(savedWebhook);
      if (savedHistory) setApprovedPosts(JSON.parse(savedHistory));
    } catch {
      // ignore storage errors
    }
  }, []);

  // Sync document direction & CSS variable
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

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const callStudioApi = async (payload: Record<string, unknown>) => {
    setErrorMsg("");
    const res = await fetch("/api/studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        lang,
        webhookUrl,
        approvedPosts: approvedPosts.slice(0, 15),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Request failed");
    }
    return data;
  };

  const handleResearch = async (targetTopic?: string) => {
    const q = (targetTopic ?? topic).trim();
    if (!q || loadingMode !== "idle") return;
    setLastTopic(q);
    setTopic("");
    setPainPoints([]);
    setDraft("");
    setSelectedPain(null);
    setIsEditing(false);
    setLoadingMode("research");

    try {
      const data = await callStudioApi({ action: "research", topic: q });
      const pains = Array.isArray(data.painPoints) ? data.painPoints : [];
      if (pains.length === 0) {
        setErrorMsg(
          lang === "fa"
            ? "نتیجه‌ای یافت نشد. لطفاً مطمئن شوید ورک‌فلو Webhook در n8n فعال (Active) است و کلید Tavily وارد شده."
            : "No pain points returned. Make sure the n8n Studio Webhook workflow is Active and Tavily API key is set."
        );
      } else {
        setPainPoints(pains);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setLoadingMode("idle");
    }
  };

  const handleWriteDraft = async (pain: PainPoint) => {
    if (loadingMode !== "idle") return;
    setSelectedPain(pain);
    setDraft("");
    setIsEditing(false);
    setLoadingMode("write");

    try {
      const data = await callStudioApi({
        action: "draft",
        topic: lastTopic,
        selectedPain: pain,
      });
      setDraft(data.draft || "");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setLoadingMode("idle");
    }
  };

  const handleRewriteHooks = async () => {
    if (!draft || loadingMode !== "idle") return;
    setLoadingMode("write");
    try {
      const data = await callStudioApi({
        action: "rewrite_hook",
        currentDraft: draft,
      });
      if (data.draft) setDraft(data.draft);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setLoadingMode("idle");
    }
  };

  const handleApplyFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackInput.trim() || !draft || loadingMode !== "idle") return;
    setLoadingMode("write");
    try {
      const data = await callStudioApi({
        action: "edit_feedback",
        currentDraft: draft,
        feedback: feedbackInput.trim(),
      });
      if (data.draft) {
        setDraft(data.draft);
        setFeedbackInput("");
        setIsEditing(false);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setLoadingMode("idle");
    }
  };

  const handleApproveSave = () => {
    if (!draft) return;
    const entry: ApprovedPost = {
      id: Date.now().toString(36),
      date: new Date().toISOString().slice(0, 10),
      topic: lastTopic,
      painTitle: selectedPain?.title || lastTopic,
      post: draft,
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

  const handleCopy = async (textToCopy: string) => {
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem("studio_webhook", webhookUrl.trim());
    } catch {
      // ignore
    }
    setShowSettings(false);
    showToastMsg(t.savedToast);
  };

  const resetAll = () => {
    setPainPoints([]);
    setDraft("");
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
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#050507]/70 backdrop-blur-2xl">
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
            {/* Bilingual FA / EN Pill */}
            <button
              type="button"
              onClick={() => setLang(lang === "fa" ? "en" : "fa")}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-white/90 backdrop-blur-md transition hover:bg-white/10 active:scale-95"
            >
              <Globe className="h-3.5 w-3.5" style={{ color: accent }} />
              <span>{lang === "fa" ? "EN" : "FA"}</span>
            </button>

            {/* Color Palette Trigger */}
            <button
              type="button"
              onClick={() => setShowPalette(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] transition hover:bg-white/10 active:scale-95"
              aria-label={t.paletteTitle}
            >
              <Palette className="h-4 w-4" style={{ color: accent }} />
            </button>

            {/* Archive Trigger */}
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

            {/* n8n Settings Trigger */}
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

      {/* iOS Toast */}
      {toast && (
        <div className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white shadow-2xl backdrop-blur-2xl">
          {toast}
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-3xl px-4 pb-32 pt-6">
        {/* Error Banner */}
        {errorMsg && (
          <div className="mb-5 rounded-[24px] border border-red-500/30 bg-red-500/10 p-4 text-xs leading-6 text-red-200 backdrop-blur-xl">
            {errorMsg}
          </div>
        )}

        {/* Loading State with Glowing Orb */}
        {loadingMode !== "idle" && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div
              className="orb-animate mb-6 h-28 w-28 rounded-full shadow-2xl"
              style={{
                background: `radial-gradient(circle at 35% 30%, #ffffff90, ${accent} 55%, #050507 100%)`,
                boxShadow: `0 0 60px 10px ${accent}70`,
              }}
            />
            <div className="flex items-center gap-2 text-sm font-bold text-white/90">
              <Loader2 className="h-4 w-4 animate-spin" style={{ color: accent }} />
              <span>
                {loadingMode === "research" ? t.researching : t.writing}
              </span>
            </div>
          </div>
        )}

        {/* Empty / Hero Screen (iOS AI App Aesthetic) */}
        {loadingMode === "idle" && painPoints.length === 0 && !draft && (
          <section className="flex flex-col items-center py-10 text-center">
            <div
              className="orb-animate mb-7 h-32 w-32 rounded-full transition-all duration-700"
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

            {/* Quick-start Suggestion Cards */}
            <div className="mt-8 grid w-full gap-2.5 sm:grid-cols-3">
              {t.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleResearch(s)}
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

        {/* Pain Points List */}
        {loadingMode === "idle" && painPoints.length > 0 && !draft && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/45">
                  {lastTopic}
                </p>
                <h2 className="mt-0.5 text-lg font-extrabold text-white">
                  {t.painTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => handleResearch(lastTopic)}
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-xs font-bold text-white/85 transition hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" style={{ color: accent }} />
                <span>{t.rerunSearch}</span>
              </button>
            </div>

            <div className="space-y-3">
              {painPoints.map((p, idx) => (
                <div
                  key={p.id || idx}
                  className="rounded-[28px] border border-white/[0.09] bg-white/[0.04] p-5 backdrop-blur-2xl transition hover:border-white/20"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                        style={{ backgroundColor: accent }}
                      >
                        {idx + 1}
                      </span>
                      <h3 className="text-sm font-extrabold text-white sm:text-base">
                        {p.title}
                      </h3>
                    </div>
                  </div>

                  <div className="mb-4 space-y-2 text-xs leading-6 text-white/75">
                    <p>
                      <strong className="text-white/95">{t.whyHurts} </strong>
                      {p.why_it_hurts}
                    </p>
                    <p>
                      <strong className="text-white/95">{t.angle} </strong>
                      {p.angle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleWriteDraft(p)}
                    className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-extrabold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
                    style={{
                      backgroundColor: accent,
                      boxShadow: `0 10px 28px -8px ${accent}90`,
                    }}
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{t.writePost}</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Draft & LinkedIn Preview */}
        {loadingMode === "idle" && draft && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-white sm:text-lg">
                {t.draftTitle}
              </h2>
              <div className="flex items-center gap-2">
                {painPoints.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setDraft("")}
                    className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10"
                  >
                    {lang === "fa" ? "بازگشت به دردها" : "Back to Pains"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAll}
                  className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10"
                >
                  {t.newSearch}
                </button>
              </div>
            </div>

            {/* iOS Glass LinkedIn Preview Card */}
            <div className="rounded-[30px] border border-white/[0.1] bg-white/[0.04] p-5 shadow-2xl backdrop-blur-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.07] pb-3.5">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-extrabold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${accent}, #18181b)`,
                    }}
                  >
                    A
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      {t.profileName}
                    </p>
                    <p className="text-[11px] text-white/50">{t.profileRole}</p>
                  </div>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-semibold text-white/60">
                  {t.previewLabel}
                </span>
              </div>

              <div className="whitespace-pre-line text-sm leading-7 text-white/90">
                {draft}
              </div>

              {/* Action Pills */}
              <div className="mt-5 flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
                <button
                  type="button"
                  onClick={handleApproveSave}
                  className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:brightness-110 active:scale-95"
                  style={{ backgroundColor: accent }}
                >
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  <span>{t.approveSave}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(draft)}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/15 active:scale-95"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? t.copied : t.copyPost}</span>
                </button>

                <button
                  type="button"
                  onClick={handleRewriteHooks}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/15 active:scale-95"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t.rewriteHook}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditing((v) => !v)}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/15 active:scale-95"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>{t.editFeedback}</span>
                </button>
              </div>

              {/* Inline Edit Feedback Form */}
              {isEditing && (
                <form
                  onSubmit={handleApplyFeedback}
                  className="mt-4 flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/40 p-3 sm:flex-row"
                >
                  <input
                    type="text"
                    value={feedbackInput}
                    onChange={(e) => setFeedbackInput(e.target.value)}
                    placeholder={t.feedbackPlaceholder}
                    className="flex-1 bg-transparent px-2 py-1.5 text-xs text-white placeholder-white/40 outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-full px-4 py-2 text-xs font-bold text-white transition hover:brightness-110"
                    style={{ backgroundColor: accent }}
                  >
                    {t.applyEdit}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Floating iOS Bottom Input Dock */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#050507] via-[#050507]/90 to-transparent pb-5 pt-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleResearch();
          }}
          className="mx-auto flex max-w-2xl items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] p-1.5 pl-2 pr-4 shadow-2xl backdrop-blur-2xl mx-4 sm:mx-auto"
        >
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={t.inputPlaceholder}
            className="flex-1 bg-transparent py-2.5 text-xs text-white placeholder-white/45 outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={!topic.trim() || loadingMode !== "idle"}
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
                          onClick={() => handleCopy(item.post)}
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

      {/* n8n Settings iOS Sheet */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleSaveSettings}
            className="w-full max-w-md rounded-[32px] border border-white/15 bg-[#101014] p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">
                {t.settingsTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="rounded-full bg-white/10 p-1.5 text-white/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <label className="mb-1.5 block text-xs font-bold text-white/80">
              {t.webhookLabel}
            </label>
            <input
              type="url"
              required
              dir="ltr"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="mb-5 w-full rounded-2xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-white outline-none focus:border-white/40"
            />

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

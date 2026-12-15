import { NextRequest, NextResponse } from "next/server";
import { runMultiPlatformResearch, type PlatformId } from "@/lib/research";
import {
  runFastResearchAndReply,
  runCompanionChat,
  runDirectWriterAgent,
} from "@/lib/agents";

const DEFAULT_WEBHOOK =
  process.env.N8N_STUDIO_WEBHOOK_URL ||
  "https://hasan-namdii.app.n8n.cloud/webhook/linkedin-studio";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const geminiApiKey = String(
      body.geminiApiKey || process.env.GEMINI_API_KEY || ""
    ).trim();

    // Auto-use ultra-fast Direct Engine whenever Gemini key is available unless explicitly forced to n8n
    const useN8n = body.engine === "n8n" && !geminiApiKey;

    if (useN8n) {
      const webhookUrl = String(body.webhookUrl || DEFAULT_WEBHOOK).trim();
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: body.action === "chat" ? "research" : body.action,
          topic: body.topic || body.message,
          lang: body.lang,
          platforms: body.platforms,
          selectedPain: body.selectedPain,
          currentDraft: body.currentDraft,
          feedback: body.feedback,
          approvedPosts: body.approvedPosts,
        }),
      });

      const text = await res.text();
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = { raw: text };
      }
      if (!res.ok) {
        return NextResponse.json(
          {
            error:
              (data?.message as string) || `n8n returned HTTP ${res.status}`,
          },
          { status: res.status }
        );
      }
      return NextResponse.json({
        ...data,
        introReply:
          data.introReply ||
          (body.lang === "en"
            ? "Here are the top 3 real pain points I found across social platforms:"
            : "این ۳ تا دغدغه واقعی رو از بین بحث‌های شبکه‌های اجتماعی پیدا کردم:"),
        followUpQuestion:
          data.followUpQuestion ||
          (body.lang === "en"
            ? "Should I go ahead and write the scenario & post?"
            : "آقا برم سراغ نوشتن سناریو؟ کدوم یکی رو بریم؟"),
      });
    }

    if (!geminiApiKey) {
      return NextResponse.json(
        {
          error:
            body.lang === "en"
              ? "Please enter your free Google Gemini API Key in Settings (gear icon)."
              : "لطفاً کلید رایگان Google Gemini API را در تنظیمات (آیکون چرخ‌دنده) وارد کنید.",
        },
        { status: 400 }
      );
    }

    const tavilyApiKey = String(
      body.tavilyApiKey || process.env.TAVILY_API_KEY || ""
    ).trim();
    const youtubeApiKey = String(
      body.youtubeApiKey || process.env.YOUTUBE_API_KEY || ""
    ).trim();
    const lang = body.lang === "en" ? "en" : "fa";

    if (body.action === "chat") {
      const reply = await runCompanionChat({
        message: String(body.message ?? body.topic ?? ""),
        lang,
        history: Array.isArray(body.history) ? body.history : [],
        geminiApiKey,
      });
      return NextResponse.json({ ok: true, reply });
    }

    if (body.action === "research") {
      const platforms: PlatformId[] = Array.isArray(body.platforms)
        ? body.platforms
        : ["all"];
      const snippets = await runMultiPlatformResearch({
        topic: String(body.topic ?? ""),
        platforms,
        tavilyApiKey,
        youtubeApiKey,
      });

      const result = await runFastResearchAndReply({
        topic: String(body.topic ?? ""),
        lang,
        snippets,
        geminiApiKey,
      });

      return NextResponse.json({
        ok: true,
        ...result,
        sourcesScanned: snippets.length,
      });
    }

    const mode =
      body.action === "rewrite_hook"
        ? "rewrite_hook"
        : body.action === "edit_feedback"
        ? "edit_feedback"
        : "new_draft";

    const draft = await runDirectWriterAgent({
      mode,
      topic: String(body.topic ?? ""),
      lang,
      selectedPain: body.selectedPain,
      currentDraft: body.currentDraft,
      feedback: body.feedback,
      approvedPosts: body.approvedPosts,
      geminiApiKey,
    });

    return NextResponse.json({ ok: true, draft });
  } catch (error) {
    console.error("POST /api/studio error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to run Studio pipeline",
      },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { runMultiPlatformResearch, type PlatformId } from "@/lib/research";
import { runDirectResearchAgents, runDirectWriterAgent } from "@/lib/agents";

const DEFAULT_WEBHOOK =
  process.env.N8N_STUDIO_WEBHOOK_URL ||
  "https://hasan-namdii.app.n8n.cloud/webhook/linkedin-studio";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const engine = body.engine === "n8n" ? "n8n" : "direct";

    if (engine === "n8n") {
      const webhookUrl = String(body.webhookUrl || DEFAULT_WEBHOOK).trim();
      if (!webhookUrl.startsWith("http")) {
        return NextResponse.json(
          { error: "Invalid n8n Webhook URL" },
          { status: 400 }
        );
      }

      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: body.action,
          topic: body.topic,
          lang: body.lang,
          platforms: body.platforms,
          selectedPain: body.selectedPain,
          currentDraft: body.currentDraft,
          feedback: body.feedback,
          approvedPosts: body.approvedPosts,
        }),
      });

      const text = await res.text();
      let data: unknown = null;
      try {
        data = JSON.parse(text);
      } catch {
        data = { raw: text };
      }
      if (!res.ok) {
        return NextResponse.json(
          {
            error:
              (data as { message?: string })?.message ||
              `n8n returned HTTP ${res.status}`,
          },
          { status: res.status }
        );
      }
      return NextResponse.json(data);
    }

    // Direct Built-in Fast Engine (No n8n dependency)
    const geminiApiKey = String(
      body.geminiApiKey || process.env.GEMINI_API_KEY || ""
    ).trim();

    if (!geminiApiKey) {
      return NextResponse.json(
        {
          error:
            body.lang === "en"
              ? "Please enter your free Google Gemini API Key in Settings (gear icon) or switch to n8n Engine."
              : "لطفاً کلید رایگان Google Gemini API را در تنظیمات (آیکون چرخ‌دنده) وارد کنید یا موتور را روی n8n بگذارید.",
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

      const painPoints = await runDirectResearchAgents({
        topic: String(body.topic ?? ""),
        lang,
        snippets,
        geminiApiKey,
      });

      return NextResponse.json({
        ok: true,
        painPoints,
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

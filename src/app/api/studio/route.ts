import { NextRequest, NextResponse } from "next/server";
import { runMultiPlatformResearch, type PlatformId } from "@/lib/research";
import {
  extractSearchQueries,
  runFastResearchAndReply,
  runCompanionChat,
  runDirectWriterAgent,
  type AiProvider,
} from "@/lib/agents";

const DEFAULT_WEBHOOK =
  process.env.N8N_STUDIO_WEBHOOK_URL ||
  "https://hasan-namdii.app.n8n.cloud/webhook/linkedin-studio";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const provider: AiProvider =
      body.aiProvider === "groq" || body.aiProvider === "openrouter"
        ? body.aiProvider
        : process.env.GROQ_API_KEY
        ? "groq"
        : "gemini";

    const apiKey = String(
      body.aiApiKey ||
        body.geminiApiKey ||
        (provider === "groq"
          ? process.env.GROQ_API_KEY
          : provider === "openrouter"
          ? process.env.OPENROUTER_API_KEY
          : process.env.GEMINI_API_KEY) ||
        ""
    ).trim();

    const tavilyApiKey = String(
      body.tavilyApiKey || process.env.TAVILY_API_KEY || ""
    ).trim();
    const youtubeApiKey = String(
      body.youtubeApiKey || process.env.YOUTUBE_API_KEY || ""
    ).trim();
    const lang = body.lang === "en" ? "en" : "fa";

    const useN8n = body.engine === "n8n" && !apiKey;

    if (useN8n) {
      const webhookUrl = String(body.webhookUrl || DEFAULT_WEBHOOK).trim();
      // Run fast local research in parallel so we always get the 5 branded sourceCards!
      const platforms: PlatformId[] = Array.isArray(body.platforms)
        ? body.platforms
        : ["all"];

      const [n8nRes, researchRes] = await Promise.all([
        fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: body.action === "chat" ? "research" : body.action,
            topic: body.topic || body.message,
            lang,
            platforms,
            selectedPain: body.selectedPain,
            currentDraft: body.currentDraft,
            feedback: body.feedback,
            approvedPosts: body.approvedPosts,
          }),
        }),
        body.action === "research"
          ? runMultiPlatformResearch({
              topic: String(body.topic ?? ""),
              platforms,
              tavilyApiKey,
              youtubeApiKey,
            })
          : Promise.resolve({ snippets: [], sourceCards: [] }),
      ]);

      const text = await n8nRes.text();
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = { raw: text };
      }
      if (!n8nRes.ok) {
        return NextResponse.json(
          {
            error:
              (data?.message as string) || `n8n returned HTTP ${n8nRes.status}`,
          },
          { status: n8nRes.status }
        );
      }
      return NextResponse.json({
        ...data,
        sourceCards: researchRes.sourceCards,
        introReply:
          data.introReply ||
          (lang === "en"
            ? "Here are 5 top posts & the 3 real pain points I found:"
            : "این ۵ پست واقعی رو از شبکه‌های اجتماعی پیدا کردم و ۳ دغدغه اصلیش رو درآوردم:"),
        followUpQuestion:
          data.followUpQuestion ||
          (lang === "en"
            ? "Should I go ahead and write the scenario & post?"
            : "آقا برم سراغ نوشتن سناریو؟ کدوم یکی رو بریم؟"),
      });
    }

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            lang === "en"
              ? "Please enter a free API key (Groq recommended: 14,400/day free, or OpenRouter / Gemini) in Settings."
              : "لطفاً در تنظیمات (آیکون چرخ‌دنده) یک کلید رایگان وارد کنید — پیشنهاد ویژه: Groq (رایگان، ۱۴,۴۰۰ درخواست در روز و سرعت زیر ۱ ثانیه!).",
        },
        { status: 400 }
      );
    }

    if (body.action === "chat") {
      const reply = await runCompanionChat({
        message: String(body.message ?? body.topic ?? ""),
        lang,
        history: Array.isArray(body.history) ? body.history : [],
        provider,
        apiKey,
      });
      return NextResponse.json({ ok: true, reply });
    }

    if (body.action === "research") {
      const platforms: PlatformId[] = Array.isArray(body.platforms)
        ? body.platforms
        : ["all"];
      const topicStr = String(body.topic ?? "");
      const { enQuery, faQuery } = await extractSearchQueries({
        userMessage: topicStr,
        provider,
        apiKey,
      });

      const { snippets, sourceCards } = await runMultiPlatformResearch({
        topic: topicStr,
        enQuery,
        faQuery,
        platforms,
        tavilyApiKey,
        youtubeApiKey,
      });

      const result = await runFastResearchAndReply({
        topic: topicStr,
        lang,
        snippets,
        provider,
        apiKey,
      });

      return NextResponse.json({
        ok: true,
        ...result,
        sourceCards,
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
      provider,
      apiKey,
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

import { NextRequest, NextResponse } from "next/server";

const DEFAULT_WEBHOOK =
  process.env.N8N_STUDIO_WEBHOOK_URL ||
  "https://hasan-namdii.app.n8n.cloud/webhook/linkedin-studio";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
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
          details: data,
        },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("POST /api/studio error:", error);
    return NextResponse.json(
      { error: "Failed to reach n8n Studio Webhook" },
      { status: 500 }
    );
  }
}

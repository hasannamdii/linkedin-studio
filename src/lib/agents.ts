import type { ResearchSnippet } from "./research";

async function callGemini(params: {
  apiKey: string;
  model?: string;
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
}): Promise<string> {
  const model = params.model || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(params.apiKey.trim())}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: params.systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: params.userPrompt }] }],
      generationConfig: {
        temperature: params.temperature ?? 0.4,
        maxOutputTokens: 8192,
      },
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
}

export async function runDirectResearchAgents(params: {
  topic: string;
  lang: "fa" | "en";
  snippets: ResearchSnippet[];
  geminiApiKey: string;
}) {
  const formattedSnippets =
    params.snippets.length > 0
      ? params.snippets
          .map(
            (s, i) =>
              `[${i + 1}] [${s.platform}] ${s.title}\n${s.content}\n${s.url}`
          )
          .join("\n\n")
      : `No external snippets found; analyze real-world challenges for: ${params.topic}`;

  // Agent 1: Multi-Platform Scout
  const scoutDigest = await callGemini({
    apiKey: params.geminiApiKey,
    temperature: 0.2,
    systemPrompt:
      "You are a sharp Multi-Platform Pain-Point Scout (covering LinkedIn, Reddit, X, Instagram, TikTok, YouTube, and Google Search). Filter out ads and generic fluff. Extract ONLY real frustrations, recurring business/work bottlenecks, unanswered questions, and concrete debates. Keep track of which platform each insight came from.",
    userPrompt: `Topic / Profession: ${params.topic}\n\nRaw Snippets:\n${formattedSnippets}`,
  });

  // Agent 2: Profession-Adaptive Pain & Solution Analyst
  const analystRaw = await callGemini({
    apiKey: params.geminiApiKey,
    temperature: 0.3,
    systemPrompt: `You are a Senior Industry Strategist & Pain-Point Analyst. Automatically detect the user's profession or niche from their topic. Analyze the multi-platform digest from Agent 1 and extract the Top 3 deepest, most specific pain points + practical solutions tailored strictly to THAT profession.
${
  params.lang === "en"
    ? "Write values in crisp English."
    : "Write values in crisp, natural Persian."
}
Return STRICT JSON ONLY:
{"pain_points": [{"id": 1, "source": "Reddit / LinkedIn / ...", "title": "...", "why_it_hurts": "...", "angle": "..."}]}`,
    userPrompt: `Topic: ${params.topic}\n\nScout Digest:\n${scoutDigest}`,
  });

  try {
    const cleaned = analystRaw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : cleaned);
    return Array.isArray(parsed?.pain_points)
      ? parsed.pain_points.slice(0, 3)
      : [];
  } catch {
    return [];
  }
}

export async function runDirectWriterAgent(params: {
  mode: "new_draft" | "rewrite_hook" | "edit_feedback";
  topic: string;
  lang: "fa" | "en";
  selectedPain?: { title?: string; why_it_hurts?: string; angle?: string };
  currentDraft?: string;
  feedback?: string;
  approvedPosts?: { date?: string; painTitle?: string; topic?: string }[];
  geminiApiKey: string;
}) {
  const approvedSummary =
    (params.approvedPosts ?? [])
      .map((p) => `- ${p.date ?? ""}: ${p.painTitle ?? p.topic ?? ""}`)
      .join("\n") || "None yet";

  const langRule =
    params.lang === "en"
      ? "Output Language: Crisp Modern English"
      : "Output Language: Natural Modern Persian (فارسی روان و امروزی)";

  let userPrompt = "";
  if (params.mode === "rewrite_hook") {
    userPrompt = `mode: rewrite_hook\n${langRule}\nCurrent Draft:\n${params.currentDraft ?? ""}\n\nPreviously Approved:\n${approvedSummary}`;
  } else if (params.mode === "edit_feedback") {
    userPrompt = `mode: edit_feedback\n${langRule}\nCurrent Draft:\n${params.currentDraft ?? ""}\n\nUser Feedback:\n${params.feedback ?? ""}`;
  } else {
    const sp = params.selectedPain ?? {};
    userPrompt = `mode: new_draft\n${langRule}\nTopic / Profession: ${params.topic}\nPain Point:\nTitle: ${sp.title ?? params.topic}\nDetails: ${sp.why_it_hurts ?? ""}\nAngle: ${sp.angle ?? ""}\n\nPreviously Approved (DO NOT REPEAT):\n${approvedSummary}`;
  }

  return callGemini({
    apiKey: params.geminiApiKey,
    temperature: 0.7,
    systemPrompt: `You are an elite Personal Brand Ghostwriter & Content Scenario Strategist. Automatically adapt your persona, examples, and domain expertise to match the user's exact profession/topic.
Rules:
1. Sound like a seasoned peer in THAT exact field — never like a generic ad agency or robotic AI.
2. NO clichés («محتوا پادشاه است», «در دنیای امروز», «راز موفقیت»). Use 0 to 2 emojis max.
3. For new_draft: Output 1) Practical Solution & Execution Scenario tailored to their job, 2) 3 sharp opening hooks (قلاب ۱، قلاب ۲، قلاب ۳ or Hook 1-3), and 3) 1 complete LinkedIn/Social post (700-1,600 chars) ending with a natural question.
4. Output clean PLAIN TEXT only (no Markdown bold **, no # headers).`,
    userPrompt,
  });
}

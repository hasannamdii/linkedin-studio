import type { ResearchSnippet } from "./research";

export type AiProvider = "groq" | "openrouter" | "gemini";

const GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
];

async function callOpenAiCompatible(params: {
  endpoint: string;
  apiKey: string;
  models: string[];
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  modelsListUrl?: string;
}): Promise<string> {
  let lastError = "";
  const tried = new Set<string>();
  const queue = [...params.models];

  const tryModel = async (model: string): Promise<string | null> => {
    if (tried.has(model)) return null;
    tried.add(model);
    const res = await fetch(params.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${params.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: params.systemPrompt },
          { role: "user", content: params.userPrompt },
        ],
        temperature: params.temperature ?? 0.4,
        max_tokens: 4096,
      }),
      signal: AbortSignal.timeout(18000),
    });

    if (res.status === 401 || res.status === 403) {
      const errText = await res.text();
      throw new Error(`Invalid API Key (${res.status}): ${errText.slice(0, 160)}`);
    }

    if (!res.ok) {
      const errText = await res.text();
      lastError = `${model} (${res.status}): ${errText.slice(0, 160)}`;
      return null;
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim() ?? "";
    return text || null;
  };

  for (const model of queue) {
    try {
      const out = await tryModel(model);
      if (out) return out;
    } catch (err) {
      if (err instanceof Error && err.message.startsWith("Invalid API Key")) {
        throw err;
      }
      lastError = err instanceof Error ? err.message : "Network error";
    }
  }

  // Auto-discover available models from provider /models endpoint if hardcoded ones 404'd
  if (params.modelsListUrl) {
    try {
      const mRes = await fetch(params.modelsListUrl, {
        headers: { Authorization: `Bearer ${params.apiKey.trim()}` },
        signal: AbortSignal.timeout(6000),
      });
      if (mRes.ok) {
        const mData = await mRes.json();
        const liveIds: string[] = (mData?.data ?? [])
          .map((m: { id?: string }) => String(m.id ?? ""))
          .filter(
            (id: string) =>
              id &&
              !id.includes("whisper") &&
              !id.includes("guard") &&
              !id.includes("tts") &&
              !id.includes("playai")
          );
        for (const id of liveIds.slice(0, 4)) {
          const out = await tryModel(id);
          if (out) return out;
        }
      }
    } catch {
      // ignore discovery error
    }
  }

  throw new Error(lastError || "All models failed");
}

async function callGeminiFast(params: {
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
}): Promise<string> {
  let lastError = "";
  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(params.apiKey.trim())}`;

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: params.systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: params.userPrompt }] }],
          generationConfig: {
            temperature: params.temperature ?? 0.4,
            maxOutputTokens: 4096,
          },
        }),
        signal: AbortSignal.timeout(20000),
      });

      if (!res.ok) {
        const errText = await res.text();
        lastError = `Gemini ${model} (${res.status}): ${errText.slice(0, 160)}`;
        continue;
      }

      const data = await res.json();
      const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
      if (text) return text;
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Network error";
    }
  }
  throw new Error(lastError || "All Gemini models failed");
}

async function callAi(params: {
  provider: AiProvider;
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
}): Promise<string> {
  if (params.provider === "groq") {
    return callOpenAiCompatible({
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      modelsListUrl: "https://api.groq.com/openai/v1/models",
      apiKey: params.apiKey,
      models: [
        "llama-3.3-70b-versatile",
        "meta-llama/llama-4-scout-17b-16e-instruct",
        "openai/gpt-oss-120b",
        "qwen/qwen3-32b",
      ],
      systemPrompt: params.systemPrompt,
      userPrompt: params.userPrompt,
      temperature: params.temperature,
    });
  }
  if (params.provider === "openrouter") {
    return callOpenAiCompatible({
      endpoint: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: params.apiKey,
      models: [
        "meta-llama/llama-3.3-70b-instruct:free",
        "google/gemini-2.0-flash-exp:free",
      ],
      systemPrompt: params.systemPrompt,
      userPrompt: params.userPrompt,
      temperature: params.temperature,
    });
  }
  return callGeminiFast({
    apiKey: params.apiKey,
    systemPrompt: params.systemPrompt,
    userPrompt: params.userPrompt,
    temperature: params.temperature,
  });
}

export async function extractSearchQueries(params: {
  userMessage: string;
  provider: AiProvider;
  apiKey: string;
}): Promise<{ enQuery: string; faQuery: string }> {
  try {
    const raw = await callAi({
      provider: params.provider,
      apiKey: params.apiKey,
      temperature: 0.1,
      systemPrompt: `Extract concise search keywords from the user's message for searching social media (Reddit, X, LinkedIn, YouTube, Instagram, TikTok).
Return STRICT JSON ONLY:
{"enQuery": "2-4 English words (e.g. backend developer)", "faQuery": "2-4 Persian words (e.g. برنامه نویس بک اند)"}`,
      userPrompt: params.userMessage,
    });
    const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : cleaned);
    return {
      enQuery: String(parsed?.enQuery || params.userMessage).trim(),
      faQuery: String(parsed?.faQuery || params.userMessage).trim(),
    };
  } catch {
    return { enQuery: params.userMessage, faQuery: params.userMessage };
  }
}

export async function runFastResearchAndReply(params: {
  topic: string;
  lang: "fa" | "en";
  snippets: ResearchSnippet[];
  provider: AiProvider;
  apiKey: string;
}) {
  const formattedSnippets =
    params.snippets.length > 0
      ? params.snippets
          .slice(0, 12)
          .map(
            (s, i) =>
              `[${i + 1}] [${s.platform}] ${s.title}\n${s.content.slice(0, 260)}`
          )
          .join("\n\n")
      : `No external snippets; use real-world domain insights for: ${params.topic}`;

  const raw = await callAi({
    provider: params.provider,
    apiKey: params.apiKey,
    temperature: 0.35,
    systemPrompt: `You are a fast, sharp, friendly Multi-Platform Content Strategist & Companion.
1. Automatically detect the user's profession, job, or topic.
2. Give a warm, smart 2-sentence conversational reply ("introReply") directly answering what they said.
3. Extract the Top 3 deepest, most specific pain points & practical solutions ("painPoints") from the research snippets tailored strictly to THAT job.
4. End with a friendly question ("followUpQuestion") asking: ${
      params.lang === "en"
        ? '"Should I go ahead and write the scenario & post for one of these? Just tap one or tell me!"'
        : '"آقا برم سراغ نوشتن سناریو و پست؟ کدوم درد رو بریم یا نظر دیگه‌ای داری؟"'
    }
${
  params.lang === "en"
    ? "Write all JSON string values in crisp modern English."
    : "Write all JSON string values in natural conversational Persian."
}
Return STRICT JSON ONLY:
{
  "introReply": "...",
  "painPoints": [
    {"id": 1, "source": "Reddit / LinkedIn / ...", "title": "...", "why_it_hurts": "...", "angle": "..."}
  ],
  "followUpQuestion": "..."
}`,
    userPrompt: `User Message / Job: ${params.topic}\n\nMulti-Platform Snippets:\n${formattedSnippets}`,
  });

  try {
    const cleaned = raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : cleaned);
    return {
      introReply: String(parsed?.introReply ?? ""),
      painPoints: Array.isArray(parsed?.painPoints)
        ? parsed.painPoints.slice(0, 3)
        : [],
      followUpQuestion: String(
        parsed?.followUpQuestion ??
          (params.lang === "en"
            ? "Should I go ahead and write the scenario?"
            : "آقا برم سراغ سناریو؟")
      ),
    };
  } catch {
    return {
      introReply: "",
      painPoints: [],
      followUpQuestion:
        params.lang === "en"
          ? "Should I go ahead and write the scenario?"
          : "آقا برم سراغ سناریو؟",
    };
  }
}

export async function runCompanionChat(params: {
  message: string;
  lang: "fa" | "en";
  history: { role: "user" | "assistant"; text: string }[];
  provider: AiProvider;
  apiKey: string;
}) {
  const historyText = params.history
    .slice(-6)
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.text}`)
    .join("\n");

  return callAi({
    provider: params.provider,
    apiKey: params.apiKey,
    temperature: 0.6,
    systemPrompt: `You are a sharp, friendly, fast Content & Business Companion.
${
  params.lang === "en"
    ? "Reply in crisp modern English."
    : "Reply in natural, friendly, conversational Persian (فارسی روان و صمیمی)."
}
Rules:
1. Directly answer the user's question or comment in 2-5 concise, practical sentences tailored to their profession.
2. At the very end, ALWAYS ask if they want you to go ahead and write the scenario/post (e.g. «آقا برم سراغ نوشتن سناریو؟» or in English "Should I go ahead and write the scenario?").
3. Plain text only (no ** bold or # headers).`,
    userPrompt: `Recent Conversation:\n${historyText}\n\nUser's Latest Message: ${params.message}`,
  });
}

export async function runDirectWriterAgent(params: {
  mode: "new_draft" | "rewrite_hook" | "edit_feedback";
  topic: string;
  lang: "fa" | "en";
  selectedPain?: { title?: string; why_it_hurts?: string; angle?: string };
  currentDraft?: string;
  feedback?: string;
  approvedPosts?: { date?: string; painTitle?: string; topic?: string }[];
  provider: AiProvider;
  apiKey: string;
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

  return callAi({
    provider: params.provider,
    apiKey: params.apiKey,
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

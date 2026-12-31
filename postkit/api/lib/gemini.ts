const BASE = "https://generativelanguage.googleapis.com/v1beta";
const FETCH_MS = 45_000;
const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.5-flash-lite"] as const;

type InlinePart = { mimeType: string; data: string };

function getKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim().replace(/^["']|["']$/g, "");
  if (!key) throw new Error("GEMINI_API_KEY is not configured on Vercel");
  return key;
}

async function once(
  model: string,
  system: string,
  userText: string,
  inline: InlinePart[],
): Promise<string> {
  const userParts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [
    { text: userText },
  ];
  for (const part of inline.slice(0, 4)) {
    if (part.data && part.mimeType) {
      userParts.push({ inlineData: { mimeType: part.mimeType, data: part.data } });
    }
  }

  const res = await fetch(`${BASE}/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": getKey() },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: userParts }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.85 },
    }),
    signal: AbortSignal.timeout(FETCH_MS),
  });

  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }>;
    error?: { message?: string };
  };

  if (!res.ok) throw new Error(json.error?.message ?? `HTTP ${res.status}`);
  const text = (json.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  if (!text) throw new Error(`empty response (${json.candidates?.[0]?.finishReason ?? "?"})`);
  return text;
}

function parseJson(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]) as Record<string, unknown>;
    throw new Error("invalid JSON from model");
  }
}

export async function geminiJsonMultimodal(
  system: string,
  userText: string,
  inline: InlinePart[] = [],
): Promise<Record<string, unknown>> {
  let last: Error | null = null;
  for (const model of MODELS) {
    try {
      return parseJson(await once(model, system, userText, inline));
    } catch (e) {
      last = e instanceof Error ? e : new Error(String(e));
      const msg = last.message.toLowerCase();
      if (msg.includes("api key") || msg.includes("403") || msg.includes("401") || msg.includes("quota")) {
        break;
      }
    }
  }
  throw last ?? new Error("Gemini request failed");
}
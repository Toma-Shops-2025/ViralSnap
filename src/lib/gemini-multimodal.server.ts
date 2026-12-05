/**
 * Gemini generateContent with optional inline images/audio.
 */

import { getGeminiApiKey, GEMINI_TEXT_MODEL } from "@/lib/gemini.server";

const BASE = "https://generativelanguage.googleapis.com/v1beta";
const FETCH_MS = 45_000;

const MODELS = ["gemini-3.6-flash", "gemini-3.5-flash-lite"] as const;

type InlinePart = { mimeType: string; data: string };

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  error?: { message?: string };
};

async function generateMultimodalOnce(
  model: string,
  system: string,
  userText: string,
  inline: InlinePart[],
): Promise<string> {
  const key = getGeminiApiKey();
  const userParts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [
    { text: userText },
  ];
  for (const part of inline.slice(0, 4)) {
    if (!part.data || !part.mimeType) continue;
    userParts.push({ inlineData: { mimeType: part.mimeType, data: part.data } });
  }

  const res = await fetch(`${BASE}/models/${model}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: userParts }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.85,
      },
    }),
    signal: AbortSignal.timeout(FETCH_MS),
  });

  const json = (await res.json()) as GeminiResponse;
  if (!res.ok) {
    throw new Error(json.error?.message ?? `HTTP ${res.status}`);
  }

  const text = (json.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!text) {
    throw new Error(`empty response (${json.candidates?.[0]?.finishReason ?? "?"})`);
  }
  return text;
}

function parseJsonRecord(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]) as Record<string, unknown>;
    throw new Error("response was not valid JSON");
  }
}

export async function geminiJsonObjectMultimodal(
  system: string,
  userText: string,
  inline: InlinePart[] = [],
): Promise<Record<string, unknown>> {
  let lastErr: Error | null = null;

  for (const model of MODELS) {
    try {
      const text = await generateMultimodalOnce(model, system, userText, inline);
      return parseJsonRecord(text);
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error(String(e));
      const msg = lastErr.message.toLowerCase();
      if (
        msg.includes("api key") ||
        msg.includes("permission") ||
        msg.includes("403") ||
        msg.includes("401") ||
        msg.includes("quota") ||
        msg.includes("resource_exhausted")
      ) {
        break;
      }
    }
  }

  throw lastErr ?? new Error("Gemini multimodal request failed");
}

export const POSTKIT_GEMINI_MODEL = GEMINI_TEXT_MODEL;
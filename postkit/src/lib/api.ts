import type { GeneratedPostKit, PostKitPlatform, PostKitVibe } from "./types";

export type GeneratePayload = {
  brief: string;
  platform: PostKitPlatform;
  vibe: PostKitVibe;
  frameJpegs?: string[];
  audio?: { mimeType: string; data: string };
  mediaKind: "none" | "video" | "audio";
};

export async function fetchPostKit(payload: GeneratePayload): Promise<GeneratedPostKit> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await res.json()) as GeneratedPostKit | { error?: string };
  if (!res.ok) throw new Error("error" in json && json.error ? json.error : `HTTP ${res.status}`);
  if ("error" in json && json.error) throw new Error(json.error);
  return json as GeneratedPostKit;
}
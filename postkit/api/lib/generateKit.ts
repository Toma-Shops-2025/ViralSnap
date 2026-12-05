import { geminiJsonMultimodal } from "./gemini";
import type { GeneratedPostKit, PostKitGenerateBody, PostKitPlatform, PostKitVibe } from "./types";

const PLATFORM_RULES: Record<PostKitPlatform, string> = {
  tiktok: "Optimize for TikTok: hook in 3 seconds, casual tone, 5-8 mixed hashtags, title under 80 chars.",
  reels: "Optimize for Instagram Reels: caption-first, hashtag clusters (broad/niche), CTA-friendly.",
  shorts: "Optimize for YouTube Shorts: searchable title keywords, shorter caption, 3-5 hashtags.",
  youtube: "Optimize for long-form YouTube: SEO title (max 100 chars), description with keywords.",
  generic: "Balanced short-form kit for any platform.",
};

const VIBE_RULES: Record<PostKitVibe, string> = {
  bold: "Tone: high-energy, scroll-stopping, confident.",
  friendly: "Tone: warm, relatable, conversational.",
  expert: "Tone: credible, educational, clear value.",
  funny: "Tone: witty, playful, light humor (no cringe).",
  minimal: "Tone: clean, short sentences, no fluff.",
};

function systemPrompt(platform: PostKitPlatform, vibe: PostKitVibe): string {
  return (
    "You are PostKit, an elite short-form creator copywriter. Study attached frames or audio plus the brief. " +
    PLATFORM_RULES[platform] +
    " " +
    VIBE_RULES[vibe] +
    " Respond ONLY as JSON with keys: titleOptions (3 titles), captions {short, story}, hashtags {broad, niche} " +
    "(lowercase tags without #), hook, onScreenText (max 6 words), postingTip, angleNote."
  );
}

function tags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((h) => String(h).replace(/^#/, "").trim().toLowerCase()).filter(Boolean).slice(0, 8);
}

export function validateBody(raw: unknown): PostKitGenerateBody {
  if (!raw || typeof raw !== "object") throw new Error("Invalid body");
  const o = raw as Record<string, unknown>;
  const brief = String(o.brief ?? "").trim();
  if (brief.length < 3) throw new Error("Brief too short");
  if (brief.length > 600) throw new Error("Brief max 600 characters");
  const platform = o.platform as PostKitPlatform;
  const vibe = o.vibe as PostKitVibe;
  const frameJpegs = Array.isArray(o.frameJpegs)
    ? o.frameJpegs.map(String).filter(Boolean).slice(0, 3)
    : undefined;
  const audio = o.audio as PostKitGenerateBody["audio"];
  const mediaKind = (o.mediaKind as PostKitGenerateBody["mediaKind"]) ?? "none";
  return { brief, platform, vibe, frameJpegs, audio, mediaKind };
}

export async function generateKit(data: PostKitGenerateBody): Promise<GeneratedPostKit> {
  const inline: { mimeType: string; data: string }[] = [];
  for (const jpeg of data.frameJpegs ?? []) inline.push({ mimeType: "image/jpeg", data: jpeg });
  if (data.audio?.data) inline.push({ mimeType: data.audio.mimeType || "audio/mpeg", data: data.audio.data });

  const mediaNote =
    data.mediaKind === "video"
      ? "Attached images are frames from the creator video."
      : data.mediaKind === "audio"
        ? "Attached audio is from the creator clip."
        : "No media; use the brief only.";

  const userText = `Platform: ${data.platform}\nVibe: ${data.vibe}\n${mediaNote}\n\nBrief:\n${data.brief}`;

  const parsed = await geminiJsonMultimodal(systemPrompt(data.platform, data.vibe), userText, inline);

  const captionsRaw = parsed.captions;
  const cap =
    captionsRaw && typeof captionsRaw === "object" && !Array.isArray(captionsRaw)
      ? (captionsRaw as Record<string, unknown>)
      : {};
  const tagsRaw = parsed.hashtags;
  const tagObj =
    tagsRaw && typeof tagsRaw === "object" && !Array.isArray(tagsRaw)
      ? (tagsRaw as Record<string, unknown>)
      : {};

  const titleOptions = Array.isArray(parsed.titleOptions)
    ? parsed.titleOptions.map((t) => String(t).trim().slice(0, 120)).filter(Boolean).slice(0, 3)
    : [];

  const broad = tags(tagObj.broad);
  const niche = tags(tagObj.niche);

  return {
    titleOptions: titleOptions.length ? titleOptions : ["Your next hit"],
    captions: {
      short: String(cap.short ?? parsed.caption ?? ""),
      story: String(cap.story ?? cap.short ?? ""),
    },
    hashtags: {
      broad: broad.length ? broad : tags(parsed.hashtags).slice(0, 4),
      niche,
    },
    hook: String(parsed.hook ?? ""),
    onScreenText: String(parsed.onScreenText ?? ""),
    postingTip: String(parsed.postingTip ?? ""),
    angleNote: String(parsed.angleNote ?? ""),
  };
}
import { createServerFn } from "@tanstack/react-start";
import { geminiJsonObjectMultimodal } from "@/lib/gemini-multimodal.server";
import type {
  GeneratedPostKit,
  PostKitGenerateInput,
  PostKitPlatform,
  PostKitVibe,
} from "@/lib/postkit.types";

type GenerateResult = GeneratedPostKit | { error: string };

const PLATFORM_RULES: Record<PostKitPlatform, string> = {
  tiktok:
    "Optimize for TikTok: hook in 3 seconds, casual tone, 5-8 mixed hashtags, title under 80 chars.",
  reels:
    "Optimize for Instagram Reels: caption can be slightly longer, hashtag groups (broad/niche), CTA-friendly.",
  shorts:
    "Optimize for YouTube Shorts: searchable title keywords, shorter caption, 3-5 hashtags.",
  youtube:
    "Optimize for long-form YouTube: SEO title (max 100 chars), description with line breaks and keywords, fewer hashtags.",
  generic: "Balanced short-form kit that works on any platform.",
};

const VIBE_RULES: Record<PostKitVibe, string> = {
  bold: "Tone: high-energy, scroll-stopping, confident.",
  friendly: "Tone: warm, relatable, conversational.",
  expert: "Tone: credible, educational, clear value.",
  funny: "Tone: witty, playful, light meme-aware humor (no cringe).",
  minimal: "Tone: clean, short sentences, no fluff.",
};

function platformSystem(platform: PostKitPlatform, vibe: PostKitVibe): string {
  return (
    "You are PostKit, an elite short-form creator copywriter. " +
    "Study any attached video frames or audio plus the creator's brief. " +
    PLATFORM_RULES[platform] +
    " " +
    VIBE_RULES[vibe] +
    " Respond ONLY as compact JSON with keys: " +
    "titleOptions (array of exactly 3 distinct titles), " +
    "captions (object with keys short and story — short is 1-2 sentences, story is 2-4 sentences with hook), " +
    "hashtags (object with keys broad and niche — each an array of lowercase tags WITHOUT #, no spaces, 3-5 each), " +
    "hook (one line to speak in the first 3 seconds), " +
    "onScreenText (short text overlay for the opening frame, max 6 words), " +
    "postingTip (one practical tip: time, format, or engagement), " +
    "angleNote (one sentence explaining the creative angle you chose)."
  );
}

function normalizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((h) => String(h).replace(/^#/, "").trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 8);
}

export const generatePostKit = createServerFn({ method: "POST" })
  .inputValidator((data: PostKitGenerateInput) => {
    const brief = (data.brief ?? "").trim();
    if (brief.length < 3) throw new Error("Add a brief description (at least 3 characters)");
    if (brief.length > 600) throw new Error("Brief is too long (max 600 characters)");

    const frameJpegs = (data.frameJpegs ?? []).filter(Boolean).slice(0, 3);
    for (const f of frameJpegs) {
      if (f.length > 1_200_000) throw new Error("Frame payload too large");
    }

    let audio: PostKitGenerateInput["audio"] | undefined;
    if (data.audio?.data) {
      if (data.audio.data.length > 6_000_000) throw new Error("Audio payload too large");
      audio = {
        mimeType: data.audio.mimeType || "audio/mpeg",
        data: data.audio.data,
      };
    }

    return {
      brief: brief.slice(0, 600),
      platform: data.platform,
      vibe: data.vibe,
      frameJpegs,
      audio,
      mediaKind: data.mediaKind,
    };
  })
  .handler(async ({ data }): Promise<GenerateResult> => {
    const inline: { mimeType: string; data: string }[] = [];
    for (const jpeg of data.frameJpegs ?? []) {
      inline.push({ mimeType: "image/jpeg", data: jpeg });
    }
    if (data.audio) {
      inline.push(data.audio);
    }

    const mediaNote =
      data.mediaKind === "video"
        ? "Attached images are frames from the creator's video."
        : data.mediaKind === "audio"
          ? "Attached audio is from the creator's clip."
          : "No media attached; rely on the brief.";

    const userText =
      `Platform: ${data.platform}\nVibe: ${data.vibe}\n${mediaNote}\n\nCreator brief:\n${data.brief}`;

    try {
      const parsed = await geminiJsonObjectMultimodal(
        platformSystem(data.platform, data.vibe),
        userText,
        inline,
      );

      const captionsRaw = parsed.captions;
      const captionsObj =
        captionsRaw && typeof captionsRaw === "object" && !Array.isArray(captionsRaw)
          ? (captionsRaw as Record<string, unknown>)
          : {};

      const tagsRaw = parsed.hashtags;
      const tagsObj =
        tagsRaw && typeof tagsRaw === "object" && !Array.isArray(tagsRaw)
          ? (tagsRaw as Record<string, unknown>)
          : {};

      const titleOptions = Array.isArray(parsed.titleOptions)
        ? parsed.titleOptions.map((t) => String(t).trim().slice(0, 120)).filter(Boolean).slice(0, 3)
        : [];

      const broad = normalizeTags(tagsObj.broad);
      const niche = normalizeTags(tagsObj.niche);

      return {
        titleOptions: titleOptions.length ? titleOptions : ["Your next hit"],
        captions: {
          short: String(captionsObj.short ?? parsed.caption ?? ""),
          story: String(captionsObj.story ?? captionsObj.short ?? ""),
        },
        hashtags: {
          broad: broad.length ? broad : normalizeTags(parsed.hashtags).slice(0, 4),
          niche: niche.length ? niche : [],
        },
        hook: String(parsed.hook ?? ""),
        onScreenText: String(parsed.onScreenText ?? ""),
        postingTip: String(parsed.postingTip ?? ""),
        angleNote: String(parsed.angleNote ?? ""),
      };
    } catch (err) {
      console.error("generatePostKit error:", err);
      const msg = err instanceof Error ? err.message : "Generation failed";
      if (msg.includes("GEMINI_API_KEY") || msg.toLowerCase().includes("not configured")) {
        return { error: "AI is not configured on the server yet." };
      }
      if (/quota|resource_exhausted|429/i.test(msg)) {
        return { error: "AI is busy — try again in a few minutes." };
      }
      const short = msg.length > 180 ? `${msg.slice(0, 180)}…` : msg;
      return { error: short };
    }
  });
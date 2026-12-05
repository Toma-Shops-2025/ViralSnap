export type PostKitPlatform =
  | "tiktok"
  | "reels"
  | "shorts"
  | "youtube"
  | "generic";

export type PostKitPlatformMeta = {
  id: PostKitPlatform;
  label: string;
  emoji: string;
  hint: string;
};

export const POSTKIT_PLATFORMS: PostKitPlatformMeta[] = [
  { id: "tiktok", label: "TikTok", emoji: "🎵", hint: "Punchy hooks, trend-friendly tags" },
  { id: "reels", label: "Instagram Reels", emoji: "📸", hint: "Caption-first, hashtag clusters" },
  { id: "shorts", label: "YouTube Shorts", emoji: "▶️", hint: "Searchable titles, fewer tags" },
  { id: "youtube", label: "YouTube", emoji: "🎬", hint: "Long-form title + description SEO" },
  { id: "generic", label: "Any platform", emoji: "✨", hint: "Balanced all-rounder kit" },
];

export type PostKitVibe = "bold" | "friendly" | "expert" | "funny" | "minimal";

export const POSTKIT_VIBES: { id: PostKitVibe; label: string }[] = [
  { id: "bold", label: "Bold & viral" },
  { id: "friendly", label: "Warm & relatable" },
  { id: "expert", label: "Expert / edu" },
  { id: "funny", label: "Funny / chaos" },
  { id: "minimal", label: "Clean & minimal" },
];

export type GeneratedPostKit = {
  titleOptions: string[];
  captions: { short: string; story: string };
  hashtags: { broad: string[]; niche: string[] };
  hook: string;
  onScreenText: string;
  postingTip: string;
  angleNote: string;
};

export type PostKitGenerateInput = {
  brief: string;
  platform: PostKitPlatform;
  vibe: PostKitVibe;
  /** Base64 without data-URL prefix */
  frameJpegs?: string[];
  /** base64 audio snippet (optional) */
  audio?: { mimeType: string; data: string };
  mediaKind: "none" | "video" | "audio";
};

export const POSTKIT_FREE_MONTHLY = 5;
export const POSTKIT_STORAGE_KEY = "postkit_usage_v1";
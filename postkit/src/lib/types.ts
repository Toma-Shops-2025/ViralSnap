export type PostKitPlatform =
  | "tiktok"
  | "reels"
  | "shorts"
  | "youtube"
  | "generic";

export type PostKitVibe = "bold" | "friendly" | "expert" | "funny" | "minimal";

export type PostKitPlatformMeta = {
  id: PostKitPlatform;
  label: string;
  emoji: string;
};

export const POSTKIT_PLATFORMS: PostKitPlatformMeta[] = [
  { id: "tiktok", label: "TikTok", emoji: "🎵" },
  { id: "reels", label: "Reels", emoji: "📸" },
  { id: "shorts", label: "Shorts", emoji: "▶️" },
  { id: "youtube", label: "YouTube", emoji: "🎬" },
  { id: "generic", label: "Any", emoji: "✨" },
];

export const POSTKIT_VIBES: { id: PostKitVibe; label: string }[] = [
  { id: "bold", label: "Bold & viral" },
  { id: "friendly", label: "Warm" },
  { id: "expert", label: "Expert" },
  { id: "funny", label: "Funny" },
  { id: "minimal", label: "Minimal" },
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

export const POSTKIT_FREE_MONTHLY = 5;
export const POSTKIT_STORAGE_KEY = "postkit_usage_v1";
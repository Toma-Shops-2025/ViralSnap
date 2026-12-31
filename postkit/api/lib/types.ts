export type PostKitPlatform =
  | "tiktok"
  | "reels"
  | "shorts"
  | "youtube"
  | "generic";

export type PostKitVibe = "bold" | "friendly" | "expert" | "funny" | "minimal";

export type GeneratedPostKit = {
  titleOptions: string[];
  captions: { short: string; story: string };
  hashtags: { broad: string[]; niche: string[] };
  hook: string;
  onScreenText: string;
  postingTip: string;
  angleNote: string;
};

export type PostKitGenerateBody = {
  brief: string;
  platform: PostKitPlatform;
  vibe: PostKitVibe;
  frameJpegs?: string[];
  audio?: { mimeType: string; data: string };
  mediaKind: "none" | "video" | "audio";
};
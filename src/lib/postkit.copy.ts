import type { GeneratedPostKit, PostKitPlatform } from "@/lib/postkit.types";
import { POSTKIT_PLATFORMS } from "@/lib/postkit.types";

export function formatHashtags(tags: string[]): string {
  return tags.map((t) => (t.startsWith("#") ? t : `#${t}`)).join(" ");
}

export function buildExportText(
  kit: GeneratedPostKit,
  platform: PostKitPlatform,
  options: { titleIndex?: number; captionStyle?: "short" | "story" } = {},
): string {
  const platformLabel = POSTKIT_PLATFORMS.find((p) => p.id === platform)?.label ?? platform;
  const title = kit.titleOptions[options.titleIndex ?? 0] ?? kit.titleOptions[0] ?? "";
  const caption =
    options.captionStyle === "story" ? kit.captions.story : kit.captions.short;
  const allTags = [...kit.hashtags.broad, ...kit.hashtags.niche];
  const uniqueTags = [...new Set(allTags)];

  return [
    `PostKit · ${platformLabel}`,
    "",
    `TITLE: ${title}`,
    "",
    `CAPTION:`,
    caption,
    "",
    `HOOK (say first): ${kit.hook}`,
    `ON-SCREEN: ${kit.onScreenText}`,
    "",
    `HASHTAGS: ${formatHashtags(uniqueTags)}`,
    "",
    `TIP: ${kit.postingTip}`,
  ].join("\n");
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
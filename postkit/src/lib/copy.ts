import type { GeneratedPostKit, PostKitPlatform } from "./types";
import { POSTKIT_PLATFORMS } from "./types";

export function formatHashtags(tags: string[]): string {
  return tags.map((t) => (t.startsWith("#") ? t : `#${t}`)).join(" ");
}

export function buildExportText(
  kit: GeneratedPostKit,
  platform: PostKitPlatform,
  opts: { titleIndex?: number; captionStyle?: "short" | "story" } = {},
): string {
  const label = POSTKIT_PLATFORMS.find((p) => p.id === platform)?.label ?? platform;
  const title = kit.titleOptions[opts.titleIndex ?? 0] ?? "";
  const caption = opts.captionStyle === "story" ? kit.captions.story : kit.captions.short;
  const tags = [...new Set([...kit.hashtags.broad, ...kit.hashtags.niche])];
  return [
    `PostKit · ${label}`,
    "",
    `TITLE: ${title}`,
    "",
    caption,
    "",
    `HOOK: ${kit.hook}`,
    `ON-SCREEN: ${kit.onScreenText}`,
    "",
    formatHashtags(tags),
    "",
    `TIP: ${kit.postingTip}`,
  ].join("\n");
}

export async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}
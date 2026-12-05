import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import type { GeneratedPostKit, PostKitPlatform } from "@/lib/postkit.types";
import { buildExportText, copyText, formatHashtags } from "@/lib/postkit.copy";
import { cn } from "@/lib/utils";

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        const success = await copyText(text);
        if (success) {
          setOk(true);
          toast.success(label ? `${label} copied` : "Copied");
          setTimeout(() => setOk(false), 1600);
        } else toast.error("Could not copy");
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-cyan-400/30 hover:text-white"
    >
      {ok ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      Copy
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm">
      <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-zinc-500">{title}</h3>
      {children}
    </div>
  );
}

export function KitResults({
  kit,
  platform,
}: {
  kit: GeneratedPostKit;
  platform: PostKitPlatform;
}) {
  const [titleIdx, setTitleIdx] = useState(0);
  const [captionMode, setCaptionMode] = useState<"short" | "story">("short");

  const allTags = [...new Set([...kit.hashtags.broad, ...kit.hashtags.niche])];
  const exportText = buildExportText(kit, platform, {
    titleIndex: titleIdx,
    captionStyle: captionMode,
  });

  const share = async () => {
    const payload = {
      title: "My PostKit",
      text: exportText,
    };
    if (navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch {
        /* fall through */
      }
    }
    await copyText(exportText);
    toast.success("Full kit copied — paste anywhere");
  };

  return (
    <>
      <h3 id="postkit-generate" className="sr-only">
        Your PostKit results
      </h3>
      <div className="space-y-5 duration-500">
        <div className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 to-violet-600/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-cyan-300">Your publish kit</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={share}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share kit
              </button>
              <CopyButton text={exportText} label="Full kit" />
            </div>
          </div>
          <p className="mt-2 text-xs text-zinc-400">{kit.angleNote}</p>
        </div>

        <Section title="Pick a title">
          <div className="space-y-2">
            {kit.titleOptions.map((t, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setTitleIdx(i)}
                className={cn(
                  "flex w-full items-start justify-between gap-3 rounded-xl border px-3 py-3 text-left text-sm transition",
                  titleIdx === i
                    ? "border-cyan-400/50 bg-cyan-500/10 text-white"
                    : "border-white/10 bg-black/20 text-zinc-300 hover:border-white/20",
                )}
              >
                <span>{t}</span>
                <CopyButton text={t} label="Title" />
              </button>
            ))}
          </div>
        </Section>

        <Section title="Caption">
          <div className="mb-2 flex gap-2">
            {(["short", "story"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCaptionMode(m)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium capitalize",
                  captionMode === m
                    ? "bg-white/15 text-white"
                    : "bg-white/5 text-zinc-400 hover:text-zinc-200",
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
            {captionMode === "short" ? kit.captions.short : kit.captions.story}
          </p>
          <div className="mt-2">
            <CopyButton
              text={captionMode === "short" ? kit.captions.short : kit.captions.story}
              label="Caption"
            />
          </div>
        </Section>

        <div className="grid gap-4 sm:grid-cols-2">
          <Section title="Hook (first 3 sec)">
            <p className="text-sm text-zinc-200">{kit.hook}</p>
            <div className="mt-2">
              <CopyButton text={kit.hook} label="Hook" />
            </div>
          </Section>
          <Section title="On-screen text">
            <p className="font-display text-lg font-bold text-amber-200">{kit.onScreenText}</p>
            <div className="mt-2">
              <CopyButton text={kit.onScreenText} label="On-screen text" />
            </div>
          </Section>
        </div>

        <Section title="Hashtags">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Broad</p>
          <p className="mt-1 text-sm text-cyan-200/90">{formatHashtags(kit.hashtags.broad)}</p>
          {kit.hashtags.niche.length ? (
            <>
              <p className="mt-3 text-xs uppercase tracking-wide text-zinc-500">Niche</p>
              <p className="mt-1 text-sm text-violet-200/90">{formatHashtags(kit.hashtags.niche)}</p>
            </>
          ) : null}
          <div className="mt-2">
            <CopyButton text={formatHashtags(allTags)} label="Hashtags" />
          </div>
        </Section>

        <Section title="Posting tip">
          <p className="text-sm text-zinc-300">{kit.postingTip}</p>
        </Section>
      </div>
    </>
  );
}
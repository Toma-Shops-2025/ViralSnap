import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import type { GeneratedPostKit, PostKitPlatform } from "../lib/types";
import { buildExportText, copyText, formatHashtags } from "../lib/copy";
import { cn } from "../lib/cn";

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await copyText(text);
          setOk(true);
          toast.success(label ? `${label} copied` : "Copied");
          setTimeout(() => setOk(false), 1600);
        } catch {
          toast.error("Could not copy");
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-cyan-400/30"
    >
      {ok ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      Copy
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-zinc-500">{title}</h3>
      {children}
    </div>
  );
}

export function KitResults({ kit, platform }: { kit: GeneratedPostKit; platform: PostKitPlatform }) {
  const [titleIdx, setTitleIdx] = useState(0);
  const [captionMode, setCaptionMode] = useState<"short" | "story">("short");
  const allTags = [...new Set([...kit.hashtags.broad, ...kit.hashtags.niche])];
  const exportText = buildExportText(kit, platform, { titleIndex: titleIdx, captionStyle: captionMode });

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "My PostKit", text: exportText });
        return;
      }
    } catch {
      /* noop */
    }
    await copyText(exportText);
    toast.success("Full kit copied");
  };

  return (
  <>
      <h3 id="postkit-results" className="sr-only">
        Results
      </h3>
      <div className="space-y-5">
        <div className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 to-violet-600/10 p-4">
          <div className="flex flex-wrap justify-between gap-2">
            <p className="text-sm font-semibold text-cyan-300">Your publish kit</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={share}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share
              </button>
              <CopyButton text={exportText} label="Full kit" />
            </div>
          </div>
          <p className="mt-2 text-xs text-zinc-400">{kit.angleNote}</p>
        </div>
        <Section title="Pick a title">
          {kit.titleOptions.map((t, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setTitleIdx(i)}
              className={cn(
                "mb-2 flex w-full justify-between gap-3 rounded-xl border px-3 py-3 text-left text-sm",
                titleIdx === i ? "border-cyan-400/50 bg-cyan-500/10" : "border-white/10 bg-black/20",
              )}
            >
              <span>{t}</span>
              <CopyButton text={t} label="Title" />
            </button>
          ))}
        </Section>
        <Section title="Caption">
          <div className="mb-2 flex gap-2">
            {(["short", "story"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCaptionMode(m)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs capitalize",
                  captionMode === m ? "bg-white/15" : "bg-white/5 text-zinc-400",
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <p className="text-sm text-zinc-200">
            {captionMode === "short" ? kit.captions.short : kit.captions.story}
          </p>
        </Section>
        <Section title="Hashtags">
          <p className="text-sm text-cyan-200/90">{formatHashtags(allTags)}</p>
          <div className="mt-2">
            <CopyButton text={formatHashtags(allTags)} />
          </div>
        </Section>
        <Section title="Hook">{kit.hook}</Section>
        <Section title="On-screen">
          <p className="text-lg font-bold text-amber-200">{kit.onScreenText}</p>
        </Section>
        <Section title="Tip">
          <p className="text-sm text-zinc-300">{kit.postingTip}</p>
        </Section>
      </div>
    </>
  );
}
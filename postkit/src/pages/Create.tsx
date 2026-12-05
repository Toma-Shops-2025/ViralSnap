import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { AudioLines, Film, Loader2, Sparkles, Type, Upload, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { PostKitShell } from "../components/PostKitShell";
import { KitResults } from "../components/KitResults";
import { fetchPostKit } from "../lib/api";
import { extractVideoFrameJpegs, readAudioAsBase64 } from "../lib/frames";
import { canUsePostKitFree, getPostKitUsage, recordPostKitGeneration } from "../lib/usage";
import {
  POSTKIT_PLATFORMS,
  POSTKIT_VIBES,
  type GeneratedPostKit,
  type PostKitPlatform,
  type PostKitVibe,
} from "../lib/types";
import { cn } from "../lib/cn";

type MediaMode = "none" | "video" | "audio";

export function Create() {
  const [platform, setPlatform] = useState<PostKitPlatform>("tiktok");
  const [vibe, setVibe] = useState<PostKitVibe>("bold");
  const [brief, setBrief] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [mediaMode, setMediaMode] = useState<MediaMode>("none");
  const [loading, setLoading] = useState(false);
  const [prepLabel, setPrepLabel] = useState("");
  const [kit, setKit] = useState<GeneratedPostKit | null>(null);
  const usage = getPostKitUsage();
  const previewUrl = useMemo(
    () => (file && mediaMode === "video" ? URL.createObjectURL(file) : null),
    [file, mediaMode],
  );

  const generate = async () => {
    if (!canUsePostKitFree()) {
      toast.error("Free limit reached this month (5 kits).");
      return;
    }
    if (!brief.trim()) {
      toast.error("Add a quick brief");
      return;
    }
    setLoading(true);
    setKit(null);
    try {
      let frameJpegs: string[] | undefined;
      let audio: { mimeType: string; data: string } | undefined;
      const kind: MediaMode = file ? mediaMode : "none";
      if (file && mediaMode === "video") {
        setPrepLabel("Reading video…");
        frameJpegs = await extractVideoFrameJpegs(file);
      } else if (file && mediaMode === "audio") {
        setPrepLabel("Reading audio…");
        audio = await readAudioAsBase64(file);
      }
      setPrepLabel("Writing kit…");
      const result = await fetchPostKit({
        brief: brief.trim(),
        platform,
        vibe,
        frameJpegs,
        audio,
        mediaKind: kind === "none" ? "none" : kind,
      });
      recordPostKitGeneration();
      setKit(result);
      toast.success("PostKit ready");
      document.getElementById("postkit-results")?.scrollIntoView({ behavior: "smooth" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setLoading(false);
      setPrepLabel("");
    }
  };

  return (
    <PostKitShell>
      <article className="mx-auto max-w-2xl px-4 pb-16 pt-4 sm:px-6">
        <Link to="/" className="text-xs text-zinc-500 hover:text-cyan-400">
          ← Home
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Build your kit</h1>
        <p className="mt-1 text-sm text-zinc-400">
          {usage.remaining} of {usage.limit} free kits left this month
        </p>

        <div className="mt-6 space-y-6">
          <Card title="Platform">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {POSTKIT_PLATFORMS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlatform(p.id)}
                  className={cn(
                    "rounded-xl border px-3 py-3 text-left text-sm",
                    platform === p.id ? "border-cyan-400/50 bg-cyan-500/10" : "border-white/10",
                  )}
                >
                  <span className="text-lg">{p.emoji}</span>
                  <p className="mt-1 font-semibold">{p.label}</p>
                </button>
              ))}
            </div>
          </Card>

          <Card title="Vibe">
            <div className="flex flex-wrap gap-2">
              {POSTKIT_VIBES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVibe(v.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-semibold",
                    vibe === v.id ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-400",
                  )}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </Card>

          <Card title="Media (optional)">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["video", Film, "Video"],
                  ["audio", AudioLines, "Audio"],
                  ["none", Type, "Text only"],
                ] as const
              ).map(([mode, Icon, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setMediaMode(mode);
                    if (mode === "none") setFile(null);
                    setKit(null);
                  }}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold",
                    mediaMode === mode ? "border-cyan-400/50 bg-cyan-500/10" : "border-white/10 text-zinc-400",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
            {mediaMode !== "none" ? (
              <label className="mt-4 flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-white/20 py-8">
                <Upload className="h-8 w-8 text-zinc-500" />
                <span className="mt-2 text-sm">{file?.name ?? `Upload ${mediaMode}`}</span>
                <input
                  type="file"
                  className="hidden"
                  accept={mediaMode === "video" ? "video/*" : "audio/*"}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setFile(f);
                      setKit(null);
                    }
                  }}
                />
              </label>
            ) : null}
            {previewUrl ? (
              <video src={previewUrl} className="mt-4 max-h-48 w-full rounded-xl bg-black" controls muted playsInline />
            ) : null}
          </Card>

          <Card title="Brief">
            <textarea
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              rows={4}
              maxLength={600}
              placeholder="What's this clip about? Who's it for?"
              className="w-full resize-none rounded-xl border border-white/10 bg-black/40 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
            />
          </Card>

          <button
            type="button"
            disabled={loading}
            onClick={generate}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 py-4 text-base font-bold text-black disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> {prepLabel || "…"}
              </>
            ) : (
              <>
                <Wand2 className="h-5 w-5" /> Generate PostKit
              </>
            )}
          </button>

          {kit ? <KitResults kit={kit} platform={platform} /> : null}
          {!kit && !loading ? (
            <p className="text-center text-xs text-zinc-600">
              <Sparkles className="mr-1 inline h-3 w-3 text-amber-400" />
              Video helps PostKit read your hook and vibe
            </p>
          ) : null}
        </div>
      </article>
    </PostKitShell>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-zinc-500">{title}</h2>
      {children}
    </div>
  );
}
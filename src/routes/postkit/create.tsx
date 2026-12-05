import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import {
  AudioLines,
  Film,
  Loader2,
  Sparkles,
  Type,
  Upload,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { PostKitShell } from "@/components/postkit/postkit-shell";
import { KitResults } from "@/components/postkit/kit-results";
import { generatePostKit } from "@/lib/postkit.functions";
import { extractVideoFrameJpegs, readAudioAsBase64 } from "@/lib/postkit.frames";
import {
  canUsePostKitFree,
  getPostKitUsage,
  recordPostKitGeneration,
} from "@/lib/postkit.usage";
import {
  POSTKIT_PLATFORMS,
  POSTKIT_VIBES,
  type GeneratedPostKit,
  type PostKitPlatform,
  type PostKitVibe,
} from "@/lib/postkit.types";
import { toastErrorMessage } from "@/lib/utils";
import { cn } from "@/lib/utils";
import "@/styles/postkit.css";

export const Route = createFileRoute("/postkit/create")({
  head: () => ({
    meta: [
      { title: "Create — PostKit" },
      { name: "robots", content: "noindex" },
      { name: "theme-color", content: "#050508" },
    ],
  }),
  component: PostKitCreate,
});

type MediaMode = "none" | "video" | "audio";

function PostKitCreate() {
  const [platform, setPlatform] = useState<PostKitPlatform>("tiktok");
  const [vibe, setVibe] = useState<PostKitVibe>("bold");
  const [brief, setBrief] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [mediaMode, setMediaMode] = useState<MediaMode>("none");
  const [loading, setLoading] = useState(false);
  const [prepLabel, setPrepLabel] = useState("");
  const [kit, setKit] = useState<GeneratedPostKit | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const previewUrl = useMemo(() => (file && mediaMode === "video" ? URL.createObjectURL(file) : null), [file, mediaMode]);

  const usage = getPostKitUsage();

  const onPickFile = (mode: "video" | "audio") => {
    setMediaMode(mode);
    setKit(null);
    setFile(null);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>, mode: MediaMode) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (mode === "video" && !f.type.startsWith("video/")) {
      toast.error("Choose a video file");
      return;
    }
    if (mode === "audio" && !f.type.startsWith("audio/")) {
      toast.error("Choose an audio file");
      return;
    }
    const max = mode === "video" ? 120 * 1024 * 1024 : 20 * 1024 * 1024;
    if (f.size > max) {
      toast.error(mode === "video" ? "Video max 120MB" : "Audio max 20MB");
      return;
    }
    setFile(f);
    setMediaMode(mode);
    setKit(null);
  };

  const handleGenerate = async () => {
    if (!canUsePostKitFree()) {
      toast.error("Free limit reached this month — PostKit Pro unlocks unlimited kits soon.");
      return;
    }
    if (!brief.trim()) {
      toast.error("Add a quick brief about your clip");
      return;
    }

    setLoading(true);
    setKit(null);
    try {
      let frameJpegs: string[] | undefined;
      let audio: { mimeType: string; data: string } | undefined;
      const kind: MediaMode = file ? mediaMode : "none";

      if (file && mediaMode === "video") {
        setPrepLabel("Reading your video…");
        frameJpegs = await extractVideoFrameJpegs(file);
      } else if (file && mediaMode === "audio") {
        setPrepLabel("Reading audio…");
        audio = await readAudioAsBase64(file);
      }

      setPrepLabel("Writing your kit…");
      const result = await generatePostKit({
        data: {
          brief: brief.trim(),
          platform,
          vibe,
          frameJpegs,
          audio,
          mediaKind: kind === "none" ? "none" : kind,
        },
      });

      if ("error" in result) {
        toast.error(toastErrorMessage(result.error, "Could not generate"));
        return;
      }

      recordPostKitGeneration();
      setKit(result);
      toast.success("Your PostKit is ready");
      setTimeout(() => {
        document.getElementById("postkit-generate")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (e) {
      toast.error(toastErrorMessage(e, "Something went wrong"));
    } finally {
      setLoading(false);
      setPrepLabel("");
    }
  };

  return (
    <PostKitShell footer={<p className="text-zinc-600">Media is analyzed to generate copy — not posted publicly.</p>}>
      <article className="mx-auto max-w-2xl px-4 pb-16 pt-4 sm:px-6">
        <div className="mb-6">
          <Link to="/postkit" className="text-xs font-medium text-zinc-500 hover:text-cyan-400">
            ← PostKit home
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">Build your kit</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Free: {usage.remaining} of {usage.limit} kits left this month.
          </p>
        </div>

        <div className="space-y-6">
          <Card title="1 · Platform">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {POSTKIT_PLATFORMS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlatform(p.id)}
                  className={cn(
                    "rounded-xl border px-3 py-3 text-left text-sm transition",
                    platform === p.id
                      ? "border-cyan-400/50 bg-cyan-500/10 text-white"
                      : "border-white/10 bg-black/20 text-zinc-400 hover:border-white/20",
                  )}
                >
                  <span className="text-lg">{p.emoji}</span>
                  <p className="mt-1 font-semibold">{p.label}</p>
                </button>
              ))}
            </div>
          </Card>

          <Card title="2 · Vibe">
            <div className="flex flex-wrap gap-2">
              {POSTKIT_VIBES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVibe(v.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-semibold",
                    vibe === v.id ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white",
                  )}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </Card>

          <Card title="3 · Media (optional)">
            <div className="flex flex-wrap gap-2">
              <MediaTab
                active={mediaMode === "video"}
                onClick={() => onPickFile("video")}
                icon={<Film className="h-4 w-4" />}
                label="Video"
              />
              <MediaTab
                active={mediaMode === "audio"}
                onClick={() => onPickFile("audio")}
                icon={<AudioLines className="h-4 w-4" />}
                label="Audio"
              />
              <MediaTab
                active={mediaMode === "none"}
                onClick={() => {
                  setMediaMode("none");
                  setFile(null);
                  setKit(null);
                }}
                icon={<Type className="h-4 w-4" />}
                label="Text only"
              />
            </div>

            {mediaMode !== "none" ? (
              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-black/30 px-4 py-8 transition hover:border-cyan-400/40 hover:bg-white/[0.02]">
                <Upload className="h-8 w-8 text-zinc-500" />
                <span className="mt-2 text-sm font-medium text-zinc-300">
                  {file ? file.name : `Tap to upload ${mediaMode}`}
                </span>
                <input
                  type="file"
                  accept={mediaMode === "video" ? "video/*" : "audio/*"}
                  className="hidden"
                  onChange={(e) => onFileChange(e, mediaMode)}
                />
              </label>
            ) : null}

            {previewUrl && mediaMode === "video" ? (
              <video
                ref={videoRef}
                src={previewUrl}
                className="mt-4 max-h-48 w-full rounded-xl bg-black object-contain"
                controls
                muted
                playsInline
              />
            ) : null}
          </Card>

          <Card title="4 · Your brief">
            <textarea
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="e.g. Gym PR day, funny fail at the end, targeting fitness beginners…"
              rows={4}
              maxLength={600}
              className="w-full resize-none rounded-xl border border-white/10 bg-black/40 px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-cyan-400/50"
            />
            <p className="mt-1 text-right text-[10px] text-zinc-600">{brief.length}/600</p>
          </Card>

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerate}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 py-4 text-base font-bold text-black shadow-lg shadow-cyan-500/25 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                {prepLabel || "Generating…"}
              </>
            ) : (
              <>
                <Wand2 className="h-5 w-5" />
                Generate PostKit
              </>
            )}
          </button>

          {kit ? <KitResults kit={kit} platform={platform} /> : null}

          {!kit && !loading ? (
            <p className="text-center text-xs text-zinc-600">
              <Sparkles className="mr-1 inline h-3 w-3 text-amber-400" />
              Tip: video helps PostKit see your hook moment and lighting vibe.
            </p>
          ) : null}
        </div>
      </article>
    </PostKitShell>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm">
      <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-zinc-500">{title}</h2>
      {children}
    </div>
  );
}

function MediaTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold",
        active ? "border-cyan-400/50 bg-cyan-500/10 text-white" : "border-white/10 text-zinc-400",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

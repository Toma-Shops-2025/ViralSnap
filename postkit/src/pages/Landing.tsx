import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Zap, Layers, Clock, Smartphone } from "lucide-react";
import { PostKitShell } from "../components/PostKitShell";

export function Landing() {
  return (
    <PostKitShell footer={<p>Your clips are analyzed only to generate copy — not stored or posted.</p>}>
      <section className="relative mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6">
        <div className="postkit-hero-glow pointer-events-none absolute left-1/2 top-0 h-64 w-96 -translate-x-1/2 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="relative text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-200">
            <Sparkles className="h-3.5 w-3.5" />
            For creators who ship daily
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-tight text-white sm:text-6xl">
            Your video.
            <br />
            <span className="bg-gradient-to-r from-cyan-300 via-white to-amber-300 bg-clip-text text-transparent">
              Their scroll-stop.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-zinc-400 sm:text-lg">
            Drop a brief plus your clip or audio. Get titles, captions, hooks, on-screen text, and hashtags for TikTok,
            Reels, Shorts, and more.
          </p>
          <Link
            to="/create"
            className="mt-10 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-8 py-4 text-base font-bold text-black shadow-[0_0_40px_rgba(34,211,238,0.35)]"
          >
            Generate my first kit
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>

        <p className="mx-auto mt-16 max-w-lg rounded-3xl border border-white/15 bg-[#0a0a12]/90 p-5 text-left text-sm text-zinc-300">
          <span className="text-cyan-300">Free:</span> 5 kits per month. No account. Just paste your Gemini-powered magic
          into any app and post.
        </p>

        <div id="how" className="mt-16 grid gap-6 sm:grid-cols-3">
          <Feature icon={<Zap className="h-5 w-5 text-amber-300" />} title="60 seconds" body="Upload, describe, generate, copy, post." />
          <Feature icon={<Layers className="h-5 w-5 text-cyan-300" />} title="Platform-smart" body="Tuned for TikTok, Reels, Shorts, YouTube." />
          <Feature icon={<Clock className="h-5 w-5 text-violet-300" />} title="Hook-first" body="Opening line + on-screen text built in." />
        </div>

        <section className="mt-20 rounded-3xl border border-white/10 bg-gradient-to-br from-violet-600/20 to-cyan-500/10 p-8 text-center">
          <Smartphone className="mx-auto h-10 w-10 text-cyan-300" />
          <h2 className="mt-4 text-2xl font-bold text-white">Play Store app coming</h2>
          <Link to="/create" className="mt-6 inline-flex rounded-xl bg-black/40 px-6 py-3 text-sm font-semibold text-cyan-200 ring-1 ring-cyan-400/30">
            Use PostKit in the browser
          </Link>
        </section>
      </section>
    </PostKitShell>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">{icon}</div>
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-zinc-400">{body}</p>
    </div>
  );
}
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Smartphone, Sparkles, Zap, Layers, Clock } from "lucide-react";
import { PostKitShell } from "@/components/postkit/postkit-shell";
import "@/styles/postkit.css";

export const Route = createFileRoute("/postkit/")({
  head: () => ({
    meta: [
      { title: "PostKit — Title, Caption & Hashtags in One Tap" },
      {
        name: "description",
        content:
          "Drop your clip or audio, add a quick brief, and get scroll-stopping titles, captions, hooks, and hashtags for TikTok, Reels, Shorts, and more.",
      },
      { property: "og:title", content: "PostKit — Why didn't I think of that?" },
      {
        property: "og:description",
        content: "The creator publish kit generator. Video in → viral-ready copy out.",
      },
      { name: "theme-color", content: "#050508" },
    ],
  }),
  component: PostKitLanding,
});

const TIERS = [
  {
    name: "Free",
    price: "$0",
    sub: "5 kits / month",
    features: ["All platforms", "Video or audio scan", "Copy & share"],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$7.99",
    sub: "/ month",
    features: ["Unlimited kits", "Batch mode (soon)", "Brand voice (soon)", "No watermark on shares"],
    cta: "Coming to Play Store",
    highlight: true,
  },
  {
    name: "Founder",
    price: "$89",
    sub: "one-time · limited",
    features: ["Lifetime Pro perks", "100 kits / month cap", "Early Android + iOS access"],
    cta: "Join waitlist",
    highlight: false,
  },
];

function PostKitLanding() {
  return (
    <PostKitShell
      footer={
        <p>
          PostKit by the ViralSnap family ·{" "}
          <Link to="/privacy" className="text-zinc-400 underline-offset-2 hover:text-cyan-400 hover:underline">
            Privacy
          </Link>
        </p>
      }
    >
      <section className="relative mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-14">
        <div className="postkit-hero-glow pointer-events-none absolute left-1/2 top-0 h-64 w-[min(100%,36rem)] -translate-x-1/2 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-200">
            <Sparkles className="h-3.5 w-3.5" />
            For creators who ship daily
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl md:text-7xl">
            Your video.
            <br />
            <span className="bg-gradient-to-r from-cyan-300 via-white to-amber-300 bg-clip-text text-transparent">
              Their scroll-stop.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            PostKit turns a short brief plus your clip or audio into a full publish kit — titles, captions,
            hooks, on-screen text, and hashtag sets tuned for TikTok, Reels, Shorts, and more.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/postkit/create"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-8 py-4 text-base font-bold text-black shadow-[0_0_40px_rgba(34,211,238,0.35)] transition hover:brightness-110 sm:w-auto"
            >
              Generate my first kit
              <ArrowRight className="h-5 w-5 transition group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#how"
              className="w-full rounded-2xl border border-white/15 bg-white/5 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/10 sm:w-auto"
            >
              See how it works
            </a>
          </div>
        </div>

        <DemoCard />

        <section id="how" className="mt-20 grid gap-6 sm:grid-cols-3">
          <Feature
            icon={<Zap className="h-5 w-5 text-amber-300" />}
            title="60-second workflow"
            body="Upload, describe, generate. Copy everything into your favorite app and post."
          />
          <Feature
            icon={<Layers className="h-5 w-5 text-cyan-300" />}
            title="Platform-smart"
            body="TikTok punch, Reels hashtags, Shorts SEO — one brain, tuned outputs."
          />
          <Feature
            icon={<Clock className="h-5 w-5 text-violet-300" />}
            title="Hook-first"
            body="Opening line + on-screen text so the first frame actually earns the swipe."
          />
        </section>

        <section className="mt-24">
          <h2 className="text-center font-display text-2xl font-bold text-white sm:text-3xl">
            Simple pricing. Serious output.
          </h2>
          <p className="mt-2 text-center text-sm text-zinc-500">
            Start free on the web. Pro hits Google Play soon — founders lock lifetime pricing.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {TIERS.map((t) => (
              <div
                key={t.name}
                className={
                  t.highlight
                    ? "relative rounded-3xl border border-cyan-400/40 bg-gradient-to-b from-cyan-500/15 to-violet-600/10 p-6 shadow-[0_0_48px_rgba(34,211,238,0.12)]"
                    : "rounded-3xl border border-white/10 bg-white/[0.03] p-6"
                }
              >
                {t.highlight ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-cyan-400 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
                    Most popular
                  </span>
                ) : null}
                <p className="text-sm font-medium text-zinc-400">{t.name}</p>
                <p className="mt-1 font-display text-3xl font-bold text-white">
                  {t.price}
                  <span className="text-base font-normal text-zinc-500">{t.sub}</span>
                </p>
                <ul className="mt-4 space-y-2 text-sm text-zinc-300">
                  {t.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span className="text-cyan-400">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/postkit/create"
                  className={
                    t.highlight
                      ? "mt-6 flex w-full items-center justify-center rounded-xl bg-white py-3 text-sm font-bold text-black"
                      : "mt-6 flex w-full items-center justify-center rounded-xl border border-white/15 py-3 text-sm font-semibold text-white hover:bg-white/5"
                  }
                >
                  {t.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-24 rounded-3xl border border-white/10 bg-gradient-to-br from-violet-600/20 to-cyan-500/10 p-8 text-center sm:p-12">
          <Smartphone className="mx-auto h-10 w-10 text-cyan-300" />
          <h2 className="mt-4 font-display text-2xl font-bold text-white">Android app on the way</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-300">
            The web app you use today becomes the PostKit Play Store build — same magic, native share sheet,
            offline history.
          </p>
          <Link
            to="/postkit/create"
            className="mt-6 inline-flex rounded-xl bg-black/40 px-6 py-3 text-sm font-semibold text-cyan-200 ring-1 ring-cyan-400/30"
          >
            Use PostKit in the browser now
          </Link>
        </section>
      </section>
    </PostKitShell>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">{icon}</div>
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{body}</p>
    </div>
  );
}

function DemoCard() {
  return (
    <div className="postkit-float relative mx-auto mt-16 max-w-lg">
      <div className="rounded-3xl border border-white/15 bg-[#0a0a12]/90 p-5 shadow-2xl backdrop-blur-xl">
        <div className="flex gap-3">
          <div className="h-24 w-16 shrink-0 rounded-xl bg-gradient-to-b from-violet-600 to-cyan-600" />
          <div className="min-w-0 flex-1 space-y-2 text-left">
            <p className="truncate text-xs text-zinc-500">Brief: &quot;grwm date night, glossy skin&quot;</p>
            <p className="text-sm font-bold text-white">&quot;He said wow before I left the door&quot;</p>
            <p className="line-clamp-2 text-xs text-zinc-400">
              Soft glam that hits under streetlights. Save this routine. ✨
            </p>
            <p className="text-[10px] text-cyan-300">#grwm #datenight #makeuptok</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-cyan-500/10 px-3 py-2">
          <span className="text-xs font-medium text-cyan-200">Kit generated in 4.2s</span>
          <Sparkles className="h-4 w-4 text-amber-300" />
        </div>
      </div>
    </div>
  );
}
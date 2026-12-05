import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export function PostKitLogo({ className = "" }: { className?: string }) {
  return (
    <Link to="/postkit" className={`group inline-flex items-center gap-2 ${className}`}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-violet-500 to-amber-400 p-[1px] shadow-[0_0_24px_rgba(34,211,238,0.35)]">
        <span className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#07070c]">
          <Sparkles className="h-4 w-4 text-cyan-300" />
        </span>
      </span>
      <span className="font-display text-lg font-bold tracking-tight text-white">
        Post<span className="bg-gradient-to-r from-cyan-300 to-amber-300 bg-clip-text text-transparent">Kit</span>
      </span>
    </Link>
  );
}

export function PostKitShell({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="postkit-theme relative min-h-[100dvh] overflow-x-hidden bg-[#050508] text-zinc-100">
      <div
        className="pointer-events-none fixed inset-0 opacity-80"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(34,211,238,0.18), transparent), radial-gradient(ellipse 60% 40% at 100% 50%, rgba(139,92,246,0.12), transparent), radial-gradient(ellipse 50% 30% at 0% 80%, rgba(251,191,36,0.08), transparent)",
        }}
      />
      <div className="postkit-grid pointer-events-none fixed inset-0 opacity-[0.35]" aria-hidden />
      <div className="relative z-10 flex min-h-[100dvh] flex-col">
        <header className="flex items-center justify-between px-4 pb-2 pt-4 sm:px-6">
          <PostKitLogo />
          <nav className="flex items-center gap-2 text-sm">
            <Link
              to="/postkit/create"
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 font-medium text-white backdrop-blur-md transition hover:border-cyan-400/40 hover:bg-white/10"
            >
              Open app
            </Link>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        {footer ? (
          <footer className="border-t border-white/5 px-4 py-6 text-center text-xs text-zinc-500 sm:px-6">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  );
}
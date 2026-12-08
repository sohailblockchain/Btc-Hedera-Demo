import Link from "next/link";
import { Zap } from "lucide-react";
import type { ReactNode } from "react";

const navItems = [
  ["Products", "/products"],
  ["Team", "/team"],
  ["Join Us", "/join-us"],
  ["Blog", "/blog"],
] as const;

export default function SiteHeader({ actions }: { actions?: ReactNode }) {
  return (
    <nav className="sticky top-0 z-30 border-b border-white/10 bg-[#050811]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-indigo-600 shadow-lg shadow-indigo-500/20">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Zafar Imran <span className="text-slate-400">·</span> ZiCON Cloud
            </h1>
            <p className="text-xs text-slate-400">Network Benchmark Studio</p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-7 lg:flex">
            {navItems.map(([label, href]) => (
              <Link key={href} href={href} className="text-sm font-medium text-slate-200 transition hover:text-white">
                {label}
              </Link>
            ))}
          </div>
          <Link href="/documentation" className="inline-flex items-center rounded-full border border-white/40 px-4 py-2 text-xs font-semibold text-white transition hover:border-white hover:bg-white/10">
            Documentation
          </Link>
          {actions}
        </div>
      </div>
    </nav>
  );
}

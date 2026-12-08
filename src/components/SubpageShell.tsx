import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";

export default function SubpageShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-background bg-grid-pattern min-h-screen text-slate-100">
      <SiteHeader />
      <main className="relative z-10 mx-auto max-w-7xl px-6 py-12 sm:py-16">{children}</main>
    </div>
  );
}

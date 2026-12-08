import SubpageShell from "@/components/SubpageShell";

export default function DocumentationPage() {
  return (
    <SubpageShell>
      <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-white/10 bg-slate-950/55 p-5 backdrop-blur-xl lg:sticky lg:top-28">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">On this page</p>
          <nav className="mt-4 space-y-3 text-sm">
            {["Overview", "Simulation mode", "Lightning setup", "Hedera setup", "API routes", "Benchmarks"].map((item) => <a key={item} href={`#${item.toLowerCase().replaceAll(" ", "-")}`} className="block text-slate-300 transition hover:text-white">{item}</a>)}
          </nav>
        </aside>
        <article className="rounded-3xl border border-white/10 bg-slate-950/55 p-6 backdrop-blur-xl sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">Project documentation</p>
          <h1 className="mt-3 text-4xl font-bold text-white">Bitcoin Lightning vs. Hedera Studio</h1>
          <section id="overview" className="mt-8 border-t border-white/10 pt-7"><h2 className="text-xl font-bold text-white">Overview</h2><p className="mt-3 leading-7 text-slate-300">This Next.js application compares Bitcoin Layer 2 Lightning settlements with Hedera testnet HBAR transfers. It supports an interactive simulation and optional real node/API configuration.</p></section>
          <section id="simulation-mode" className="mt-8 border-t border-white/10 pt-7"><h2 className="text-xl font-bold text-white">Simulation mode</h2><p className="mt-3 leading-7 text-slate-300">Simulation mode is active by default. Lightning invoices and Hedera transfers update the in-browser balance and benchmark log without requiring external credentials.</p></section>
          <section id="lightning-setup" className="mt-8 border-t border-white/10 pt-7"><h2 className="text-xl font-bold text-white">Lightning setup</h2><p className="mt-3 leading-7 text-slate-300">Configure LND REST credentials and addresses through the environment variables documented in <code className="rounded bg-black/40 px-1.5 py-1 text-amber-300">.env</code>.</p></section>
          <section id="hedera-setup" className="mt-8 border-t border-white/10 pt-7"><h2 className="text-xl font-bold text-white">Hedera setup</h2><p className="mt-3 leading-7 text-slate-300">Set the sender account, private key, and receiver account for Hedera testnet. Successful transfers return a HashScan transaction URL.</p></section>
          <section id="api-routes" className="mt-8 border-t border-white/10 pt-7"><h2 className="text-xl font-bold text-white">API routes</h2><div className="mt-4 grid gap-2 font-mono text-xs"><code className="rounded-lg bg-black/40 p-3 text-emerald-300">GET /api/lightning/status</code><code className="rounded-lg bg-black/40 p-3 text-emerald-300">POST /api/lightning/invoice</code><code className="rounded-lg bg-black/40 p-3 text-indigo-300">GET /api/hedera/status</code><code className="rounded-lg bg-black/40 p-3 text-indigo-300">POST /api/hedera/transfer</code></div></section>
          <section id="benchmarks" className="mt-8 border-t border-white/10 pt-7"><h2 className="text-xl font-bold text-white">Benchmark interpretation</h2><p className="mt-3 leading-7 text-slate-300">Compare settlement finality, fee model, privacy, ledger visibility, channel setup, and governance. When presenting the project, clearly distinguish measured live latency from simulated demonstration timing.</p></section>
        </article>
      </div>
    </SubpageShell>
  );
}

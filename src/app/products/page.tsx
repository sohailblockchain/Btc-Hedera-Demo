import Link from "next/link";
import SubpageShell from "@/components/SubpageShell";
import { ArrowRight, Zap, Globe, Activity, Layers } from "lucide-react";

const products = [
  { icon: Zap, name: "Lightning Benchmark", eyebrow: "Bitcoin L2", description: "Create simulated or LND-backed invoices, measure routing latency, and demonstrate micro-payment settlement.", accent: "text-amber-300 border-amber-400/20 bg-amber-500/10" },
  { icon: Globe, name: "Hedera Settlement", eyebrow: "Enterprise ledger", description: "Execute HBAR transfers and verify deterministic consensus using Hedera testnet balances and HashScan receipts.", accent: "text-indigo-300 border-indigo-400/20 bg-indigo-500/10" },
  { icon: Activity, name: "Benchmark Console", eyebrow: "Live analysis", description: "Compare fees, latency, ledger visibility, channel liquidity, and settlement outcomes in one shared activity log.", accent: "text-emerald-300 border-emerald-400/20 bg-emerald-500/10" },
  { icon: Layers, name: "Interactive Visual Lab", eyebrow: "Presentation", description: "Use isometric stacks, 3D parallax, and perspective decks to explain network architecture to technical and executive audiences.", accent: "text-sky-300 border-sky-400/20 bg-sky-500/10" },
];

export default function ProductsPage() {
  return (
    <SubpageShell>
      <div className="mb-10 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">ZiCON Network Products</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">Benchmark infrastructure,<br />presented clearly.</h1>
        <p className="mt-5 text-base leading-7 text-slate-300">A complete interactive studio for comparing Bitcoin Lightning and Hedera Hashgraph settlement models.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {products.map((product) => {
          const Icon = product.icon;
          return (
            <article key={product.name} className="rounded-3xl border border-white/10 bg-slate-950/55 p-6 backdrop-blur-xl">
              <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border ${product.accent}`}><Icon className="h-5 w-5" /></div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{product.eyebrow}</p>
              <h2 className="mt-2 text-xl font-bold text-white">{product.name}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">{product.description}</p>
            </article>
          );
        })}
      </div>
      <Link href="/" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-100">Open Benchmark Studio <ArrowRight className="h-4 w-4" /></Link>
    </SubpageShell>
  );
}

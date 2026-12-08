import SubpageShell from "@/components/SubpageShell";

const posts = [
  { date: "December 2026", title: "Lightning vs. Hedera: Which settlement model fits?", category: "Network Strategy", excerpt: "A practical comparison of off-chain speed, public ledger visibility, fee models, privacy, and enterprise governance." },
  { date: "November 2026", title: "How to demonstrate blockchain latency honestly", category: "Benchmarks", excerpt: "Why a benchmark dashboard should separate network execution time from UI simulation delays and external node configuration." },
  { date: "October 2026", title: "From transaction metrics to visual storytelling", category: "Product Design", excerpt: "Using interactive depth, perspective, and real-time logs to make distributed infrastructure understandable." },
];

export default function BlogPage() {
  return (
    <SubpageShell>
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-400">ZiCON Journal</p>
        <h1 className="mt-3 text-4xl font-bold text-white">Notes on networks and product.</h1>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        {posts.map((post) => (
          <article key={post.title} className="rounded-3xl border border-white/10 bg-slate-950/55 p-6 backdrop-blur-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">{post.category}</p>
            <h2 className="mt-4 text-xl font-bold leading-snug text-white">{post.title}</h2>
            <p className="mt-4 text-sm leading-6 text-slate-300">{post.excerpt}</p>
            <p className="mt-6 text-xs text-slate-500">{post.date} · 4 min read</p>
          </article>
        ))}
      </div>
    </SubpageShell>
  );
}

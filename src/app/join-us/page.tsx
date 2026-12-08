import SubpageShell from "@/components/SubpageShell";

export default function JoinUsPage() {
  return (
    <SubpageShell>
      <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-slate-950/55 p-8 text-center backdrop-blur-xl sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">Join ZiCON Cloud</p>
        <h1 className="mt-3 text-4xl font-bold text-white">Build the next network experience.</h1>
        <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-300">We are interested in engineers and designers who understand distributed systems, blockchain UX, and interactive 3D web experiences.</p>
        <div className="mt-8 grid gap-3 text-left sm:grid-cols-3">
          {["Next.js & React", "Lightning / Hedera", "3D Interface Design"].map((skill) => <div key={skill} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-5 text-sm font-semibold text-slate-200">{skill}</div>)}
        </div>
        <a href="mailto:hello@ziconcloud.com" className="mt-8 inline-flex rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300">Send an introduction</a>
      </div>
    </SubpageShell>
  );
}

import SubpageShell from "@/components/SubpageShell";

const team = [
  { initials: "ZI", name: "Zafar Imran", role: "Cloud & Network Engineering", bio: "Building blockchain, Lightning, and enterprise network demonstrations for real-world product conversations." },
  { initials: "ZC", name: "ZiCON Cloud", role: "Technology Studio", bio: "Focused on clear, measurable network infrastructure experiences and interactive proof-of-concept systems." },
];

export default function TeamPage() {
  return (
    <SubpageShell>
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-400">Our team</p>
        <h1 className="mt-3 text-4xl font-bold text-white">People behind the benchmark.</h1>
        <p className="mt-5 leading-7 text-slate-300">We combine distributed-ledger engineering with visual product design to make complex settlement concepts understandable.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {team.map((member) => (
          <article key={member.name} className="rounded-3xl border border-white/10 bg-slate-950/55 p-7 backdrop-blur-xl">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/20 to-indigo-500/20 text-xl font-bold text-white">{member.initials}</div>
            <h2 className="text-xl font-bold text-white">{member.name}</h2>
            <p className="mt-1 text-sm font-semibold text-emerald-400">{member.role}</p>
            <p className="mt-4 text-sm leading-6 text-slate-300">{member.bio}</p>
          </article>
        ))}
      </div>
    </SubpageShell>
  );
}

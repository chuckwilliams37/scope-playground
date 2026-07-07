import Link from "next/link";

const checklist = [
  {
    title: "Create first project",
    body: "Name the buyer context and collect the first working scope container.",
    href: "/projects",
    cta: "Create first project",
  },
  {
    title: "Add 3–5 stories",
    body: "Capture the work in buyer language before tuning cost lines or proposal tiers.",
  },
  {
    title: "Create proposal snapshot",
    body: "Freeze the client-safe version and share the read-only link.",
  },
];

export default function OnboardingPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-600">Step 1 of 3</p>
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
          <div>
            <h1 className="text-4xl font-black text-slate-950">Build your first client-safe proposal.</h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
              Start with one project. Add the stories and risk that matter. Then turn the work into scenario totals and a shareable snapshot.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-950 p-5 text-white">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-200">Progress</p>
            <p className="mt-2 text-4xl font-black">0% complete</p>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-0 rounded-full bg-blue-400" />
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {checklist.map((item, index) => (
          <article key={item.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-black text-blue-700">{index + 1}</span>
            <h2 className="mt-5 text-xl font-black text-slate-950">{item.title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{item.body}</p>
            {item.href ? (
              <Link href={item.href} className="mt-6 inline-block rounded-xl bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700">
                {item.cta}
              </Link>
            ) : (
              <p className="mt-6 text-sm font-bold text-slate-400">Unlocked after step {index}</p>
            )}
          </article>
        ))}
      </section>

      <section className="rounded-3xl border border-green-200 bg-green-50 p-6 text-green-950">
        <h2 className="text-2xl font-black">No dead ends.</h2>
        <p className="mt-3 max-w-3xl">
          If your workspace is empty, the product should still answer “what now?” One primary action keeps cognitive load low and moves users toward the value moment in three clicks.
        </p>
      </section>
    </main>
  );
}

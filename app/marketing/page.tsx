import Link from "next/link";

const steps = [
  "Create a project and capture the messy scope in one place.",
  "Turn stories, risk, and cost lines into A/B/C proposal options.",
  "Send a client-safe immutable snapshot instead of an editable spreadsheet.",
];

const proof = [
  "Clerk auth",
  "Org-scoped Convex data",
  "Immutable snapshots",
  "Client-safe redaction",
  "CI, E2E, and security gates",
];

export default function MarketingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-blue-300">Scope Playground</p>
          <h1 className="mt-5 max-w-4xl text-5xl font-black tracking-tight md:text-6xl">
            Turn messy scope calls into client-safe proposals.
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-8 text-slate-300">
            For fractional CTOs, agencies, and technical founders who need to translate vague buyer requests into clear, priced, shareable scope decisions.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/sign-up" className="rounded-2xl bg-blue-500 px-6 py-3 text-center font-black text-white hover:bg-blue-400">
              Create your first proposal
            </Link>
            <Link href="/sign-in" className="rounded-2xl border border-white/20 px-6 py-3 text-center font-bold text-white hover:bg-white/10">
              Sign in
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-200">Before</p>
          <p className="mt-2 text-2xl font-black">Before: scope lives in calls, spreadsheets, and vibes.</p>
          <p className="mt-4 text-slate-300">No shared source of truth, no defensible pricing path, and no safe handoff for buyers.</p>
          <div className="my-6 h-px bg-white/10" />
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-200">After</p>
          <p className="mt-2 text-2xl font-black">After: a shareable proposal snapshot.</p>
          <p className="mt-4 text-slate-300">Stories, assumptions, cost lines, and scenario totals are frozen into a client-safe read-only link.</p>
        </div>
      </section>

      <section className="bg-white px-6 py-16 text-slate-950">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <article key={step} className="rounded-3xl border border-slate-200 p-6 shadow-sm">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-black text-blue-700">Step {index + 1}</span>
                <p className="mt-5 text-xl font-black">{step}</p>
              </article>
            ))}
          </div>

          <div className="mt-12 rounded-3xl bg-slate-100 p-6">
            <h2 className="text-3xl font-black">Built for trust, not theater.</h2>
            <p className="mt-3 max-w-3xl text-slate-600">
              Clerk auth, org-scoped Convex data, immutable snapshots, and redacted buyer-facing payloads keep the sales motion clean while protecting internal pricing levers.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {proof.map((item) => (
                <span key={item} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm">{item}</span>
              ))}
            </div>
          </div>

          <div className="mt-12 rounded-3xl bg-blue-600 p-8 text-white">
            <h2 className="text-3xl font-black">One clear next step.</h2>
            <p className="mt-3 max-w-2xl text-blue-100">Start with one project, one story set, and one client-safe proposal link. No dead ends.</p>
            <Link href="/sign-up" className="mt-6 inline-block rounded-2xl bg-white px-6 py-3 font-black text-blue-700">
              Build proposal workspace
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

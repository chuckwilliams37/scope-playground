import Link from "next/link";

const plans = [
  {
    name: "Starter",
    price: "$49",
    cadence: "/mo",
    description: "For solo consultants validating a repeatable proposal workflow.",
    features: ["3 active projects", "Client-safe snapshots", "CSV/PDF exports", "Proposal deposit links"],
  },
  {
    name: "Studio",
    price: "$149",
    cadence: "/mo",
    description: "For agencies and fractional CTOs turning scope into a reliable sales system.",
    features: ["Unlimited projects", "Org workspaces", "Scenario comparison", "Stripe deposit readiness"],
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    cadence: "",
    description: "For teams that need governed proposal workflows, SSO, and custom handoff controls.",
    features: ["Advanced roles", "Custom onboarding", "Deployment support", "Security review"],
  },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-7xl px-6 py-16">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-blue-300">Pricing</p>
        <h1 className="mt-5 max-w-4xl text-5xl font-black tracking-tight md:text-6xl">
          Pricing built around proposal trust.
        </h1>
        <p className="mt-6 max-w-3xl text-xl leading-8 text-slate-300">
          Start with a lightweight subscription, then use proposal deposit checkout when a buyer is ready to reserve the recommended scope path.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/sign-up" className="rounded-2xl bg-blue-500 px-6 py-3 text-center font-black text-white hover:bg-blue-400">
            Start with Scope Playground
          </Link>
          <Link href="/marketing" className="rounded-2xl border border-white/20 px-6 py-3 text-center font-bold text-white hover:bg-white/10">
            See workflow
          </Link>
        </div>
      </section>

      <section className="bg-white px-6 py-16 text-slate-950">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.name} className={`rounded-3xl border p-6 shadow-sm ${plan.featured ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200" : "border-slate-200 bg-white"}`}>
              {plan.featured ? <p className="mb-4 text-sm font-black uppercase tracking-[0.2em] text-blue-700">Recommended</p> : null}
              <h2 className="text-2xl font-black">{plan.name}</h2>
              <p className="mt-4 text-4xl font-black">{plan.price}<span className="text-base font-bold text-slate-500">{plan.cadence}</span></p>
              <p className="mt-4 min-h-20 text-slate-600">{plan.description}</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                {plan.features.map((feature) => <li key={feature}>✓ {feature}</li>)}
              </ul>
            </article>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-7xl rounded-3xl bg-slate-100 p-8">
          <h2 className="text-3xl font-black">Proposal deposit checkout</h2>
          <p className="mt-3 max-w-3xl text-slate-600">
            Buyer-facing snapshots can show a deposit CTA after the value moment. Stripe webhook handling marks the snapshot paid without exposing internal pricing assumptions.
          </p>
        </div>
      </section>
    </main>
  );
}

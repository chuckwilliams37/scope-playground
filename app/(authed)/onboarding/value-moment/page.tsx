"use client";

import { useMemo, useState } from "react";

const starterStories = [
  { title: "Buyer intake and scope framing", points: 5, risk: "Low" },
  { title: "Client-safe estimate scenarios", points: 8, risk: "Medium" },
  { title: "Immutable proposal snapshot", points: 5, risk: "Low" },
];

const scenarioTotals = {
  a: 6300,
  b: 11250,
  c: 18400,
};

type Step = 0 | 1 | 2 | 3;

export default function ValueMomentOnboardingPage() {
  const [step, setStep] = useState<Step>(0);

  const progress = useMemo(() => Math.round((step / 3) * 100), [step]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-600">First-run activation</p>
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
          <div>
            <h1 className="text-4xl font-black text-slate-950">Three-click proposal path</h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
              Reach the core value moment without setup debt: choose a starter project, add starter scope, then see priced proposal options.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-950 p-5 text-white">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-200">Progress</p>
            <p className="mt-2 text-4xl font-black">{progress}% complete</p>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-blue-400 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className={`rounded-3xl border p-6 shadow-sm ${step >= 1 ? "border-green-200 bg-green-50" : "border-slate-200 bg-white"}`}>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-black text-blue-700">Click 1</span>
          <h2 className="mt-5 text-xl font-black text-slate-950">Choose starter project</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">Use a realistic proposal seed instead of asking a new user to invent data from a blank screen.</p>
          <button
            type="button"
            onClick={() => setStep((current) => (current < 1 ? 1 : current))}
            className="mt-6 rounded-xl bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700"
          >
            Choose starter project
          </button>
        </article>

        <article className={`rounded-3xl border p-6 shadow-sm ${step >= 2 ? "border-green-200 bg-green-50" : "border-slate-200 bg-white"}`}>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-black text-blue-700">Click 2</span>
          <h2 className="mt-5 text-xl font-black text-slate-950">Add starter scope</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">Populate the workspace with three buyer-readable stories and point assumptions.</p>
          <button
            type="button"
            disabled={step < 1}
            onClick={() => setStep((current) => (current < 2 ? 2 : current))}
            className="mt-6 rounded-xl bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Add starter scope
          </button>
        </article>

        <article className={`rounded-3xl border p-6 shadow-sm ${step >= 3 ? "border-green-200 bg-green-50" : "border-slate-200 bg-white"}`}>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-black text-blue-700">Click 3</span>
          <h2 className="mt-5 text-xl font-black text-slate-950">Show priced options</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">Convert scope into A/B/C choices so the buyer sees tradeoffs instead of a raw spreadsheet.</p>
          <button
            type="button"
            disabled={step < 2}
            onClick={() => setStep(3)}
            className="mt-6 rounded-xl bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Show priced options
          </button>
        </article>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="value-moment">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-950">Recommended proposal</h2>
            <p className="mt-2 max-w-2xl text-slate-600">
              Scenario B gives enough scope to show value without forcing the buyer into the largest commitment first.
            </p>
          </div>
          <div className="rounded-2xl bg-blue-600 p-5 text-white">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-100">Scenario B</p>
            <p className="mt-2 text-4xl font-black">${scenarioTotals.b.toLocaleString()}</p>
          </div>
        </div>

        {step >= 2 ? (
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {starterStories.map((story) => (
              <div key={story.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-black text-slate-950">{story.title}</p>
                <p className="mt-2 text-sm text-slate-600">{story.points} points · {story.risk} risk</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm font-bold text-slate-500">
            Add starter scope to replace this empty state with buyer-readable stories.
          </p>
        )}

        {step >= 3 ? (
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 p-4"><p className="font-black">Scenario A</p><p>${scenarioTotals.a.toLocaleString()}</p></div>
            <div className="rounded-2xl border-2 border-blue-500 bg-blue-50 p-4"><p className="font-black">Scenario B</p><p>${scenarioTotals.b.toLocaleString()}</p></div>
            <div className="rounded-2xl border border-slate-200 p-4"><p className="font-black">Scenario C</p><p>${scenarioTotals.c.toLocaleString()}</p></div>
          </div>
        ) : null}
      </section>
    </main>
  );
}

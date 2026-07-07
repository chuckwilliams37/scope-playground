"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

type SnapshotPayload = {
  version: number;
  createdAt: number;
  project: {
    name: string;
    description?: string;
    clientName?: string;
    riskLevel?: string;
    tags: string[];
  };
  profile: { name: string; model: string };
  stories: Array<{
    title: string;
    userStory: string;
    businessValue: string;
    category: string;
    points: number;
    risk: string;
    tags: string[];
    acceptanceCriteria: string[];
    notes?: string;
  }>;
  costLines: Array<{ type: string; label: string; amount: number; notes?: string }>;
  scenarios: Array<{
    key: string;
    label: string;
    storyCount: number;
    estimate: {
      totalAmount: number;
      totalPoints: number;
      baseAmount: number;
      costLinesTotal: number;
      contingencyAmount: number;
      taxAmount: number;
    };
  }>;
};

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export default function SnapshotSharePage() {
  const params = useParams<{ snapshotId: string }>();
  const snapshot = useQuery(api.snapshots.getBySlug, { slug: params.snapshotId });
  const payload = snapshot ? JSON.parse(snapshot.payload) as SnapshotPayload : null;

  if (snapshot === undefined) {
    return <main className="min-h-screen bg-slate-50 p-8 text-slate-600">Loading proposal snapshot…</main>;
  }

  if (!snapshot || !payload) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-8">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-950">Snapshot not found</h1>
          <p className="mt-3 text-slate-600">This proposal snapshot is private, expired, or no longer exists.</p>
          <Link href="/" className="mt-6 inline-block rounded-xl bg-blue-600 px-4 py-2 font-bold text-white">Go home</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-slate-950 px-6 py-12 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-200">Scope proposal</p>
          <h1 className="mt-3 text-4xl font-black">{payload.project.name}</h1>
          <p className="mt-3 max-w-3xl text-slate-300">{payload.project.description ?? "Client-safe scope, stories, and proposal scenarios."}</p>
          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-white/10 px-3 py-1">{payload.profile.name}</span>
            <span className="rounded-full bg-white/10 px-3 py-1">{payload.profile.model}</span>
            <span className="rounded-full bg-white/10 px-3 py-1">Hash {snapshot.payloadHash}</span>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-3">
        {payload.scenarios.map((scenario) => (
          <article key={scenario.key} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-bold text-blue-600">Scenario {scenario.key}</p>
            <h2 className="text-2xl font-black text-slate-950">{scenario.label}</h2>
            <p className="mt-4 text-4xl font-black text-slate-950">{money(scenario.estimate.totalAmount)}</p>
            <dl className="mt-5 space-y-2 text-sm text-slate-600">
              <div className="flex justify-between"><dt>Stories</dt><dd>{scenario.storyCount}</dd></div>
              <div className="flex justify-between"><dt>Points</dt><dd>{scenario.estimate.totalPoints}</dd></div>
              <div className="flex justify-between"><dt>Base</dt><dd>{money(scenario.estimate.baseAmount)}</dd></div>
              <div className="flex justify-between"><dt>Cost lines</dt><dd>{money(scenario.estimate.costLinesTotal)}</dd></div>
              <div className="flex justify-between"><dt>Contingency</dt><dd>{money(scenario.estimate.contingencyAmount)}</dd></div>
            </dl>
          </article>
        ))}
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-12 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <h2 className="text-2xl font-black text-slate-950">Included stories</h2>
          {payload.stories.map((story) => (
            <article key={story.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-950">{story.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{story.userStory}</p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{story.points} pts</span>
              </div>
              <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600">
                {story.acceptanceCriteria.map((criterion) => <li key={criterion}>{criterion}</li>)}
              </ul>
            </article>
          ))}
        </div>
        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">Cost lines</h2>
          <div className="mt-4 space-y-3">
            {payload.costLines.map((line) => (
              <div key={`${line.type}-${line.label}`} className="flex justify-between gap-4 border-b border-slate-100 pb-3 text-sm last:border-0">
                <div>
                  <p className="font-bold text-slate-900">{line.label}</p>
                  <p className="text-slate-500">{line.type}</p>
                </div>
                <p className="font-bold text-slate-950">{money(line.amount)}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-slate-500">Read-only immutable snapshot created {new Date(payload.createdAt).toLocaleDateString()}.</p>
        </aside>
      </section>
    </main>
  );
}

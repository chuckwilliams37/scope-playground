"use client";

import { useMemo, useState } from "react";
import { computeScenarioEstimates } from "@/lib/estimation/computeMetrics";
import type { CostLine, EstimateInput, EstimateModel } from "@/convex/lib/estimator";

type ProfileRow = {
  _id: string;
  name: string;
  model: EstimateModel;
  description?: string;
  isDefault: boolean;
  params: EstimateInput["params"];
};

type StoryRow = {
  title: string;
  points: number;
  status?: string;
  risk?: string;
};

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export function ScenarioCompare({
  profiles,
  stories,
  costLines,
}: {
  profiles: ProfileRow[];
  stories: StoryRow[];
  costLines: CostLine[];
}) {
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const selectedProfile = useMemo(() => {
    if (!profiles.length) return undefined;
    return profiles.find((profile) => profile._id === selectedProfileId) ?? profiles.find((profile) => profile.isDefault) ?? profiles[0];
  }, [profiles, selectedProfileId]);
  const scenarioEstimates = useMemo(() => {
    if (!selectedProfile) return [];
    return computeScenarioEstimates({
      stories,
      costLines,
      model: selectedProfile.model,
      params: selectedProfile.params,
    });
  }, [costLines, selectedProfile, stories]);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="scenario-compare">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Scenario compare</p>
          <h2 className="mt-1 text-3xl font-bold text-slate-950">A/B/C proposal totals</h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Show the buyer a small MVP, a recommended standard scope, and the full value path side by side.
          </p>
        </div>
        <label className="min-w-72 text-sm font-semibold text-slate-700">
          Profile
          <select value={selectedProfile?._id ?? ""} onChange={(event) => setSelectedProfileId(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
            {profiles.map((profile) => (
              <option key={profile._id} value={profile._id}>{profile.name} · {profile.model}</option>
            ))}
          </select>
        </label>
      </div>

      {!selectedProfile ? (
        <div className="mt-6 rounded-2xl bg-amber-50 p-5 text-amber-900">
          Load default estimation profiles from the project page before comparing scenarios.
        </div>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {scenarioEstimates.map((scenario) => (
            <article key={scenario.key} className="rounded-2xl border border-slate-200 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-blue-600">Scenario {scenario.key}</p>
                  <h3 className="text-2xl font-black text-slate-950">{scenario.label}</h3>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {scenario.storyCount} stories
                </span>
              </div>
              <p className="mt-5 text-4xl font-black text-slate-950" data-testid={`scenario-${scenario.key}-total`}>
                {money(scenario.estimate.totalAmount)}
              </p>
              <dl className="mt-5 space-y-2 text-sm text-slate-600">
                <div className="flex justify-between"><dt>Points</dt><dd className="font-bold text-slate-900">{scenario.estimate.totalPoints}</dd></div>
                <div className="flex justify-between"><dt>Base</dt><dd>{money(scenario.estimate.baseAmount)}</dd></div>
                <div className="flex justify-between"><dt>Cost lines</dt><dd>{money(scenario.estimate.costLinesTotal)}</dd></div>
                <div className="flex justify-between"><dt>Contingency</dt><dd>{money(scenario.estimate.contingencyAmount)}</dd></div>
                <div className="flex justify-between"><dt>Tax</dt><dd>{money(scenario.estimate.taxAmount)}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

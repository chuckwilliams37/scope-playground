"use client";

import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { computeEstimate, type CostLine, type EstimateModel, type EstimateInput } from "@/convex/lib/estimator";

type StoryForEstimate = { points: number; status?: string };
type ProfileRow = {
  _id: Id<"estimationProfiles">;
  name: string;
  model: EstimateModel;
  description?: string;
  isDefault: boolean;
  params: EstimateInput["params"];
};
type CostLineRow = CostLine & {
  _id: Id<"costLines">;
  projectId: Id<"projects">;
};

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export function CostLineEditor({
  orgId,
  projectId,
  stories,
}: {
  orgId: Id<"organizations"> | null;
  projectId: Id<"projects">;
  stories: StoryForEstimate[];
}) {
  const profiles = useQuery(api.estimationProfiles.listProfiles, orgId ? { orgId } : "skip") as ProfileRow[] | undefined;
  const costLines = useQuery(api.costLines.listCostLines, orgId ? { orgId, projectId } : "skip") as CostLineRow[] | undefined;
  const seedProfiles = useMutation(api.estimationProfiles.seedDefaultProfiles);
  const upsertCostLine = useMutation(api.costLines.upsertCostLine);
  const deleteCostLine = useMutation(api.costLines.deleteCostLine);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [type, setType] = useState("fixed");
  const [label, setLabel] = useState("Discovery workshop");
  const [amount, setAmount] = useState(2500);
  const [hours, setHours] = useState(0);
  const [rate, setRate] = useState(0);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const selectedProfile = useMemo(() => {
    if (!profiles?.length) return undefined;
    return profiles.find((profile) => profile._id === selectedProfileId) ?? profiles.find((profile) => profile.isDefault) ?? profiles[0];
  }, [profiles, selectedProfileId]);

  const estimate = useMemo(() => {
    if (!selectedProfile) return undefined;
    return computeEstimate({
      model: selectedProfile.model,
      stories: stories.filter((story) => story.status !== "removed"),
      costLines: costLines ?? [],
      params: selectedProfile.params,
    });
  }, [costLines, selectedProfile, stories]);

  async function onSeedProfiles() {
    if (!orgId) return;
    setError(null);
    try {
      const seeded = await seedProfiles({ orgId });
      const defaultProfile = seeded.find((profile: ProfileRow) => profile.isDefault) ?? seeded[0];
      if (defaultProfile) setSelectedProfileId(defaultProfile._id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not seed profiles");
    }
  }

  async function onAddCostLine(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!orgId) return;
    setError(null);
    try {
      await upsertCostLine({
        orgId,
        projectId,
        type,
        label,
        amount,
        hours: hours || undefined,
        rate: rate || undefined,
        notes: notes || undefined,
      });
      setLabel("");
      setAmount(0);
      setHours(0);
      setRate(0);
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save cost line");
    }
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="estimate-panel">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Estimate</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-950">Pricing profile and cost lines</h2>
          <p className="mt-2 text-sm text-slate-600">Compare cash, time-and-materials, and rev-share models against scoped stories.</p>
        </div>
        <button type="button" onClick={onSeedProfiles} disabled={!orgId} className="rounded-xl border border-blue-200 px-4 py-2 text-sm font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-50">
          Load default profiles
        </button>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            Pricing profile
            <select value={selectedProfile?._id ?? ""} onChange={(event) => setSelectedProfileId(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
              {(profiles ?? []).map((profile) => (
                <option key={profile._id} value={profile._id}>{profile.name} · {profile.model}</option>
              ))}
            </select>
          </label>
          {!profiles?.length ? <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Load default profiles to compute POINTS, T&M, and REVSHARE estimates.</p> : null}

          <form onSubmit={onAddCostLine} className="rounded-2xl bg-slate-50 p-4">
            <h3 className="font-bold text-slate-950">Add cost line</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">Type
                <select value={type} onChange={(event) => setType(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
                  <option value="fixed">Fixed</option>
                  <option value="hourly">Hourly</option>
                  <option value="license">License</option>
                  <option value="contingency">Contingency note</option>
                </select>
              </label>
              <label className="text-sm font-semibold text-slate-700">Label
                <input required value={label} onChange={(event) => setLabel(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
              </label>
              <label className="text-sm font-semibold text-slate-700">Amount
                <input type="number" value={amount} onChange={(event) => setAmount(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
              </label>
              <label className="text-sm font-semibold text-slate-700">Hours / rate
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input type="number" value={hours} onChange={(event) => setHours(Number(event.target.value))} className="rounded-xl border border-slate-300 px-3 py-2" />
                  <input type="number" value={rate} onChange={(event) => setRate(Number(event.target.value))} className="rounded-xl border border-slate-300 px-3 py-2" />
                </div>
              </label>
              <label className="sm:col-span-2 text-sm font-semibold text-slate-700">Notes
                <input value={notes} onChange={(event) => setNotes(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
              </label>
            </div>
            <button type="submit" disabled={!orgId} className="mt-4 rounded-xl bg-blue-600 px-4 py-2 font-bold text-white disabled:bg-slate-300">Save cost line</button>
          </form>

          <div className="space-y-2">
            {(costLines ?? []).map((line) => (
              <div key={line._id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2 text-sm">
                <div>
                  <p className="font-bold text-slate-900">{line.label}</p>
                  <p className="text-slate-500">{line.type} · {line.notes || "No notes"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-950">{money(line.type === "hourly" && line.hours && line.rate ? line.hours * line.rate : line.amount)}</span>
                  <button type="button" onClick={() => orgId && deleteCostLine({ orgId, costLineId: line._id })} className="text-xs font-semibold text-red-600">Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950 p-5 text-white">
          <p className="text-sm uppercase tracking-[0.2em] text-blue-200">Total</p>
          <p className="mt-2 text-4xl font-black" data-testid="estimate-total">{estimate ? money(estimate.totalAmount) : "—"}</p>
          <dl className="mt-5 space-y-2 text-sm text-slate-200">
            <div className="flex justify-between"><dt>Story points</dt><dd>{estimate?.totalPoints ?? 0}</dd></div>
            <div className="flex justify-between"><dt>Base</dt><dd>{estimate ? money(estimate.baseAmount) : "—"}</dd></div>
            <div className="flex justify-between"><dt>Cost lines</dt><dd>{estimate ? money(estimate.costLinesTotal) : "—"}</dd></div>
            <div className="flex justify-between"><dt>Contingency</dt><dd>{estimate ? money(estimate.contingencyAmount) : "—"}</dd></div>
            <div className="flex justify-between"><dt>Tax</dt><dd>{estimate ? money(estimate.taxAmount) : "—"}</dd></div>
          </dl>
          {error ? <p className="mt-4 rounded-lg bg-red-500/20 p-3 text-sm text-red-100">{error}</p> : null}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOrgContext } from "@/components/OrgSwitcher";
import { ScenarioCompare } from "@/components/ScenarioCompare";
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
  _id: string;
  title: string;
  points: number;
  status?: string;
  risk?: string;
};

type CostLineRow = CostLine & { _id: string };

export default function ProjectEstimatePage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id as Id<"projects">;
  const { activeOrgId } = useOrgContext();
  const project = useQuery(api.projects.getProject, activeOrgId ? { orgId: activeOrgId, projectId } : "skip");
  const stories = useQuery(api.projectStories.listStories, activeOrgId ? { orgId: activeOrgId, projectId } : "skip") as StoryRow[] | undefined;
  const costLines = useQuery(api.costLines.listCostLines, activeOrgId ? { orgId: activeOrgId, projectId } : "skip") as CostLineRow[] | undefined;
  const profiles = useQuery(api.estimationProfiles.listProfiles, activeOrgId ? { orgId: activeOrgId } : "skip") as ProfileRow[] | undefined;
  const seedProfiles = useMutation(api.estimationProfiles.seedDefaultProfiles);
  const createSnapshot = useMutation(api.snapshots.createSnapshot);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const defaultProfile = profiles?.find((profile) => profile.isDefault) ?? profiles?.[0];

  async function onCreateSnapshot() {
    if (!activeOrgId || !defaultProfile) return;
    const snapshot = await createSnapshot({ orgId: activeOrgId, projectId, profileId: defaultProfile._id as Id<"estimationProfiles"> });
    const url = `/share/${snapshot.slug}`;
    setSnapshotUrl(url);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(`${window.location.origin}${url}`);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <Link href={`/projects/${projectId}`} className="text-sm font-semibold text-blue-700 hover:text-blue-900">
          ← Back to project
        </Link>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Estimate</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-950">{project?.name ?? "Project estimate"}</h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Compare proposal packages without leaking internal hourly assumptions on the buyer-facing path.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!activeOrgId}
              onClick={() => activeOrgId && seedProfiles({ orgId: activeOrgId })}
              className="rounded-xl border border-blue-200 px-4 py-2 text-sm font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
            >
              Ensure default profiles
            </button>
            <button
              type="button"
              disabled={!activeOrgId || !defaultProfile}
              onClick={onCreateSnapshot}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:bg-slate-300"
            >
              Create snapshot
            </button>
          </div>
        </div>
      </section>

      {snapshotUrl ? (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
          Snapshot created and copied: <Link className="font-bold underline" href={snapshotUrl}>{snapshotUrl}</Link>
        </div>
      ) : null}

      <ScenarioCompare profiles={profiles ?? []} stories={stories ?? []} costLines={costLines ?? []} />
    </main>
  );
}

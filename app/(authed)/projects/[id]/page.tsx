"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOrgContext } from "@/components/OrgSwitcher";
import { CostLineEditor } from "@/components/CostLineEditor";

type StoryRow = {
  _id: string;
  title: string;
  userStory: string;
  businessValue: string;
  category: string;
  points: number;
  risk: string;
  tags: string[];
  acceptanceCriteria: string[];
  notes?: string;
  status: string;
  sortOrder: number;
};

function splitList(value: string) {
  return value
    .split("\n")
    .flatMap((line) => line.split(","))
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id as Id<"projects">;
  const { activeOrgId } = useOrgContext();
  const project = useQuery(
    api.projects.getProject,
    activeOrgId ? { orgId: activeOrgId, projectId } : "skip",
  );
  const stories = useQuery(
    api.projectStories.listStories,
    activeOrgId ? { orgId: activeOrgId, projectId } : "skip",
  ) as StoryRow[] | undefined;
  const createStory = useMutation(api.projectStories.createStory);
  const [title, setTitle] = useState("");
  const [userStory, setUserStory] = useState("As a client, I want...");
  const [businessValue, setBusinessValue] = useState("Important");
  const [category, setCategory] = useState("Discovery");
  const [points, setPoints] = useState(3);
  const [risk, setRisk] = useState("medium");
  const [tags, setTags] = useState("client-safe");
  const [acceptanceCriteria, setAcceptanceCriteria] = useState("Client can understand the value\nTeam can estimate the work");
  const [error, setError] = useState<string | null>(null);

  const activeStories = useMemo(
    () => (stories ?? []).filter((story) => story.status !== "removed"),
    [stories],
  );
  const totals = useMemo(
    () => activeStories.reduce(
      (acc, story) => ({ points: acc.points + story.points, highRisk: acc.highRisk + (story.risk === "high" ? 1 : 0) }),
      { points: 0, highRisk: 0 },
    ),
    [activeStories],
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeOrgId) return;
    setError(null);
    try {
      await createStory({
        orgId: activeOrgId,
        projectId,
        title,
        userStory,
        businessValue,
        category,
        points,
        risk,
        tags: splitList(tags),
        acceptanceCriteria: splitList(acceptanceCriteria),
      });
      setTitle("");
      setUserStory("As a client, I want...");
      setPoints(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create story");
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <Link href="/projects" className="text-sm font-semibold text-blue-700 hover:text-blue-900">
          ← Back to projects
        </Link>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Project</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-950">{project?.name ?? "Loading project..."}</h1>
            <p className="mt-2 max-w-2xl text-slate-600">{project?.description ?? "Shape a client-safe proposal from stories, risk, and acceptance criteria."}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-2xl font-bold text-slate-950">{totals.points}</p>
              <p className="text-xs uppercase tracking-wide text-slate-500">points</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-2xl font-bold text-slate-950">{totals.highRisk}</p>
              <p className="text-xs uppercase tracking-wide text-slate-500">high risk</p>
            </div>
          </div>
        </div>
      </section>

      <CostLineEditor orgId={activeOrgId} projectId={projectId} stories={activeStories} />

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="space-y-4">
          {(stories === undefined ? Array.from({ length: 2 }) : activeStories).map((story: any, index) =>
            story?._id ? (
              <article key={story._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-950">{story.title}</h2>
                    <p className="mt-1 text-sm text-slate-600">{story.userStory}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{story.points} pts</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">{story.businessValue}</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">{story.category}</span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">{story.risk} risk</span>
                  {story.tags.map((tag: string) => <span key={tag} className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">{tag}</span>)}
                </div>
                {story.acceptanceCriteria.length > 0 ? (
                  <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600">
                    {story.acceptanceCriteria.map((criterion: string) => <li key={criterion}>{criterion}</li>)}
                  </ul>
                ) : null}
              </article>
            ) : (
              <div key={index} className="h-40 animate-pulse rounded-2xl bg-slate-100" />
            ),
          )}
          {stories && activeStories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
              No stories yet. Add the first story to reach the value moment.
            </div>
          ) : null}
        </div>

        <form onSubmit={onSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-950">Add story</h2>
          <div className="mt-5 space-y-4">
            <label className="block text-sm font-semibold text-slate-700">
              Title
              <input required value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" placeholder="Client approves proposal scope" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              User story
              <textarea required value={userStory} onChange={(event) => setUserStory(event.target.value)} className="mt-1 min-h-20 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold text-slate-700">
                Value
                <select value={businessValue} onChange={(event) => setBusinessValue(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
                  <option>Critical</option>
                  <option>Important</option>
                  <option>Nice to Have</option>
                </select>
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Points
                <input type="number" min={1} value={points} onChange={(event) => setPoints(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold text-slate-700">
                Category
                <input value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Risk
                <select value={risk} onChange={(event) => setRisk(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>
            </div>
            <label className="block text-sm font-semibold text-slate-700">
              Tags
              <input value={tags} onChange={(event) => setTags(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Acceptance criteria
              <textarea value={acceptanceCriteria} onChange={(event) => setAcceptanceCriteria(event.target.value)} className="mt-1 min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            {error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
            <button type="submit" disabled={!activeOrgId} className="w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300">
              Add story
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

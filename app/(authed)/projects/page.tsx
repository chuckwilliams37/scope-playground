"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useOrgContext } from "@/components/OrgSwitcher";

type ProjectRow = {
  _id: string;
  name: string;
  description?: string;
  clientName?: string;
  status: string;
  riskLevel: string;
  tags: string[];
  updatedAt: number;
};

function splitTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export default function ProjectsPage() {
  const { activeOrgId } = useOrgContext();
  const projects = useQuery(
    api.projects.listProjects,
    activeOrgId ? { orgId: activeOrgId } : "skip",
  ) as ProjectRow[] | undefined;
  const createProject = useMutation(api.projects.createProject);
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [description, setDescription] = useState("");
  const [riskLevel, setRiskLevel] = useState("medium");
  const [tags, setTags] = useState("proposal, discovery");
  const [error, setError] = useState<string | null>(null);
  const activeProjects = useMemo(
    () => (projects ?? []).filter((project) => project.status !== "archived"),
    [projects],
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeOrgId) return;
    setError(null);
    try {
      const project = await createProject({
        orgId: activeOrgId,
        name,
        clientName: clientName || undefined,
        description: description || undefined,
        riskLevel,
        tags: splitTags(tags),
      });
      setName("");
      setClientName("");
      setDescription("");
      window.location.href = `/projects/${project._id}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create project");
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Projects</p>
        <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-950">Proposal workspaces</h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Create one scoped workspace per client initiative, then add stories, risk, tags, and acceptance criteria.
            </p>
          </div>
          <Link href="/" className="text-sm font-semibold text-blue-700 hover:text-blue-900">
            Open estimator playground
          </Link>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          {(projects === undefined ? Array.from({ length: 2 }) : activeProjects).map((project: any, index) =>
            project?._id ? (
              <Link
                key={project._id}
                href={`/projects/${project._id}`}
                className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-950">{project.name}</h2>
                    <p className="mt-1 text-sm text-slate-500">{project.clientName || "No client assigned"}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                    {project.riskLevel} risk
                  </span>
                </div>
                {project.description ? <p className="mt-3 text-sm text-slate-600">{project.description}</p> : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.tags.map((tag: string) => (
                    <span key={tag} className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ) : (
              <div key={index} className="h-36 animate-pulse rounded-2xl bg-slate-100" />
            ),
          )}
          {projects && activeProjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
              No projects yet. Create the first client workspace to start shaping scope.
            </div>
          ) : null}
        </div>

        <form onSubmit={onSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-950">New project</h2>
          <div className="mt-5 space-y-4">
            <label className="block text-sm font-semibold text-slate-700">
              Project name
              <input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" placeholder="Website rebuild proposal" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Client
              <input value={clientName} onChange={(event) => setClientName(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" placeholder="Acme Co" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Description
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2" placeholder="Outcome, deadline, and buying trigger" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Risk
              <select value={riskLevel} onChange={(event) => setRiskLevel(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Tags
              <input value={tags} onChange={(event) => setTags(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            {error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
            <button type="submit" disabled={!activeOrgId} className="w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300">
              Create project
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

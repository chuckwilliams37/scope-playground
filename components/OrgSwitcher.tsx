"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const STORAGE_KEY = "scope.activeOrgId";

type OrgRow = {
  org: {
    _id: Id<"organizations">;
    name: string;
    slug: string;
  };
  membership: {
    role: string;
  };
};

type OrgContextValue = {
  orgs: OrgRow[];
  activeOrgId: Id<"organizations"> | null;
  setActiveOrgId: (orgId: Id<"organizations">) => void;
};

const OrgContext = createContext<OrgContextValue | null>(null);

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const orgs = useQuery(api.organizations.listMyOrgs, {}) as OrgRow[] | undefined;
  const [activeOrgId, setActiveOrgIdState] = useState<Id<"organizations"> | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Id<"organizations"> | null;
    if (stored) setActiveOrgIdState(stored);
  }, []);

  useEffect(() => {
    if (!orgs?.length) return;
    const stillValid = activeOrgId && orgs.some((row) => row.org._id === activeOrgId);
    if (!stillValid) {
      const nextOrgId = orgs[0].org._id;
      setActiveOrgIdState(nextOrgId);
      window.localStorage.setItem(STORAGE_KEY, nextOrgId);
    }
  }, [activeOrgId, orgs]);

  const setActiveOrgId = (orgId: Id<"organizations">) => {
    setActiveOrgIdState(orgId);
    window.localStorage.setItem(STORAGE_KEY, orgId);
  };

  const value = useMemo(
    () => ({ orgs: orgs ?? [], activeOrgId, setActiveOrgId }),
    [activeOrgId, orgs],
  );

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

export function useOrgContext() {
  const context = useContext(OrgContext);
  if (!context) {
    throw new Error("useOrgContext must be used inside OrgProvider");
  }
  return context;
}

export function OrgSwitcher() {
  const { orgs, activeOrgId, setActiveOrgId } = useOrgContext();

  if (!orgs.length) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500">
        Preparing workspace…
      </div>
    );
  }

  return (
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <span className="font-medium">Workspace</span>
      <select
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        value={activeOrgId ?? orgs[0].org._id}
        onChange={(event) => setActiveOrgId(event.target.value as Id<"organizations">)}
        aria-label="Switch organization workspace"
      >
        {orgs.map(({ org, membership }) => (
          <option key={org._id} value={org._id}>
            {org.name} · {membership.role}
          </option>
        ))}
      </select>
    </label>
  );
}

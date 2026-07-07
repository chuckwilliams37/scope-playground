import { v } from "convex/values";
import { orgMutation, orgQuery } from "./lib/customFunctions";

const profileParams = v.union(
  v.object({ dollarsPerPoint: v.number(), contingencyPct: v.number(), taxPct: v.number() }),
  v.object({ hourlyRate: v.number(), hoursPerPoint: v.number(), contingencyPct: v.number(), taxPct: v.number() }),
  v.object({
    revSharePct: v.number(),
    projectedMonthlyRevenue: v.number(),
    floorAmount: v.number(),
    capAmount: v.optional(v.number()),
    termMonths: v.number(),
    contingencyPct: v.number(),
    taxPct: v.number(),
  }),
);

const profileReturn = v.object({
  _id: v.id("estimationProfiles"),
  _creationTime: v.number(),
  orgId: v.id("organizations"),
  name: v.string(),
  model: v.string(),
  description: v.optional(v.string()),
  isDefault: v.boolean(),
  params: profileParams,
  createdBy: v.id("users"),
  createdAt: v.number(),
  updatedAt: v.number(),
});

const defaultProfiles = [
  {
    name: "Cash / Points",
    model: "POINTS",
    isDefault: true,
    params: { dollarsPerPoint: 350, contingencyPct: 10, taxPct: 0 },
    description: "Fixed bid based on story points at $350/pt. Suitable for well-defined scope.",
  },
  {
    name: "Time & Materials",
    model: "TM",
    isDefault: false,
    params: { hourlyRate: 55, hoursPerPoint: 8, contingencyPct: 15, taxPct: 0 },
    description: "T&M at $55/hr, 8 hours per point. Contingency buffer for unknowns.",
  },
  {
    name: "RevShare Tier A",
    model: "REVSHARE",
    isDefault: false,
    params: { revSharePct: 15, projectedMonthlyRevenue: 20000, floorAmount: 15000, capAmount: 75000, termMonths: 12, contingencyPct: 0, taxPct: 0 },
    description: "15% of projected $20k/mo revenue, 12-month term, $15k floor / $75k cap.",
  },
  {
    name: "RevShare Tier B",
    model: "REVSHARE",
    isDefault: false,
    params: { revSharePct: 10, projectedMonthlyRevenue: 20000, floorAmount: 25000, capAmount: 50000, termMonths: 18, contingencyPct: 0, taxPct: 0 },
    description: "10% rev-share, 18-month term, higher floor ($25k), lower cap ($50k).",
  },
];

export const listProfiles = orgQuery({
  args: {},
  returns: v.array(profileReturn),
  handler: async (ctx: any) => {
    const profiles = await ctx.db
      .query("estimationProfiles")
      .withIndex("by_org", (q: any) => q.eq("orgId", ctx.org._id))
      .collect();
    return profiles.sort((a: any, b: any) => Number(b.isDefault) - Number(a.isDefault) || a.name.localeCompare(b.name));
  },
});

export const seedDefaultProfiles = orgMutation({
  args: {},
  returns: v.array(profileReturn),
  handler: async (ctx: any) => {
    const existing = await ctx.db
      .query("estimationProfiles")
      .withIndex("by_org", (q: any) => q.eq("orgId", ctx.org._id))
      .collect();
    if (existing.length > 0) return existing;

    const now = Date.now();
    const ids = [];
    for (const profile of defaultProfiles) {
      ids.push(await ctx.db.insert("estimationProfiles", {
        orgId: ctx.org._id,
        name: profile.name,
        model: profile.model,
        description: profile.description,
        isDefault: profile.isDefault,
        params: profile.params,
        createdBy: ctx.user._id,
        createdAt: now,
        updatedAt: now,
      }));
    }

    const profiles = [];
    for (const id of ids) {
      const profile = await ctx.db.get(id);
      if (profile) profiles.push(profile);
    }
    return profiles;
  },
});

export const upsertProfile = orgMutation({
  args: {
    profileId: v.optional(v.id("estimationProfiles")),
    name: v.string(),
    model: v.string(),
    description: v.optional(v.string()),
    isDefault: v.optional(v.boolean()),
    params: profileParams,
  },
  returns: profileReturn,
  handler: async (ctx: any, args: any) => {
    const now = Date.now();
    if (args.isDefault) {
      const defaults = await ctx.db
        .query("estimationProfiles")
        .withIndex("by_org_default", (q: any) => q.eq("orgId", ctx.org._id).eq("isDefault", true))
        .collect();
      for (const profile of defaults) {
        if (profile._id !== args.profileId) await ctx.db.patch(profile._id, { isDefault: false, updatedAt: now });
      }
    }

    if (args.profileId) {
      const existing = await ctx.db.get(args.profileId);
      if (!existing || existing.orgId !== ctx.org._id) throw new Error("Profile not found in organization");
      await ctx.db.patch(args.profileId, {
        name: args.name,
        model: args.model,
        description: args.description,
        isDefault: args.isDefault ?? existing.isDefault,
        params: args.params,
        updatedAt: now,
      });
      const updated = await ctx.db.get(args.profileId);
      if (!updated) throw new Error("Failed to update profile");
      return updated;
    }

    const profileId = await ctx.db.insert("estimationProfiles", {
      orgId: ctx.org._id,
      name: args.name,
      model: args.model,
      description: args.description,
      isDefault: args.isDefault ?? false,
      params: args.params,
      createdBy: ctx.user._id,
      createdAt: now,
      updatedAt: now,
    });
    const profile = await ctx.db.get(profileId);
    if (!profile) throw new Error("Failed to create profile");
    return profile;
  },
});

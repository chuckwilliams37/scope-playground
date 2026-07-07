import { v } from "convex/values";
import { orgMutation, orgQuery } from "./lib/customFunctions";

const costLineReturn = v.object({
  _id: v.id("costLines"),
  _creationTime: v.number(),
  orgId: v.id("organizations"),
  projectId: v.id("projects"),
  type: v.string(),
  label: v.string(),
  amount: v.number(),
  unit: v.optional(v.string()),
  hours: v.optional(v.number()),
  rate: v.optional(v.number()),
  notes: v.optional(v.string()),
  createdBy: v.id("users"),
  createdAt: v.number(),
  updatedAt: v.number(),
});

const costLineInput = {
  type: v.string(),
  label: v.string(),
  amount: v.number(),
  unit: v.optional(v.string()),
  hours: v.optional(v.number()),
  rate: v.optional(v.number()),
  notes: v.optional(v.string()),
};

async function requireProject(ctx: any, projectId: any) {
  const project = await ctx.db.get(projectId);
  if (!project || project.orgId !== ctx.org._id) {
    throw new Error("Project not found in organization");
  }
  return project;
}

async function requireCostLine(ctx: any, costLineId: any) {
  const line = await ctx.db.get(costLineId);
  if (!line || line.orgId !== ctx.org._id) {
    throw new Error("Cost line not found in organization");
  }
  return line;
}

export const listCostLines = orgQuery({
  args: { projectId: v.id("projects") },
  returns: v.array(costLineReturn),
  handler: async (ctx: any, args: { projectId: any }) => {
    await requireProject(ctx, args.projectId);
    return await ctx.db
      .query("costLines")
      .withIndex("by_project", (q: any) => q.eq("projectId", args.projectId))
      .collect();
  },
});

export const upsertCostLine = orgMutation({
  args: {
    projectId: v.id("projects"),
    costLineId: v.optional(v.id("costLines")),
    ...costLineInput,
  },
  returns: costLineReturn,
  handler: async (ctx: any, args: any) => {
    await requireProject(ctx, args.projectId);
    const now = Date.now();
    if (args.costLineId) {
      await requireCostLine(ctx, args.costLineId);
      await ctx.db.patch(args.costLineId, {
        type: args.type,
        label: args.label,
        amount: args.amount,
        unit: args.unit,
        hours: args.hours,
        rate: args.rate,
        notes: args.notes,
        updatedAt: now,
      });
      const updated = await ctx.db.get(args.costLineId);
      if (!updated) throw new Error("Failed to update cost line");
      return updated;
    }

    const costLineId = await ctx.db.insert("costLines", {
      orgId: ctx.org._id,
      projectId: args.projectId,
      type: args.type,
      label: args.label,
      amount: args.amount,
      unit: args.unit,
      hours: args.hours,
      rate: args.rate,
      notes: args.notes,
      createdBy: ctx.user._id,
      createdAt: now,
      updatedAt: now,
    });
    const line = await ctx.db.get(costLineId);
    if (!line) throw new Error("Failed to create cost line");
    return line;
  },
});

export const deleteCostLine = orgMutation({
  args: { costLineId: v.id("costLines") },
  returns: v.null(),
  handler: async (ctx: any, args: { costLineId: any }) => {
    await requireCostLine(ctx, args.costLineId);
    await ctx.db.delete(args.costLineId);
    return null;
  },
});

import { v } from "convex/values";
import { orgMutation, orgQuery } from "./lib/customFunctions";

const projectReturn = v.object({
  _id: v.id("projects"),
  _creationTime: v.number(),
  orgId: v.id("organizations"),
  name: v.string(),
  description: v.optional(v.string()),
  clientName: v.optional(v.string()),
  status: v.string(),
  riskLevel: v.string(),
  tags: v.array(v.string()),
  createdBy: v.id("users"),
  createdAt: v.number(),
  updatedAt: v.number(),
});

const projectInput = {
  name: v.string(),
  description: v.optional(v.string()),
  clientName: v.optional(v.string()),
  status: v.optional(v.string()),
  riskLevel: v.optional(v.string()),
  tags: v.optional(v.array(v.string())),
};

async function requireProject(ctx: any, projectId: any) {
  const project = await ctx.db.get(projectId);
  if (!project || project.orgId !== ctx.org._id) {
    throw new Error("Project not found in organization");
  }
  return project;
}

export const createProject = orgMutation({
  args: projectInput,
  returns: projectReturn,
  handler: async (ctx: any, args: any) => {
    const now = Date.now();
    const projectId = await ctx.db.insert("projects", {
      orgId: ctx.org._id,
      name: args.name,
      description: args.description,
      clientName: args.clientName,
      status: args.status ?? "draft",
      riskLevel: args.riskLevel ?? "medium",
      tags: args.tags ?? [],
      createdBy: ctx.user._id,
      createdAt: now,
      updatedAt: now,
    });

    const project = await ctx.db.get(projectId);
    if (!project) throw new Error("Failed to create project");
    return project;
  },
});

export const listProjects = orgQuery({
  args: {
    status: v.optional(v.string()),
  },
  returns: v.array(projectReturn),
  handler: async (ctx: any, args: { status?: string }) => {
    const query = args.status
      ? ctx.db.query("projects").withIndex("by_org_status", (q: any) =>
          q.eq("orgId", ctx.org._id).eq("status", args.status),
        )
      : ctx.db.query("projects").withIndex("by_org", (q: any) => q.eq("orgId", ctx.org._id));

    const projects = await query.collect();
    return projects.sort((a: any, b: any) => b.updatedAt - a.updatedAt);
  },
});

export const getProject = orgQuery({
  args: {
    projectId: v.id("projects"),
  },
  returns: projectReturn,
  handler: async (ctx: any, args: { projectId: any }) => requireProject(ctx, args.projectId),
});

export const updateProject = orgMutation({
  args: {
    projectId: v.id("projects"),
    ...projectInput,
  },
  returns: projectReturn,
  handler: async (ctx: any, args: any) => {
    await requireProject(ctx, args.projectId);
    const patch: Record<string, unknown> = { updatedAt: Date.now() };
    for (const key of ["name", "description", "clientName", "status", "riskLevel", "tags"] as const) {
      if (args[key] !== undefined) patch[key] = args[key];
    }
    await ctx.db.patch(args.projectId, patch);
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Failed to update project");
    return project;
  },
});

export const archiveProject = orgMutation({
  args: {
    projectId: v.id("projects"),
  },
  returns: projectReturn,
  handler: async (ctx: any, args: { projectId: any }) => {
    await requireProject(ctx, args.projectId);
    await ctx.db.patch(args.projectId, { status: "archived", updatedAt: Date.now() });
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Failed to archive project");
    return project;
  },
});

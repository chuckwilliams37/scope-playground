import { v } from "convex/values";
import { orgMutation, orgQuery } from "./lib/customFunctions";

const storyReturn = v.object({
  _id: v.id("projectStories"),
  _creationTime: v.number(),
  orgId: v.id("organizations"),
  projectId: v.id("projects"),
  title: v.string(),
  userStory: v.string(),
  businessValue: v.string(),
  category: v.string(),
  points: v.number(),
  risk: v.string(),
  tags: v.array(v.string()),
  acceptanceCriteria: v.array(v.string()),
  notes: v.optional(v.string()),
  status: v.string(),
  sortOrder: v.number(),
  createdBy: v.id("users"),
  createdAt: v.number(),
  updatedAt: v.number(),
});

const storyInput = {
  title: v.string(),
  userStory: v.string(),
  businessValue: v.string(),
  category: v.string(),
  points: v.number(),
  risk: v.optional(v.string()),
  tags: v.optional(v.array(v.string())),
  acceptanceCriteria: v.optional(v.array(v.string())),
  notes: v.optional(v.string()),
  status: v.optional(v.string()),
  sortOrder: v.optional(v.number()),
};

async function requireProject(ctx: any, projectId: any) {
  const project = await ctx.db.get(projectId);
  if (!project || project.orgId !== ctx.org._id) {
    throw new Error("Project not found in organization");
  }
  return project;
}

async function requireStory(ctx: any, storyId: any) {
  const story = await ctx.db.get(storyId);
  if (!story || story.orgId !== ctx.org._id) {
    throw new Error("Project story not found in organization");
  }
  return story;
}

export const listStories = orgQuery({
  args: {
    projectId: v.id("projects"),
    status: v.optional(v.string()),
  },
  returns: v.array(storyReturn),
  handler: async (ctx: any, args: { projectId: any; status?: string }) => {
    await requireProject(ctx, args.projectId);
    const query = args.status
      ? ctx.db.query("projectStories").withIndex("by_project_status", (q: any) =>
          q.eq("projectId", args.projectId).eq("status", args.status),
        )
      : ctx.db.query("projectStories").withIndex("by_project_sort", (q: any) =>
          q.eq("projectId", args.projectId),
        );
    const stories = await query.collect();
    return stories.sort((a: any, b: any) => a.sortOrder - b.sortOrder || a.createdAt - b.createdAt);
  },
});

export const createStory = orgMutation({
  args: {
    projectId: v.id("projects"),
    ...storyInput,
  },
  returns: storyReturn,
  handler: async (ctx: any, args: any) => {
    await requireProject(ctx, args.projectId);
    const now = Date.now();
    const existingStories = await ctx.db
      .query("projectStories")
      .withIndex("by_project", (q: any) => q.eq("projectId", args.projectId))
      .collect();
    const storyId = await ctx.db.insert("projectStories", {
      orgId: ctx.org._id,
      projectId: args.projectId,
      title: args.title,
      userStory: args.userStory,
      businessValue: args.businessValue,
      category: args.category,
      points: args.points,
      risk: args.risk ?? "medium",
      tags: args.tags ?? [],
      acceptanceCriteria: args.acceptanceCriteria ?? [],
      notes: args.notes,
      status: args.status ?? "included",
      sortOrder: args.sortOrder ?? existingStories.length,
      createdBy: ctx.user._id,
      createdAt: now,
      updatedAt: now,
    });
    const story = await ctx.db.get(storyId);
    if (!story) throw new Error("Failed to create project story");
    return story;
  },
});

export const updateStory = orgMutation({
  args: {
    storyId: v.id("projectStories"),
    ...storyInput,
  },
  returns: storyReturn,
  handler: async (ctx: any, args: any) => {
    await requireStory(ctx, args.storyId);
    const patch: Record<string, unknown> = { updatedAt: Date.now() };
    for (const key of [
      "title",
      "userStory",
      "businessValue",
      "category",
      "points",
      "risk",
      "tags",
      "acceptanceCriteria",
      "notes",
      "status",
      "sortOrder",
    ] as const) {
      if (args[key] !== undefined) patch[key] = args[key];
    }
    await ctx.db.patch(args.storyId, patch);
    const story = await ctx.db.get(args.storyId);
    if (!story) throw new Error("Failed to update project story");
    return story;
  },
});

export const removeStory = orgMutation({
  args: {
    storyId: v.id("projectStories"),
  },
  returns: storyReturn,
  handler: async (ctx: any, args: { storyId: any }) => {
    await requireStory(ctx, args.storyId);
    await ctx.db.patch(args.storyId, { status: "removed", updatedAt: Date.now() });
    const story = await ctx.db.get(args.storyId);
    if (!story) throw new Error("Failed to remove project story");
    return story;
  },
});

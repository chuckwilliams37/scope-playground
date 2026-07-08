import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { orgMutation } from "./lib/customFunctions";
import { buildSnapshotPayload, assertClientSafeSnapshot } from "../lib/snapshots/redactSnapshot";

const snapshotReturn = v.object({
  _id: v.id("snapshots"),
  _creationTime: v.number(),
  projectId: v.id("projects"),
  orgId: v.id("organizations"),
  slug: v.string(),
  name: v.string(),
  createdBy: v.id("users"),
  createdAt: v.number(),
  payload: v.string(),
  payloadHash: v.string(),
  isPublic: v.boolean(),
  expiresAt: v.optional(v.number()),
  depositPaid: v.optional(v.boolean()),
  depositPaidAt: v.optional(v.number()),
  depositAmountCents: v.optional(v.number()),
  depositCurrency: v.optional(v.string()),
  stripeCheckoutSessionId: v.optional(v.string()),
  stripeEventId: v.optional(v.string()),
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 42) || "snapshot";
}

function hashString(value: string) {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash) ^ value.charCodeAt(i);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

async function requireProject(ctx: any, projectId: any) {
  const project = await ctx.db.get(projectId);
  if (!project || project.orgId !== ctx.org._id) {
    throw new Error("Project not found in organization");
  }
  return project;
}

export const createSnapshot = orgMutation({
  args: {
    projectId: v.id("projects"),
    profileId: v.id("estimationProfiles"),
    isPublic: v.optional(v.boolean()),
    expiresAt: v.optional(v.number()),
  },
  returns: snapshotReturn,
  handler: async (ctx: any, args: any) => {
    const project = await requireProject(ctx, args.projectId);
    const profile = await ctx.db.get(args.profileId);
    if (!profile || profile.orgId !== ctx.org._id) {
      throw new Error("Estimation profile not found in organization");
    }
    const stories = await ctx.db
      .query("projectStories")
      .withIndex("by_project_sort", (q: any) => q.eq("projectId", args.projectId))
      .collect();
    const costLines = await ctx.db
      .query("costLines")
      .withIndex("by_project", (q: any) => q.eq("projectId", args.projectId))
      .collect();
    const createdAt = Date.now();
    const payload = buildSnapshotPayload({ project, stories, costLines, profile, createdAt });
    assertClientSafeSnapshot(payload);
    const payloadString = JSON.stringify(payload);
    const slug = `${slugify(project.name)}-${Math.random().toString(36).slice(2, 8)}`;
    const snapshotId = await ctx.db.insert("snapshots", {
      projectId: args.projectId,
      orgId: ctx.org._id,
      slug,
      name: project.name,
      createdBy: ctx.user._id,
      createdAt,
      payload: payloadString,
      payloadHash: hashString(payloadString),
      isPublic: args.isPublic ?? true,
      expiresAt: args.expiresAt,
      depositPaid: false,
    });
    const snapshot = await ctx.db.get(snapshotId);
    if (!snapshot) throw new Error("Failed to create snapshot");
    return snapshot;
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  returns: v.union(snapshotReturn, v.null()),
  handler: async (ctx, args) => {
    const snapshot = await ctx.db
      .query("snapshots")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!snapshot || !snapshot.isPublic) return null;
    if (snapshot.expiresAt && snapshot.expiresAt < Date.now()) return null;
    return snapshot;
  },
});

export const markDepositPaid = mutation({
  args: {
    slug: v.string(),
    stripeCheckoutSessionId: v.string(),
    stripeEventId: v.string(),
    amountTotal: v.number(),
    currency: v.string(),
  },
  returns: v.union(snapshotReturn, v.null()),
  handler: async (ctx, args) => {
    const existingEvent = await ctx.db
      .query("stripeEvents")
      .withIndex("by_eventId", (q) => q.eq("eventId", args.stripeEventId))
      .unique();
    if (existingEvent) {
      const existingSnapshot = await ctx.db
        .query("snapshots")
        .withIndex("by_slug", (q) => q.eq("slug", args.slug))
        .unique();
      return existingSnapshot ?? null;
    }

    const snapshot = await ctx.db
      .query("snapshots")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!snapshot) return null;
    await ctx.db.insert("stripeEvents", {
      eventId: args.stripeEventId,
      type: "checkout.session.completed",
      snapshotSlug: args.slug,
      checkoutSessionId: args.stripeCheckoutSessionId,
      processedAt: Date.now(),
    });
    await ctx.db.patch(snapshot._id, {
      depositPaid: true,
      depositPaidAt: Date.now(),
      depositAmountCents: args.amountTotal,
      depositCurrency: args.currency,
      stripeCheckoutSessionId: args.stripeCheckoutSessionId,
      stripeEventId: args.stripeEventId,
    });
    const updated = await ctx.db.get(snapshot._id);
    return updated ?? null;
  },
});

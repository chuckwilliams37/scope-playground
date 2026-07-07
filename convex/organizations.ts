import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authedMutation, authedQuery, orgMutation, orgQuery } from "./lib/customFunctions";

const orgReturn = v.object({
  _id: v.id("organizations"),
  _creationTime: v.number(),
  name: v.string(),
  slug: v.string(),
  createdBy: v.id("users"),
  createdAt: v.number(),
  updatedAt: v.number(),
  defaultClientSafe: v.boolean(),
});

const memberReturn = v.object({
  _id: v.id("orgMembers"),
  _creationTime: v.number(),
  orgId: v.id("organizations"),
  userId: v.optional(v.id("users")),
  clerkId: v.optional(v.string()),
  email: v.string(),
  role: v.string(),
  status: v.string(),
  invitedBy: v.optional(v.id("users")),
  invitedAt: v.number(),
  joinedAt: v.optional(v.number()),
});

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48) || "org";
}

export const createOrg = authedMutation({
  args: { name: v.string() },
  returns: orgReturn,
  handler: async (ctx: any, args: { name: string }) => {
    const now = Date.now();
    const baseSlug = slugify(args.name);
    const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 8)}`;
    const orgId = await ctx.db.insert("organizations", {
      name: args.name,
      slug,
      createdBy: ctx.user._id,
      createdAt: now,
      updatedAt: now,
      defaultClientSafe: true,
    });

    await ctx.db.insert("orgMembers", {
      orgId,
      userId: ctx.user._id,
      clerkId: ctx.user.clerkId,
      email: ctx.user.email,
      role: "owner",
      status: "active",
      invitedBy: ctx.user._id,
      invitedAt: now,
      joinedAt: now,
    });

    const org = await ctx.db.get(orgId);
    if (!org) throw new Error("Failed to create organization");
    return org;
  },
});

export const listMyOrgs = authedQuery({
  args: {},
  returns: v.array(v.object({ org: orgReturn, membership: memberReturn })),
  handler: async (ctx: any) => {
    const memberships = await ctx.db
      .query("orgMembers")
      .withIndex("by_user", (q: any) => q.eq("userId", ctx.user._id))
      .collect();

    const activeMemberships = memberships.filter((membership: any) => membership.status === "active");
    const rows = [];
    for (const membership of activeMemberships) {
      const org = await ctx.db.get(membership.orgId);
      if (org) rows.push({ org, membership });
    }
    return rows;
  },
});

export const inviteMember = orgMutation({
  args: {
    email: v.string(),
    role: v.string(),
  },
  returns: memberReturn,
  handler: async (ctx: any, args: { orgId: any; email: string; role: string }) => {
    if (!["owner", "admin"].includes(ctx.membership.role)) {
      throw new Error("Only org owners and admins can invite members");
    }

    const existing = await ctx.db
      .query("orgMembers")
      .withIndex("by_org_email", (q: any) => q.eq("orgId", args.orgId).eq("email", args.email.toLowerCase()))
      .unique();

    if (existing) return existing;

    const now = Date.now();
    const memberId = await ctx.db.insert("orgMembers", {
      orgId: args.orgId,
      email: args.email.toLowerCase(),
      role: args.role,
      status: "invited",
      invitedBy: ctx.user._id,
      invitedAt: now,
    });

    const member = await ctx.db.get(memberId);
    if (!member) throw new Error("Failed to invite member");
    return member;
  },
});

export const updateMemberRole = orgMutation({
  args: {
    memberId: v.id("orgMembers"),
    role: v.string(),
  },
  returns: memberReturn,
  handler: async (ctx: any, args: { memberId: any; role: string }) => {
    if (ctx.membership.role !== "owner") {
      throw new Error("Only org owners can update member roles");
    }

    const member = await ctx.db.get(args.memberId);
    if (!member || member.orgId !== ctx.org._id) {
      throw new Error("Member not found in organization");
    }

    await ctx.db.patch(args.memberId, { role: args.role });
    const updated = await ctx.db.get(args.memberId);
    if (!updated) throw new Error("Failed to update member");
    return updated;
  },
});

export const getOrg = orgQuery({
  args: {},
  returns: v.object({ org: orgReturn, membership: memberReturn }),
  handler: async (ctx: any) => {
    const org = await ctx.db.get(ctx.org._id);
    if (!org) throw new Error("Organization not found");
    return { org, membership: ctx.membership };
  },
});

export const ensureDefaultOrg = authedMutation({
  args: {},
  returns: orgReturn,
  handler: async (ctx: any) => {
    const existing = await ctx.db
      .query("orgMembers")
      .withIndex("by_user", (q: any) => q.eq("userId", ctx.user._id))
      .filter((q: any) => q.eq(q.field("status"), "active"))
      .first();

    if (existing) {
      const org = await ctx.db.get(existing.orgId);
      if (org) return org;
    }

    const now = Date.now();
    const name = `${ctx.user.name || "My"}'s Workspace`;
    const orgId = await ctx.db.insert("organizations", {
      name,
      slug: `${slugify(name)}-${Math.random().toString(36).slice(2, 8)}`,
      createdBy: ctx.user._id,
      createdAt: now,
      updatedAt: now,
      defaultClientSafe: true,
    });
    await ctx.db.insert("orgMembers", {
      orgId,
      userId: ctx.user._id,
      clerkId: ctx.user.clerkId,
      email: ctx.user.email,
      role: "owner",
      status: "active",
      invitedBy: ctx.user._id,
      invitedAt: now,
      joinedAt: now,
    });
    const org = await ctx.db.get(orgId);
    if (!org) throw new Error("Failed to create default organization");
    return org;
  },
});

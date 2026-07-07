import { v } from "convex/values";
import { mutation, query } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { requireCurrentUser } from "./auth";

async function requireActiveMembership(ctx: any, userId: Id<"users">, orgId: Id<"organizations">) {
  const membership = await ctx.db
    .query("orgMembers")
    .withIndex("by_org", (q: any) => q.eq("orgId", orgId))
    .filter((q: any) =>
      q.and(
        q.eq(q.field("userId"), userId),
        q.eq(q.field("status"), "active"),
      ),
    )
    .unique();

  if (!membership) {
    throw new Error("Organization access denied");
  }

  return membership;
}

export function authedQuery(definition: any) {
  return query({
    ...definition,
    handler: async (ctx: any, args: any) => {
      const user = await requireCurrentUser(ctx);
      return await definition.handler({ ...ctx, user }, args);
    },
  });
}

export function authedMutation(definition: any) {
  return mutation({
    ...definition,
    handler: async (ctx: any, args: any) => {
      const user = await requireCurrentUser(ctx);
      return await definition.handler({ ...ctx, user }, args);
    },
  });
}

export function orgQuery(definition: any) {
  return query({
    ...definition,
    args: {
      orgId: v.id("organizations"),
      ...(definition.args ?? {}),
    },
    handler: async (ctx: any, args: any) => {
      const user = await requireCurrentUser(ctx);
      const membership = await requireActiveMembership(ctx, user._id, args.orgId);
      return await definition.handler(
        { ...ctx, user, org: { _id: args.orgId }, membership },
        args,
      );
    },
  });
}

export function orgMutation(definition: any) {
  return mutation({
    ...definition,
    args: {
      orgId: v.id("organizations"),
      ...(definition.args ?? {}),
    },
    handler: async (ctx: any, args: any) => {
      const user = await requireCurrentUser(ctx);
      const membership = await requireActiveMembership(ctx, user._id, args.orgId);
      return await definition.handler(
        { ...ctx, user, org: { _id: args.orgId }, membership },
        args,
      );
    },
  });
}

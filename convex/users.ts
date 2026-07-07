import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUser, upsertCurrentUser } from "./lib/auth";

const userReturn = v.union(
  v.null(),
  v.object({
    _id: v.id("users"),
    _creationTime: v.number(),
    name: v.string(),
    email: v.string(),
    role: v.string(),
    clientId: v.optional(v.string()),
    clerkId: v.string(),
  }),
);

export const me = query({
  args: {},
  returns: userReturn,
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
  },
});

export const upsertMe = mutation({
  args: {},
  returns: v.object({
    _id: v.id("users"),
    _creationTime: v.number(),
    name: v.string(),
    email: v.string(),
    role: v.string(),
    clientId: v.optional(v.string()),
    clerkId: v.string(),
  }),
  handler: async (ctx) => {
    return await upsertCurrentUser(ctx);
  },
});

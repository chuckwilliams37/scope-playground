import type { GenericMutationCtx, GenericQueryCtx } from "convex/server";
import type { DataModel, Id } from "../_generated/dataModel";

export type AuthenticatedUser = {
  _id: Id<"users">;
  _creationTime: number;
  name: string;
  email: string;
  role: string;
  clientId?: string;
  clerkId: string;
};

type AuthCtx = GenericQueryCtx<DataModel> | GenericMutationCtx<DataModel>;

export async function requireIdentity(ctx: AuthCtx) {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    throw new Error("Authentication required");
  }

  return identity;
}

export async function getCurrentUser(ctx: AuthCtx): Promise<AuthenticatedUser | null> {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    return null;
  }

  return await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .unique();
}

export async function requireCurrentUser(ctx: AuthCtx): Promise<AuthenticatedUser> {
  const user = await getCurrentUser(ctx);

  if (!user) {
    throw new Error("Authenticated user has not been provisioned");
  }

  return user;
}

export async function upsertCurrentUser(ctx: GenericMutationCtx<DataModel>): Promise<AuthenticatedUser> {
  const identity = await requireIdentity(ctx);
  const existing = await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .unique();
  const email = identity.email ?? "unknown@example.invalid";
  const name = identity.name ?? identity.nickname ?? email;

  if (existing) {
    await ctx.db.patch(existing._id, {
      email,
      name,
    });

    const updated = await ctx.db.get(existing._id);
    if (!updated) {
      throw new Error("Failed to reload authenticated user");
    }
    return updated;
  }

  const userId = await ctx.db.insert("users", {
    clerkId: identity.subject,
    email,
    name,
    role: "admin",
  });

  const user = await ctx.db.get(userId);
  if (!user) {
    throw new Error("Failed to create authenticated user");
  }

  return user;
}

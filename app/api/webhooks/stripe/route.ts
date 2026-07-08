import { ConvexHttpClient } from "convex/browser";
import { NextRequest, NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { constructStripeWebhookEvent, extractCompletedDeposit } from "@/lib/payments/stripe";

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  const body = await request.text();
  let event;
  try {
    event = constructStripeWebhookEvent({ body, signature });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid Stripe webhook" }, { status: 400 });
  }

  const deposit = extractCompletedDeposit(event);
  if (!deposit) return NextResponse.json({ received: true, ignored: true });

  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!convexUrl) {
    return NextResponse.json({ error: "NEXT_PUBLIC_CONVEX_URL is required to mark deposits" }, { status: 500 });
  }

  const client = new ConvexHttpClient(convexUrl);
  await client.mutation(api.snapshots.markDepositPaid, {
    slug: deposit.snapshotSlug,
    stripeCheckoutSessionId: deposit.stripeCheckoutSessionId,
    stripeEventId: deposit.stripeEventId ?? event.id,
    amountTotal: deposit.amountTotal,
    currency: deposit.currency,
  });

  return NextResponse.json({ received: true });
}

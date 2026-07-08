import { NextRequest, NextResponse } from "next/server";
import { createDepositCheckoutSession, getPublicBaseUrl } from "@/lib/payments/stripe";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { snapshotSlug?: string; snapshotName?: string; amountCents?: number };
    if (!body.snapshotSlug || !body.snapshotName || typeof body.amountCents !== "number") {
      return NextResponse.json({ error: "snapshotSlug, snapshotName, and amountCents are required" }, { status: 400 });
    }
    const session = await createDepositCheckoutSession({
      snapshotSlug: body.snapshotSlug,
      snapshotName: body.snapshotName,
      amountCents: body.amountCents,
      currency: "usd",
      baseUrl: getPublicBaseUrl(),
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create deposit checkout" }, { status: 500 });
  }
}

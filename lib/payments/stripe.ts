import Stripe from "stripe";

export type DepositCheckoutInput = {
  snapshotSlug: string;
  snapshotName: string;
  amountCents: number;
  currency?: string;
  baseUrl: string;
};

export type CompletedDeposit = {
  snapshotSlug: string;
  stripeCheckoutSessionId: string;
  stripeEventId?: string;
  amountTotal: number;
  currency: string;
};

export function getStripe(secretKey = process.env.STRIPE_SECRET_KEY) {
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is required to create a Stripe checkout session");
  }
  return new Stripe(secretKey, { apiVersion: "2023-10-16" });
}

export function getPublicBaseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function buildDepositCheckoutSessionParams({
  snapshotSlug,
  snapshotName,
  amountCents,
  currency = "usd",
  baseUrl,
}: DepositCheckoutInput): Stripe.Checkout.SessionCreateParams {
  if (!snapshotSlug) throw new Error("snapshotSlug is required");
  if (amountCents < 50) throw new Error("Deposit amount must be at least 50 cents");
  const normalizedBaseUrl = baseUrl.replace(/\/$/, "");

  return {
    mode: "payment",
    success_url: `${normalizedBaseUrl}/share/${snapshotSlug}?deposit=success`,
    cancel_url: `${normalizedBaseUrl}/share/${snapshotSlug}?deposit=cancelled`,
    metadata: { snapshotSlug },
    payment_intent_data: { metadata: { snapshotSlug } },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency,
          unit_amount: amountCents,
          product_data: {
            name: `${snapshotName} deposit`,
            description: "Refundable scope proposal deposit",
          },
        },
      },
    ],
  };
}

export async function createDepositCheckoutSession(input: DepositCheckoutInput, stripe = getStripe()) {
  return stripe.checkout.sessions.create(buildDepositCheckoutSessionParams(input));
}

export function constructStripeWebhookEvent({
  body,
  signature,
  webhookSecret = process.env.STRIPE_WEBHOOK_SECRET,
  stripe = getStripe(),
}: {
  body: string | Buffer;
  signature: string;
  webhookSecret?: string;
  stripe?: Stripe;
}) {
  if (!webhookSecret) {
    throw new Error("STRIPE_WEBHOOK_SECRET is required to verify Stripe webhooks");
  }
  return stripe.webhooks.constructEvent(body, signature, webhookSecret);
}

export function extractCompletedDeposit(event: Pick<Stripe.Event, "type" | "data"> | any): CompletedDeposit | null {
  if (event.type !== "checkout.session.completed") return null;
  const session = event.data?.object ?? {};
  if (session.payment_status !== "paid") return null;
  const snapshotSlug = session.metadata?.snapshotSlug;
  if (!snapshotSlug || !session.id || typeof session.amount_total !== "number" || !session.currency) return null;
  return {
    snapshotSlug,
    stripeCheckoutSessionId: session.id,
    stripeEventId: event.id,
    amountTotal: session.amount_total,
    currency: session.currency,
  };
}

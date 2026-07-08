import { buildDepositCheckoutSessionParams, extractCompletedDeposit } from "../../lib/payments/stripe";

describe("Stripe deposit checkout", () => {
  it("builds a client-safe checkout session with snapshot metadata", () => {
    const params = buildDepositCheckoutSessionParams({
      snapshotSlug: "scope-demo-abc123",
      snapshotName: "Scope Demo",
      amountCents: 250000,
      currency: "usd",
      baseUrl: "https://scope.example.com",
    });

    expect(params.mode).toBe("payment");
    expect(params.success_url).toBe("https://scope.example.com/share/scope-demo-abc123?deposit=success");
    expect(params.cancel_url).toBe("https://scope.example.com/share/scope-demo-abc123?deposit=cancelled");
    expect(params.metadata).toEqual({ snapshotSlug: "scope-demo-abc123" });
    expect(params.line_items?.[0]?.price_data?.unit_amount).toBe(250000);
    expect(params.line_items?.[0]?.price_data?.product_data?.name).toContain("Scope Demo");
  });

  it("extracts paid snapshot deposit data from checkout.session.completed", () => {
    const deposit = extractCompletedDeposit({
      type: "checkout.session.completed",
      id: "evt_test_123",
      data: {
        object: {
          id: "cs_test_123",
          payment_status: "paid",
          amount_total: 250000,
          currency: "usd",
          metadata: { snapshotSlug: "scope-demo-abc123" },
        },
      },
    });

    expect(deposit).toEqual({
      snapshotSlug: "scope-demo-abc123",
      stripeCheckoutSessionId: "cs_test_123",
      stripeEventId: "evt_test_123",
      amountTotal: 250000,
      currency: "usd",
    });
  });

  it("ignores unrelated or unpaid events", () => {
    expect(extractCompletedDeposit({ type: "customer.created", data: { object: {} } })).toBeNull();
    expect(extractCompletedDeposit({
      type: "checkout.session.completed",
      data: { object: { id: "cs_test_unpaid", payment_status: "unpaid", metadata: { snapshotSlug: "scope-demo-abc123" } } },
    })).toBeNull();
  });
});

"use client";

import { useState } from "react";

type DepositButtonProps = {
  snapshotSlug: string;
  snapshotName: string;
  amountCents: number;
  depositPaid?: boolean;
};

function dollars(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100);
}

export function DepositButton({ snapshotSlug, snapshotName, amountCents, depositPaid }: DepositButtonProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function startCheckout() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/payments/deposit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ snapshotSlug, snapshotName, amountCents }),
      });
      const body = await response.json() as { url?: string; error?: string };
      if (!response.ok || !body.url) throw new Error(body.error ?? "Unable to start deposit checkout");
      window.location.href = body.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start deposit checkout");
      setLoading(false);
    }
  }

  if (depositPaid) {
    return <p className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-bold text-green-800">Deposit paid. We can start from this approved scope.</p>;
  }

  return (
    <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
      <p className="text-sm font-bold text-blue-950">Reserve this proposal path with a {dollars(amountCents)} deposit.</p>
      <button
        type="button"
        onClick={startCheckout}
        disabled={loading}
        className="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700 disabled:bg-slate-300"
      >
        {loading ? "Starting checkout…" : "Pay deposit"}
      </button>
      {error ? <p className="mt-3 text-sm font-bold text-red-700">{error}</p> : null}
    </div>
  );
}

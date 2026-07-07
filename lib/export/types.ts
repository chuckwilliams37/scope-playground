export type SnapshotExportPayload = {
  version: number;
  createdAt: number;
  project: {
    id?: string;
    name: string;
    description?: string;
    clientName?: string;
    riskLevel?: string;
    tags?: string[];
  };
  profile: { name: string; model: string };
  stories: Array<{
    title: string;
    userStory: string;
    businessValue: string;
    category: string;
    points: number;
    risk: string;
    tags?: string[];
    acceptanceCriteria?: string[];
    notes?: string;
  }>;
  costLines: Array<{ type: string; label: string; amount: number; notes?: string }>;
  scenarios: Array<{
    key: string;
    label: string;
    storyCount: number;
    estimate: {
      totalAmount: number;
      totalPoints: number;
      baseAmount: number;
      costLinesTotal: number;
      contingencyAmount: number;
      taxAmount: number;
    };
  }>;
};

export function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

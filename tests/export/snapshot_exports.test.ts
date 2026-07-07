import { buildSnapshotCsv } from "../../lib/export/csv";
import { buildSnapshotPdf } from "../../lib/export/pdf";

const twentyStories = Array.from({ length: 20 }, (_, index) => ({
  title: `Story ${index + 1}`,
  userStory: `As a buyer I want story ${index + 1}`,
  businessValue: index < 5 ? "Critical" : "Important",
  category: "Scope",
  points: index + 1,
  risk: index % 2 === 0 ? "low" : "medium",
  tags: ["seed"],
  acceptanceCriteria: [`Criterion ${index + 1}`],
}));

const snapshot = {
  version: 1,
  createdAt: Date.UTC(2026, 0, 1),
  project: {
    id: "project-1",
    name: "Client Portal Proposal",
    description: "Proposal snapshot for export tests",
    clientName: "Acme",
    riskLevel: "medium",
    tags: ["proposal"],
  },
  profile: { name: "Cash / Points", model: "POINTS" },
  stories: twentyStories,
  costLines: [
    { type: "fixed", label: "Discovery", amount: 2500, notes: "Workshop" },
    { type: "hourly", label: "Implementation support", amount: 3200, notes: "Client-safe total only" },
  ],
  scenarios: [
    { key: "A", label: "MVP", storyCount: 3, estimate: { totalAmount: 10000, totalPoints: 6, baseAmount: 7000, costLinesTotal: 2500, contingencyAmount: 500, taxAmount: 0 } },
    { key: "B", label: "Standard", storyCount: 5, estimate: { totalAmount: 18000, totalPoints: 15, baseAmount: 13000, costLinesTotal: 4000, contingencyAmount: 1000, taxAmount: 0 } },
    { key: "C", label: "Full", storyCount: 20, estimate: { totalAmount: 48000, totalPoints: 210, baseAmount: 40000, costLinesTotal: 5700, contingencyAmount: 2300, taxAmount: 0 } },
  ],
};

describe("snapshot exports", () => {
  it("builds client-safe CSV with stories, cost lines, and scenario totals", () => {
    const csv = buildSnapshotCsv(snapshot);

    expect(csv).toContain("Section,Name,Description,Amount,Points,Stories");
    expect(csv).toContain("Scenario,Scenario B - Standard");
    expect(csv).toContain("Cost Line,Discovery");
    expect(csv).toContain("Story,Story 1");
    expect(csv.toLowerCase()).not.toContain("rate");
    expect(csv.toLowerCase()).not.toContain("hours");
  });

  it("renders a compact PDF for 20+ stories in under 3 seconds", async () => {
    const started = Date.now();
    const pdf = buildSnapshotPdf(snapshot);
    const elapsed = Date.now() - started;

    expect(pdf.byteLength).toBeGreaterThan(1000);
    expect(pdf.byteLength).toBeLessThan(2 * 1024 * 1024);
    expect(elapsed).toBeLessThan(3000);
  });
});

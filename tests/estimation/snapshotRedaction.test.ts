import { assertClientSafeSnapshot, buildSnapshotPayload } from "../../lib/snapshots/redactSnapshot";

describe("snapshot redaction", () => {
  it("keeps snapshot payload client-safe and strips internal profile levers", () => {
    const payload = buildSnapshotPayload({
      createdAt: 1,
      project: { _id: "project-1", name: "Demo", tags: [], riskLevel: "medium" },
      stories: [{
        title: "Story",
        userStory: "As a buyer, I can see value.",
        businessValue: "Critical",
        category: "Core",
        points: 5,
        risk: "low",
        tags: ["demo"],
        acceptanceCriteria: ["Visible result"],
      }],
      costLines: [{ type: "hourly", label: "Implementation", amount: 0, hours: 10, rate: 55 }],
      profile: {
        name: "Time & Materials",
        model: "TM",
        params: { hourlyRate: 55, hoursPerPoint: 8, contingencyPct: 15, taxPct: 0 },
      },
    });

    expect(() => assertClientSafeSnapshot(payload)).not.toThrow();
    const serialized = JSON.stringify(payload);
    expect(serialized).not.toContain("hourlyRate");
    expect(serialized).not.toContain("hoursPerPoint");
    expect(serialized).not.toContain("rate");
    expect(serialized).not.toContain("hours");
    expect(payload.costLines[0].amount).toBe(550);
  });
});

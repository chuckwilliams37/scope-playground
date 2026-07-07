import seedData from "../../planning/SEED_DATA.json";
import { computeScenarioEstimates } from "../../lib/estimation/computeMetrics";
import type { CostLine, PointsParams } from "../../convex/lib/estimator";

describe("computeScenarioEstimates", () => {
  it("computes A/B/C scenario totals from seed preview", () => {
    const pointsProfile = seedData.estimationProfiles.find((profile) => profile.model === "POINTS");
    if (!pointsProfile) throw new Error("Missing POINTS profile");

    const scenarios = computeScenarioEstimates({
      stories: seedData.sampleProject.stories,
      costLines: seedData.sampleProject.costLines as CostLine[],
      model: "POINTS",
      params: pointsProfile.params as PointsParams,
    });

    const byKey = Object.fromEntries(scenarios.map((scenario) => [scenario.key, scenario]));
    expect(byKey.A.estimate.totalAmount).toBe(seedData.sampleProject.computedPreview.POINTS.A.total);
    expect(byKey.B.estimate.totalAmount).toBe(seedData.sampleProject.computedPreview.POINTS.B.total);
    expect(byKey.C.estimate.totalAmount).toBe(seedData.sampleProject.computedPreview.POINTS.C.total);
  });
});

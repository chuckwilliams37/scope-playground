import seedData from "../../planning/SEED_DATA.json";
import { computeEstimate, CostLine, PointsParams, RevShareParams, TmParams } from "../../convex/lib/estimator";

const sampleStories = seedData.sampleProject.stories;
const sampleCostLines = seedData.sampleProject.costLines as CostLine[];
const profiles = seedData.estimationProfiles;

function profileParams<T>(name: string): T {
  const profile = profiles.find((item) => item.name === name);
  if (!profile) throw new Error(`Missing profile ${name}`);
  return profile.params as T;
}

describe("computeEstimate seed-data profiles", () => {
  it("computes POINTS profile at $350/pt plus seed cost lines and contingency", () => {
    const preview = seedData.sampleProject.computedPreview.POINTS.C;

    const result = computeEstimate({
      model: "POINTS",
      stories: sampleStories,
      costLines: sampleCostLines,
      params: profileParams<PointsParams>("Cash / Points"),
    });

    expect(result.totalPoints).toBe(preview.points);
    expect(result.baseAmount).toBe(preview.base);
    expect(result.costLinesTotal).toBe(preview.costLines);
    expect(result.contingencyAmount).toBe(preview.contingency);
    expect(result.totalAmount).toBe(preview.total);
  });

  it("computes T&M profile at $55/hr and 8 hours per point", () => {
    const result = computeEstimate({
      model: "TM",
      stories: sampleStories,
      costLines: sampleCostLines,
      params: profileParams<TmParams>("Time & Materials"),
    });

    expect(result.totalPoints).toBe(39);
    expect(result.baseAmount).toBe(17160);
    expect(result.costLinesTotal).toBe(4900);
    expect(result.contingencyAmount).toBe(3309);
    expect(result.totalAmount).toBe(25369);
  });

  it("computes REVSHARE profile with floor and cap math", () => {
    const tierA = computeEstimate({
      model: "REVSHARE",
      stories: sampleStories,
      costLines: sampleCostLines,
      params: profileParams<RevShareParams>("RevShare Tier A"),
    });
    const tierB = computeEstimate({
      model: "REVSHARE",
      stories: sampleStories,
      costLines: sampleCostLines,
      params: profileParams<RevShareParams>("RevShare Tier B"),
    });

    expect(tierA.baseAmount).toBe(36000);
    expect(tierA.totalAmount).toBe(40900);
    expect(tierB.baseAmount).toBe(36000);
    expect(tierB.totalAmount).toBe(40900);
  });
});

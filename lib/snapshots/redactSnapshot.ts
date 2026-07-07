import { computeScenarioEstimates } from "../estimation/computeMetrics";
import type { CostLine, EstimateInput, EstimateModel } from "../../convex/lib/estimator";

type ProjectLike = {
  _id: string;
  name: string;
  description?: string;
  clientName?: string;
  tags?: string[];
  riskLevel?: string;
};

type StoryLike = {
  title: string;
  userStory: string;
  businessValue: string;
  category: string;
  points: number;
  risk?: string;
  tags?: string[];
  acceptanceCriteria?: string[];
  notes?: string;
  status?: string;
};

type ProfileLike = {
  name: string;
  model: EstimateModel;
  params: EstimateInput["params"];
};

type CostLineLike = CostLine & { _id?: string };

export function sanitizeCostLine(line: CostLineLike) {
  return {
    type: line.type,
    label: line.label,
    amount: line.type === "hourly" && line.hours != null && line.rate != null ? line.hours * line.rate : line.amount,
    notes: line.notes,
  };
}

export function buildSnapshotPayload({
  project,
  stories,
  costLines,
  profile,
  createdAt,
}: {
  project: ProjectLike;
  stories: StoryLike[];
  costLines: CostLineLike[];
  profile: ProfileLike;
  createdAt: number;
}) {
  const publicStories = stories
    .filter((story) => story.status !== "removed")
    .map((story) => ({
      title: story.title,
      userStory: story.userStory,
      businessValue: story.businessValue,
      category: story.category,
      points: story.points,
      risk: story.risk ?? "medium",
      tags: story.tags ?? [],
      acceptanceCriteria: story.acceptanceCriteria ?? [],
      notes: story.notes,
    }));
  const publicCostLines = costLines.map(sanitizeCostLine);
  const scenarios = computeScenarioEstimates({
    stories: publicStories,
    costLines: publicCostLines as CostLine[],
    model: profile.model,
    params: profile.params,
  });

  return {
    version: 1,
    createdAt,
    project: {
      id: String(project._id),
      name: project.name,
      description: project.description,
      clientName: project.clientName,
      riskLevel: project.riskLevel,
      tags: project.tags ?? [],
    },
    profile: {
      name: profile.name,
      model: profile.model,
    },
    stories: publicStories,
    costLines: publicCostLines,
    scenarios,
  };
}

export function assertClientSafeSnapshot(payload: unknown) {
  const serialized = JSON.stringify(payload).toLowerCase();
  const forbidden = ["hourlyrate", "hoursperpoint", "revsharepct", "projectedmonthlyrevenue", "flooramount", "capamount", "taxpct", "rate\":", "hours\":"];
  const found = forbidden.filter((token) => serialized.includes(token));
  if (found.length > 0) {
    throw new Error(`Snapshot payload contains internal pricing fields: ${found.join(", ")}`);
  }
}

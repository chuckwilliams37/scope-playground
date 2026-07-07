import { computeEstimate, type CostLine, type EstimateInput, type EstimateResult } from "../../convex/lib/estimator";

export type ScenarioKey = "A" | "B" | "C";

export type ScenarioDefinition = {
  key: ScenarioKey;
  label: string;
  includedStoryIndexes: number[];
};

export type EstimateStory = {
  points: number;
  status?: string;
};

export type ScenarioEstimate = ScenarioDefinition & {
  storyCount: number;
  estimate: EstimateResult;
};

export const DEFAULT_SCENARIOS: ScenarioDefinition[] = [
  { key: "A", label: "MVP", includedStoryIndexes: [0, 1, 2] },
  { key: "B", label: "Standard", includedStoryIndexes: [0, 1, 2, 3, 4] },
  { key: "C", label: "Full", includedStoryIndexes: [] },
];

export function computeScenarioEstimates({
  stories,
  costLines,
  model,
  params,
  scenarios = DEFAULT_SCENARIOS,
}: {
  stories: EstimateStory[];
  costLines: CostLine[];
  model: EstimateInput["model"];
  params: EstimateInput["params"];
  scenarios?: ScenarioDefinition[];
}): ScenarioEstimate[] {
  const activeStories = stories.filter((story) => story.status !== "removed");

  return scenarios.map((scenario) => {
    const scenarioStories = scenario.includedStoryIndexes.length
      ? scenario.includedStoryIndexes
          .map((index) => activeStories[index])
          .filter((story): story is EstimateStory => Boolean(story))
      : activeStories;

    return {
      ...scenario,
      storyCount: scenarioStories.length,
      estimate: computeEstimate({
        model,
        stories: scenarioStories,
        costLines,
        params,
      }),
    };
  });
}

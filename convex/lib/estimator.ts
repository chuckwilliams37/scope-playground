/**
 * Estimation engine stub for v1.
 * Implement POINTS / T&M / REVSHARE models per planning/IMPLEMENTATION_PLAN.md
 */

export type EstimateModel = "POINTS" | "TM" | "REVSHARE";

export type CostLineType = "fixed" | "hourly" | "license" | "contingency";

export interface CostLine {
  type: CostLineType;
  label: string;
  amount: number;
  hours?: number;
  rate?: number;
  notes?: string;
}

export interface PointsParams {
  dollarsPerPoint: number;
  contingencyPct: number;
  taxPct: number;
}

export interface TmParams {
  hourlyRate: number;
  hoursPerPoint: number;
  contingencyPct: number;
  taxPct: number;
}

export interface RevShareParams {
  revSharePct: number;
  projectedMonthlyRevenue: number;
  floorAmount: number;
  capAmount?: number;
  termMonths: number;
  contingencyPct: number;
  taxPct: number;
}

export interface EstimateResult {
  model: EstimateModel;
  baseAmount: number;
  costLinesTotal: number;
  contingencyAmount: number;
  taxAmount: number;
  totalAmount: number;
  totalPoints: number;
  breakdown: Record<string, number>;
}

export interface EstimateInput {
  model: EstimateModel;
  stories: { points: number }[];
  costLines: CostLine[];
  params: PointsParams | TmParams | RevShareParams;
}

function sumPoints(stories: { points: number }[]): number {
  return stories.reduce((sum, s) => sum + s.points, 0);
}

function sumCostLines(costLines: CostLine[]): number {
  return costLines
    .filter((line) => line.type !== "contingency")
    .reduce((sum, line) => {
      if (line.type === "hourly" && line.hours != null && line.rate != null) {
        return sum + line.hours * line.rate;
      }
      return sum + line.amount;
    }, 0);
}

function applyContingencyAndTax(
  subtotal: number,
  contingencyPct: number,
  taxPct: number
): { contingencyAmount: number; taxAmount: number; totalAmount: number } {
  const contingencyAmount = subtotal * (contingencyPct / 100);
  const afterContingency = subtotal + contingencyAmount;
  const taxAmount = afterContingency * (taxPct / 100);
  return {
    contingencyAmount,
    taxAmount,
    totalAmount: afterContingency + taxAmount,
  };
}

export function computeEstimate(input: EstimateInput): EstimateResult {
  const totalPoints = sumPoints(input.stories);
  const costLinesTotal = sumCostLines(input.costLines);
  let baseAmount = 0;
  const breakdown: Record<string, number> = { costLines: costLinesTotal };

  switch (input.model) {
    case "POINTS": {
      const p = input.params as PointsParams;
      baseAmount = totalPoints * p.dollarsPerPoint;
      breakdown.development = baseAmount;
      const { contingencyAmount, taxAmount, totalAmount } = applyContingencyAndTax(
        baseAmount + costLinesTotal,
        p.contingencyPct,
        p.taxPct
      );
      return {
        model: "POINTS",
        baseAmount,
        costLinesTotal,
        contingencyAmount,
        taxAmount,
        totalAmount,
        totalPoints,
        breakdown,
      };
    }
    case "TM": {
      const p = input.params as TmParams;
      baseAmount = totalPoints * p.hoursPerPoint * p.hourlyRate;
      breakdown.development = baseAmount;
      const { contingencyAmount, taxAmount, totalAmount } = applyContingencyAndTax(
        baseAmount + costLinesTotal,
        p.contingencyPct,
        p.taxPct
      );
      return {
        model: "TM",
        baseAmount,
        costLinesTotal,
        contingencyAmount,
        taxAmount,
        totalAmount,
        totalPoints,
        breakdown,
      };
    }
    case "REVSHARE": {
      const p = input.params as RevShareParams;
      const projected = p.projectedMonthlyRevenue * p.termMonths;
      const raw = projected * (p.revSharePct / 100);
      baseAmount = Math.min(
        p.capAmount ?? Number.POSITIVE_INFINITY,
        Math.max(p.floorAmount, raw)
      );
      breakdown.revShare = baseAmount;
      const { contingencyAmount, taxAmount, totalAmount } = applyContingencyAndTax(
        baseAmount + costLinesTotal,
        p.contingencyPct,
        p.taxPct
      );
      return {
        model: "REVSHARE",
        baseAmount,
        costLinesTotal,
        contingencyAmount,
        taxAmount,
        totalAmount,
        totalPoints,
        breakdown,
      };
    }
    default: {
      throw new Error(`Unknown model: ${input.model as string}`);
    }
  }
}

// Re-export for client use via types/estimation.ts mirror

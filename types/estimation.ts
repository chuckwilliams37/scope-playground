/**
 * Estimation types for Scope Playground v1.
 * Stub — implement computeEstimate in convex/lib/estimator.ts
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

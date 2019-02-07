import { PriceSummary } from "./priceSummary";

export interface FinalPricing {
  id: string;
  summaries?: Array<PriceSummary>,
  totalMarkup?: number;
  totalLaborHours?: number;
  projectTotal?: number;
}

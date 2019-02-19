export interface PriceSummary {
  id: string;
  name?: string;
  tax?: number;
  markup?: number;
  overhead?: number;
  preAdjustTotal?: number;
  total?: number;
}

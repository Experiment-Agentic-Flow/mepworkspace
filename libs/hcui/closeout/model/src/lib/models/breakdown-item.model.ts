export interface BreakdownItem {
  id: string;
  breakdown: string;
  percentage: number | null;
  amount: number | null;
  containsTakeoffs: boolean;
  selected?: boolean;
}

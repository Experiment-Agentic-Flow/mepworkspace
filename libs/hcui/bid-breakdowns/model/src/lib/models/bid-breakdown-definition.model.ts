// Bitmask: 1 = method 1, 2 = method 2, 3 = both
export type AllocationMethod = 1 | 2 | 3;

export interface BidBreakdownDefinition {
  id: string;
  estimateId: string;
  name: string;
  groupedBy: string[];
  // 0 means no rounding
  roundTotal: number;
  autoAllocationMethod: AllocationMethod;
}

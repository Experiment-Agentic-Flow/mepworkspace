export interface BidBreakdownDefinition {
  name: string;
  unallocatedCost: number;
  groupedBy: string;
  roundTotal: string | number;
  autoAllocationMethod: string;
}

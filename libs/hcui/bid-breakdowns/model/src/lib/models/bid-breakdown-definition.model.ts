// Flags enum serialized as strings via JsonStringEnumConverter
export type AllocationMethod = 'None' | 'Labour' | 'Material' | 'MaterialAndLabour';

export interface BidBreakdownDefinition {
  id: string;
  estimateId: string;
  name: string;
  groupedBy: string[];
  // 0 means no rounding
  roundTotal: number;
  autoAllocationMethod: AllocationMethod;
}

export interface BidBreakdownDefinitionView {
  id: string;
  estimateId: string;
  name: string;
  groupedBy: string;
  roundTotal: string | number;
  autoAllocationMethod: string;
  unallocatedCost: number;
}

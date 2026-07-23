// Flags enum serialized as strings via JsonStringEnumConverter
export type AllocationMethod = 'None' | 'Labour' | 'Material' | 'MaterialAndLabour';

export const UNIT_PRICE_GROUP_KEY = 'unitPrice';

export interface BidBreakdownDefinition {
  id: string;
  estimateId: string;
  name: string;
  groupedBy: BidBreakdownGroupBy[];
  // 0 means no rounding
  roundTotal: number;
  autoAllocationMethod: AllocationMethod;
}

export interface BidBreakdownDefinitionView {
  id: string;
  estimateId: string;
  name: string;
  fieldName: string;
  roundTotal: string | number;
  autoAllocationMethod: string;
  unallocatedCost: number;
}

export interface BidBreakdownGroupBy {
  fieldName: string;
  categoryId: string | null;
  isWBSGrouping: boolean;
  order: number;
}

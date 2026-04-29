import { WbsCostAllocation } from "./wbs-cost-allocation.model";

/**
 * The cost allocation for a specific cost item
 */
export interface CostAllocation {
  /** Unique identifier of the cost allocation */
  id: string;
  /** The estimate this cost allocation belongs to */
  estimateId: string;
  /** The cost description */
  description: string;
  /** The group name where the cost belongs (e.g. Labor, Material, etc.) */
  costGroupName: string;
  /** The group id */
  costGroupId: string;
  /** The identifier of each cost item in their group */
  costItemId: string;
  /** The cost amount */
  cost: number;
  /** The cost allocations for WBS tags */
  wbsCostAllocations: WbsCostAllocation[];
  /** The total percentage allocated across all WBS categories */
  allocatedPercentagesByWbsCategory?: Record<string, number>;
}

export interface CostCategoryFilterOption {
  value: string;
  text: string;
}

export interface AllocationStatusFilterOption {
  value: string;
  text: string;
}

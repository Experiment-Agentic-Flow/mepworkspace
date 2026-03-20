import { WbsCostAllocation } from './wbs-cost-allocation.model';

/**
 * Represents an update to cost allocations for a specific cost item
 */
export interface UpdateWbsCostAllocation {
  /** The cost allocation ID to update */
  costAllocationId: string;

  /** The list of WBS cost allocations to apply */
  wbsCostAllocations: WbsCostAllocation[];
}

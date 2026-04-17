import { CostAllocation } from './cost-allocation.model';

/**
 * Response model for cost allocation API endpoint
 */
export interface CostAllocationResponse {
  /** Array of cost allocations */
  costAllocations: CostAllocation[];

  /** Array of takeoff tag IDs associated with the cost allocations */
  takeoffTagIds: string[];
}

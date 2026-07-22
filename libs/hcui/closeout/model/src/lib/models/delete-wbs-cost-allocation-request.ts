/**
 * Represents a request to delete WBS cost allocations from specific cost allocations
 */
export interface DeleteWbsCostAllocationRequest {
  /** The unique identifier of the estimate. */
  estimateId: string;

  /** List of cost allocation ids from which the specified WBS allocations (by TagIds) will be removed. */
  costAllocationIds: string[];

  /** The TagIds of the WBS allocations to delete. */
  tagIds: string[];
}

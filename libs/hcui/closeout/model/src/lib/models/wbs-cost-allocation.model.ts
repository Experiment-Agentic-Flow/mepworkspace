/**
 * Represents the allocation of a cost item to a specific WBS element
 */
export interface WbsCostAllocation {
  /** Unique identifier of the WBS tag */
  tagId: string;

  /** Name of the WBS tag */
  tagName: string;

  /** The WBS category id */
  categoryId: string;

  /** Percentage of the cost allocated to this WBS (0-100) */
  allocatedPercentage: number | null;

  /** Dollar amount allocated to this WBS */
  allocatedCost: number;

  /** Indicates if this allocation contains takeoffs */
  containsTakeoffs?: boolean;
}

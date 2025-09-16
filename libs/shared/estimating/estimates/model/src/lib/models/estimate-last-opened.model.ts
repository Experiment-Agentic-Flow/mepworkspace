/**
 * Represents a record of when an estimate was last opened by a user
 */
export interface EstimateLastOpened {
  /**
   * The ID of the estimate that was opened
   */
  estimateId: string;
  
  /**
   * The timestamp when the estimate was last opened
   */
  lastOpenedTimestamp: Date;
}

/**
 * Map of user IDs to their last opened estimates
 * Each user can have multiple estimates tracked
 */
export type UserEstimateLastOpenedMap = Record<string, EstimateLastOpened[]>;
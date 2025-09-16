/**
 * Represents an estimate with its last opened timestamp
 */
export interface EstimateLastOpened {
  /**
   * Unique identifier for the estimate
   */
  estimateId: string;

  /**
   * Timestamp when the estimate was last opened
   */
  lastOpenedTimestamp: Date;
}

/**
 * Represents a collection of users with their last opened estimates
 * Key: User ID
 * Value: Array of estimates with their last opened timestamps
 */
export type UserEstimateLastOpenedMap = Record<string, EstimateLastOpened[]>;

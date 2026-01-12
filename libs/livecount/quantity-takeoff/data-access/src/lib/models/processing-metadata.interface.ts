/**
 * Metadata stored to track when data was last processed and detect changes
 */
export interface ProcessingMetadata {
  /**
   * Timestamp when data was last processed (milliseconds since epoch)
   */
  lastProcessedTimestamp: number;

  /**
   * Checksum of changeset details to detect modifications
   * Changes when any changeset is added/modified/deleted
   */
  changeSetChecksum: string;

  /**
   * Checksum of manual takeoff entries to detect modifications
   * Changes when any manual item/element is added/modified/deleted
   */
  manualTakeoffChecksum: string;

  /**
   * Checksums for each model's connect file data
   * Key: connectFileId, Value: checksum of model data
   * Changes when a model's Selected Item Types or Grouping Definitions are modified
   */
  modelChecksums: Record<string, string>;

  /**
   * Checksums for each model's PSet definitions
   * Key: connectFileId, Value: checksum of PSet definitions
   * Changes when property definitions are added/modified
   */
  psetDefinitionChecksums: Record<string, string>;
}

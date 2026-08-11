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
   * Checksum of custom properties data to detect modifications
   * Changes when any element custom property value is added/modified/deleted
   */
  customPropertiesChecksum: string;

  /**
   * Checksum of merge property definitions to detect modifications
   * Changes when any merge property is added/modified/deleted
   */
  mergePropertiesChecksum: string;

  /**
   * Checksum of merged takeoff item records to detect modifications
   * Changes when any merged item is created/updated/deleted, so claimed 3D elements are
   * re-diverted under their merged header on the next worker reprocess
   */
  mergedItemsChecksum: string;
}

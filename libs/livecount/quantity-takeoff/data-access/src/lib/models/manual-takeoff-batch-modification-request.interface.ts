import { ConnectFileItem } from './connect-file-data.interface';

/**
 * Request model for batch upsert and delete operations on manual takeoff data.
 * This interface aligns with the backend ManualTakeoffBatchModificationRequest model.
 */
export interface ManualTakeoffBatchModificationRequest {
  /**
   * List of manual takeoff items to create or update (upsert).
   * This can include parent records with aggregated data calculated by the client.
   */
  itemsToUpsert?: ConnectFileItem[];

  /**
   * ID to delete. This ID will be matched against both Id and ParentId fields.
   */
  idToDelete?: string;
}

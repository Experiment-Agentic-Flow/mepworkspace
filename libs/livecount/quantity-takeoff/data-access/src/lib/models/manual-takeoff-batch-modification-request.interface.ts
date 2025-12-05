import { ConnectFileItem } from './connect-file-data.interface';

/**
 * Represents a partial update to a specific field on a takeoff item.
 * Used for updating individual fields on detail rows or master rows.
 */
export interface TakeoffItemPatch {
  /**
   * ID of the specific document to update (e.g., detail row ID or master row ID).
   */
  id: string;

  /**
   * Name of the field to update
   */
  field: string;

  /**
   * The client-calculated new value for the field.
   * Must be a primitive value (extracted from PropertyDetail.value if needed).
   */
  updatedValue: string | number;
}

/**
 * Request model for batch modification operations on manual takeoff data.
 */
export interface ManualTakeoffBatchModificationRequest {
  /**
   * List of manual takeoff items to create or update (upsert).
   * Used for new manual items/elements.
   */
  itemsToUpsert?: ConnectFileItem[];

  /**
   * ID of item/element to delete.
   */
  idToDelete?: string;

  /**
   * List of all partial updates for detail and master rows.
   */
  itemPatches?: TakeoffItemPatch[];
}

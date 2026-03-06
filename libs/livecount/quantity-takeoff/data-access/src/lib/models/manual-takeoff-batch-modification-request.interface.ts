import { ConnectFileItem } from './connect-file-data.interface';
import { PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import {
  AnnotationGroupSaveObjectRequest,
  TakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';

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
   * The new value for the field.
   * Can be:
   * - A primitive value (string/number) for simple fields
   * - A PropertyDetail object for quantitative/descriptive properties with metadata
   */
  updatedValue: string | number | PropertyDetail;
}

/**
 * Request model for batch modification operations on manual takeoff data.
 */
export interface ManualTakeoffBatchModificationRequest {
  /**
   * The job/estimate ID for this operation.
   */
  jobId?: string;

  /**
   * SignalR group ID for async delete notifications.
   * Format: {customerId}_{userId}_{estimateId}_DELETE_TAKEOFF_ENTRY
   */
  groupId?: string;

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

  /**
   * Annotation groups to save atomically with takeoff items.
   * Used for new row insertions that include graphical annotations.
   */
  annotationGroupsToSave?: TakeoffAnnotationGroup[];
}

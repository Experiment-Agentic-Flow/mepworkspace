import { ConnectFileItem } from '../models/connect-file-data.interface';

/**
 * Default product name used for grouping when no specific grouping definition is provided
 */
export const DEFAULT_PRODUCT_NAME_FIELD = 'Product Name,Product' as keyof ConnectFileItem;

/**
 * Default fields for projection operations
 */
export const DEFAULT_CONNECT_FILE_ITEM_FIELDS: (keyof ConnectFileItem)[] = [
  '_id',
  'parentId',
  'itemDescription',
  'itemType',
  'connectFileId',
  'jobModelId',
  'sourceFileId',
  'origin',
  'count',
  'estimateId',
  'model3DItemIdIndex',
  'id',
];

/**
 * Set version of DEFAULT_CONNECT_FILE_ITEM_FIELDS for O(1) lookups in hot loops.
 * Used by ConnectFileProcessor to avoid O(K) Array.includes() per property key per item.
 */
export const DEFAULT_CONNECT_FILE_ITEM_FIELDS_SET: Set<string> = new Set(
  DEFAULT_CONNECT_FILE_ITEM_FIELDS.map((f) => f as string)
);

export const PRIMITIVE_FIELDS: string[] = ['itemDescription', 'itemType', 'origin', 'documentName'];

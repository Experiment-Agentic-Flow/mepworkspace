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
  'referenceId',
  'jobModelId',
  'aggregatedDrawingIds',
  'origin',
  'count',
  'estimateId',
  'model3DItemIdIndex',
  'id',
];

export const PRIMITIVE_FIELDS: string[] = ['itemDescription', 'itemType', 'origin', 'documentName', 'aggregatedDrawingIds'];

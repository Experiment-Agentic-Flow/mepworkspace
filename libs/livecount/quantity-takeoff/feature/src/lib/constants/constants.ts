import { ConnectFileItem } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  InvisibleUnicode,
  invisibleUnicodeText,
  stripInvisibleUnicodeCharacters,
} from '@hcworkspace/livecount/quantity-takeoff/model';

// Re-export invisible unicode constants from model layer
export { InvisibleUnicode, invisibleUnicodeText, stripInvisibleUnicodeCharacters };

export const clearSelectedAnnotation: string = 'clearSelectedAnnotation';

export const CORE_CONNECT_FILE_ITEM_ATTRIBUTES: (keyof ConnectFileItem)[] = [
  'id',
  'parentId',
  'referenceId',
  'jobModelId',
  'consolidatedDrawingIds',
  'estimateId',
  'model3DItemIdIndex',
];

import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ConnectFileItem } from '../models/connect-file-data.interface';

export const CONSOLIDATED_DRAWING_IDS_KEY: keyof ConnectFileItem = 'consolidatedDrawingIds';

/**
 * Extracts and deduplicates all drawing IDs from child items' annotation properties.
 * Only drawing-based sources are collected — 3D model jobModelIds are excluded.
 *
 * @param items - Child ConnectFileItems to scan for drawing annotations
 * @returns Deduplicated array of drawing IDs found across all children
 */
export function extractUniqueDrawingIdsFromChildren(items: ConnectFileItem[]): string[] {
  const drawingIds = new Set<string>();
  let hasUnannotatedElement = false;

  for (const item of items) {
    let itemHasDrawingAnnotation = false;
    for (const key of Object.keys(item)) {
      if (item.origin === OriginType.manual) {
        const value = item[key];
        if (value && typeof value === 'object' && value.annotationId && value.drawingId) {
          drawingIds.add(value.drawingId);
          itemHasDrawingAnnotation = true;
        }
      }
    }
    // After scanning all keys: only flag as unannotated if it's NOT a 3D model element
    if (!itemHasDrawingAnnotation && item.origin === OriginType.manual) {
      hasUnannotatedElement = true;
    }
  }

  // '' prepended here, never in the Set
  return hasUnannotatedElement ? ['', ...drawingIds] : [...drawingIds];
}

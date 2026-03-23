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

  for (const item of items) {
    for (const key of Object.keys(item)) {
      const value = item[key];
      if (value && typeof value === 'object' && value.annotationId && value.drawingId) {
        drawingIds.add(value.drawingId);
      }
    }
  }

  return [...drawingIds];
}

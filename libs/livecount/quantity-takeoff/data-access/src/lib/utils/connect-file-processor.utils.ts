import { ConnectFileItem } from '../models/connect-file-data.interface';

/**
 * Extracts and deduplicates all drawing IDs from child items' annotation properties.
 * Only drawing-based sources are collected — 3D model jobModelIds are excluded.
 *
 * @param items - Child ConnectFileItems to scan for drawing annotations
 * @returns Deduplicated array of drawing IDs found across all children
 */
export function computeAggregatedDrawingIds(items: ConnectFileItem[]): string[] {
  const drawingIds = new Set<string>();

  for (const item of items) {
    // Drawing annotation sources only (manual elements referencing a drawing)
    Object.keys(item)
      .filter((key) => !!item[key]?.annotationId && !!item[key]?.drawingId)
      .forEach((key) => drawingIds.add(item[key].drawingId));
  }

  return [...drawingIds];
}

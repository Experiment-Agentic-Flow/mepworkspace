import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ConnectFileItem } from '../models/connect-file-data.interface';

export const SOURCE_FILE_ID_KEY: keyof ConnectFileItem = 'sourceFileId';

export const VARIES = 'varies';

/**
 * Resolves a single consolidated source ID from child items' origin and annotation properties.
 * Handles both drawing-based (manual) and 3D model sources.
 *
 * @param items - Child ConnectFileItems to resolve the source ID from
 * @returns
 * - `'varies'` if children come from multiple or mixed sources
 * - The drawing ID if all annotated children share a single drawing source
 * - The jobModelId if all children are from a single 3D model source
 * - `''` if no source can be determined (manual elements without any linked annotations)
 */
export function resolveParentSourceFileId(items: ConnectFileItem[]): string {
  const drawingIds = new Set<string>();
  const threeDModelCollection = new Set<string>();
  let hasUnannotatedElement = false;

  for (const item of items) {
    if (item.origin !== OriginType.manual) {
      threeDModelCollection.add(item.jobModelId);
      continue;
    }

    let itemHasDrawingAnnotation = false;
    for (const value of Object.values(item)) {
      if (value && typeof value === 'object' && value.annotationId && value.drawingId) {
        drawingIds.add(value.drawingId);
        itemHasDrawingAnnotation = true;
      }
    }

    if (!itemHasDrawingAnnotation) {
      hasUnannotatedElement = true;
    }
  }

  // Multiple drawing sources → cannot determine a single source
  if (drawingIds.size > 1) {
    return VARIES;
    // Unannotated manual element mixed with any sourced elements → ambiguous source
  } else if (hasUnannotatedElement && (threeDModelCollection.size > 0 || drawingIds.size > 0)) {
    return VARIES;
    // Drawing and 3D model sources both present → mixed source types
  } else if (drawingIds.size > 0 && threeDModelCollection.size > 0) {
    return VARIES;
    // Single drawing source → return its ID
  } else if (drawingIds.size === 1) {
    return [...drawingIds][0];
    // Single 3D model source → return its jobModelId
  } else if (threeDModelCollection.size === 1) {
    return [...threeDModelCollection][0];
  } else {
    return '';
  }
}

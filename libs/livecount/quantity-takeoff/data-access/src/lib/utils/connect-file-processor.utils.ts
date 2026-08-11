import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ChangeSetDetails } from '../models/change-set-details';

export const SOURCE_FILE_ID_KEY: keyof ConnectFileItem = 'sourceFileId';

/**
 * Collects the (worker-prefixed) child element IDs that carry a manual `itemDescription` changeset.
 * `itemDescription` has no per-item edit flag, so such a changeset is the only durable evidence a
 * child was manually renamed — those children keep their name and are excluded from merge renumbering.
 *
 * @param changeSetDetails - The estimate's change sets
 * @returns The set of prefixed child IDs that were manually renamed
 */
export function buildRenamedChildIdSet(changeSetDetails: ChangeSetDetails[]): Set<string> {
  return new Set(
    (changeSetDetails ?? [])
      .filter((cs) => !cs?.isDeleted && cs?.changesets?.some((change) => change.fieldName === 'itemDescription'))
      .map((cs) => cs.id)
  );
}

/**
 * Groups a flat array of ConnectFileItems by their `parentId`, preserving each group's original order.
 * Items with no `parentId` are excluded, since they have no parent to group under.
 *
 * @param items - ConnectFileItems (typically elements/children) to group
 * @returns Map of parentId (item id) to the array of items belonging to that parent
 */
export function groupItemsByParentId(items: ConnectFileItem[]): Map<string, ConnectFileItem[]> {
  const itemsByParentId = new Map<string, ConnectFileItem[]>();

  for (const item of items ?? []) {
    if (!item.parentId) continue;

    const group = itemsByParentId.get(item.parentId) ?? [];
    group.push(item);
    itemsByParentId.set(item.parentId, group);
  }

  return itemsByParentId;
}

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
  const sources = new Set<string>();
  let hasUnannotatedManual = false;

  for (const item of items) {
    if (item.origin !== OriginType.manual) {
      if (item.jobModelId) sources.add(item.jobModelId);
      continue;
    }

    let hasAnnotation = false;
    // Note: Iterating Object.values is O(n) on properties;
    // ensure ConnectFileItem isn't massive.
    for (const value of Object.values(item)) {
      if (value?.annotationId && value?.drawingId) {
        sources.add(value.drawingId);
        hasAnnotation = true;
      }
    }

    if (!hasAnnotation) {
      hasUnannotatedManual = true;
    }
  }

  // Logic Tree Optimization:
  // 1. If we have more than one source (mixed drawings, mixed models, or drawing + model)
  // 2. Or if we have a valid source mixed with an unannotated element
  if (sources.size > 1 || (hasUnannotatedManual && sources.size > 0)) {
    return OriginType.varies;
  }

  // 3. If there is exactly one source (Drawing OR Model)
  if (sources.size === 1) {
    return sources.values().next().value;
  }

  // 4. No sources found at all
  return '';
}

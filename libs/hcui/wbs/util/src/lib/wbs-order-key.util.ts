import { WbsNode } from '@hcworkspace/hcui/wbs/model';

/**
 * Minimum gap allowed between two neighboring `orderKey` values before a full category rebalance
 * is required. Mirrors the backend's `WbsOrderKeyCalculator.RebalanceThreshold` (0.000001m).
 */
export const REBALANCE_THRESHOLD = 0.000001;

/**
 * Computes the midpoint `orderKey` for a standard insert or reorder between two neighboring tags.
 */
export function computeMidpointOrderKey(lowerOrderKey: number, upperOrderKey: number): number {
  return (lowerOrderKey + upperOrderKey) / 2;
}

/**
 * Computes the `orderKey` for a new top-of-list insert, where there is no neighbor above the insertion point.
 */
export function computeTopBoundaryOrderKey(existingTopOrderKey: number): number {
  return existingTopOrderKey / 2;
}

/**
 * Computes the `orderKey` for a new bottom-of-list insert, where there is no neighbor below the insertion point.
 */
export function computeBottomBoundaryOrderKey(existingBottomOrderKey: number): number {
  return existingBottomOrderKey + 1;
}

/**
 * Determines whether the gap between two neighboring `orderKey` values has shrunk below the rebalance
 * threshold, meaning a full category rebalance to sequential whole numbers is required before any
 * further midpoint insert can be safely computed at that drop point.
 */
export function requiresRebalance(lowerOrderKey: number, upperOrderKey: number): boolean {
  return Math.abs(upperOrderKey - lowerOrderKey) < REBALANCE_THRESHOLD;
}

/**
 * Materializes a sequential whole-number `orderKey` baseline (1, 2, 3…) onto an already-ordered list of
 * nodes, mutating each node's `orderKey` in place. Used when a category has never had an `orderKey`
 * assigned, so a real baseline of neighbor values exists to compute the next midpoint/boundary insert against.
 */
export function materializeSequentialBaseline<T extends WbsNode>(orderedNodes: T[]): T[] {
  orderedNodes.forEach((node, index) => {
    node.orderKey = index + 1;
  });

  return orderedNodes;
}

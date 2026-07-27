import { WbsNode } from '@hcworkspace/hcui/wbs/model';

/**
 * Minimum gap allowed between two neighboring `orderKey` values before a full category rebalance
 * is required. Mirrors the backend's `WbsOrderKeyCalculator.RebalanceThreshold` (0.000001m).
 */
export const REBALANCE_THRESHOLD = 0.000001;

/**
 * Sorts nodes by `orderKey` ascending (nodes without an `orderKey` are placed last), falling back to
 * natural (alphanumeric) sort by `nodeName` for nodes that have no `orderKey` yet.
 * Matches AC5 (natural-sort fallback) and AC7 (flag-off display order).
 */
export function sortNodesByOrderKey<T extends WbsNode>(nodes: T[]): T[] {
  const nodesWithOrderKey = nodes.filter((node) => node.orderKey != null).sort((a, b) => a.orderKey - b.orderKey);
  const nodesWithoutOrderKey = nodes
    .filter((node) => node.orderKey == null)
    .sort((a, b) =>
      collapseWhitespace(a.nodeName).localeCompare(collapseWhitespace(b.nodeName), undefined, {
        numeric: true,
        sensitivity: 'base',
      })
    );

  return [...nodesWithOrderKey, ...nodesWithoutOrderKey];
}

function collapseWhitespace(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}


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

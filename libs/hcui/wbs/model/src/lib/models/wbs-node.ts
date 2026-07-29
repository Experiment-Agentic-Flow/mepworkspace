/**
 * Represents a Work Breakdown Structure (WBS) node/tag within a hierarchy.
 * WBS nodes are used for categorizing and organizing estimate line items across multiple dimensions
 * e.g., Area, Phase, System.
 */
export interface WbsNode {
  /**
   * Unique identifier for the WBS node/tag.
   * Will be set to`null` when tag selection is cleared.
   */
  id: string;

  /**
   * Name of the node/tag.
   * @example 'First Floor', 'Cold Water', 'Installation Phase'
   */
  nodeName: string;

  /**
   * Identifier of the parent WBS tree/category this node belongs to.
   * @example ID of 'Area' tree
   */
  treeId: string;

  /**
   * Identifier of the customer-specific WBS forest containing this node's tree.
   * All trees within a forest share the same customer context.
   */
  forestId: string;

  /**
   * Indicates whether this node has been soft-deleted in the customer forest.
   */
  deleted?: boolean;

  /**
   * Indicates whether this node is a customer-specific copy of a system default node.
   * - `true`: Node exists in customer forest as a copy of a default template node
   * - `false` or `undefined`: Node is either purely custom or a system default in the default forest
   *
   * **Note:** Default nodes never appear directly in customer forests; only their copies do.
   */
  isDefaultNodeCopy?: boolean;

  /**
   * Fractional-key sort order for company-default WBS tag reordering, mirroring the backend's decimal `OrderKey`.
   * This is a fractional key (e.g. `1.5`), not an integer sequence - a midpoint insert between two neighboring
   * tags averages their `orderKey` values, so gaps are expected and must not be treated as significant.
   * `undefined` when no order has been explicitly defined yet for the tag's category (natural-sort fallback applies).
   */
  orderKey?: number;
}

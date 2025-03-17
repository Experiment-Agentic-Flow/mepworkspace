/**
 * Represents a row move operation in the grid where an item is moved to a new position
 * based on the lower and upper bound items in the grid
 */

export interface RowMove {
  /**
   * The item being moved in the grid
   */
  itemToMove: any;

  /**
   * The key of the lower bound item in the grid that the item is being moved to
   *
   * The key may be null if the item is being moved to the top of the grid
   */
  lowerBoundKey: any;

  /**
   * The key of the upper bound item in the grid that the item is being moved to
   *
   * The key may be null if the item is being moved to the bottom of the grid
   */
  upperBoundKey: any;
}
